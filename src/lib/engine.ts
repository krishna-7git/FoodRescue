import { FoodListing, Organization, ListingAllocation, UserProfile, DistributionTask } from "@/types";
import { calculateDistanceKm, getTimeRemainingMinutes } from "./utils";

export interface MatchRecommendation {
  ngo: Organization;
  score: number; // 0-100
  distanceKm: number;
  allocatedQuantity: number;
  reasoning: string[];
  eligible: boolean;
  ineligibilityReason?: string;
}

export class FoodRedistributionEngine {
  private static MAX_SERVICE_RADIUS_KM = 25;
  private static MIN_BATCH_SIZE = 15; // Minimum meal packets per NGO pickup

  /**
   * 1. Deterministic Eligibility Check
   */
  public static checkEligibility(listing: FoodListing, ngo: Organization): { eligible: boolean; reason?: string } {
    if (ngo.verificationStatus !== 'VERIFIED') {
      return { eligible: false, reason: "NGO organization is pending KYC verification" };
    }

    // Dietary compatibility
    if (!ngo.acceptedDietary.includes(listing.dietaryType)) {
      return { eligible: false, reason: `Does not handle ${listing.dietaryType.toLowerCase()} dietary stream` };
    }

    // Storage requirement check
    if (listing.storageRequirement === 'REFRIGERATED' && ngo.coldStorageCapacityLiters < 50) {
      return { eligible: false, reason: "Insufficient certified cold storage facilities" };
    }

    // Time window feasibility
    const distanceKm = calculateDistanceKm(listing.pickupLocation, ngo.location);
    if (distanceKm > this.MAX_SERVICE_RADIUS_KM) {
      return { eligible: false, reason: `Exceeds maximum safe transit perimeter (${distanceKm}km > ${this.MAX_SERVICE_RADIUS_KM}km)` };
    }

    const estimatedTransitMinutes = Math.round((distanceKm / 20) * 60) + 20; // 20 km/h average city transit + 20m prep
    const minutesUntilDeadline = getTimeRemainingMinutes(listing.collectionDeadline);
    if (minutesUntilDeadline < estimatedTransitMinutes) {
      return { eligible: false, reason: `Transit time (${estimatedTransitMinutes}m) exceeds remaining pickup window (${minutesUntilDeadline}m)` };
    }

    return { eligible: true };
  }

