export type UserRole = 'PROVIDER' | 'NGO' | 'VOLUNTEER' | 'SUPPORTER' | 'ADMIN' | 'CONSUMER_ORG';

export type OrganizationType = 'PROVIDER' | 'NGO' | 'COMMUNITY_KITCHEN' | 'SHELTER' | 'CONSUMER_ORG';

export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'SUSPENDED';

export type FoodCategory = 'COOKED_MEALS' | 'RAW_PRODUCE' | 'BAKERY' | 'PACKAGED_GROCERY';

export type DietaryType = 'VEGETARIAN' | 'VEGAN' | 'NON_VEGETARIAN';

export type StorageRequirement = 'ROOM_TEMPERATURE' | 'REFRIGERATED' | 'HOT_INSULATED';

export type ListingStatus = 
  | 'DRAFT' 
  | 'PUBLISHED' 
  | 'ALLOCATING' 
  | 'PARTIALLY_RESERVED' 
  | 'FULLY_RESERVED' 
  | 'IN_TRANSIT' 
  | 'COMPLETED' 
  | 'CANCELLED' 
  | 'EXPIRED';

export type InventoryStatus = 'IN_STORAGE' | 'PREPARING' | 'TASKED' | 'DEPLETED' | 'DISCARDED';

export type TaskStatus = 'OPEN' | 'ASSIGNED' | 'IN_TRANSIT' | 'AT_DESTINATION' | 'DELIVERED_VERIFIED' | 'CANCELLED';

export type VehicleType = 'WALKING' | 'BICYCLE' | 'SCOOTER' | 'CAR_VAN';

export type AllocationPreferenceMode = 
  | 'AI_RECOMMENDED_SPLIT' 
  | 'DIRECT_MANUAL_SELECTION' 
  | 'FIRST_COME_FIRST_SERVED';

export type AffiliationStatus = 
  | 'INDEPENDENT' 
  | 'APPLICATION_PENDING' 
  | 'AFFILIATED_VERIFIED' 
  | 'REJECTED';

export interface GeoLocation {
  lat: number;
  lng: number;
  address: string;
  cityArea: string;
}

export interface Organization {
  id: string;
  name: string;
  type: OrganizationType;
  verificationStatus: VerificationStatus;
  licenseNumber: string;
  contactPerson: string;
  phone: string;
  location: GeoLocation;
  coldStorageCapacityLiters: number;
  dailyMealDemand: number;
  reliabilityScore: number; // 0-100
  acceptedDietary: DietaryType[];
  avatarUrl: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  orgId?: string; // If affiliated with an organization
  volunteerTier?: 'INDEPENDENT_APPLICANT' | 'NGO_VERIFIED';
  affiliationStatus?: AffiliationStatus;
  appliedNgoId?: string;
  appliedNgoName?: string;
  applicationNotes?: string;
  verifiedByNgoId?: string;
  vehicleType?: VehicleType;
  vehicleNumber?: string;
  carryingCapacityKg?: number;
  activeTaskId?: string;
  isOnDuty?: boolean; // Volunteer Active/Inactive duty status for automated assignment
  currentLocation?: GeoLocation; // Live location for distance & travel time dispatch
  reliabilityScore: number; // 0-100
  totalMealsDelivered: number;
}

export interface FoodListing {
  id: string;
  sourceOrgId: string;
  sourceOrgName: string;
  sourceOrgType: OrganizationType;
  title: string;
  foodCategory: FoodCategory;
  dietaryType: DietaryType;
  storageRequirement: StorageRequirement;
  initialQuantity: number;
  availableQuantity: number;
  unit: 'MEAL_PACKETS' | 'KG' | 'TRAYS';
  preparationTimestamp: string;
  collectionDeadline: string;
  consumptionDeadline: string;
  pickupLocation: GeoLocation;
  allocationPreference?: AllocationPreferenceMode;
  targetNgoId?: string;
  targetNgoName?: string;
  notes?: string;
  status: ListingStatus;
  verificationPin: string;
  parentInventoryItemId?: string; // Food lineage if prepared from received ingredients
  donorName?: string;
  createdAt: string;
  completedAt?: string;
  failureReason?: string;
  allocations?: ListingAllocation[];
  incomingRequests?: NgoClaimRequest[];
  dispatchedSlices?: DispatchedSliceRecord[];
  inTransitCourierName?: string;
  inTransitCourierPhone?: string;
  inTransitVehicle?: string;
  inTransitNgoName?: string;
  inTransitEtaMinutes?: number;
}

export interface NgoClaimRequest {
  id: string;
  listingId: string;
  ngoOrgId: string;
  ngoOrgName: string;
  ngoContactPerson: string;
  ngoPhone: string;
  requestedQuantity: number;
  approvedQuantity?: number;
  requestedAt: string;
  status: 'PENDING' | 'APPROVED' | 'MODIFIED' | 'REJECTED' | 'DISPATCHED_VERIFIED';
  notes?: string;
  assignedCourierName?: string;
  assignedCourierPhone?: string;
  assignedVehicle?: string;
  pickupOtp?: string;
  arrivedAtNgo?: boolean;
  arrivedAt?: string;
}

