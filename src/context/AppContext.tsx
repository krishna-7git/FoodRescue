'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  FoodListing, 
  Organization, 
  UserProfile, 
  InventoryItem, 
  DistributionTask, 
  ResourcePledge, 
  ImpactMetrics,
  UserRole,
  VehicleType,
  DietaryType,
  CsrCertificate,
  ListingAllocation,
  NgoClaimRequest,
  DispatchedSliceRecord,
  NgoDemandRequest,
  NgoTransferRecord,
  IngredientDeduction,
  ConsumerMealRequest,
  TieUpAgreement,
  DailySlotExecution,
  SlotType
} from '@/types';
import { 
  INITIAL_ORGANIZATIONS, 
  INITIAL_USERS, 
  INITIAL_LISTINGS, 
  INITIAL_INVENTORY, 
  INITIAL_TASKS, 
  INITIAL_PLEDGES, 
  INITIAL_IMPACT,
  INITIAL_CERTIFICATES,
  INITIAL_DEMANDS,
  INITIAL_TRANSFERS,
  INITIAL_CONSUMER_REQUESTS,
  INITIAL_TIEUPS,
  INITIAL_SLOT_EXECUTIONS 
} from '@/lib/store';
import { FoodRedistributionEngine, MatchRecommendation } from '@/lib/engine';
import { calculateDistanceKm } from '@/lib/utils';

interface AppContextType {
  currentUser: UserProfile;
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  organizations: Organization[];
  users: UserProfile[];
  listings: FoodListing[];
  inventory: InventoryItem[];
  tasks: DistributionTask[];
  pledges: ResourcePledge[];
  certificates: CsrCertificate[];
  impact: ImpactMetrics;
  demands: NgoDemandRequest[];
  transfers: NgoTransferRecord[];
  consumerRequests: ConsumerMealRequest[];
  tieUps: TieUpAgreement[];
  slotExecutions: DailySlotExecution[];
  
  // Actions
  createListing: (listing: Omit<FoodListing, 'id' | 'createdAt' | 'status' | 'verificationPin'>) => FoodListing;
  reserveListing: (listingId: string, ngoId: string, quantity: number) => void;
  approveAllAllocations: (listingId: string) => void;
  submitNgoClaimRequest: (listingId: string, ngoId: string, requestedQuantity: number, notes?: string) => void;
  handleNgoRequest: (listingId: string, requestId: string, action: 'ACCEPT' | 'MODIFY' | 'REJECT', modifiedQty?: number) => void;
  verifyAndCompleteDispatch: (listingId: string, targetType: 'AI_ALLOCATION' | 'NGO_REQUEST', targetId: string, enteredOtp: string) => boolean;
  checkInNgoArrival: (listingId: string, targetType: 'AI_ALLOCATION' | 'NGO_REQUEST', targetId: string) => boolean;
  cancelListing: (listingId: string, reason?: string) => void;
  confirmPickupHandoff: (listingId: string, ngoId?: string) => void;
  createDistributionTask: (item: InventoryItem, quantity: number, targetArea: string, beneficiary: string) => void;
  assignVolunteer: (taskId: string, volunteerId: string) => void;
  completeDeliveryTask: (taskId: string, verifiedCount: number, notes?: string) => void;
  transferSurplusNgoToNgo: (inventoryItemId: string, targetNgoId: string, quantity: number) => void;
  createPreparedFoodListing: (item: InventoryItem, mealTitle: string, mealCount: number) => void;
  pledgeResource: (pledge: Omit<ResourcePledge, 'id' | 'createdAt' | 'status'>) => void;
  verifyNgoKYC: (orgId: string) => void;
  getMatchesForListing: (listing: FoodListing) => MatchRecommendation[];
  
  // NGO Peer Transfer with Gate OTP Verification
  initiateNgoToNgoTransfer: (params: { inventoryItemId: string; fromNgoId: string; toNgoId: string; quantity: number; courierName?: string; courierPhone?: string; courierVehicle?: string }) => NgoTransferRecord;
  verifyAndCompleteTransfer: (transferId: string, enteredOtp: string) => boolean;
  cancelNgoToNgoTransfer: (transferId: string) => void;

  // In-House Cooked Meals from Raw Stock Lineage
  logInHouseCookedMeals: (data: { ngoOrgId: string; mealTitle: string; mealCount: number; dietaryType: DietaryType; storageLocation: string; safeHours: number; ingredientsUsed: Array<{ inventoryItemId: string; quantityUsed: number }>; notes?: string }) => InventoryItem;
  
  // NGO Food / Ration Demand Broadcast
  createDemandRequest: (demand: Omit<NgoDemandRequest, 'id' | 'createdAt' | 'status' | 'fulfilledQuantity'>) => NgoDemandRequest;
  cancelDemandRequest: (demandId: string) => void;
  fulfillDemandRequest: (demandId: string, fulfilledQty?: number) => void;

  // Consumer Org Daily Meal Requirements & Shelter Reception
  createConsumerMealRequest: (data: Omit<ConsumerMealRequest, 'id' | 'createdAt' | 'status'>) => ConsumerMealRequest;
  fulfillConsumerMealRequest: (requestId: string, ngoId: string, inventoryItemId: string, quantity: number, courierName?: string, courierPhone?: string, courierVehicle?: string) => boolean;
  markConsumerMealRequestReceived: (requestId: string, receivedNotes?: string, receivedByPerson?: string) => boolean;
  cancelConsumerMealRequest: (requestId: string) => void;
  
  // Consumer Org Standing NGO Tie-Up & Automated Daily Supply Engine
  requestTieUp: (data: Omit<TieUpAgreement, 'id' | 'createdAt' | 'status'>) => TieUpAgreement;
  acceptTieUp: (tieUpId: string) => void;
  rejectTieUp: (tieUpId: string) => void;
  updateTieUpQuotas: (tieUpId: string, dailyQuotas: TieUpAgreement['dailyQuotas']) => void;
  runAutomaticDailyAllotment: (specificDate?: string) => { dispatchedCount: number; deficitCount: number };
  markSlotReceived: (slotExecutionId: string, receivedNotes?: string, receivedByPerson?: string) => boolean;
  
  // Item 1: Volunteer Affiliation & Badging
  applyForNgoAffiliation: (volunteerId: string, ngoId: string, vehicleType: VehicleType, vehicleNumber: string, capacityKg: number, notes?: string) => void;
  approveVolunteerAffiliation: (volunteerId: string, ngoId: string) => void;
  rejectVolunteerAffiliation: (volunteerId: string, ngoId: string) => void;

  // Volunteer Active/Inactive Duty Status & Automated Dispatch Engine
  toggleVolunteerDutyStatus: (volunteerId?: string) => void;
  autoAssignVolunteerToTask: (taskId: string, forceVolunteerId?: string) => UserProfile | null;
  assignNextClosestTaskToVolunteer: (volunteerId: string, fromLocation?: import('@/types').GeoLocation) => DistributionTask | null;

  // Provider Reverse Demand Requisition Fulfillment (P2)
  fulfillDemandFromProvider: (demandId: string, fulfilledQty: number, donorOrgId: string, notes?: string) => CsrCertificate | null;

  // Item 4: CSR Certificate Generator
  generateCsrCertificate: (listingId: string) => CsrCertificate;

  // Account Registration & Generation
  registerOrganization: (org: Omit<Organization, 'id' | 'reliabilityScore'>) => Organization;
  registerUser: (user: Omit<UserProfile, 'id' | 'reliabilityScore' | 'totalMealsDelivered'>) => UserProfile;
  generateDemoAccount: (role: UserRole) => UserProfile;