  /**
   * 2. Demand-Aware Scoring & Multi-Recipient Allocation
   */
  public static runMatchingAndAllocation(
    listing: FoodListing, 
    allNgos: Organization[]
  ): MatchRecommendation[] {
    const results: MatchRecommendation[] = [];

    // Step A: Filter & Score eligible candidate NGOs
    for (const ngo of allNgos) {
      const eligibility = this.checkEligibility(listing, ngo);
      const distanceKm = calculateDistanceKm(listing.pickupLocation, ngo.location);

      if (!eligibility.eligible) {
        results.push({
          ngo,
          score: 0,
          distanceKm,
          allocatedQuantity: 0,
          reasoning: [eligibility.reason || "Ineligible"],
          eligible: false,
          ineligibilityReason: eligibility.reason
        });
        continue;
      }

      // Compute multi-factor heuristic score
      // Weight 1: Distance proximity (0-30 pts)
      const distanceScore = Math.max(0, 30 * (1 - distanceKm / this.MAX_SERVICE_RADIUS_KM));

      // Weight 2: Hunger / Demand urgency (0-35 pts)
      // NGOs with higher daily unmet demand score higher
      const demandScore = Math.min(35, (ngo.dailyMealDemand / 200) * 35);

      // Weight 3: Reliability & track record (0-25 pts)
      const reliabilityScore = (ngo.reliabilityScore / 100) * 25;

      // Weight 4: Capacity fit (0-10 pts)
      const capacityScore = ngo.coldStorageCapacityLiters > 0 ? 10 : 5;

      const totalScore = Math.round(distanceScore + demandScore + reliabilityScore + capacityScore);

      const reasoning: string[] = [
        `${distanceKm.toFixed(1)} km away (~${Math.round((distanceKm / 20) * 60 + 15)} mins collection ETA)`,
        `Serves ${ngo.dailyMealDemand} meals/day with urgent active demand`,
        `${ngo.reliabilityScore}% verified pickup reliability score`
      ];

      results.push({
        ngo,
        score: totalScore,
        distanceKm,
        allocatedQuantity: 0,
        reasoning,
        eligible: true
      });
    }

    // Step B: Proportional Constrained Allocation among eligible NGOs
    const eligibleMatches = results.filter(r => r.eligible).sort((a, b) => b.score - a.score);

    let remainingQuantity = listing.availableQuantity;

    if (eligibleMatches.length > 0 && remainingQuantity > 0) {
      // If surplus can be taken by top NGO without splitting
      if (remainingQuantity <= eligibleMatches[0].ngo.dailyMealDemand && eligibleMatches.length === 1) {
        eligibleMatches[0].allocatedQuantity = remainingQuantity;
        remainingQuantity = 0;
      } else {
        // Multi-recipient fair split algorithm
        // Top 2-3 NGOs receive proportional shares according to their capacity and score
        const topCandidates = eligibleMatches.slice(0, 3);
        const totalWeight = topCandidates.reduce((sum, c) => sum + (c.score * c.ngo.dailyMealDemand), 0);

        let distributedSum = 0;
        topCandidates.forEach((candidate, idx) => {
          if (remainingQuantity <= 0) return;

          let share: number;
          if (idx === topCandidates.length - 1) {
            // Allocate remainder to final candidate to avoid rounding drops
            share = remainingQuantity;
          } else {
            const rawShare = Math.round(listing.availableQuantity * ((candidate.score * candidate.ngo.dailyMealDemand) / totalWeight));
            share = Math.min(rawShare, candidate.ngo.dailyMealDemand, remainingQuantity);
          }

          // Respect minimum viable batch size
          if (share >= this.MIN_BATCH_SIZE) {
            candidate.allocatedQuantity = share;
            remainingQuantity -= share;
            distributedSum += share;
            candidate.reasoning.unshift(`AI suggested allocation: ${share} ${listing.unit.toLowerCase().replace('_', ' ')}`);
          }
        });

        // If any surplus left over, assign to highest ranked NGO
        if (remainingQuantity > 0 && eligibleMatches.length > 0) {
          eligibleMatches[0].allocatedQuantity += remainingQuantity;
        }
      }
    }

    // Sort: eligible high-score first, then ineligibles
    return results.sort((a, b) => {
      if (a.eligible && !b.eligible) return -1;
      if (!a.eligible && b.eligible) return 1;
      return b.score - a.score;
    });
  }

  /**
   * 3. Volunteer Routing & Vehicle Matching
   */
  public static recommendVolunteer(
    task: DistributionTask,
    volunteers: UserProfile[]
  ): { volunteer: UserProfile; fitScore: number; reason: string } | null {
    // Only verified volunteers can accept distribution tasks
    const eligibleVolunteers = volunteers.filter(v => 
      v.role === 'VOLUNTEER' && 
      v.volunteerTier === 'NGO_VERIFIED' && 
      !v.activeTaskId
    );

    if (eligibleVolunteers.length === 0) return null;

    const scored = eligibleVolunteers.map(vol => {
      let fitScore = vol.reliabilityScore;
      let reason = "Verified local distributor";

      const vehicle = vol.vehicleType || 'SCOOTER';
      const capacityKg = vol.carryingCapacityKg || 25;
      const taskKg = Math.round(task.quantity * 0.4); // approx 400g per meal

      if (capacityKg >= taskKg) {
        fitScore += 20;
        reason = `Sufficient transport capacity (${capacityKg}kg vs ${taskKg}kg required) via ${vehicle.toLowerCase()}`;
      } else {
        fitScore -= 30;
        reason = `Transport capacity low for batch volume`;
      }

      return { volunteer: vol, fitScore, reason };
    });

    scored.sort((a, b) => b.fitScore - a.fitScore);
    return scored[0];
  }
}