export interface DispatchedSliceRecord {
  id: string;
  listingId: string;
  batchTitle: string;
  foodCategory: FoodCategory;
  dietaryType: DietaryType;
  dispatchedQuantity: number;
  unit: string;
  recipientNgoId: string;
  recipientNgoName: string;
  dispatchMethod: 'AI_SUGGESTION' | 'INCOMING_NGO_REQUEST';
  courierName: string;
  courierPhone: string;
  courierVehicle: string;
  pickupOtpVerified: string;
  completedAt: string;
  co2eAvertedKg: number;
  certificateNumber?: string;
}

export interface ListingAllocation {
  id: string;
  listingId: string;
  recipientOrgId: string;
  recipientOrgName: string;
  allocatedQuantity: number;
  status: 'PROPOSED' | 'ACCEPTED' | 'REJECTED' | 'COLLECTED';
  aiScore: number;
  reasoning: string[];
  allocatedAt: string;
  assignedCourierName?: string;
  assignedCourierPhone?: string;
  assignedCourierVehicle?: string;
  etaMinutes?: number;
  pickupPin?: string;
  arrivedAtNgo?: boolean;
  arrivedAt?: string;
}

export interface InventoryItem {
  id: string;
  ngoOrgId: string;
  originalListingId?: string;
  sourceDonorName: string;
  description: string;
  category: FoodCategory;
  dietaryType: DietaryType;
  quantityReceived: number;
  quantityAvailable: number;
  unit: string;
  storageLocation: string;
  receivedAt: string;
  safeUntil: string;
  status: InventoryStatus;
  isPreparedMeal: boolean;
  parentBatchId?: string;
}

export interface DistributionTask {
  id: string;
  inventoryItemId?: string;
  managingNgoId: string;
  managingNgoName: string;
  taskType?: 'PROVIDER_TO_NGO' | 'NGO_TO_CONSUMER' | 'NGO_TO_NGO' | 'PROVIDER_TO_CONSUMER';
  assignedVolunteerId?: string;
  assignedVolunteerName?: string;
  assignedVolunteerPhone?: string;
  assignedVolunteerVehicle?: string;
  foodDescription: string;
  quantity: number;
  unit: string;
  pickupLocation: GeoLocation;
  dropoffLocation: GeoLocation;
  beneficiaryType: string; // e.g. "Community Shelter", "Night Sleep Home", "Labor Colony"
  deadline: string;
  status: TaskStatus;
  pickupQrCode: string;
  deliveryQrCode: string;
  createdAt: string;
  completedAt?: string;
  proofPhotoUrl?: string;
  verifiedCount?: number;
  notes?: string;
  estimatedDistanceKm?: number;
  estimatedDurationMinutes?: number;
  isAutoDispatched?: boolean;
  
  // Cross-Platform Linkage Identifiers (for Bidirectional Sync & Chain Assignments)
  relatedConsumerRequestId?: string;
  relatedSlotExecutionId?: string;
  relatedListingId?: string;
  relatedTransferId?: string;
  relatedDemandId?: string;
}

export interface ResourcePledge {
  id: string;
  supporterName: string;
  supporterType: 'INDIVIDUAL' | 'BUSINESS';
  resourceType: 'VEHICLE_LOGISTICS' | 'PACKAGING_BOXES' | 'COLD_STORAGE' | 'DRY_GROCERIES' | 'FUEL_SUPPORT';
  title: string;
  quantityDescription: string;
  cityArea: string;
  status: 'AVAILABLE' | 'CLAIMED_BY_NGO' | 'COMPLETED';
  claimedByNgoName?: string;
  contactNumber: string;
  createdAt: string;
}

export interface ImpactMetrics {
  totalMealsRescued: number;
  totalKgDiverted: number;
  totalCo2AvertedKg: number; // ~2.5 kg CO2e per kg food saved
  activeOrganizations: number;
  verifiedVolunteers: number;
  successfulHandoffsRate: number; // percentage
}

export interface CsrCertificate {
  id: string;
  certificateNumber: string;
  listingId: string;
  donorOrgName: string;
  donorFssaiLicense: string;
  recipientNgoName: string;
  beneficiaryShelter: string;
  mealsRescued: number;
  foodWeightKg: number;
  co2eAvertedKg: number;
  issueDate: string;
  verificationHash: string;
}

export type DemandItemType = 'PREPARED_MEALS' | 'RAW_GROCERIES';

export interface NgoDemandRequest {
  id: string;
  ngoOrgId: string;
  ngoOrgName: string;
  contactPerson: string;
  contactPhone: string;
  requestType: DemandItemType;
  title: string;
  category: FoodCategory;
  quantity: number;
  unit: 'MEAL_PACKETS' | 'KG';
  dietaryPreference?: DietaryType;
  beneficiaryDescription: string;
  neededByTimestamp: string;
  urgencyLevel: 'CRITICAL_URGENT' | 'HIGH' | 'NORMAL';
  deliveryMode: 'NGO_PICKUP' | 'DONOR_DROP_OFF';
  notes?: string;
  status: 'OPEN' | 'PARTIALLY_FULFILLED' | 'FULFILLED' | 'CANCELLED';
  fulfilledQuantity?: number;
  createdAt: string;
  dropoffAddress: string;