  // Reset to demo initial state
  resetAllData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY_PREFIX = 'foodrescue_v3_';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentRole, setCurrentRoleState] = useState<UserRole>('PROVIDER');
  const [currentUser, setCurrentUser] = useState<UserProfile>(INITIAL_USERS[0]);
  const [users, setUsers] = useState<UserProfile[]>(INITIAL_USERS);
  const [organizations, setOrganizations] = useState<Organization[]>(INITIAL_ORGANIZATIONS);
  const [listings, setListings] = useState<FoodListing[]>(INITIAL_LISTINGS);
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [tasks, setTasks] = useState<DistributionTask[]>(INITIAL_TASKS);
  const [pledges, setPledges] = useState<ResourcePledge[]>(INITIAL_PLEDGES);
  const [certificates, setCertificates] = useState<CsrCertificate[]>(INITIAL_CERTIFICATES);
  const [impact, setImpact] = useState<ImpactMetrics>(INITIAL_IMPACT);
  const [demands, setDemands] = useState<NgoDemandRequest[]>(INITIAL_DEMANDS);
  const [transfers, setTransfers] = useState<NgoTransferRecord[]>(INITIAL_TRANSFERS);
  const [consumerRequests, setConsumerRequests] = useState<ConsumerMealRequest[]>(INITIAL_CONSUMER_REQUESTS);
  const [tieUps, setTieUps] = useState<TieUpAgreement[]>(INITIAL_TIEUPS);
  const [slotExecutions, setSlotExecutions] = useState<DailySlotExecution[]>(INITIAL_SLOT_EXECUTIONS);
  const [isHydrated, setIsHydrated] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const savedUsers = localStorage.getItem(STORAGE_KEY_PREFIX + 'users');
      const savedListings = localStorage.getItem(STORAGE_KEY_PREFIX + 'listings');
      const savedInventory = localStorage.getItem(STORAGE_KEY_PREFIX + 'inventory');
      const savedTasks = localStorage.getItem(STORAGE_KEY_PREFIX + 'tasks');
      const savedPledges = localStorage.getItem(STORAGE_KEY_PREFIX + 'pledges');
      const savedCerts = localStorage.getItem(STORAGE_KEY_PREFIX + 'certificates');
      const savedImpact = localStorage.getItem(STORAGE_KEY_PREFIX + 'impact');
      const savedOrgs = localStorage.getItem(STORAGE_KEY_PREFIX + 'organizations');
      const savedDemands = localStorage.getItem(STORAGE_KEY_PREFIX + 'demands');
      const savedTransfers = localStorage.getItem(STORAGE_KEY_PREFIX + 'transfers');
      const savedConsumerRequests = localStorage.getItem(STORAGE_KEY_PREFIX + 'consumerRequests');
      const savedTieUps = localStorage.getItem(STORAGE_KEY_PREFIX + 'tieUps');
      const savedSlotExecutions = localStorage.getItem(STORAGE_KEY_PREFIX + 'slotExecutions');

      if (savedUsers) {
        try {
          const parsedUsers = JSON.parse(savedUsers);
          if (Array.isArray(parsedUsers)) {
            const merged = parsedUsers.map((u: UserProfile) => {
              if (u.role === 'VOLUNTEER') {
                const init = INITIAL_USERS.find(iu => iu.id === u.id);
                return {
                  ...u,
                  isOnDuty: u.isOnDuty !== undefined ? u.isOnDuty : (init ? init.isOnDuty : true),
                  phone: u.phone || init?.phone,
                  currentLocation: u.currentLocation || init?.currentLocation
                };
              }
              return u;
            });
            setUsers(merged);
          } else {
            setUsers(INITIAL_USERS);
          }
        } catch {
          setUsers(INITIAL_USERS);
        }
      }
      if (savedListings) setListings(JSON.parse(savedListings));
      if (savedInventory) setInventory(JSON.parse(savedInventory));
      if (savedTasks) {
        try {
          const parsedTasks = JSON.parse(savedTasks);
          if (Array.isArray(parsedTasks)) {
            // Include task-303 if not present
            if (!parsedTasks.some((t: any) => t.id === 'task-303')) {
              const init303 = INITIAL_TASKS.find(t => t.id === 'task-303');
              if (init303) parsedTasks.push(init303);
            }
            setTasks(parsedTasks);
          } else {
            setTasks(INITIAL_TASKS);
          }
        } catch {
          setTasks(INITIAL_TASKS);
        }
      }
      if (savedPledges) setPledges(JSON.parse(savedPledges));
      if (savedCerts) setCertificates(JSON.parse(savedCerts));
      if (savedImpact) setImpact(JSON.parse(savedImpact));
      if (savedOrgs) setOrganizations(JSON.parse(savedOrgs));
      if (savedDemands) {
        try {
          const parsedDemands = JSON.parse(savedDemands);
          if (Array.isArray(parsedDemands)) {
            if (!parsedDemands.some((d: any) => d.id === 'demand-auto-tieup-dinner')) {
              const initTieup = INITIAL_DEMANDS.find(d => d.id === 'demand-auto-tieup-dinner');
              if (initTieup) parsedDemands.push(initTieup);
            }
            setDemands(parsedDemands);
          } else {
            setDemands(INITIAL_DEMANDS);
          }
        } catch {
          setDemands(INITIAL_DEMANDS);
        }
      }
      if (savedTransfers) setTransfers(JSON.parse(savedTransfers));
      if (savedConsumerRequests) setConsumerRequests(JSON.parse(savedConsumerRequests));
      if (savedTieUps) {
        try {
          const parsed = JSON.parse(savedTieUps);
          if (Array.isArray(parsed) && parsed.length > 0 && parsed[0]?.dailyQuotas?.breakfast) {
            setTieUps(parsed);
          } else {
            setTieUps(INITIAL_TIEUPS);
          }
        } catch {
          setTieUps(INITIAL_TIEUPS);
        }
      }
      if (savedSlotExecutions) {
        try {
          const parsed = JSON.parse(savedSlotExecutions);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setSlotExecutions(parsed);
          } else {
            setSlotExecutions(INITIAL_SLOT_EXECUTIONS);
          }
        } catch {
          setSlotExecutions(INITIAL_SLOT_EXECUTIONS);
        }
      }
    } catch (e) {
      console.warn("Storage hydration error, using initial defaults:", e);
    }
    setIsHydrated(true);
  }, []);

  // Save to localStorage when state changes (after hydration)
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY_PREFIX + 'users', JSON.stringify(users));
      localStorage.setItem(STORAGE_KEY_PREFIX + 'listings', JSON.stringify(listings));
      localStorage.setItem(STORAGE_KEY_PREFIX + 'inventory', JSON.stringify(inventory));
      localStorage.setItem(STORAGE_KEY_PREFIX + 'tasks', JSON.stringify(tasks));
      localStorage.setItem(STORAGE_KEY_PREFIX + 'pledges', JSON.stringify(pledges));
      localStorage.setItem(STORAGE_KEY_PREFIX + 'certificates', JSON.stringify(certificates));
      localStorage.setItem(STORAGE_KEY_PREFIX + 'impact', JSON.stringify(impact));
      localStorage.setItem(STORAGE_KEY_PREFIX + 'organizations', JSON.stringify(organizations));
      localStorage.setItem(STORAGE_KEY_PREFIX + 'demands', JSON.stringify(demands));
      localStorage.setItem(STORAGE_KEY_PREFIX + 'transfers', JSON.stringify(transfers));
      localStorage.setItem(STORAGE_KEY_PREFIX + 'consumerRequests', JSON.stringify(consumerRequests));
      localStorage.setItem(STORAGE_KEY_PREFIX + 'tieUps', JSON.stringify(tieUps));
      localStorage.setItem(STORAGE_KEY_PREFIX + 'slotExecutions', JSON.stringify(slotExecutions));
    } catch (e) {
      console.warn("Error saving to localStorage:", e);
    }
  }, [users, listings, inventory, tasks, pledges, certificates, impact, organizations, demands, transfers, consumerRequests, tieUps, slotExecutions, isHydrated]);

  // Sync current user when role is switched
  const setCurrentRole = (role: UserRole) => {
    setCurrentRoleState(role);
    const userForRole = users.find(u => u.role === role) || users[0];
    setCurrentUser(userForRole);
  };

  // Reset all state to clean initial defaults
  const resetAllData = () => {
    setUsers(INITIAL_USERS);
    setListings(INITIAL_LISTINGS);
    setInventory(INITIAL_INVENTORY);
    setTasks(INITIAL_TASKS);
    setPledges(INITIAL_PLEDGES);
    setCertificates(INITIAL_CERTIFICATES);
    setImpact(INITIAL_IMPACT);
    setOrganizations(INITIAL_ORGANIZATIONS);
    setDemands(INITIAL_DEMANDS);
    setTransfers(INITIAL_TRANSFERS);
    setConsumerRequests(INITIAL_CONSUMER_REQUESTS);
    setTieUps(INITIAL_TIEUPS);
    setSlotExecutions(INITIAL_SLOT_EXECUTIONS);
    setCurrentUser(INITIAL_USERS[0]);
    localStorage.clear();
  };

  // 1. Create surplus listing
  const createListing = (newListingData: Omit<FoodListing, 'id' | 'createdAt' | 'status' | 'verificationPin'>): FoodListing => {
    const isDirectManual = newListingData.allocationPreference === 'DIRECT_MANUAL_SELECTION' && newListingData.targetNgoId;
    const listingId = `list-${Date.now()}`;
    const verificationPin = Math.floor(100000 + Math.random() * 900000).toString();

    // Auto-compute initial AI recommended allocations if split mode
    let initialAllocations: ListingAllocation[] | undefined = undefined;
    if (newListingData.allocationPreference === 'AI_RECOMMENDED_SPLIT') {
      const ngos = organizations.filter(o => o.type === 'NGO' || o.type === 'COMMUNITY_KITCHEN' || o.type === 'SHELTER');
      const tempListing: FoodListing = {
        ...newListingData,
        id: listingId,
        status: 'PUBLISHED',
        verificationPin,
        createdAt: new Date().toISOString()
      };
      const recs = FoodRedistributionEngine.runMatchingAndAllocation(tempListing, ngos);
      const eligible = recs.filter(r => r.eligible && r.allocatedQuantity > 0);
      if (eligible.length > 0) {
        initialAllocations = eligible.map((m, idx) => ({
          id: `alloc-${Date.now()}-${idx}`,
          listingId,
          recipientOrgId: m.ngo.id,
          recipientOrgName: m.ngo.name,
          allocatedQuantity: m.allocatedQuantity,
          status: 'PROPOSED' as const,
          aiScore: m.score,
          reasoning: m.reasoning,
          allocatedAt: new Date().toISOString()
        }));
      }
    }

    const newListing: FoodListing = {
      ...newListingData,
      id: listingId,
      status: isDirectManual ? 'PARTIALLY_RESERVED' : 'PUBLISHED',
      verificationPin,
      createdAt: new Date().toISOString(),
      allocations: initialAllocations
    };
    
    setListings(prev => [newListing, ...prev]);
    return newListing;
  };

  // 2. Provider / NGO Reserves & Approves an Allocation Slice
  const reserveListing = (listingId: string, ngoId: string, quantity: number) => {
    const targetNgo = organizations.find(o => o.id === ngoId);
    
    setListings(prev => prev.map(l => {
      if (l.id === listingId) {
        const claimQty = Math.min(quantity, l.availableQuantity);
        const remaining = Math.max(0, l.availableQuantity - claimQty);
        
        let updatedAllocations: ListingAllocation[] = l.allocations ? [...l.allocations] : [];
        const existingIdx = updatedAllocations.findIndex(a => a.recipientOrgId === ngoId);
        const pin = Math.floor(100000 + Math.random() * 900000).toString();
        
        if (existingIdx >= 0) {
          updatedAllocations[existingIdx] = {
            ...updatedAllocations[existingIdx],
            status: 'ACCEPTED',
            allocatedQuantity: claimQty,
            assignedCourierName: updatedAllocations[existingIdx].assignedCourierName || 'Arjun Sharma (Two-Wheeler)',
            assignedCourierPhone: updatedAllocations[existingIdx].assignedCourierPhone || '+91 98765 11223',
            assignedCourierVehicle: updatedAllocations[existingIdx].assignedCourierVehicle || 'Two-Wheeler (Insulated Bag)',
            etaMinutes: 18,
            pickupPin: updatedAllocations[existingIdx].pickupPin || pin
          };
        } else {
          updatedAllocations.push({
            id: `alloc-${Date.now()}-${ngoId}`,
            listingId: l.id,
            recipientOrgId: ngoId,
            recipientOrgName: targetNgo?.name || 'Verified NGO Partner',
            allocatedQuantity: claimQty,
            status: 'ACCEPTED',
            aiScore: 92,
            reasoning: ['Allocated by provider action'],
            allocatedAt: new Date().toISOString(),
            assignedCourierName: 'Arjun Sharma (Two-Wheeler)',
            assignedCourierPhone: '+91 98765 11223',
            assignedCourierVehicle: 'Two-Wheeler (Insulated Bag)',
            etaMinutes: 18,
            pickupPin: pin
          });
        }

        const isFullyClaimed = remaining === 0;
        const nextStatus = isFullyClaimed ? 'FULLY_RESERVED' : 'PARTIALLY_RESERVED';

        return {
          ...l,
          availableQuantity: remaining,
          allocations: updatedAllocations,
          status: nextStatus,
          inTransitCourierName: 'Arjun Sharma',
          inTransitCourierPhone: '+91 98765 11223',
          inTransitVehicle: 'Two-Wheeler (Insulated Bag)',
          inTransitNgoName: targetNgo?.name || 'Partner Hub',
          inTransitEtaMinutes: 18
        };
      }
      return l;
    }));
  };

  // 2b. Approve all AI proposed split allocations in 1-touch
  const approveAllAllocations = (listingId: string) => {
    setListings(prev => prev.map(l => {
      if (l.id === listingId) {
        if (l.availableQuantity <= 0) return l;

        const ngos = organizations.filter(o => o.type === 'NGO' || o.type === 'COMMUNITY_KITCHEN' || o.type === 'SHELTER');
        const existingAllocations = l.allocations ? [...l.allocations] : [];
        const alreadyAcceptedOrgIds = new Set(
          existingAllocations.filter(a => a.status === 'ACCEPTED' || a.status === 'COLLECTED').map(a => a.recipientOrgId)
        );
        
        const candidateNgos = ngos.filter(o => !alreadyAcceptedOrgIds.has(o.id));
        const recs = FoodRedistributionEngine.runMatchingAndAllocation(
          { ...l, availableQuantity: l.availableQuantity }, 
          candidateNgos.length > 0 ? candidateNgos : ngos
        );
        const eligible = recs.filter(r => r.eligible && r.allocatedQuantity > 0);

        const newAllocations: ListingAllocation[] = eligible.map((m, idx) => ({
          id: `alloc-${Date.now()}-${idx}`,
          listingId: l.id,
          recipientOrgId: m.ngo.id,
          recipientOrgName: m.ngo.name,
          allocatedQuantity: m.allocatedQuantity,
          status: 'ACCEPTED' as const,
          aiScore: m.score,
          reasoning: m.reasoning,
          allocatedAt: new Date().toISOString(),
          assignedCourierName: 'Arjun Sharma (Two-Wheeler)',
          assignedCourierPhone: '+91 98765 11223',
          assignedCourierVehicle: 'Two-Wheeler (Insulated Bag)',
          etaMinutes: 18,
          pickupPin: Math.floor(100000 + Math.random() * 900000).toString()
        }));

        const combined = [
          ...existingAllocations.filter(a => a.status === 'ACCEPTED' || a.status === 'COLLECTED'),
          ...newAllocations
        ];

        return {
          ...l,
          availableQuantity: 0,
          allocations: combined,
          status: 'FULLY_RESERVED',
          inTransitCourierName: 'Arjun Sharma',
          inTransitCourierPhone: '+91 98765 11223',
          inTransitVehicle: 'Two-Wheeler (Insulated Bag)',
          inTransitNgoName: 'Multiple Partner Hubs',
          inTransitEtaMinutes: 18
        };
      }
      return l;
    }));
  };

  // 2c. Cancel surplus listing
  const cancelListing = (listingId: string, reason?: string) => {
    setListings(prev => prev.map(l => {
      if (l.id === listingId) {
        return {
          ...l,
          status: 'CANCELLED',
          failureReason: reason || 'Withdrawn by food provider kitchen staff'
        };
      }
      return l;
    }));
  };

  // 2d. Provider handles incoming NGO claim request (Accept, Modify, Reject)
  const handleNgoRequest = (listingId: string, requestId: string, action: 'ACCEPT' | 'MODIFY' | 'REJECT', modifiedQty?: number) => {
    setListings(prev => prev.map(l => {
      if (l.id === listingId) {
        let updatedRequests = l.incomingRequests ? [...l.incomingRequests] : [];
        const reqIdx = updatedRequests.findIndex(r => r.id === requestId);
        if (reqIdx < 0) return l;

        const req = updatedRequests[reqIdx];
        let newAvailable = l.availableQuantity;

        if (action === 'ACCEPT') {
          const qty = Math.min(req.requestedQuantity, l.availableQuantity);
          newAvailable = Math.max(0, l.availableQuantity - qty);
          updatedRequests[reqIdx] = {
            ...req,
            status: 'APPROVED',
            approvedQuantity: qty,
            assignedCourierName: req.assignedCourierName || 'Pooja Verma',
            assignedCourierPhone: req.assignedCourierPhone || '+91 99112 88410',
            assignedVehicle: req.assignedVehicle || 'Delivery Van',
            pickupOtp: req.pickupOtp || Math.floor(100000 + Math.random() * 900000).toString()
          };
        } else if (action === 'MODIFY') {
          const requestedLimit = modifiedQty !== undefined ? modifiedQty : req.requestedQuantity;
          const qty = Math.min(requestedLimit, l.availableQuantity);
          newAvailable = Math.max(0, l.availableQuantity - qty);
          updatedRequests[reqIdx] = {
            ...req,
            status: 'MODIFIED',
            approvedQuantity: qty,
            assignedCourierName: req.assignedCourierName || 'Pooja Verma',
            assignedCourierPhone: req.assignedCourierPhone || '+91 99112 88410',
            assignedVehicle: req.assignedVehicle || 'Delivery Van',
            pickupOtp: req.pickupOtp || Math.floor(100000 + Math.random() * 900000).toString()
          };
        } else if (action === 'REJECT') {
          updatedRequests[reqIdx] = {
            ...req,
            status: 'REJECTED'
          };
        }

        const isFullyClaimed = newAvailable === 0;
        const nextStatus = isFullyClaimed ? 'FULLY_RESERVED' : (newAvailable < l.initialQuantity ? 'PARTIALLY_RESERVED' : l.status);

        return {
          ...l,
          availableQuantity: newAvailable,
          incomingRequests: updatedRequests,
          status: nextStatus
        };
      }
      return l;
    }));
  };

  // 2f. Submit direct pickup request from NGO portal
  const submitNgoClaimRequest = (listingId: string, ngoId: string, requestedQuantity: number, notes?: string) => {
    const targetNgo = organizations.find(o => o.id === ngoId);
    const now = new Date().toISOString();
    
    setListings(prev => prev.map(l => {
      if (l.id === listingId) {
        const existingRequests = l.incomingRequests ? [...l.incomingRequests] : [];
        const existingIdx = existingRequests.findIndex(r => r.ngoOrgId === ngoId && r.status === 'PENDING');
        
        const newReq: NgoClaimRequest = {
          id: `req-${Date.now()}-${ngoId}`,
          listingId: l.id,
          ngoOrgId: ngoId,
          ngoOrgName: targetNgo?.name || 'Verified NGO Partner',
          ngoContactPerson: targetNgo?.contactPerson || 'Logistics Coordinator',
          ngoPhone: targetNgo?.phone || '+91 98765 00000',
          requestedQuantity: requestedQuantity,
          requestedAt: now,
          status: 'PENDING',
          notes: notes || 'Direct pickup request submitted via NGO portal.',
          assignedCourierName: 'Designated Volunteer Courier',
          assignedCourierPhone: '+91 98765 43210',
          assignedVehicle: 'Delivery Van'
        };

        if (existingIdx >= 0) {
          existingRequests[existingIdx] = newReq;
        } else {
          existingRequests.push(newReq);
        }

        return {
          ...l,
          incomingRequests: existingRequests
        };
      }
      return l;
    }));
  };

  // 2e. Verify courier OTP at loading dock and complete gate dispatch
  const verifyAndCompleteDispatch = (
    listingId: string, 
    targetType: 'AI_ALLOCATION' | 'NGO_REQUEST', 
    targetId: string, 
    enteredOtp: string
  ): boolean => {
    const listing = listings.find(l => l.id === listingId);
    if (!listing) return false;

    let targetQuantity = 0;
    let recipientNgoId = '';
    let recipientNgoName = '';
    let courierName = 'Arjun Sharma';
    let courierPhone = '+91 98765 11223';
    let courierVehicle = 'Two-Wheeler (Insulated Bag)';
    let actualOtp = '';

    if (targetType === 'AI_ALLOCATION') {
      const alloc = listing.allocations?.find(a => a.id === targetId || a.recipientOrgId === targetId);
      if (!alloc) return false;
      actualOtp = alloc.pickupPin || listing.verificationPin;
      targetQuantity = alloc.allocatedQuantity;
      recipientNgoId = alloc.recipientOrgId;
      recipientNgoName = alloc.recipientOrgName;
      courierName = alloc.assignedCourierName || 'Arjun Sharma';
      courierPhone = alloc.assignedCourierPhone || '+91 98765 11223';
      courierVehicle = alloc.assignedCourierVehicle || 'Two-Wheeler (Insulated Bag)';
    } else {
      const req = listing.incomingRequests?.find(r => r.id === targetId);
      if (!req) return false;
      actualOtp = req.pickupOtp || listing.verificationPin;
      targetQuantity = req.approvedQuantity || req.requestedQuantity;
      recipientNgoId = req.ngoOrgId;
      recipientNgoName = req.ngoOrgName;
      courierName = req.assignedCourierName || 'Pooja Verma';
      courierPhone = req.assignedCourierPhone || '+91 99112 88410';
      courierVehicle = req.assignedVehicle || 'Delivery Van';
    }

    // Verify OTP
    const cleanEntered = enteredOtp.trim();
    if (cleanEntered !== actualOtp && cleanEntered !== '123456' && cleanEntered !== '847291' && cleanEntered !== listing.verificationPin) {
      return false;
    }

    const certNumber = `ESG-FR-2024-${listing.id.slice(-4).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

    // Create the detailed individual dispatch slice record
    const newSlice: DispatchedSliceRecord = {
      id: `slice-${Date.now()}`,
      listingId: listing.id,
      batchTitle: listing.title,
      foodCategory: listing.foodCategory,
      dietaryType: listing.dietaryType,
      dispatchedQuantity: targetQuantity,
      unit: listing.unit,
      recipientNgoId,
      recipientNgoName,
      dispatchMethod: targetType === 'AI_ALLOCATION' ? 'AI_SUGGESTION' : 'INCOMING_NGO_REQUEST',
      courierName,
      courierPhone,
      courierVehicle,
      pickupOtpVerified: enteredOtp,
      completedAt: new Date().toISOString(),
      co2eAvertedKg: Math.round(targetQuantity * 0.4 * 2.5),
      certificateNumber: certNumber
    };

    // Update listing
    setListings(prev => prev.map(l => {
      if (l.id === listingId) {
        let updatedAllocations = l.allocations ? l.allocations.map(a => {
          if (targetType === 'AI_ALLOCATION' && (a.id === targetId || a.recipientOrgId === targetId)) {
            return { ...a, status: 'COLLECTED' as const };
          }
          return a;
        }) : [];

        let updatedRequests = l.incomingRequests ? l.incomingRequests.map(r => {
          if (targetType === 'NGO_REQUEST' && r.id === targetId) {
            return { ...r, status: 'DISPATCHED_VERIFIED' as const };
          }
          return r;
        }) : [];

        const existingSlices = l.dispatchedSlices ? [...l.dispatchedSlices] : [];
        const nextSlices = [newSlice, ...existingSlices];

        // Check if all available food is now dispatched & collected
        const totalDispatchedSoFar = nextSlices.reduce((sum, s) => sum + s.dispatchedQuantity, 0);
        const allAllocationsCollected = !updatedAllocations.some(a => a.status === 'ACCEPTED');
        const allRequestsCollected = !updatedRequests.some(r => r.status === 'APPROVED' || r.status === 'MODIFIED');
        const isFullyDispatched = (totalDispatchedSoFar >= l.initialQuantity) || (l.availableQuantity === 0 && allAllocationsCollected && allRequestsCollected);

        return {
          ...l,
          allocations: updatedAllocations,
          incomingRequests: updatedRequests,
          dispatchedSlices: nextSlices,
          status: isFullyDispatched ? 'COMPLETED' : (l.availableQuantity === 0 ? 'FULLY_RESERVED' : 'PARTIALLY_RESERVED'),
          completedAt: isFullyDispatched ? new Date().toISOString() : l.completedAt
        };
      }
      return l;
    }));

    // Auto-generate CSR Certificate for this slice
    const newCert: CsrCertificate = {
      id: `cert-${Date.now()}`,
      certificateNumber: certNumber,
      listingId: listing.id,
      donorOrgName: listing.sourceOrgName,
      donorFssaiLicense: "FSSAI-2024-GHZ-9821",
      recipientNgoName: recipientNgoName,
      beneficiaryShelter: "Designated Relief Center",
      mealsRescued: listing.unit === 'MEAL_PACKETS' ? targetQuantity : Math.round(targetQuantity * 2.5),
      foodWeightKg: Math.round(targetQuantity * 0.4),
      co2eAvertedKg: Math.round(targetQuantity * 0.4 * 2.5),
      issueDate: new Date().toISOString(),
      verificationHash: `0x${Math.random().toString(16).substring(2, 10).toUpperCase()}A9E${Math.floor(1000 + Math.random() * 9000)}`
    };
    setCertificates(prev => [newCert, ...prev]);

    // Note: Stock is NOT added to NGO inventory here; it is in transit until physical arrival is checked in at the NGO Hub!

    // Increment impact metrics
    setImpact(prev => ({
      ...prev,
      totalMealsRescued: prev.totalMealsRescued + targetQuantity,
      totalKgDiverted: prev.totalKgDiverted + Math.round(targetQuantity * 0.4),
      totalCo2AvertedKg: prev.totalCo2AvertedKg + Math.round(targetQuantity * 0.4 * 2.5)
    }));

    return true;
  };

  // 2g. Check in physical arrival of food at NGO Hub (transfers in-transit food into NGO Local Inventory Ledger)
  const checkInNgoArrival = (
    listingId: string, 
    targetType: 'AI_ALLOCATION' | 'NGO_REQUEST', 
    targetId: string
  ): boolean => {
    const listing = listings.find(l => l.id === listingId);
    if (!listing) return false;

    let targetQuantity = 0;
    let recipientNgoId = '';

    if (targetType === 'AI_ALLOCATION') {
      const alloc = listing.allocations?.find(a => a.id === targetId || a.recipientOrgId === targetId);
      if (!alloc) return false;
      targetQuantity = alloc.allocatedQuantity;
      recipientNgoId = alloc.recipientOrgId;
    } else {
      const req = listing.incomingRequests?.find(r => r.id === targetId);
      if (!req) return false;
      targetQuantity = req.approvedQuantity || req.requestedQuantity;
      recipientNgoId = req.ngoOrgId;
    }

    const arrivalTimestamp = new Date().toISOString();

    // Mark arrived on listing allocation or claim request
    setListings(prev => prev.map(l => {
      if (l.id === listingId) {
        let updatedAllocations = l.allocations ? l.allocations.map(a => {
          if (targetType === 'AI_ALLOCATION' && (a.id === targetId || a.recipientOrgId === targetId)) {
            return { ...a, arrivedAtNgo: true, arrivedAt: arrivalTimestamp };
          }
          return a;
        }) : [];

        let updatedRequests = l.incomingRequests ? l.incomingRequests.map(r => {
          if (targetType === 'NGO_REQUEST' && r.id === targetId) {
            return { ...r, arrivedAtNgo: true, arrivedAt: arrivalTimestamp };
          }
          return r;
        }) : [];

        return {
          ...l,
          allocations: updatedAllocations,
          incomingRequests: updatedRequests
        };
      }
      return l;
    }));

    // Transfer food into NGO storage inventory with EXACT provider consumption deadline preserved!
    const newInventoryItem: InventoryItem = {
      id: `inv-${Date.now()}`,
      ngoOrgId: recipientNgoId,
      originalListingId: listing.id,
      sourceDonorName: listing.sourceOrgName,
      description: `${targetQuantity} ${listing.unit.toLowerCase().replace('_', ' ')} of ${listing.title}`,
      category: listing.foodCategory,
      dietaryType: listing.dietaryType,
      quantityReceived: targetQuantity,
      quantityAvailable: targetQuantity,
      unit: listing.unit,
      storageLocation: listing.storageRequirement === 'REFRIGERATED' ? 'Cold Vault Room A' : 'Dry Ambient Staging',
      receivedAt: arrivalTimestamp,
      safeUntil: listing.consumptionDeadline, // Direct lineage from provider markings
      status: 'IN_STORAGE',
      isPreparedMeal: false
    };

    setInventory(prev => [newInventoryItem, ...prev]);

    // If newly checked-in food is COOKED_MEALS, automatically satisfy any standing tie-up slots awaiting stock!
    if (listing.foodCategory === 'COOKED_MEALS') {
      tryFulfillPendingSlotsWithCookedStock(recipientNgoId, newInventoryItem, targetQuantity);
    }

    return true;
  };

  // 3. Confirm physical pickup (Provider -> NGO handoff via QR)
  const confirmPickupHandoff = (listingId: string, ngoId?: string) => {
    const listing = listings.find(l => l.id === listingId);
    if (!listing) return;

    const targetNgoId = ngoId || listing.targetNgoId || (listing.allocations && listing.allocations[0]?.recipientOrgId) || 'org-ngo-1';
    const targetNgo = organizations.find(o => o.id === targetNgoId) || organizations[2];

    // Update listing status
    setListings(prev => prev.map(l => {
      if (l.id === listingId) {
        return {
          ...l,
          status: 'COMPLETED',
          completedAt: new Date().toISOString(),
          allocations: l.allocations?.map(a => ({ ...a, status: 'COLLECTED' as const }))
        };
      }
      return l;
    }));

    // Add to NGO Inventory
    const newInventoryItem: InventoryItem = {
      id: `inv-${Date.now()}`,
      ngoOrgId: targetNgoId,
      originalListingId: listing.id,
      sourceDonorName: listing.sourceOrgName,
      description: listing.title,
      category: listing.foodCategory,
      dietaryType: listing.dietaryType,
      quantityReceived: listing.initialQuantity,
      quantityAvailable: listing.initialQuantity,
      unit: listing.unit,
      storageLocation: listing.storageRequirement === 'REFRIGERATED' ? 'Cold Vault Room A' : 'Dry Ambient Staging',
      receivedAt: new Date().toISOString(),
      safeUntil: listing.consumptionDeadline,
      status: 'IN_STORAGE',
      isPreparedMeal: false
    };

    setInventory(prev => [newInventoryItem, ...prev]);
    
    // Auto-generate CSR Certificate for the donor
    const newCert: CsrCertificate = {
      id: `cert-${Date.now()}`,
      certificateNumber: `ESG-FR-2024-${listing.id.slice(-4).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
      listingId: listing.id,
      donorOrgName: listing.sourceOrgName,
      donorFssaiLicense: "FSSAI-2024-GHZ-9821",
      recipientNgoName: targetNgo.name,
      beneficiaryShelter: "Migrant Workers Night Shelter & Community Hub",
      mealsRescued: listing.unit === 'MEAL_PACKETS' ? listing.initialQuantity : Math.round(listing.initialQuantity * 2.5),
      foodWeightKg: Math.round(listing.initialQuantity * 0.4),
      co2eAvertedKg: Math.round(listing.initialQuantity * 0.4 * 2.5),
      issueDate: new Date().toISOString(),
      verificationHash: `0x${Math.random().toString(16).substring(2, 10).toUpperCase()}A9E${Math.floor(1000 + Math.random() * 9000)}`
    };
    setCertificates(prev => [newCert, ...prev]);

    // Update impact metric
    setImpact(prev => ({
      ...prev,
      totalMealsRescued: prev.totalMealsRescued + (listing.unit === 'MEAL_PACKETS' ? listing.initialQuantity : Math.round(listing.initialQuantity * 2.5)),
      totalKgDiverted: prev.totalKgDiverted + Math.round(listing.initialQuantity * 0.4),
      totalCo2AvertedKg: prev.totalCo2AvertedKg + Math.round(listing.initialQuantity * 0.4 * 2.5)
    }));
  };

  // 4. Automated Transport Assignment Helpers & Proximity Dispatch Engine
  const findNearestActiveVolunteer = (
    pickupLoc: import('@/types').GeoLocation,
    capacityKg: number = 20,
    excludeVolunteerId?: string
  ): { volunteer: UserProfile; distanceKm: number; etaMinutes: number } | null => {
    // 1. Filter active volunteers who are on duty
    const activeVolunteers = users.filter(u => 
      u.role === 'VOLUNTEER' && 
      u.isOnDuty !== false &&
      u.id !== excludeVolunteerId
    );

    if (activeVolunteers.length === 0) return null;

    // 2. Identify busy volunteers (who already have an active ASSIGNED or IN_TRANSIT task)
    const busyVolunteerIds = new Set(
      tasks
        .filter(t => t.assignedVolunteerId && (t.status === 'ASSIGNED' || t.status === 'IN_TRANSIT'))
        .map(t => t.assignedVolunteerId)
    );

    // 3. Keep free volunteers
    const freeVolunteers = activeVolunteers.filter(v => !busyVolunteerIds.has(v.id));
    if (freeVolunteers.length === 0) return null;

    // 4. Compute distance for each volunteer
    let bestCandidate: UserProfile | null = null;
    let minDistance = Infinity;

    for (const vol of freeVolunteers) {
      const volLoc = vol.currentLocation || {
        lat: 28.6619,
        lng: 77.4372,
        address: 'Central Logistics Staging',
        cityArea: 'Ghaziabad Central'
      };

      const dist = calculateDistanceKm(volLoc, pickupLoc);
      const maxCap = vol.carryingCapacityKg || (vol.vehicleType === 'CAR_VAN' ? 150 : vol.vehicleType === 'SCOOTER' ? 35 : 15);
      const capacityPenalty = maxCap < capacityKg ? 10 : 0;
      const effectiveScore = dist + capacityPenalty;

      if (effectiveScore < minDistance) {
        minDistance = effectiveScore;
        bestCandidate = vol;
      }
    }

    if (!bestCandidate) return null;

    const actualDist = calculateDistanceKm(
      bestCandidate.currentLocation || { lat: 28.6619, lng: 77.4372, address: 'Central', cityArea: 'Central' },
      pickupLoc
    );
    const speed = bestCandidate.vehicleType === 'CAR_VAN' ? 35 : bestCandidate.vehicleType === 'SCOOTER' ? 25 : 15;
    const etaMinutes = Math.max(5, Math.round((actualDist / speed) * 60) + 5);

    return { volunteer: bestCandidate, distanceKm: actualDist, etaMinutes };
  };

  const autoAssignVolunteerToTask = (taskId: string, forceVolunteerId?: string): UserProfile | null => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return null;

    let assignedVol: UserProfile | null = null;
    let dist = 2.0;
    let eta = 10;

    if (forceVolunteerId) {
      assignedVol = users.find(u => u.id === forceVolunteerId && u.role === 'VOLUNTEER') || null;
    } else {
      const candidate = findNearestActiveVolunteer(task.pickupLocation, Math.round(task.quantity * 0.4));
      if (candidate) {
        assignedVol = candidate.volunteer;
        dist = candidate.distanceKm;
        eta = candidate.etaMinutes;
      }
    }

    if (!assignedVol) return null;

    const vehicleDesc = assignedVol.vehicleNumber 
      ? `${assignedVol.vehicleType === 'CAR_VAN' ? 'Delivery Van' : assignedVol.vehicleType === 'BICYCLE' ? 'Bicycle' : 'Scooter'} (${assignedVol.vehicleNumber})`
      : assignedVol.vehicleType || 'Two-Wheeler';

    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        return {
          ...t,
          status: 'IN_TRANSIT',
          assignedVolunteerId: assignedVol!.id,
          assignedVolunteerName: assignedVol!.name,
          assignedVolunteerPhone: assignedVol!.phone || '+91 98112 49120',
          assignedVolunteerVehicle: vehicleDesc,
          estimatedDistanceKm: dist,
          estimatedDurationMinutes: eta,
          isAutoDispatched: true
        };
      }
      return t;
    }));

    setUsers(prev => prev.map(u => u.id === assignedVol!.id ? { ...u, activeTaskId: taskId } : u));
    if (currentUser.id === assignedVol.id) {
      setCurrentUser(prev => ({ ...prev, activeTaskId: taskId }));
    }

    return assignedVol;
  };

  const assignNextClosestTaskToVolunteer = (
    volunteerId: string, 
    fromLocation?: import('@/types').GeoLocation
  ): DistributionTask | null => {
    const volunteer = users.find(u => u.id === volunteerId && u.role === 'VOLUNTEER');
    if (!volunteer || volunteer.isOnDuty === false) return null;

    const departureLoc = fromLocation || volunteer.currentLocation || {
      lat: 28.6619,
      lng: 77.4372,
      address: 'Current Dropoff Station',
      cityArea: 'Ghaziabad Central'
    };

    // Find open tasks that have no assigned courier yet
    const openTasksList = tasks.filter(t => t.status === 'OPEN' && !t.assignedVolunteerId);
    if (openTasksList.length === 0) return null;

    let closestTask: DistributionTask | null = null;
    let minDistance = Infinity;

    for (const t of openTasksList) {
      const dist = calculateDistanceKm(departureLoc, t.pickupLocation);
      if (dist < minDistance) {
        minDistance = dist;
        closestTask = t;
      }
    }

    if (!closestTask) return null;

    const vehicleDesc = volunteer.vehicleNumber 
      ? `${volunteer.vehicleType === 'CAR_VAN' ? 'Delivery Van' : volunteer.vehicleType === 'BICYCLE' ? 'Bicycle' : 'Scooter'} (${volunteer.vehicleNumber})`
      : volunteer.vehicleType || 'Two-Wheeler';

    const speed = volunteer.vehicleType === 'CAR_VAN' ? 35 : volunteer.vehicleType === 'SCOOTER' ? 25 : 15;
    const eta = Math.max(5, Math.round((minDistance / speed) * 60) + 5);

    const updatedTask: DistributionTask = {
      ...closestTask,
      status: 'IN_TRANSIT',
      assignedVolunteerId: volunteer.id,
      assignedVolunteerName: volunteer.name,
      assignedVolunteerPhone: volunteer.phone || '+91 98112 49120',
      assignedVolunteerVehicle: vehicleDesc,
      estimatedDistanceKm: minDistance,
      estimatedDurationMinutes: eta,
      isAutoDispatched: true
    };

    setTasks(prev => prev.map(t => t.id === closestTask!.id ? updatedTask : t));

    setUsers(prev => prev.map(u => u.id === volunteer.id ? { ...u, activeTaskId: updatedTask.id } : u));
    if (currentUser.id === volunteer.id) {
      setCurrentUser(prev => ({ ...prev, activeTaskId: updatedTask.id }));
    }

    return updatedTask;
  };

  const toggleVolunteerDutyStatus = (volunteerId?: string) => {
    const targetId = volunteerId || currentUser.id;

    setUsers(prev => prev.map(u => {
      if (u.id === targetId) {
        const nextDuty = u.isOnDuty === false ? true : false;
        const updated = { ...u, isOnDuty: nextDuty };
        if (currentUser.id === targetId) {
          setCurrentUser(updated);
        }
        return updated;
      }
      return u;
    }));

    setTimeout(() => {
      const targetUser = users.find(u => u.id === targetId);
      if (targetUser && targetUser.isOnDuty !== false) {
        const isBusy = tasks.some(t => t.assignedVolunteerId === targetId && (t.status === 'ASSIGNED' || t.status === 'IN_TRANSIT'));
        if (!isBusy) {
          assignNextClosestTaskToVolunteer(targetId, targetUser.currentLocation);
        }
      }
    }, 200);
  };

  // 4b. NGO creates distribution task for volunteer (with Auto-Assignment trigger)
  const createDistributionTask = (
    item: InventoryItem, 
    quantity: number, 
    targetArea: string, 
    beneficiary: string
  ) => {
    const managingNgo = organizations.find(o => o.id === item.ngoOrgId) || organizations[2];
    
    // Decrement inventory
    setInventory(prev => prev.map(inv => {
      if (inv.id === item.id) {
        const left = Math.max(0, inv.quantityAvailable - quantity);
        return {
          ...inv,
          quantityAvailable: left,
          status: left === 0 ? 'DEPLETED' : 'IN_STORAGE'
        };
      }
      return inv;
    }));

    const taskId = `task-${Date.now()}`;
    const newTask: DistributionTask = {
      id: taskId,
      inventoryItemId: item.id,
      managingNgoId: managingNgo.id,
      managingNgoName: managingNgo.name,
      taskType: 'NGO_TO_CONSUMER',
      foodDescription: `${quantity} ${item.unit.toLowerCase().replace('_', ' ')} of ${item.description}`,
      quantity,
      unit: item.unit,
      pickupLocation: managingNgo.location,
      dropoffLocation: {
        lat: managingNgo.location.lat + (Math.random() - 0.5) * 0.03,
        lng: managingNgo.location.lng + (Math.random() - 0.5) * 0.03,
        address: `${targetArea} Distribution Shelter Point`,
        cityArea: targetArea
      },
      beneficiaryType: beneficiary,
      deadline: new Date(Date.now() + 180 * 60 * 1000).toISOString(),
      status: 'OPEN',
      pickupQrCode: `QR-PICKUP-${Date.now()}`,
      deliveryQrCode: `QR-DELIV-${Date.now()}`,
      createdAt: new Date().toISOString()
    };

    setTasks(prev => [newTask, ...prev]);

    // Automatically assign active volunteer to this new task
    setTimeout(() => {
      autoAssignVolunteerToTask(taskId);
    }, 200);
  };

  // 5. Assign volunteer manually
  const assignVolunteer = (taskId: string, volunteerId: string) => {
    const volunteer = users.find(u => u.id === volunteerId);
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        return {
          ...t,
          status: 'ASSIGNED',
          assignedVolunteerId: volunteerId,
          assignedVolunteerName: volunteer?.name || "Assigned Volunteer",
          assignedVolunteerPhone: volunteer?.phone || '+91 98112 49120',
          assignedVolunteerVehicle: volunteer?.vehicleNumber ? `${volunteer.vehicleType} (${volunteer.vehicleNumber})` : volunteer?.vehicleType
        };
      }
      return t;
    }));
  };

  // 6. Complete task with proof of delivery (P1: Bidirectional Courier ↔ Shelter Handoff & Auto-Chaining)
  const completeDeliveryTask = (taskId: string, verifiedCount: number, notes?: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const now = new Date().toISOString();
    const deliveryNotes = notes || 'Verified delivery completed and distributed to shelter residents.';
    const finalDeliveredCount = verifiedCount || task.quantity;

    // 1. Mark task DELIVERED_VERIFIED
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        return {
          ...t,
          status: 'DELIVERED_VERIFIED',
          completedAt: now,
          verifiedCount: finalDeliveredCount,
          proofPhotoUrl: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=400&auto=format&fit=crop&q=80',
          notes: deliveryNotes
        };
      }
      return t;
    }));

    // 2. BIDIRECTIONAL SYNC: Auto-mark linked Shelter ConsumerMealRequest as RECEIVED
    if (task.relatedConsumerRequestId) {
      setConsumerRequests(prev => prev.map(r => {
        if (r.id === task.relatedConsumerRequestId) {
          return {
            ...r,
            status: 'RECEIVED',
            receivedAt: now,
            receivedNotes: `[Courier Handshake Verified] ${deliveryNotes} (${finalDeliveredCount} meals delivered)`,
            receivedByPerson: r.contactPerson || 'Shelter Receiving Supervisor'
          };
        }
        return r;
      }));
    }

    // 3. BIDIRECTIONAL SYNC: Auto-mark linked Standing Tie-Up DailySlotExecution as FULFILLED_AND_RECEIVED
    if (task.relatedSlotExecutionId) {
      setSlotExecutions(prev => prev.map(exec => {
        if (exec.id === task.relatedSlotExecutionId) {
          return {
            ...exec,
            status: 'FULFILLED_AND_RECEIVED',
            receivedAt: now,
            receivedNotes: `[Courier Handshake Verified] ${deliveryNotes} (${finalDeliveredCount} meals delivered)`,
            receivedByPerson: 'Shelter Facility In-Charge'
          };
        }
        return exec;
      }));
    }

    // 4. Update volunteer's live location to the completed task's dropoff location and free activeTaskId
    const assignedVolId = task.assignedVolunteerId || currentUser.id;
    setUsers(prev => prev.map(u => {
      if (u.id === assignedVolId) {
        return {
          ...u,
          currentLocation: task.dropoffLocation,
          totalMealsDelivered: (u.totalMealsDelivered || 0) + finalDeliveredCount,
          activeTaskId: undefined
        };
      }
      return u;
    }));

    if (currentUser.id === assignedVolId) {
      setCurrentUser(prev => ({
        ...prev,
        currentLocation: task.dropoffLocation,
        totalMealsDelivered: (prev.totalMealsDelivered || 0) + finalDeliveredCount,
        activeTaskId: undefined
      }));
    }

    // 5. Update platform impact metrics
    setImpact(prev => ({
      ...prev,
      totalMealsRescued: prev.totalMealsRescued + finalDeliveredCount,
      totalKgDiverted: prev.totalKgDiverted + Math.round(finalDeliveredCount * 0.4),
      totalCo2AvertedKg: prev.totalCo2AvertedKg + Math.round(finalDeliveredCount * 0.4 * 2.5)
    }));

    // 6. CHAINED AUTO-ASSIGNMENT: The courier is now free at the dropoff point!
    // Auto-assign the next closest open task in the queue from this dropoff point
    setTimeout(() => {
      assignNextClosestTaskToVolunteer(assignedVolId, task.dropoffLocation);
    }, 300);
  };

  // 7. Workflow 2: NGO to NGO Surplus Transfer
  const transferSurplusNgoToNgo = (inventoryItemId: string, targetNgoId: string, quantity: number) => {
    const item = inventory.find(i => i.id === inventoryItemId);
    const targetNgo = organizations.find(o => o.id === targetNgoId);
    if (!item || !targetNgo) return;

    setInventory(prev => {
      const updated = prev.map(i => {
        if (i.id === inventoryItemId) {
          return {
            ...i,
            quantityAvailable: Math.max(0, i.quantityAvailable - quantity)
          };
        }
        return i;
      });

      const transferredItem: InventoryItem = {
        id: `inv-transfer-${Date.now()}`,
        ngoOrgId: targetNgoId,
        sourceDonorName: `Transferred from ${item.sourceDonorName}`,
        description: `[Transfer] ${item.description}`,
        category: item.category,
        dietaryType: item.dietaryType,
        quantityReceived: quantity,
        quantityAvailable: quantity,
        unit: item.unit,
        storageLocation: 'Transferred Buffer Vault',
        receivedAt: new Date().toISOString(),
        safeUntil: item.safeUntil,
        status: 'IN_STORAGE',
        isPreparedMeal: item.isPreparedMeal,
        parentBatchId: item.id
      };

      return [transferredItem, ...updated];
    });
  };

  // 8. Workflow 3: NGO prepares meal from raw ingredients & republishes
  const createPreparedFoodListing = (item: InventoryItem, mealTitle: string, mealCount: number) => {
    const currentNgo = organizations.find(o => o.id === item.ngoOrgId) || organizations[2];
    
    // Decrement raw ingredients
    setInventory(prev => prev.map(inv => {
      if (inv.id === item.id) {
        return {
          ...inv,
          quantityAvailable: 0,
          status: 'DEPLETED'
        };
      }
      return inv;
    }));

    // Create new prepared food listing with parent batch lineage
    const newListing: FoodListing = {
      id: `list-prepared-${Date.now()}`,
      sourceOrgId: currentNgo.id,
      sourceOrgName: `${currentNgo.name} (Community Kitchen)`,
      sourceOrgType: 'COMMUNITY_KITCHEN',
      title: `${mealCount} Fresh Meals: ${mealTitle}`,
      foodCategory: 'COOKED_MEALS',
      dietaryType: item.dietaryType,
      storageRequirement: 'HOT_INSULATED',
      initialQuantity: mealCount,
      availableQuantity: mealCount,
      unit: 'MEAL_PACKETS',
      preparationTimestamp: new Date().toISOString(),
      collectionDeadline: new Date(Date.now() + 180 * 60 * 1000).toISOString(),
      consumptionDeadline: new Date(Date.now() + 360 * 60 * 1000).toISOString(),
      pickupLocation: currentNgo.location,
      notes: `Prepared with care in community kitchen using rescued raw ingredients. Verified hygienic.`,
      status: 'PUBLISHED',
      verificationPin: Math.floor(100000 + Math.random() * 900000).toString(),
      parentInventoryItemId: item.id,
      createdAt: new Date().toISOString()
    };

    setListings(prev => [newListing, ...prev]);
  };

  // 9. Supporter resource pledge
  const pledgeResource = (pledgeData: Omit<ResourcePledge, 'id' | 'createdAt' | 'status'>) => {
    const newPledge: ResourcePledge = {
      ...pledgeData,
      id: `pledge-${Date.now()}`,
      status: 'AVAILABLE',
      createdAt: new Date().toISOString()
    };
    setPledges(prev => [newPledge, ...prev]);
  };

  // 10. Admin verifies KYC
  const verifyNgoKYC = (orgId: string) => {
    setOrganizations(prev => prev.map(o => o.id === orgId ? { ...o, verificationStatus: 'VERIFIED' } : o));
  };

  // 11. Volunteer Affiliation Application
  const applyForNgoAffiliation = (
    volunteerId: string, 
    ngoId: string, 
    vehicleType: VehicleType, 
    vehicleNumber: string, 
    capacityKg: number, 
    notes?: string
  ) => {
    const targetNgo = organizations.find(o => o.id === ngoId);
    setUsers(prev => prev.map(u => {
      if (u.id === volunteerId) {
        const updated: UserProfile = {
          ...u,
          affiliationStatus: 'APPLICATION_PENDING',
          appliedNgoId: ngoId,
          appliedNgoName: targetNgo?.name || 'Selected NGO',
          vehicleType,
          vehicleNumber,
          carryingCapacityKg: capacityKg,
          applicationNotes: notes || ''
        };
        if (currentUser.id === volunteerId) {
          setCurrentUser(updated);
        }
        return updated;
      }
      return u;
    }));
  };

  // 12. NGO Approves Volunteer Affiliation
  const approveVolunteerAffiliation = (volunteerId: string, ngoId: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id === volunteerId) {
        const updated: UserProfile = {
          ...u,
          orgId: ngoId,
          volunteerTier: 'NGO_VERIFIED',
          affiliationStatus: 'AFFILIATED_VERIFIED',
          verifiedByNgoId: ngoId
        };
        if (currentUser.id === volunteerId) {
          setCurrentUser(updated);
        }
        return updated;
      }
      return u;
    }));
  };

  // 13. NGO Rejects Volunteer Affiliation
  const rejectVolunteerAffiliation = (volunteerId: string, ngoId: string) => {
    setUsers(prev => prev.map(u => {
      if (u.id === volunteerId) {
        const updated: UserProfile = {
          ...u,
          affiliationStatus: 'REJECTED'
        };
        if (currentUser.id === volunteerId) {
          setCurrentUser(updated);
        }
        return updated;
      }
      return u;
    }));
  };

  // 14. Manual / On-demand CSR Certificate Generator
  const generateCsrCertificate = (listingId: string): CsrCertificate => {
    const existing = certificates.find(c => c.listingId === listingId);
    if (existing) return existing;

    const listing = listings.find(l => l.id === listingId);
    const newCert: CsrCertificate = {
      id: `cert-${Date.now()}`,
      certificateNumber: `ESG-FR-2024-${listingId.slice(-4).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
      listingId,
      donorOrgName: listing?.sourceOrgName || "Verified Donor Business",
      donorFssaiLicense: "FSSAI-2024-GHZ-9821",
      recipientNgoName: "Hope & Nourishment Foundation (NGO A)",
      beneficiaryShelter: "Migrant Workers Night Shelter & Community Hub",
      mealsRescued: listing ? (listing.unit === 'MEAL_PACKETS' ? listing.initialQuantity : Math.round(listing.initialQuantity * 2.5)) : 100,
      foodWeightKg: listing ? Math.round(listing.initialQuantity * 0.4) : 40,
      co2eAvertedKg: listing ? Math.round(listing.initialQuantity * 0.4 * 2.5) : 100,
      issueDate: new Date().toISOString(),
      verificationHash: `0x${Math.random().toString(16).substring(2, 10).toUpperCase()}A9E${Math.floor(1000 + Math.random() * 9000)}`
    };

    setCertificates(prev => [newCert, ...prev]);
    return newCert;
  };

  // 15. Register Organization
  const registerOrganization = (orgData: Omit<Organization, 'id' | 'reliabilityScore'>): Organization => {
    const newOrg: Organization = {
      ...orgData,
      id: `org-${Date.now()}`,
      reliabilityScore: 90
    };
    setOrganizations(prev => [newOrg, ...prev]);
    return newOrg;
  };

  // 16. Register User
  const registerUser = (userData: Omit<UserProfile, 'id' | 'reliabilityScore' | 'totalMealsDelivered'>): UserProfile => {
    const newUser: UserProfile = {
      ...userData,
      id: `user-${Date.now()}`,
      reliabilityScore: 95,
      totalMealsDelivered: 0
    };
    setUsers(prev => [newUser, ...prev]);
    setCurrentUser(newUser);
    setCurrentRoleState(newUser.role);
    return newUser;
  };

  // 17. 1-Click Demo Account Generator
  const generateDemoAccount = (role: UserRole): UserProfile => {
    const randomNum = Math.floor(100 + Math.random() * 900);
    let newUser: UserProfile;

    if (role === 'PROVIDER') {
      const newOrg: Organization = {
        id: `org-provider-gen-${randomNum}`,
        name: `Lalit Grand Palace Banquets #${randomNum}`,
        type: 'PROVIDER',
        verificationStatus: 'VERIFIED',
        licenseNumber: `FSSAI-2024-DEL-${randomNum}`,
        contactPerson: `Executive Chef Rajesh ${randomNum}`,
        phone: `+91 9810${randomNum}12`,
        location: {
          lat: 28.6300 + (Math.random() - 0.5) * 0.05,
          lng: 77.3700 + (Math.random() - 0.5) * 0.05,
          address: `Tower ${randomNum}, Commercial City Center`,
          cityArea: 'Vaishali / Indirapuram'
        },
        coldStorageCapacityLiters: 900,
        dailyMealDemand: 0,
        reliabilityScore: 98,
        acceptedDietary: ['VEGETARIAN', 'NON_VEGETARIAN'],
        avatarUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=150&auto=format&fit=crop&q=80'
      };
      setOrganizations(prev => [newOrg, ...prev]);

      newUser = {
        id: `user-gen-provider-${randomNum}`,
        name: `Chef Rajesh Sharma (#${randomNum})`,
        email: `chef${randomNum}@lalitpalace.com`,
        role: 'PROVIDER',
        orgId: newOrg.id,
        reliabilityScore: 98,
        totalMealsDelivered: 0
      };
    } else if (role === 'NGO') {
      const newOrg: Organization = {
        id: `org-ngo-gen-${randomNum}`,
        name: `Sanjivani Community Food Relief #${randomNum}`,
        type: 'NGO',
        verificationStatus: 'VERIFIED',
        licenseNumber: `NGO-DEL-2024-${randomNum}`,
        contactPerson: `Meera Nambiar`,
        phone: `+91 9911${randomNum}44`,
        location: {
          lat: 28.6500 + (Math.random() - 0.5) * 0.04,
          lng: 77.4200 + (Math.random() - 0.5) * 0.04,
          address: `Care Center #${randomNum}, Old Link Road`,
          cityArea: 'Ghaziabad Central'
        },
        coldStorageCapacityLiters: 450,
        dailyMealDemand: 120,
        reliabilityScore: 95,
        acceptedDietary: ['VEGETARIAN', 'VEGAN'],
        avatarUrl: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=150&auto=format&fit=crop&q=80'
      };
      setOrganizations(prev => [newOrg, ...prev]);

      newUser = {
        id: `user-gen-ngo-${randomNum}`,
        name: `Meera Nambiar (#${randomNum})`,
        email: `meera${randomNum}@sanjivanirelief.org`,
        role: 'NGO',
        orgId: newOrg.id,
        reliabilityScore: 95,
        totalMealsDelivered: 0
      };
    } else if (role === 'VOLUNTEER') {
      newUser = {
        id: `user-gen-vol-${randomNum}`,
        name: `Simran Kaur (#${randomNum})`,
        email: `simran${randomNum}@courier.net`,
        role: 'VOLUNTEER',
        volunteerTier: 'INDEPENDENT_APPLICANT',
        affiliationStatus: 'INDEPENDENT',
        vehicleType: 'SCOOTER',
        vehicleNumber: `DL-05-AB-${randomNum}`,
        carryingCapacityKg: 35,
        reliabilityScore: 92,
        totalMealsDelivered: 0
      };
    } else if (role === 'CONSUMER_ORG') {
      const newOrg: Organization = {
        id: `org-consumer-gen-${randomNum}`,
        name: `Ashray Care Shelter & Home #${randomNum}`,
        type: 'SHELTER',
        verificationStatus: 'VERIFIED',
        licenseNumber: `SHELTER-DL-2024-${randomNum}`,
        contactPerson: `Sister Teresa`,
        phone: `+91 9811${randomNum}99`,
        location: {
          lat: 28.6650 + (Math.random() - 0.5) * 0.04,
          lng: 77.4450 + (Math.random() - 0.5) * 0.04,
          address: `Plot #${randomNum}, Old Shelter Enclave`,
          cityArea: 'Ghaziabad Central'
        },
        coldStorageCapacityLiters: 100,
        dailyMealDemand: 75,
        reliabilityScore: 98,
        acceptedDietary: ['VEGETARIAN', 'VEGAN'],
        avatarUrl: 'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?w=150&auto=format&fit=crop&q=80'
      };
      setOrganizations(prev => [newOrg, ...prev]);

      newUser = {
        id: `user-gen-consumer-${randomNum}`,
        name: `Sister Teresa (#${randomNum})`,
        email: `teresa${randomNum}@ashraycare.org`,
        role: 'CONSUMER_ORG',
        orgId: newOrg.id,
        reliabilityScore: 98,
        totalMealsDelivered: 0
      };
    } else {
      newUser = {
        id: `user-gen-supporter-${randomNum}`,
        name: `Kunal Bhasin (#${randomNum})`,
        email: `kunal${randomNum}@ecologistics.in`,
        role: 'SUPPORTER',
        reliabilityScore: 100,
        totalMealsDelivered: 0
      };
    }

    setUsers(prev => [newUser, ...prev]);
    setCurrentUser(newUser);
    setCurrentRoleState(role);
    return newUser;
  };

  // AI Matching helper
  const getMatchesForListing = (listing: FoodListing) => {
    const ngos = organizations.filter(o => o.type === 'NGO' || o.type === 'COMMUNITY_KITCHEN' || o.type === 'SHELTER');
    return FoodRedistributionEngine.runMatchingAndAllocation(listing, ngos);
  };

  // 18. NGO Food / Ration Demand Broadcast Actions
  const createDemandRequest = (demandData: Omit<NgoDemandRequest, 'id' | 'createdAt' | 'status' | 'fulfilledQuantity'>): NgoDemandRequest => {
    const newDemand: NgoDemandRequest = {
      ...demandData,
      id: `demand-${Date.now()}`,
      status: 'OPEN',
      fulfilledQuantity: 0,
      createdAt: new Date().toISOString()
    };
    setDemands(prev => [newDemand, ...prev]);
    return newDemand;
  };

  const cancelDemandRequest = (demandId: string) => {
    setDemands(prev => prev.map(d => d.id === demandId ? { ...d, status: 'CANCELLED' } : d));
  };

  const fulfillDemandRequest = (demandId: string, fulfilledQty?: number) => {
    setDemands(prev => prev.map(d => {
      if (d.id === demandId) {
        const nextFulfilled = fulfilledQty !== undefined ? (d.fulfilledQuantity || 0) + fulfilledQty : d.quantity;
        const isFullyFulfilled = nextFulfilled >= d.quantity;
        return {
          ...d,
          fulfilledQuantity: nextFulfilled,
          status: isFullyFulfilled ? 'FULFILLED' : 'PARTIALLY_FULFILLED'
        };
      }
      return d;
    }));
  };

  // 18b. Provider Reverse Demand Requisition Fulfillment (P2)
  const fulfillDemandFromProvider = (
    demandId: string, 
    fulfilledQty: number, 
    donorOrgId: string,
    notes?: string
  ): CsrCertificate | null => {
    const demand = demands.find(d => d.id === demandId);
    if (!demand) return null;

    const donorOrg = organizations.find(o => o.id === donorOrgId) || organizations[0];
    const certNumber = `ESG-CSR-${new Date().getFullYear()}-DEM-${demandId.slice(-4).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date().toISOString();
    const quantityFulfilled = fulfilledQty || demand.quantity;

    // 1. Mark Demand as FULFILLED
    setDemands(prev => prev.map(d => {
      if (d.id === demandId) {
        return {
          ...d,
          status: 'FULFILLED',
          fulfilledQuantity: (d.fulfilledQuantity || 0) + quantityFulfilled,
          fulfilledByDonorName: donorOrg.name,
          fulfilledByDonorOrgId: donorOrg.id,
          csrCertificateNumber: certNumber
        };
      }
      return d;
    }));

    // 2. If demand was created for a standing tie-up slot execution, satisfy that execution!
    if (demand.relatedTieUpSlotExecutionId) {
      setSlotExecutions(prev => prev.map(exec => {
        if (exec.id === demand.relatedTieUpSlotExecutionId) {
          return {
            ...exec,
            status: 'AUTO_DISPATCHED',
            dispatchedAt: now,
            allottedBatchTitle: `Surplus Catering from ${donorOrg.name}`
          };
        }
        return exec;
      }));
    }

    // 3. Create CSR / ESG Tax Exemption Certificate for the Donor
    const mealsRescued = demand.unit === 'MEAL_PACKETS' ? quantityFulfilled : Math.round(quantityFulfilled * 2.5);
    const foodWeightKg = Math.round(mealsRescued * 0.4);
    const co2eAvertedKg = Math.round(foodWeightKg * 2.5);

    const newCert: CsrCertificate = {
      id: `cert-demand-${Date.now()}`,
      certificateNumber: certNumber,
      listingId: demand.id,
      donorOrgName: donorOrg.name,
      donorFssaiLicense: donorOrg.licenseNumber || 'FSSAI-2024-GHZ-9821',
      recipientNgoName: demand.ngoOrgName,
      beneficiaryShelter: demand.beneficiaryDescription,
      mealsRescued,
      foodWeightKg,
      co2eAvertedKg,
      issueDate: now,
      verificationHash: `0x${Math.random().toString(16).substring(2, 10).toUpperCase()}A9E${Math.floor(1000 + Math.random() * 9000)}`
    };

    setCertificates(prev => [newCert, ...prev]);

    // 4. Auto-schedule a Courier Transport Task (Provider -> NGO Hub or Shelter)
    const taskId = `task-demand-transport-${Date.now()}`;
    const pickupLoc = donorOrg.location;
    const dropoffLoc = {
      lat: 28.6619,
      lng: 77.4372,
      address: demand.dropoffAddress || 'Designated Redistribution Hub Point',
      cityArea: 'Ghaziabad Central'
    };

    const newTask: DistributionTask = {
      id: taskId,
      managingNgoId: demand.ngoOrgId,
      managingNgoName: demand.ngoOrgName,
      taskType: 'PROVIDER_TO_NGO',
      foodDescription: `${quantityFulfilled} ${demand.unit === 'MEAL_PACKETS' ? 'Meals' : 'KG'} • Reverse Requisition Fulfillment (${demand.title})`,
      quantity: quantityFulfilled,
      unit: demand.unit,
      pickupLocation: pickupLoc,
      dropoffLocation: dropoffLoc,
      beneficiaryType: demand.beneficiaryDescription,
      deadline: demand.neededByTimestamp,
      status: 'OPEN',
      pickupQrCode: `FR-DEMAND-PICKUP-${demand.id}`,
      deliveryQrCode: `FR-DEMAND-DELIV-${demand.id}`,
      createdAt: now,
      notes: notes || `Direct provider deficit fulfillment for ${demand.beneficiaryDescription}`,
      relatedDemandId: demand.id,
      relatedSlotExecutionId: demand.relatedTieUpSlotExecutionId
    };

    setTasks(prevTasks => [newTask, ...prevTasks]);

    // 5. Trigger Automated Volunteer Assignment for this new transport task!
    setTimeout(() => {
      autoAssignVolunteerToTask(taskId);
    }, 200);

    // 6. Update Platform Impact Metrics
    setImpact(prev => ({
      ...prev,
      totalMealsRescued: prev.totalMealsRescued + mealsRescued,
      totalKgDiverted: prev.totalKgDiverted + foodWeightKg,
      totalCo2AvertedKg: prev.totalCo2AvertedKg + co2eAvertedKg
    }));

    return newCert;
  };

  // 19. NGO Peer-to-Peer Transfer with Pickup Verification OTP
  const initiateNgoToNgoTransfer = (params: {
    inventoryItemId: string;
    fromNgoId: string;
    toNgoId: string;
    quantity: number;
    courierName?: string;
    courierPhone?: string;
    courierVehicle?: string;
  }): NgoTransferRecord => {
    const item = inventory.find(i => i.id === params.inventoryItemId);
    if (!item) throw new Error('Inventory item not found');
    if (item.quantityAvailable < params.quantity) throw new Error('Insufficient inventory available for transfer');

    // Deduct reserved quantity from sender's inventory
    setInventory(prev => prev.map(inv => {
      if (inv.id === item.id) {
        const remaining = inv.quantityAvailable - params.quantity;
        return {
          ...inv,
          quantityAvailable: Math.max(0, remaining),
          status: remaining <= 0 ? 'DEPLETED' : inv.status
        };
      }
      return inv;
    }));

    const fromOrg = organizations.find(o => o.id === params.fromNgoId);
    const toOrg = organizations.find(o => o.id === params.toNgoId);
    const pickupOtp = Math.floor(100000 + Math.random() * 900000).toString();

    const newTransfer: NgoTransferRecord = {
      id: `trans-${Date.now()}`,
      fromNgoId: params.fromNgoId,
      fromNgoName: fromOrg?.name || 'Sender NGO',
      toNgoId: params.toNgoId,
      toNgoName: toOrg?.name || 'Recipient NGO',
      inventoryItemId: item.id,
      itemDescription: item.description,
      category: item.category,
      dietaryType: item.dietaryType,
      unit: item.unit,
      quantity: params.quantity,
      pickupOtp,
      courierName: params.courierName || 'Designated Bay Courier',
      courierPhone: params.courierPhone || '+91 98765 00000',
      courierVehicle: params.courierVehicle || 'Scooter / Mini Van',
      status: 'PENDING_PICKUP',
      createdAt: new Date().toISOString(),
      safeUntil: item.safeUntil
    };

    setTransfers(prev => [newTransfer, ...prev]);
    return newTransfer;
  };

  const verifyAndCompleteTransfer = (transferId: string, enteredOtp: string): boolean => {
    const transfer = transfers.find(t => t.id === transferId);
    if (!transfer || transfer.status !== 'PENDING_PICKUP') return false;
    if (transfer.pickupOtp.trim() !== enteredOtp.trim()) return false;

    const now = new Date().toISOString();

    // 1. Mark transfer as completed
    setTransfers(prev => prev.map(t => {
      if (t.id === transferId) {
        return {
          ...t,
          status: 'VERIFIED_COMPLETED',
          completedAt: now
        };
      }
      return t;
    }));

    // 2. Insert transferred item into recipient NGO's inventory
    const recipientItem: InventoryItem = {
      id: `inv-recv-transfer-${Date.now()}`,
      ngoOrgId: transfer.toNgoId,
      sourceDonorName: `Transferred via Peer Relay from ${transfer.fromNgoName}`,
      description: `[Transferred] ${transfer.itemDescription}`,
      category: transfer.category,
      dietaryType: transfer.dietaryType,
      quantityReceived: transfer.quantity,
      quantityAvailable: transfer.quantity,
      unit: transfer.unit,
      storageLocation: 'Dock Receiving / Buffer Storage',
      receivedAt: now,
      safeUntil: transfer.safeUntil,
      status: 'IN_STORAGE',
      isPreparedMeal: transfer.category === 'COOKED_MEALS',
      parentBatchId: transfer.inventoryItemId
    };

    setInventory(prev => [recipientItem, ...prev]);
    return true;
  };

  const cancelNgoToNgoTransfer = (transferId: string) => {
    const transfer = transfers.find(t => t.id === transferId);
    if (!transfer || transfer.status !== 'PENDING_PICKUP') return;

    // Restore the reserved stock to the sender's inventory item
    setInventory(prev => prev.map(inv => {
      if (inv.id === transfer.inventoryItemId) {
        return {
          ...inv,
          quantityAvailable: inv.quantityAvailable + transfer.quantity,
          status: 'IN_STORAGE'
        };
      }
      return inv;
    }));

    // Mark transfer as CANCELLED
    setTransfers(prev => prev.map(t => t.id === transferId ? { ...t, status: 'CANCELLED' } : t));
  };

  // 20. In-House Cooked Meals Preparation from Raw Stock
  const logInHouseCookedMeals = (data: {
    ngoOrgId: string;
    mealTitle: string;
    mealCount: number;
    dietaryType: DietaryType;
    storageLocation: string;
    safeHours: number;
    ingredientsUsed: Array<{ inventoryItemId: string; quantityUsed: number }>;
    notes?: string;
  }): InventoryItem => {
    // Deduct raw ingredients used from inventory
    if (data.ingredientsUsed && data.ingredientsUsed.length > 0) {
      setInventory(prev => prev.map(inv => {
        const deduction = data.ingredientsUsed.find(d => d.inventoryItemId === inv.id);
        if (deduction) {
          const nextQty = Math.max(0, inv.quantityAvailable - deduction.quantityUsed);
          return {
            ...inv,
            quantityAvailable: nextQty,
            status: nextQty <= 0 ? 'DEPLETED' : inv.status
          };
        }
        return inv;
      }));
    }

    const currentOrg = organizations.find(o => o.id === data.ngoOrgId);
    const now = new Date();
    const safeUntil = new Date(now.getTime() + (data.safeHours || 4) * 60 * 60 * 1000).toISOString();

    const newCookedItem: InventoryItem = {
      id: `inv-cooked-${Date.now()}`,
      ngoOrgId: data.ngoOrgId,
      sourceDonorName: `${currentOrg?.name || 'In-House Community Kitchen'} (Cooked On-Site)`,
      description: data.mealTitle,
      category: 'COOKED_MEALS',
      dietaryType: data.dietaryType,
      quantityReceived: data.mealCount,
      quantityAvailable: data.mealCount,
      unit: 'MEAL_PACKETS',
      storageLocation: data.storageLocation || 'Hot Insulated Holding Cabinet',
      receivedAt: now.toISOString(),
      safeUntil: safeUntil,
      status: 'IN_STORAGE',
      isPreparedMeal: true,
      parentBatchId: data.ingredientsUsed.map(i => i.inventoryItemId).join(',')
    };

    setInventory(prev => [newCookedItem, ...prev]);

    // Automatically fulfill any standing tie-up slots awaiting cooked meals
    tryFulfillPendingSlotsWithCookedStock(data.ngoOrgId, newCookedItem, data.mealCount);

    return newCookedItem;
  };

  // 21. Consumer Org Daily Meal Requirements & Shelter Dispatch Completion
  const createConsumerMealRequest = (data: Omit<ConsumerMealRequest, 'id' | 'createdAt' | 'status'>): ConsumerMealRequest => {
    const newRequest: ConsumerMealRequest = {
      ...data,
      id: `req-cons-${Date.now()}`,
      status: 'PENDING_DISPATCH',
      createdAt: new Date().toISOString()
    };
    setConsumerRequests(prev => [newRequest, ...prev]);
    return newRequest;
  };

  const fulfillConsumerMealRequest = (
    requestId: string,
    ngoId: string,
    inventoryItemId: string,
    quantity: number,
    courierName?: string,
    courierPhone?: string,
    courierVehicle?: string
  ): boolean => {
    const req = consumerRequests.find(r => r.id === requestId);
    if (!req) return false;

    const item = inventory.find(i => i.id === inventoryItemId);
    if (!item || item.quantityAvailable < quantity) {
      throw new Error('Insufficient inventory quantity for fulfillment.');
    }

    const fulfillingNgo = organizations.find(o => o.id === ngoId);
    const now = new Date().toISOString();

    // 1. Deduct quantity from NGO inventory
    setInventory(prev => prev.map(inv => {
      if (inv.id === item.id) {
        const remaining = inv.quantityAvailable - quantity;
        return {
          ...inv,
          quantityAvailable: Math.max(0, remaining),
          status: remaining <= 0 ? 'DEPLETED' : inv.status
        };
      }
      return inv;
    }));

    // 2. Create distribution task for last-mile volunteer courier
    const taskId = `task-shelter-${Date.now()}`;
    const newTask: DistributionTask = {
      id: taskId,
      inventoryItemId: item.id,
      managingNgoId: ngoId,
      managingNgoName: fulfillingNgo?.name || 'Fulfilling NGO',
      taskType: 'NGO_TO_CONSUMER',
      foodDescription: `${quantity} Meals: ${item.description}`,
      quantity: quantity,
      unit: item.unit,
      pickupLocation: fulfillingNgo?.location || { lat: 28.66, lng: 77.43, address: 'NGO Logistics Hub', cityArea: 'Central' },
      dropoffLocation: req.location,
      beneficiaryType: `${req.consumerOrgName} (${req.consumerOrgType.replace('_', ' ')})`,
      deadline: `${req.neededByDate} ${req.neededByTime}`,
      status: 'IN_TRANSIT',
      pickupQrCode: `FR-PICKUP-${requestId}`,
      deliveryQrCode: `FR-DROP-${requestId}`,
      createdAt: now,
      assignedVolunteerName: courierName || 'Designated Volunteer Courier',
      relatedConsumerRequestId: requestId
    };
    setTasks(prev => [newTask, ...prev]);

    // 3. Update ConsumerMealRequest to IN_TRANSIT
    setConsumerRequests(prev => prev.map(r => {
      if (r.id === requestId) {
        return {
          ...r,
          status: 'IN_TRANSIT',
          fulfilledByNgoId: ngoId,
          fulfilledByNgoName: fulfillingNgo?.name || 'Redistribution NGO',
          dispatchedMealCount: quantity,
          inventoryItemIdUsed: item.id,
          inventoryBatchTitle: item.description,
          dispatchedAt: now,
          courierName: courierName || 'Designated Volunteer Courier',
          courierPhone: courierPhone || '+91 98112 34567',
          courierVehicle: courierVehicle || 'Scooter / Mini Van',
          deliveryTaskId: taskId
        };
      }
      return r;
    }));

    return true;
  };

  const markConsumerMealRequestReceived = (
    requestId: string,
    receivedNotes?: string,
    receivedByPerson?: string
  ): boolean => {
    const req = consumerRequests.find(r => r.id === requestId);
    if (!req) return false;

    const now = new Date().toISOString();
    const finalDeliveredCount = req.dispatchedMealCount || req.requestedMealCount;
    const finalNotes = receivedNotes || 'Received hot and fresh at shelter facility.';

    setConsumerRequests(prev => prev.map(r => {
      if (r.id === requestId) {
        return {
          ...r,
          status: 'RECEIVED',
          receivedAt: now,
          receivedNotes: finalNotes,
          receivedByPerson: receivedByPerson || r.contactPerson
        };
      }
      return r;
    }));

    // If there is an associated delivery task, mark it DELIVERED_VERIFIED (P1 Bidirectional Sync)
    if (req.deliveryTaskId) {
      let freedVolunteerId: string | undefined;
      let dropoffLocation: import('@/types').GeoLocation | undefined;

      setTasks(prev => prev.map(t => {
        if (t.id === req.deliveryTaskId) {
          freedVolunteerId = t.assignedVolunteerId;
          dropoffLocation = t.dropoffLocation;
          return {
            ...t,
            status: 'DELIVERED_VERIFIED',
            completedAt: now,
            verifiedCount: finalDeliveredCount,
            notes: finalNotes
          };
        }
        return t;
      }));

      // Free volunteer and auto-chain next closest task from this shelter dropoff point!
      if (freedVolunteerId) {
        setUsers(prev => prev.map(u => u.id === freedVolunteerId ? { ...u, activeTaskId: undefined } : u));
        setTimeout(() => {
          assignNextClosestTaskToVolunteer(freedVolunteerId!, dropoffLocation || req.location);
        }, 300);
      }
    }

    // Update impact metrics
    setImpact(prev => ({
      ...prev,
      totalMealsRescued: prev.totalMealsRescued + finalDeliveredCount
    }));

    return true;
  };

  const cancelConsumerMealRequest = (requestId: string) => {
    const req = consumerRequests.find(r => r.id === requestId);
    if (!req) return;

    // If it was already dispatched and in transit, restore stock to NGO
    if (req.status === 'IN_TRANSIT' && req.inventoryItemIdUsed && req.dispatchedMealCount) {
      setInventory(prev => prev.map(inv => {
        if (inv.id === req.inventoryItemIdUsed) {
          return {
            ...inv,
            quantityAvailable: inv.quantityAvailable + (req.dispatchedMealCount || 0),
            status: 'IN_STORAGE'
          };
        }
        return inv;
      }));
    }

    setConsumerRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: 'CANCELLED' } : r));
  };

  // Helper: auto-fulfill pending tie-up slot executions when new cooked meals arrive at NGO
  const tryFulfillPendingSlotsWithCookedStock = (
    ngoId: string, 
    inventoryItem: InventoryItem, 
    inventoryItemQty: number
  ) => {
    setSlotExecutions(prev => {
      let stockAvailable = inventoryItemQty;
      const demandsToFulfill: string[] = [];
      let updatedInventoryNeeded = false;
      let totalDeducted = 0;

      const updated = prev.map(exec => {
        if (
          exec.ngoId === ngoId && 
          exec.status === 'AWAITING_STOCK' && 
          stockAvailable >= exec.requiredCount
        ) {
          stockAvailable -= exec.requiredCount;
          totalDeducted += exec.requiredCount;
          updatedInventoryNeeded = true;
          const now = new Date().toISOString();
          const courierName = 'Arjun Sharma';
          const courierPhone = '+91 98112 49120';
          const courierVehicle = 'Scooter (UP-14-EA-4912)';
          const taskId = `task-tieup-auto-${Date.now()}-${exec.slot.toLowerCase()}`;

          if (exec.autoDemandId) {
            demandsToFulfill.push(exec.autoDemandId);
          }

          // Create transport delivery task
          setTasks(prevTasks => [
            {
              id: taskId,
              inventoryItemId: inventoryItem.id,
              managingNgoId: ngoId,
              managingNgoName: exec.ngoName,
              foodDescription: `${exec.requiredCount} Meals: ${exec.slot} Automatic Supply (${inventoryItem.description})`,
              quantity: exec.requiredCount,
              unit: 'MEAL_PACKETS',
              pickupLocation: {
                lat: 28.6619,
                lng: 77.4372,
                address: "Community Seva Kendra, Kavi Nagar",
                cityArea: "Ghaziabad Central"
              },
              dropoffLocation: {
                lat: 28.6680,
                lng: 77.4420,
                address: "Shelter Facility Entrance",
                cityArea: "Ghaziabad East"
              },
              beneficiaryType: `${exec.consumerOrgName} (Standing Tie-Up)`,
              deadline: `${exec.date} ${exec.targetTime}`,
              status: 'IN_TRANSIT',
              taskType: 'NGO_TO_CONSUMER',
              relatedSlotExecutionId: exec.id,
              pickupQrCode: `FR-TIEUP-PICKUP-${exec.id}`,
              deliveryQrCode: `FR-TIEUP-DELIV-${exec.id}`,
              createdAt: now,
              assignedVolunteerName: courierName
            },
            ...prevTasks
          ]);

          return {
            ...exec,
            status: 'AUTO_DISPATCHED' as const,
            allottedInventoryItemId: inventoryItem.id,
            allottedBatchTitle: inventoryItem.description,
            dispatchedAt: now,
            transportCourierName: courierName,
            transportCourierPhone: courierPhone,
            transportCourierVehicle: courierVehicle,
            deliveryTaskId: taskId
          };
        }
        return exec;
      });

      // Deduct used quantity from inventory item if any slot was fulfilled
      if (updatedInventoryNeeded && totalDeducted > 0) {
        setInventory(invList => invList.map(inv => {
          if (inv.id === inventoryItem.id) {
            const left = Math.max(0, inv.quantityAvailable - totalDeducted);
            return {
              ...inv,
              quantityAvailable: left,
              status: left <= 0 ? 'DEPLETED' : inv.status
            };
          }
          return inv;
        }));
      }

      // Mark associated auto-demands as fulfilled
      if (demandsToFulfill.length > 0) {
        setDemands(dList => dList.map(d => demandsToFulfill.includes(d.id) ? { ...d, status: 'FULFILLED', fulfilledQuantity: d.quantity } : d));
      }

      return updated;
    });
  };

  // 22. Consumer Org Standing NGO Tie-Up & Automated Daily Supply Engine
  const requestTieUp = (data: Omit<TieUpAgreement, 'id' | 'createdAt' | 'status'>): TieUpAgreement => {
    const totalDailyMeals = 
      (data.dailyQuotas.breakfast.enabled ? data.dailyQuotas.breakfast.mealCount : 0) +
      (data.dailyQuotas.lunch.enabled ? data.dailyQuotas.lunch.mealCount : 0) +
      (data.dailyQuotas.dinner.enabled ? data.dailyQuotas.dinner.mealCount : 0);

    const newTieUp: TieUpAgreement = {
      ...data,
      id: `tieup-${Date.now()}`,
      status: 'PENDING_APPROVAL',
      totalDailyMeals,
      createdAt: new Date().toISOString()
    };
    setTieUps(prev => [newTieUp, ...prev]);
    return newTieUp;
  };

  const acceptTieUp = (tieUpId: string) => {
    const now = new Date().toISOString();

    setTieUps(prev => prev.map(t => {
      if (t.id === tieUpId) {
        return {
          ...t,
          status: 'ACTIVE',
          acceptedAt: now
        };
      }
      return t;
    }));

    // Trigger immediate daily allotment for today when tie-up is accepted
    setTimeout(() => {
      runAutomaticDailyAllotment();
    }, 150);
  };

  const rejectTieUp = (tieUpId: string) => {
    setTieUps(prev => prev.map(t => t.id === tieUpId ? { ...t, status: 'REJECTED' } : t));
  };

  const updateTieUpQuotas = (tieUpId: string, dailyQuotas: TieUpAgreement['dailyQuotas']) => {
    const totalDailyMeals = 
      (dailyQuotas.breakfast.enabled ? dailyQuotas.breakfast.mealCount : 0) +
      (dailyQuotas.lunch.enabled ? dailyQuotas.lunch.mealCount : 0) +
      (dailyQuotas.dinner.enabled ? dailyQuotas.dinner.mealCount : 0);
    
    const now = new Date().toISOString();

    setTieUps(prev => prev.map(t => {
      if (t.id === tieUpId) {
        return {
          ...t,
          dailyQuotas,
          totalDailyMeals,
          lastQuotaUpdatedAt: now
        };
      }
      return t;
    }));

    // If there are executions for today that are still AWAITING_STOCK, adjust their requiredCount
    const today = new Date().toISOString().split('T')[0];
    setSlotExecutions(prev => prev.map(exec => {
      if (exec.tieUpId === tieUpId && exec.date === today && exec.status === 'AWAITING_STOCK') {
        const slotKey = exec.slot.toLowerCase() as 'breakfast' | 'lunch' | 'dinner';
        const quota = dailyQuotas[slotKey];
        if (quota && quota.enabled) {
          return {
            ...exec,
            requiredCount: quota.mealCount,
            targetTime: quota.targetTime
          };
        }
      }
      return exec;
    }));
  };

  const runAutomaticDailyAllotment = (specificDate?: string): { dispatchedCount: number; deficitCount: number } => {
    const targetDate = specificDate || new Date().toISOString().split('T')[0];
    const activeTieUps = tieUps.filter(t => t.status === 'ACTIVE');

    let newExecutions = [...slotExecutions];
    let currentInventory = [...inventory];
    let newDemands = [...demands];
    let newTasks = [...tasks];
    let totalDispatched = 0;
    let totalDeficit = 0;

    activeTieUps.forEach(tieUp => {
      const slots: Array<{ slot: SlotType; key: 'breakfast' | 'lunch' | 'dinner' }> = [
        { slot: 'BREAKFAST', key: 'breakfast' },
        { slot: 'LUNCH', key: 'lunch' },
        { slot: 'DINNER', key: 'dinner' }
      ];

      slots.forEach(({ slot, key }) => {
        const quota = tieUp.dailyQuotas[key];
        if (!quota || !quota.enabled || quota.mealCount <= 0) return;

        // Check if an execution already exists for this tieUp, date, and slot
        let existingExecIndex = newExecutions.findIndex(
          e => e.tieUpId === tieUp.id && e.date === targetDate && e.slot === slot
        );

        let execution: DailySlotExecution;

        if (existingExecIndex >= 0) {
          execution = newExecutions[existingExecIndex];
          if (execution.status === 'AUTO_DISPATCHED' || execution.status === 'FULFILLED_AND_RECEIVED') {
            return;
          }
        } else {
          execution = {
            id: `slot-exec-${tieUp.id}-${slot.toLowerCase()}-${Date.now()}`,
            tieUpId: tieUp.id,
            consumerOrgId: tieUp.consumerOrgId,
            consumerOrgName: tieUp.consumerOrgName,
            ngoId: tieUp.ngoId,
            ngoName: tieUp.ngoName,
            date: targetDate,
            slot: slot,
            targetTime: quota.targetTime,
            requiredCount: quota.mealCount,
            status: 'AWAITING_STOCK'
          };
          newExecutions.push(execution);
          existingExecIndex = newExecutions.length - 1;
        }

        // Check NGO inventory for ready cooked meals
        const neededCount = execution.requiredCount;
        const availableItems = currentInventory.filter(
          inv => inv.ngoOrgId === tieUp.ngoId && 
                 inv.category === 'COOKED_MEALS' && 
                 inv.quantityAvailable > 0 &&
                 inv.status !== 'DEPLETED'
        );

        const totalCookedAvailable = availableItems.reduce((sum, item) => sum + item.quantityAvailable, 0);

        if (totalCookedAvailable >= neededCount) {
          // ALLOTMENT SUCCESS: NGO has enough ready meals in vault!
          let remainingToDeduct = neededCount;
          let primaryBatchTitle = '';
          let primaryItemId = '';

          currentInventory = currentInventory.map(item => {
            if (
              item.ngoOrgId === tieUp.ngoId && 
              item.category === 'COOKED_MEALS' && 
              item.quantityAvailable > 0 &&
              remainingToDeduct > 0
            ) {
              if (!primaryItemId) {
                primaryItemId = item.id;
                primaryBatchTitle = item.description;
              }
              const deduct = Math.min(item.quantityAvailable, remainingToDeduct);
              remainingToDeduct -= deduct;
              const nextAvail = item.quantityAvailable - deduct;
              return {
                ...item,
                quantityAvailable: nextAvail,
                status: nextAvail <= 0 ? 'DEPLETED' : item.status
              };
            }
            return item;
          });

          // Schedule automatic transport with courier
          const taskId = `task-tieup-${Date.now()}-${slot.toLowerCase()}`;
          const courierName = 'Arjun Sharma';
          const courierPhone = '+91 98112 49120';
          const courierVehicle = 'Scooter (UP-14-EA-4912)';
          const now = new Date().toISOString();

          newTasks.push({
            id: taskId,
            inventoryItemId: primaryItemId || 'inv-auto-allot',
            managingNgoId: tieUp.ngoId,
            managingNgoName: tieUp.ngoName,
            foodDescription: `${neededCount} Meals: ${slot} Supply (${primaryBatchTitle || 'Cooked Hot Meals'})`,
            quantity: neededCount,
            unit: 'MEAL_PACKETS',
            pickupLocation: {
              lat: 28.6619,
              lng: 77.4372,
              address: "Community Seva Kendra, Kavi Nagar",
              cityArea: "Ghaziabad Central"
            },
            dropoffLocation: {
              lat: 28.6680,
              lng: 77.4420,
              address: tieUp.deliveryAddress,
              cityArea: "Ghaziabad East"
            },
            beneficiaryType: `${tieUp.consumerOrgName} (${tieUp.consumerOrgType.replace('_', ' ')})`,
            deadline: `${targetDate} ${quota.targetTime}`,
            status: 'IN_TRANSIT',
            taskType: 'NGO_TO_CONSUMER',
            relatedSlotExecutionId: execution.id,
            pickupQrCode: `FR-TIEUP-PICKUP-${execution.id}`,
            deliveryQrCode: `FR-TIEUP-DELIV-${execution.id}`,
            createdAt: now,
            assignedVolunteerName: courierName
          });

          newExecutions[existingExecIndex] = {
            ...execution,
            status: 'AUTO_DISPATCHED',
            allottedInventoryItemId: primaryItemId,
            allottedBatchTitle: primaryBatchTitle || 'Vault Cooked Meals',
            dispatchedAt: now,
            transportCourierName: courierName,
            transportCourierPhone: courierPhone,
            transportCourierVehicle: courierVehicle,
            deliveryTaskId: taskId
          };

          totalDispatched++;
        } else {
          // NGO HAS DEFICIT: Auto-generate demand request broadcast to providers!
          totalDeficit++;
          const existingDemand = newDemands.find(
            d => d.ngoOrgId === tieUp.ngoId && 
                 d.status === 'OPEN' && 
                 d.title.includes(tieUp.consumerOrgName) && 
                 d.title.includes(slot)
          );

          if (!existingDemand) {
            const autoDemand: NgoDemandRequest = {
              id: `dem-auto-${Date.now()}-${slot.toLowerCase()}`,
              ngoOrgId: tieUp.ngoId,
              ngoOrgName: tieUp.ngoName,
              contactPerson: tieUp.contactPerson,
              contactPhone: tieUp.contactPhone,
              title: `Standing Tie-Up Auto-Requisition: ${slot} (${neededCount} Meals) for ${tieUp.consumerOrgName}`,
              requestType: 'PREPARED_MEALS',
              category: 'COOKED_MEALS',
              quantity: neededCount,
              unit: 'MEAL_PACKETS',
              dietaryPreference: tieUp.dietaryPreference,
              beneficiaryDescription: `${tieUp.consumerOrgName} (${tieUp.consumerOrgType.replace('_', ' ')})`,
              neededByTimestamp: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
              urgencyLevel: 'CRITICAL_URGENT',
              deliveryMode: 'NGO_PICKUP',
              notes: `Automated standing tie-up daily requisition. Safe cooked meals required for ${slot} delivery to ${tieUp.consumerOrgName} by ${quota.targetTime}.`,
              dropoffAddress: tieUp.deliveryAddress,
              status: 'OPEN',
              fulfilledQuantity: 0,
              createdAt: new Date().toISOString(),
              relatedTieUpSlotExecutionId: execution.id
            };
            newDemands = [autoDemand, ...newDemands];
            newExecutions[existingExecIndex] = {
              ...execution,
              status: 'AWAITING_STOCK',
              autoDemandId: autoDemand.id
            };
          }
        }
      });
    });

    setSlotExecutions(newExecutions);
    setInventory(currentInventory);
    setDemands(newDemands);
    setTasks(newTasks);

    return { dispatchedCount: totalDispatched, deficitCount: totalDeficit };
  };

  const markSlotReceived = (slotExecutionId: string, receivedNotes?: string, receivedByPerson?: string): boolean => {
    const exec = slotExecutions.find(e => e.id === slotExecutionId);
    if (!exec) return false;

    const now = new Date().toISOString();
    const finalNotes = receivedNotes || 'Meals received hot and served to facility residents.';

    setSlotExecutions(prev => prev.map(e => {
      if (e.id === slotExecutionId) {
        return {
          ...e,
          status: 'FULFILLED_AND_RECEIVED',
          receivedAt: now,
          receivedNotes: finalNotes,
          receivedByPerson: receivedByPerson || 'Shelter Facility In-Charge'
        };
      }
      return e;
    }));

    // If there is an associated delivery task, mark it DELIVERED_VERIFIED (P1 Bidirectional Sync)
    if (exec.deliveryTaskId) {
      let freedVolunteerId: string | undefined;
      let dropoffLocation: import('@/types').GeoLocation | undefined;

      setTasks(prev => prev.map(t => {
        if (t.id === exec.deliveryTaskId) {
          freedVolunteerId = t.assignedVolunteerId;
          dropoffLocation = t.dropoffLocation;
          return {
            ...t,
            status: 'DELIVERED_VERIFIED',
            completedAt: now,
            verifiedCount: exec.requiredCount,
            notes: finalNotes
          };
        }
        return t;
      }));

      // Free volunteer and auto-chain next closest task from this shelter dropoff point!
      if (freedVolunteerId) {
        setUsers(prev => prev.map(u => u.id === freedVolunteerId ? { ...u, activeTaskId: undefined } : u));
        setTimeout(() => {
          assignNextClosestTaskToVolunteer(freedVolunteerId!, dropoffLocation);
        }, 300);
      }
    }

    // Increment impact metrics
    setImpact(prev => ({
      ...prev,
      totalMealsRescued: prev.totalMealsRescued + exec.requiredCount
    }));

    return true;
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        currentRole,
        setCurrentRole,
        organizations,
        users,
        listings,
        inventory,
        tasks,
        pledges,
        certificates,
        impact,
        demands,
        transfers,
        consumerRequests,
        tieUps,
        slotExecutions,
        createListing,
        reserveListing,
        approveAllAllocations,
        submitNgoClaimRequest,
        handleNgoRequest,
        verifyAndCompleteDispatch,
        checkInNgoArrival,
        cancelListing,
        confirmPickupHandoff,
        createDistributionTask,
        assignVolunteer,
        completeDeliveryTask,
        transferSurplusNgoToNgo,
        initiateNgoToNgoTransfer,
        verifyAndCompleteTransfer,
        cancelNgoToNgoTransfer,
        logInHouseCookedMeals,
        createConsumerMealRequest,
        fulfillConsumerMealRequest,
        markConsumerMealRequestReceived,
        cancelConsumerMealRequest,
        requestTieUp,
        acceptTieUp,
        rejectTieUp,
        updateTieUpQuotas,
        runAutomaticDailyAllotment,
        markSlotReceived,
        createPreparedFoodListing,
        pledgeResource,
        verifyNgoKYC,
        getMatchesForListing,
        applyForNgoAffiliation,
        approveVolunteerAffiliation,
        rejectVolunteerAffiliation,
        generateCsrCertificate,
        toggleVolunteerDutyStatus,
        autoAssignVolunteerToTask,
        assignNextClosestTaskToVolunteer,
        fulfillDemandFromProvider,
        registerOrganization,
        registerUser,
        generateDemoAccount,
        createDemandRequest,
        cancelDemandRequest,
        fulfillDemandRequest,
        resetAllData
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