  // Provider Reverse Requisition & Standing Tie-Up Deficit Fulfillment
  fulfilledByDonorName?: string;
  fulfilledByDonorOrgId?: string;
  relatedTieUpSlotExecutionId?: string;
  relatedDeliveryTaskId?: string;
  csrCertificateNumber?: string;
}

export interface IngredientDeduction {
  inventoryItemId: string;
  quantityUsed: number;
}

export interface NgoTransferRecord {
  id: string;
  fromNgoId: string;
  fromNgoName: string;
  toNgoId: string;
  toNgoName: string;
  inventoryItemId: string;
  itemDescription: string;
  category: FoodCategory;
  dietaryType: DietaryType;
  unit: string;
  quantity: number;
  pickupOtp: string;
  courierName: string;
  courierPhone: string;
  courierVehicle: string;
  status: 'PENDING_PICKUP' | 'VERIFIED_COMPLETED' | 'CANCELLED';
  createdAt: string;
  completedAt?: string;
  safeUntil: string;
}

export type ConsumerOrgType = 
  | 'OLD_AGE_HOME' 
  | 'NIGHT_SHELTER' 
  | 'REFUGEE_CAMP' 
  | 'ORPHANAGE' 
  | 'COMMUNITY_CARE';

export interface ConsumerMealRequest {
  id: string;
  consumerOrgId: string;
  consumerOrgName: string;
  consumerOrgType: ConsumerOrgType;
  contactPerson: string;
  contactPhone: string;
  location: GeoLocation;
  
  // Daily Requirement Specification
  mealType: 'BREAKFAST' | 'LUNCH' | 'DINNER' | 'ANY_TIME';
  mealTitle: string;
  requestedMealCount: number;
  dietaryPreference: DietaryType;
  specialInstructions?: string;
  neededByDate: string; // YYYY-MM-DD
  neededByTime: string; // e.g. "1:15 PM"
  status: 'PENDING_DISPATCH' | 'IN_TRANSIT' | 'RECEIVED' | 'CANCELLED';
  createdAt: string;
  
  // Fulfillment Details (populated upon NGO dispatch)
  fulfilledByNgoId?: string;
  fulfilledByNgoName?: string;
  dispatchedMealCount?: number;
  inventoryItemIdUsed?: string;
  inventoryBatchTitle?: string;
  dispatchedAt?: string;
  
  // Logistics & Courier Assigned
  courierName?: string;
  courierPhone?: string;
  courierVehicle?: string;
  deliveryTaskId?: string;
  
  // Reception & Delivery Record Completion
  receivedAt?: string;
  receivedNotes?: string;
  receivedByPerson?: string;
}

export interface TieUpSlotQuota {
  enabled: boolean;
  mealCount: number;
  targetTime: string; // e.g. "8:00 AM", "1:00 PM", "7:30 PM"
}

export interface TieUpAgreement {
  id: string;
  consumerOrgId: string;
  consumerOrgName: string;
  consumerOrgType: ConsumerOrgType;
  ngoId: string;
  ngoName: string;
  status: 'PENDING_APPROVAL' | 'ACTIVE' | 'PAUSED' | 'REJECTED' | 'TERMINATED';
  dailyQuotas: {
    breakfast: TieUpSlotQuota;
    lunch: TieUpSlotQuota;
    dinner: TieUpSlotQuota;
  };
  totalDailyMeals: number;
  dietaryPreference: DietaryType;
  deliveryAddress: string;
  contactPerson: string;
  contactPhone: string;
  specialInstructions?: string;
  createdAt: string;
  acceptedAt?: string;
  lastQuotaUpdatedAt?: string;
}

export type SlotType = 'BREAKFAST' | 'LUNCH' | 'DINNER';

export interface DailySlotExecution {
  id: string;
  tieUpId: string;
  consumerOrgId: string;
  consumerOrgName: string;
  ngoId: string;
  ngoName: string;
  date: string; // YYYY-MM-DD
  slot: SlotType;
  targetTime: string;
  requiredCount: number;
  status: 'AUTO_DISPATCHED' | 'AWAITING_STOCK' | 'FULFILLED_AND_RECEIVED' | 'SKIPPED';
  allottedInventoryItemId?: string;
  allottedBatchTitle?: string;
  dispatchedAt?: string;
  transportCourierName?: string;
  transportCourierPhone?: string;
  transportCourierVehicle?: string;
  deliveryTaskId?: string;
  autoDemandId?: string; // If NGO had deficit and auto-requisitioned from donors
  receivedAt?: string;
  receivedNotes?: string;
  receivedByPerson?: string;
}
