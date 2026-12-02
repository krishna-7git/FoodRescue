'use client';

import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Package, 
  UtensilsCrossed, 
  Bike, 
  ArrowRightLeft, 
  Clock, 
  CheckCircle2, 
  PlusCircle, 
  QrCode, 
  ChevronRight,
  Sparkles,
  Flame,
  Share2,
  Users,
  Inbox,
  X,
  AlertCircle,
  Truck,
  HandHeart,
  HeartHandshake,
  Trash2,
  ShieldCheck,
  Check,
  KeyRound,
  Wheat,
  Soup,
  Croissant,
  Layers,
  Copy,
  Coffee,
  Sun,
  Moon,
  Zap,
  RefreshCw
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import QRModal from '@/components/QRModal';
import { formatDateTime, formatTimeRemaining } from '@/lib/utils';
import { 
  InventoryItem, 
  FoodListing, 
  FoodCategory, 
  DietaryType, 
  StorageRequirement, 
  NgoDemandRequest, 
  DemandItemType, 
  NgoTransferRecord,
  ConsumerMealRequest,
  TieUpAgreement,
  DailySlotExecution,
  SlotType 
} from '@/types';

export default function NgoPage() {
  const { 
    listings, 
    inventory, 
    tasks, 
    organizations, 
    users,
    demands,
    transfers,
    consumerRequests,
    tieUps,
    slotExecutions,
    acceptTieUp,
    rejectTieUp,
    runAutomaticDailyAllotment,
    createDemandRequest,
    cancelDemandRequest,
    fulfillDemandRequest,
    fulfillConsumerMealRequest,
    initiateNgoToNgoTransfer,
    verifyAndCompleteTransfer,
    cancelNgoToNgoTransfer,
    logInHouseCookedMeals,
    submitNgoClaimRequest,
    checkInNgoArrival,
    confirmPickupHandoff, 
    createDistributionTask, 
    transferSurplusNgoToNgo, 
    createPreparedFoodListing,
    assignVolunteer,
    approveVolunteerAffiliation,
    rejectVolunteerAffiliation
  } = useApp();

  // Active Tab
  const [activeTab, setActiveTab] = useState<'SURPLUS_FEED' | 'INVENTORY' | 'TASKS' | 'VOLUNTEERS'>('SURPLUS_FEED');

  // Synchronize tab with URL query parameters
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const handleTabChange = () => {
        const params = new URLSearchParams(window.location.search);
        const tabParam = params.get('tab');
        if (tabParam === 'INVENTORY' || tabParam === 'TASKS' || tabParam === 'VOLUNTEERS' || tabParam === 'SURPLUS_FEED') {
          setActiveTab(tabParam as any);
        }
      };
      handleTabChange();
      window.addEventListener('popstate', handleTabChange);
      return () => window.removeEventListener('popstate', handleTabChange);
    }
  }, []);

  // Modals
  const [scanModalListing, setScanModalListing] = useState<FoodListing | null>(null);
  const [requestModalListing, setRequestModalListing] = useState<FoodListing | null>(null);
  const [requestQuantity, setRequestQuantity] = useState<number>(50);
  const [requestNotes, setRequestNotes] = useState<string>('');
  const [cookModalItem, setCookModalItem] = useState<InventoryItem | null>(null);
  const [transferModalItem, setTransferModalItem] = useState<InventoryItem | null>(null);
  const [taskModalItem, setTaskModalItem] = useState<InventoryItem | null>(null);

  // Demand Request Modal & Form States
  const [isDemandModalOpen, setIsDemandModalOpen] = useState(false);
  const [demandType, setDemandType] = useState<DemandItemType>('PREPARED_MEALS');
  const [demandTitle, setDemandTitle] = useState('Hot Cooked Dinner Meals (Khichdi / Veg Pulao)');
  const [demandQuantity, setDemandQuantity] = useState<number>(100);
  const [demandCategory, setDemandCategory] = useState<FoodCategory>('COOKED_MEALS');
  const [demandDietary, setDemandDietary] = useState<DietaryType>('VEGETARIAN');
  const [demandBeneficiary, setDemandBeneficiary] = useState('Migrant Construction Worker Camp & Night Shelter');
  const [demandUrgency, setDemandUrgency] = useState<'CRITICAL_URGENT' | 'HIGH' | 'NORMAL'>('HIGH');
  const [demandHoursNeeded, setDemandHoursNeeded] = useState<number>(4);
  const [demandDeliveryMode, setDemandDeliveryMode] = useState<'NGO_PICKUP' | 'DONOR_DROP_OFF'>('NGO_PICKUP');
  const [demandDropoffAddress, setDemandDropoffAddress] = useState('Plot 42, Sector 14, Raj Nagar Distribution Hub, Ghaziabad');
  const [demandNotes, setDemandNotes] = useState('Volunteer courier van available for quick pickup from donor service dock.');

  // Form states
  const [preparedMealTitle, setPreparedMealTitle] = useState('Hot Khichdi & Mixed Vegetable Meals');
  const [preparedMealCount, setPreparedMealCount] = useState(150);
  const [transferTargetNgo, setTransferTargetNgo] = useState('org-ngo-2');
  const [transferQuantity, setTransferQuantity] = useState(30);
  const [transferCourierName, setTransferCourierName] = useState('Pawan Kumar');
  const [transferCourierPhone, setTransferCourierPhone] = useState('+91 98112 33445');
  const [transferCourierVehicle, setTransferCourierVehicle] = useState('Cargo Scooter / Three-Wheeler Tempo');

  // In-House Cooking Modal States
  const [isCookModalOpen, setIsCookModalOpen] = useState(false);
  const [cookMealTitle, setCookMealTitle] = useState('Fresh Vegetable Khichdi & Toor Daal');
  const [cookMealCount, setCookMealCount] = useState(100);
  const [cookDietary, setCookDietary] = useState<DietaryType>('VEGETARIAN');
  const [cookSafeHours, setCookSafeHours] = useState<number>(4);
  const [cookStorageLocation, setCookStorageLocation] = useState('Hot Insulated Holding Cabinet');
  const [cookDeductions, setCookDeductions] = useState<{ [itemId: string]: number }>({});
  const [cookNotes, setCookNotes] = useState('Prepared in community kitchen with rescued grains and fresh produce.');

  // Transfer Pickup OTP Verification Modal
  const [verifyTransferModal, setVerifyTransferModal] = useState<NgoTransferRecord | null>(null);
  const [verifyOtpInput, setVerifyOtpInput] = useState('');
  const [verifyOtpError, setVerifyOtpError] = useState('');

  // Consumer Org Fulfill & Dispatch Modal States
  const [fulfillModalRequest, setFulfillModalRequest] = useState<ConsumerMealRequest | null>(null);
  const [selectedFulfillInventoryId, setSelectedFulfillInventoryId] = useState('');
  const [fulfillQuantity, setFulfillQuantity] = useState(50);
  const [fulfillCourierName, setFulfillCourierName] = useState('Arjun Sharma');
  const [fulfillCourierPhone, setFulfillCourierPhone] = useState('+91 98112 49120');
  const [fulfillCourierVehicle, setFulfillCourierVehicle] = useState('Scooter (UP-14-EA-4912)');
  const [consumerFilter, setConsumerFilter] = useState<'ALL' | 'PENDING' | 'IN_TRANSIT' | 'RECEIVED'>('ALL');

  const [taskQuantity, setTaskQuantity] = useState(30);
  const [taskTargetArea, setTaskTargetArea] = useState('Vijay Nagar');
  const [taskBeneficiary, setTaskBeneficiary] = useState('Migrant Construction Worker Shelter');

  // My NGO organization
  const currentNgo = organizations.find(o => o.id === 'org-ngo-1') || organizations[2] || organizations[0];
  const currentNgoId = currentNgo?.id || 'org-ngo-1';
  const peerNgos = organizations.filter(o => o.id !== currentNgoId && (o.type === 'NGO' || o.type === 'COMMUNITY_KITCHEN'));

  const availableListings = listings.filter(l => l.availableQuantity > 0 && l.status !== 'CANCELLED' && l.status !== 'EXPIRED');
  const myInventory = inventory.filter(i => i.ngoOrgId === currentNgoId);
  const myTasks = tasks.filter(t => t.managingNgoId === currentNgoId);
  const pendingApplicants = users.filter(u => u.appliedNgoId === currentNgoId && u.affiliationStatus === 'APPLICATION_PENDING');
  const myVerifiedVolunteers = users.filter(u => u.orgId === currentNgoId && u.volunteerTier === 'NGO_VERIFIED');
  const myDemands = demands.filter(d => d.ngoOrgId === currentNgoId && d.status !== 'CANCELLED');

  // Inventory Partitions & Filtering
  const [inventoryPartition, setInventoryPartition] = useState<'ALL' | 'COOKED_MEALS' | 'RAW_MATERIALS' | 'BAKERY'>('ALL');
  const cookedItems = React.useMemo(() => myInventory.filter(i => i.category === 'COOKED_MEALS' || i.isPreparedMeal), [myInventory]);
  const rawItems = React.useMemo(() => myInventory.filter(i => i.category === 'RAW_PRODUCE' || i.category === 'PACKAGED_GROCERY'), [myInventory]);
  const bakeryItems = React.useMemo(() => myInventory.filter(i => i.category === 'BAKERY'), [myInventory]);

  const filteredInventory = React.useMemo(() => {
    if (inventoryPartition === 'COOKED_MEALS') return cookedItems;
    if (inventoryPartition === 'RAW_MATERIALS') return rawItems;
    if (inventoryPartition === 'BAKERY') return bakeryItems;
    return myInventory;
  }, [myInventory, inventoryPartition, cookedItems, rawItems, bakeryItems]);

  // Peer NGO Transfers
  const myOutboundTransfers = React.useMemo(() => (transfers || []).filter(t => t.fromNgoId === currentNgoId), [transfers, currentNgoId]);
  const myPendingOutboundTransfers = React.useMemo(() => myOutboundTransfers.filter(t => t.status === 'PENDING_PICKUP'), [myOutboundTransfers]);
  const myInboundPendingTransfers = React.useMemo(() => (transfers || []).filter(t => t.toNgoId === currentNgoId && t.status === 'PENDING_PICKUP'), [transfers, currentNgoId]);

  // Standing Shelter Tie-Ups & Automated Pipeline
  const myTieUps = React.useMemo(() => (tieUps || []).filter(t => t.ngoId === currentNgoId || !t.ngoId), [tieUps, currentNgoId]);
  const pendingTieUps = React.useMemo(() => myTieUps.filter(t => t.status === 'PENDING_APPROVAL'), [myTieUps]);
  const activeTieUps = React.useMemo(() => myTieUps.filter(t => t.status === 'ACTIVE'), [myTieUps]);
  const todayDateStr = new Date().toISOString().split('T')[0];
  const myTodaySlots = React.useMemo(() => (slotExecutions || []).filter(e => e.ngoId === currentNgoId && e.date === todayDateStr), [slotExecutions, currentNgoId, todayDateStr]);
  const [tieUpFeedback, setTieUpFeedback] = useState<string | null>(null);

  // Active Inbound Deliveries awaiting physical check-in at NGO Hub
  const inboundDeliveries = React.useMemo(() => {
    const items: Array<{
      id: string;
      listingId: string;
      sourceOrgName: string;
      title: string;
      quantity: number;
      unit: string;
      category: FoodCategory;
      dietary: DietaryType;
      storage: StorageRequirement;
      pickupLocation: { address: string; cityArea: string };
      collectionDeadline: string;
      consumptionDeadline: string;
      deliveryType: 'DIRECT_REQUEST' | 'AI_ALLOCATION';
      status: string;
      courierName: string;
      courierPhone: string;
      courierVehicle: string;
      pickupOtp: string;
      targetId: string;
    }> = [];

    listings.forEach(l => {
      // 1. Direct NGO Claim Requests approved or dispatched
      if (l.incomingRequests) {
        l.incomingRequests.forEach(req => {
          if (
            req.ngoOrgId === currentNgoId &&
            (req.status === 'APPROVED' || req.status === 'MODIFIED' || req.status === 'DISPATCHED_VERIFIED') &&
            !req.arrivedAtNgo
          ) {
            items.push({
              id: req.id,
              listingId: l.id,
              sourceOrgName: l.sourceOrgName || 'Verified Donor Kitchen',
              title: l.title || 'Surplus Food Batch',
              quantity: req.approvedQuantity || req.requestedQuantity || 0,
              unit: l.unit || 'MEAL_PACKETS',
              category: l.foodCategory || 'COOKED_MEALS',
              dietary: l.dietaryType || 'VEGETARIAN',
              storage: l.storageRequirement || 'ROOM_TEMPERATURE',
              pickupLocation: l.pickupLocation || { address: 'Main Dock', cityArea: 'Zone 1' },
              collectionDeadline: l.collectionDeadline || new Date().toISOString(),
              consumptionDeadline: l.consumptionDeadline || new Date().toISOString(),
              deliveryType: 'DIRECT_REQUEST',
              status: req.status,
              courierName: req.assignedCourierName || 'Pooja Verma',
              courierPhone: req.assignedCourierPhone || '+91 99112 88410',
              courierVehicle: req.assignedVehicle || 'Delivery Van',
              pickupOtp: req.pickupOtp || l.verificationPin || '123456',
              targetId: req.id
            });
          }
        });
      }

      // 2. AI split allocations accepted or collected
      if (l.allocations) {
        l.allocations.forEach(alloc => {
          if (
            alloc.recipientOrgId === currentNgoId &&
            (alloc.status === 'ACCEPTED' || alloc.status === 'COLLECTED') &&
            !alloc.arrivedAtNgo
          ) {
            items.push({
              id: alloc.id,
              listingId: l.id,
              sourceOrgName: l.sourceOrgName || 'Verified Donor Kitchen',
              title: l.title || 'Surplus Food Batch',
              quantity: alloc.allocatedQuantity || 0,
              unit: l.unit || 'MEAL_PACKETS',
              category: l.foodCategory || 'COOKED_MEALS',
              dietary: l.dietaryType || 'VEGETARIAN',
              storage: l.storageRequirement || 'ROOM_TEMPERATURE',
              pickupLocation: l.pickupLocation || { address: 'Main Dock', cityArea: 'Zone 1' },
              collectionDeadline: l.collectionDeadline || new Date().toISOString(),
              consumptionDeadline: l.consumptionDeadline || new Date().toISOString(),
              deliveryType: 'AI_ALLOCATION',
              status: alloc.status,
              courierName: alloc.assignedCourierName || 'Arjun Sharma',
              courierPhone: alloc.assignedCourierPhone || '+91 98765 11223',
              courierVehicle: alloc.assignedCourierVehicle || 'Two-Wheeler (Insulated Bag)',
              pickupOtp: alloc.pickupPin || l.verificationPin || '123456',
              targetId: alloc.id
            });
          }
        });
      }
    });

    return items;
  }, [listings, currentNgoId]);

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* NGO Profile & Hub Stats Bar */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start space-x-3.5">
              <div className="p-3 bg-blue-100 text-blue-700 rounded-2xl">
                <Building2 className="w-7 h-7" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h2 className="text-xl font-bold text-slate-900">{currentNgo.name}</h2>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
                    Redistribution Hub A
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  {currentNgo.location.address} • Daily Hunger Target: {currentNgo.dailyMealDemand} meals
                </p>
              </div>
            </div>

            {/* Hub Metrics */}
            <div className="grid grid-cols-3 gap-3 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100">
              <div className="px-4 py-2 bg-slate-50 rounded-2xl border border-slate-100 text-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Cold Storage</span>
                <span className="text-sm font-bold text-slate-800">{currentNgo.coldStorageCapacityLiters} Liters</span>
              </div>
              <div className="px-4 py-2 bg-slate-50 rounded-2xl border border-slate-100 text-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Active Inventory</span>
                <span className="text-sm font-bold text-blue-600">
                  {myInventory.reduce((acc, curr) => acc + curr.quantityAvailable, 0)} Units
                </span>
              </div>
              <div className="px-4 py-2 bg-slate-50 rounded-2xl border border-slate-100 text-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">FSSAI Status</span>
                <span className="text-sm font-bold text-emerald-600">Verified</span>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex space-x-2 border-t border-slate-100 mt-6 pt-4">
            <button
              onClick={() => setActiveTab('SURPLUS_FEED')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === 'SURPLUS_FEED'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <UtensilsCrossed className="w-4 h-4" />
              <span>Listings & Incoming Surplus</span>
              {inboundDeliveries.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[9px] bg-emerald-400 text-emerald-950 font-black animate-pulse">
                  {inboundDeliveries.length} Inbound
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('INVENTORY')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === 'INVENTORY'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Package className="w-4 h-4" />
              <span>Local Storage Inventory ({myInventory.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('TASKS')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === 'TASKS'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Bike className="w-4 h-4" />
              <span>Last-Mile Volunteer Dispatch ({myTasks.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('VOLUNTEERS')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === 'VOLUNTEERS'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Courier Roster & KYC Badging</span>
              {pendingApplicants.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[9px] bg-amber-200 text-amber-900 font-bold ml-1">
                  {pendingApplicants.length} Pending
                </span>
              )}
            </button>
          </div>
        </div>

        {/* TAB 1: LISTINGS & INCOMING SURPLUS */}
        {activeTab === 'SURPLUS_FEED' && (
          <div className="space-y-6">

            {/* TOP BROADCAST BANNER & DEMAND ACTION BAR */}
            <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-3xl p-6 text-white shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-blue-500/30 text-blue-200 border border-blue-400/30 uppercase tracking-wider">
                    Community Hunger Dispatch & Demand Broadcast
                  </span>
                  {myDemands.length > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-amber-950">
                      {myDemands.length} Active Demands
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-bold tracking-tight">Need Food or Raw Dry Rations for Your Community?</h3>
                <p className="text-xs text-blue-200 max-w-2xl font-medium">
                  Broadcast custom demand requests to local banquet hotels, caterers, and grocery donors. Request hot prepared meals (in number of meals) or raw grains like rice, daal, and flour (in KGs).
                </p>
              </div>

              <button
                onClick={() => {
                  setDemandType('PREPARED_MEALS');
                  setDemandCategory('COOKED_MEALS');
                  setDemandQuantity(100);
                  setDemandTitle('Hot Cooked Dinner Meals (Khichdi / Veg Pulao)');
                  setIsDemandModalOpen(true);
                }}
                className="px-5 py-3 bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-black rounded-2xl shadow-md transition flex items-center gap-2 shrink-0 active:scale-98"
              >
                <PlusCircle className="w-4 h-4 text-slate-950" />
                <span>+ Post Food / Ration Demand</span>
              </button>
            </div>

            {/* DEMAND REQUESTS SECTION: BROADCASTED TO PROVIDERS */}
            {myDemands.length > 0 && (
              <div className="space-y-3 p-5 bg-gradient-to-br from-slate-50 to-blue-50/40 rounded-3xl border border-blue-200/80 shadow-2xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <HandHeart className="w-4 h-4 text-emerald-600" />
                    <h3 className="text-sm font-bold text-slate-900">Active Demand Broadcasts from Your Hub ({myDemands.length})</h3>
                  </div>
                  <span className="text-[10px] text-slate-400 font-semibold">
                    Visible to area commercial kitchens, banquet halls & donors
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {myDemands.map((demand) => {
                    const timeRem = formatTimeRemaining(demand.neededByTimestamp);
                    return (
                      <div 
                        key={demand.id}
                        className="p-4 bg-white rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between space-y-3"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-1.5">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              demand.requestType === 'PREPARED_MEALS' 
                                ? 'bg-blue-100 text-blue-800' 
                                : 'bg-emerald-100 text-emerald-800'
                            }`}>
                              {demand.requestType === 'PREPARED_MEALS' ? '🍲 Cooked Meals Demand' : '🌾 Raw Grocery Demand'}
                            </span>

                            <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md border flex items-center gap-1 ${
                              demand.urgencyLevel === 'CRITICAL_URGENT'
                                ? 'bg-rose-50 text-rose-800 border-rose-300 animate-pulse'
                                : demand.urgencyLevel === 'HIGH'
                                ? 'bg-amber-50 text-amber-800 border-amber-300'
                                : 'bg-slate-50 text-slate-700 border-slate-200'
                            }`}>
                              <Clock className="w-3 h-3" />
                              <span>Needs within {timeRem.text}</span>
                            </span>
                          </div>

                          <h4 className="font-extrabold text-slate-900 text-sm">
                            {demand.quantity} {demand.unit === 'MEAL_PACKETS' ? 'Meals' : 'KG'} of {demand.title}
                          </h4>

                          <p className="text-[11px] text-slate-600 font-medium mt-1">
                            <strong>Beneficiary Target:</strong> {demand.beneficiaryDescription}
                          </p>

                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {demand.dietaryPreference && (
                              <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-700">
                                {demand.dietaryPreference}
                              </span>
                            )}
                            <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-slate-100 text-slate-700">
                              {demand.deliveryMode === 'NGO_PICKUP' ? 'NGO Courier Pickup Available' : 'Donor Drop-off Requested'}
                            </span>
                          </div>

                          {demand.notes && (
                            <p className="text-[10px] text-slate-500 italic mt-2 bg-slate-50 p-2 rounded-xl">
                              "{demand.notes}"
                            </p>
                          )}
                        </div>

                        <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                          <span className={`text-[11px] font-bold ${demand.status === 'FULFILLED' ? 'text-emerald-700' : 'text-blue-700'}`}>
                            {demand.status === 'FULFILLED' ? '✅ Demand Fulfilled' : '📢 Broadcasting Live to Area Donors'}
                          </span>

                          <div className="flex items-center gap-1.5">
                            {demand.status !== 'FULFILLED' && (
                              <button
                                onClick={() => {
                                  fulfillDemandRequest(demand.id);
                                  alert(`Marked "${demand.title}" as fulfilled!`);
                                }}
                                className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg text-[10px] font-bold border border-emerald-200 transition"
                              >
                                Mark Fulfilled
                              </button>
                            )}

                            <button
                              onClick={() => {
                                if (confirm("Withdraw this demand broadcast?")) {
                                  cancelDemandRequest(demand.id);
                                }
                              }}
                              className="p-1 hover:bg-slate-100 text-slate-400 hover:text-rose-600 rounded-lg transition"
                              title="Cancel / Withdraw Demand"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            
            {/* SECTION 1: ACTIVE INBOUND DELIVERIES AWAITING NGO HUB ARRIVAL */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-900">Active Inbound Deliveries & Incoming Surplus</h3>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-blue-100 text-blue-800">
                      {inboundDeliveries.length} Awaiting NGO Hub Arrival
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    Surplus food stacks currently in transit or approved for dispatch by providers. Check-in upon physical arrival at your hub to transfer into local storage.
                  </p>
                </div>
              </div>

              {inboundDeliveries.length === 0 ? (
                <div className="p-8 bg-white rounded-3xl border border-dashed border-slate-200 text-center">
                  <Truck className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs font-bold text-slate-700">No incoming surplus shipments currently in transit to your hub</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">When food providers approve your pickup requests or AI splits, they will appear here with live transit tracking and gate OTPs.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {inboundDeliveries.map((inbound) => {
                    const safeRem = formatTimeRemaining(inbound.consumptionDeadline);
                    return (
                      <div 
                        key={`${inbound.listingId}-${inbound.id}`}
                        className="bg-white rounded-3xl border-2 border-blue-200 p-6 shadow-xs hover:border-blue-400 transition flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                                {inbound.sourceOrgName}
                              </span>
                              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                                {inbound.deliveryType === 'AI_ALLOCATION' ? 'AI Recommended Allocation' : (inbound.status === 'MODIFIED' ? 'Approved (Counter-Offered)' : 'Direct Request Approved')}
                              </span>
                            </div>
                            
                            {/* Safe window countdown badge */}
                            <span className={`text-xs font-black px-2.5 py-1 rounded-lg border flex items-center gap-1 shadow-2xs ${
                              safeRem.isUrgent 
                                ? 'text-rose-700 bg-rose-50 border-rose-300 animate-pulse' 
                                : 'text-amber-700 bg-amber-50 border-amber-300'
                            }`}>
                              <Clock className="w-3.5 h-3.5" />
                              <span>{safeRem.text} safe left</span>
                            </span>
                          </div>

                          <h4 className="font-extrabold text-slate-900 text-base">
                            {inbound.quantity} {(inbound.unit || 'units').toLowerCase().replace('_', ' ')} of {inbound.title}
                          </h4>

                          <div className="flex flex-wrap gap-2 my-2.5">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                              {inbound.dietary}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-100 text-blue-800">
                              {(inbound.storage || '').replace('_', ' ')}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-100 text-purple-800">
                              {(inbound.category || '').replace('_', ' ')}
                            </span>
                          </div>

                          {/* Exact Provider Safe Consumption Window Box */}
                          <div className="p-3 bg-amber-50/90 rounded-2xl border border-amber-200 text-xs space-y-1 mb-3">
                            <div className="flex items-center justify-between text-amber-950 font-bold">
                              <span className="flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5 text-amber-600" />
                                <span>Safe Consumption Window: {safeRem.text} remaining</span>
                              </span>
                              <span className="text-[11px] font-semibold text-amber-800">
                                Safe until {formatDateTime(inbound.consumptionDeadline)}
                              </span>
                            </div>
                            <p className="text-[10px] text-amber-800/80">
                              * Lineage preserved from provider kitchen markings. Safe countdown continues seamlessly during transit and in NGO storage.
                            </p>
                          </div>

                          {/* Courier & Gate OTP info */}
                          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/90 text-xs space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Courier in Transit</span>
                                <span className="font-bold text-slate-800 flex items-center gap-1 mt-0.5">
                                  <Bike className="w-3.5 h-3.5 text-blue-600" />
                                  {inbound.courierName} ({inbound.courierVehicle})
                                </span>
                                <span className="text-[11px] text-slate-500 font-medium">Contact: {inbound.courierPhone}</span>
                              </div>
                              <div className="text-right">
                                <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Gate Pickup OTP</span>
                                <span className="font-mono text-sm font-black text-blue-700 bg-white px-2.5 py-0.5 rounded-lg border border-blue-300 inline-block shadow-2xs mt-0.5">
                                  {inbound.pickupOtp}
                                </span>
                              </div>
                            </div>
                            <p className="text-[11px] text-slate-500 border-t border-slate-200/70 pt-1.5">
                              <strong>Loading Bay Address:</strong> {inbound.pickupLocation?.address || 'Loading Bay'} ({inbound.pickupLocation?.cityArea || 'Local Zone'})
                            </p>
                          </div>
                        </div>

                        {/* Check-in Arrival Action Row */}
                        <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <span className={`w-2.5 h-2.5 rounded-full ${inbound.status === 'DISPATCHED_VERIFIED' || inbound.status === 'COLLECTED' ? 'bg-emerald-500 animate-pulse' : 'bg-blue-500'}`} />
                            <span className="text-xs font-bold text-slate-700">
                              {inbound.status === 'DISPATCHED_VERIFIED' || inbound.status === 'COLLECTED'
                                ? 'Dock Gate Handoff Verified — In Transit to Hub'
                                : 'Provider Approved — Courier Dispatched'}
                            </span>
                          </div>

                          <button
                            onClick={() => {
                              checkInNgoArrival(
                                inbound.listingId,
                                inbound.deliveryType === 'AI_ALLOCATION' ? 'AI_ALLOCATION' : 'NGO_REQUEST',
                                inbound.targetId
                              );
                              alert(`Check-in complete! ${inbound.quantity} ${inbound.unit.toLowerCase().replace('_', ' ')} are now transferred into your Local Storage Inventory ledger with remaining safe window preserved.`);
                            }}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition flex items-center gap-1.5 active:scale-98"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Check-in Arrival at NGO Hub</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* SECTION 2: AVAILABLE SURPLUS LISTINGS BROADCASTS */}
            <div className="space-y-4 pt-6 border-t border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-900">Available Surplus Listings Broadcasts</h3>
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                      {availableListings.length} Active Batches
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    Live surplus food batches published by commercial kitchens. Request pickup allocations from any remaining batch quantity.
                  </p>
                </div>
              </div>

              {availableListings.length === 0 ? (
                <div className="p-12 bg-white rounded-3xl border border-dashed border-slate-200 text-center">
                  <UtensilsCrossed className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <h4 className="font-bold text-slate-800">No active surplus listings in the area right now</h4>
                  <p className="text-xs text-slate-500 mt-1">Switch to the Food Provider persona to publish a surplus batch.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {availableListings.map((listing) => {
                    const rem = formatTimeRemaining(listing.collectionDeadline);
                    const safeRem = formatTimeRemaining(listing.consumptionDeadline);
                    const myPendingRequest = listing.incomingRequests?.find(r => r.ngoOrgId === currentNgoId && r.status === 'PENDING');
                    const myApprovedRequests = listing.incomingRequests?.filter(r => r.ngoOrgId === currentNgoId && (r.status === 'APPROVED' || r.status === 'MODIFIED' || r.status === 'DISPATCHED_VERIFIED')) || [];
                    const myAllocations = listing.allocations?.filter(a => a.recipientOrgId === currentNgoId && (a.status === 'ACCEPTED' || a.status === 'COLLECTED')) || [];
                    const alreadyClaimedUnits = myApprovedRequests.reduce((sum, r) => sum + (r.approvedQuantity || r.requestedQuantity || 0), 0) +
                      myAllocations.reduce((sum, a) => sum + (a.allocatedQuantity || 0), 0);

                    return (
                      <div 
                        key={listing.id}
                        className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs hover:border-blue-300 transition flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-start justify-between mb-3">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                              {listing.sourceOrgName}
                            </span>
                            <span className="text-xs font-extrabold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              <span>Pickup: {rem.text}</span>
                            </span>
                          </div>

                          <h4 className="font-bold text-slate-900 text-base">{listing.title}</h4>
                          
                          <div className="flex flex-wrap gap-2 my-2.5">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800">
                              {listing.dietaryType}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-100 text-blue-800">
                              {(listing.storageRequirement || '').replace('_', ' ')}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-100 text-purple-800">
                              {(listing.foodCategory || '').replace('_', ' ')}
                            </span>
                          </div>

                          <p className="text-xs text-slate-500 font-medium">
                            <strong className="text-slate-800">Pickup Address:</strong> {listing.pickupLocation?.address || 'Service Loading Bay'} ({listing.pickupLocation?.cityArea || 'Local Zone'})
                          </p>
                          {listing.notes && (
                            <p className="text-[11px] text-slate-500 italic mt-1 bg-slate-50 p-2 rounded-xl">
                              "{listing.notes}"
                            </p>
                          )}

                          {/* Safe consumption notice */}
                          <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-600 bg-slate-50 p-2 rounded-xl border border-slate-100">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-amber-600" />
                              <span>Safe window: <strong>{safeRem.text} left</strong></span>
                            </span>
                            <span className="text-slate-400">Safe until {formatDateTime(listing.consumptionDeadline)}</span>
                          </div>

                          {alreadyClaimedUnits > 0 && (
                            <div className="mt-2 p-2 bg-blue-50/80 rounded-xl border border-blue-200 text-[11px] text-blue-900">
                              <strong>Notice:</strong> Your hub has already claimed <strong>{alreadyClaimedUnits} {listing.unit.toLowerCase().replace('_', ' ')}</strong> from this batch (tracked in Inbound Deliveries above). You can request more from the remaining <strong>{listing.availableQuantity}</strong> units.
                            </div>
                          )}

                          {myPendingRequest && (
                            <div className="mt-2 p-2.5 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-center justify-between">
                              <span className="flex items-center gap-1.5 font-bold">
                                <Clock className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                                <span>Pickup Request Pending: {myPendingRequest.requestedQuantity} {listing.unit.toLowerCase().replace('_', ' ')}</span>
                              </span>
                              <span className="text-[10px] bg-amber-200 text-amber-900 font-extrabold px-1.5 py-0.5 rounded">
                                AWAITING PROVIDER
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Bottom Row: Batch Availability & Action Button */}
                        <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between">
                          <div>
                            <span className="text-[10px] text-slate-400 font-bold block">Available Remaining:</span>
                            <span className="text-base font-extrabold text-blue-600">
                              {listing.availableQuantity} {listing.unit.toLowerCase().replace('_', ' ')}
                            </span>
                          </div>

                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setRequestModalListing(listing);
                                setRequestQuantity(Math.min(listing.availableQuantity, currentNgo.dailyMealDemand || 100));
                                setRequestNotes('');
                              }}
                              className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition flex items-center gap-1.5"
                            >
                              <Inbox className="w-3.5 h-3.5" />
                              <span>Request Pickup from Provider</span>
                            </button>

                            <button
                              onClick={() => setScanModalListing(listing)}
                              className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl shadow-xs transition flex items-center gap-1"
                            >
                              <QrCode className="w-3.5 h-3.5 text-emerald-400" />
                              <span>QR</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 2: LOCAL INVENTORY LEDGER */}
        {activeTab === 'INVENTORY' && (
          <div className="space-y-6">
            {/* Top Action & Header Bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-slate-900">NGO Local Storage & Inventory Hub</h3>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-100 text-emerald-800">
                    {myInventory.length} Active Lots
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Partitioned goods ledger: Cooked meals (high spoil risk), raw bulk grains & produce, and bakery staging.
                </p>
              </div>

              <button
                onClick={() => {
                  setIsCookModalOpen(true);
                  // Pre-populate deductions to 0
                  const initialDeductions: { [id: string]: number } = {};
                  rawItems.forEach(item => {
                    initialDeductions[item.id] = 0;
                  });
                  setCookDeductions(initialDeductions);
                }}
                className="px-4 py-2.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-2xl text-xs font-bold shadow-xs transition flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Soup className="w-4 h-4" />
                <span>+ Log In-House Cooked Meals</span>
              </button>
            </div>

            {/* Partition Selector Navigation Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                onClick={() => setInventoryPartition('ALL')}
                className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
                  inventoryPartition === 'ALL'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>All Goods</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                  inventoryPartition === 'ALL' ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-600'
                }`}>
                  {myInventory.length}
                </span>
              </button>

              <button
                onClick={() => setInventoryPartition('COOKED_MEALS')}
                className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
                  inventoryPartition === 'COOKED_MEALS'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-white hover:bg-amber-50 text-slate-600 border border-slate-200'
                }`}
              >
                <Flame className="w-3.5 h-3.5 text-amber-500" />
                <span>🍲 Cooked Meals</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                  inventoryPartition === 'COOKED_MEALS' ? 'bg-amber-700 text-white' : 'bg-amber-100 text-amber-900'
                }`}>
                  {cookedItems.length}
                </span>
                <span className="text-[10px] text-amber-600 font-bold ml-1 hidden md:inline">
                  (High Spoil Risk)
                </span>
              </button>

              <button
                onClick={() => setInventoryPartition('RAW_MATERIALS')}
                className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
                  inventoryPartition === 'RAW_MATERIALS'
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'bg-white hover:bg-emerald-50 text-slate-600 border border-slate-200'
                }`}
              >
                <Wheat className="w-3.5 h-3.5 text-emerald-600" />
                <span>🌾 Raw Materials & Grains</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                  inventoryPartition === 'RAW_MATERIALS' ? 'bg-emerald-800 text-white' : 'bg-emerald-100 text-emerald-900'
                }`}>
                  {rawItems.length}
                </span>
                <span className="text-[10px] text-emerald-600 font-bold ml-1 hidden md:inline">
                  (Kitchen Staples)
                </span>
              </button>

              <button
                onClick={() => setInventoryPartition('BAKERY')}
                className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
                  inventoryPartition === 'BAKERY'
                    ? 'bg-purple-700 text-white shadow-xs'
                    : 'bg-white hover:bg-purple-50 text-slate-600 border border-slate-200'
                }`}
              >
                <Croissant className="w-3.5 h-3.5 text-purple-500" />
                <span>🥖 Bakery & Breads</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                  inventoryPartition === 'BAKERY' ? 'bg-purple-800 text-white' : 'bg-purple-100 text-purple-900'
                }`}>
                  {bakeryItems.length}
                </span>
              </button>
            </div>

            {/* SECTION: ACTIVE OUTBOUND PEER NGO TRANSFERS (WITH PICKUP VERIFICATION OTP) */}
            {myPendingOutboundTransfers.length > 0 && (
              <div className="bg-white rounded-3xl border-2 border-amber-300 p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-amber-100 text-amber-800 rounded-xl">
                      <Truck className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">
                        Active Outbound Peer NGO Transfers ({myPendingOutboundTransfers.length} Awaiting Bay Pickup)
                      </h4>
                      <p className="text-xs text-slate-500">
                        Stock is reserved in vault. The transport courier must present their 6-digit OTP at loading dock to complete handoff.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                  {myPendingOutboundTransfers.map((trans) => (
                    <div 
                      key={trans.id}
                      className="bg-amber-50/50 rounded-2xl border border-amber-200 p-4 flex flex-col justify-between space-y-3"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="font-bold text-slate-800">Transfer to: {trans.toNgoName}</span>
                          <span className="text-[10px] font-black bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full">
                            PENDING PICKUP
                          </span>
                        </div>
                        <h5 className="font-bold text-slate-900 text-sm">
                          {trans.quantity} {trans.unit.toLowerCase()} • {trans.itemDescription}
                        </h5>
                        <p className="text-[11px] text-slate-500 font-medium mt-1">
                          <strong>Assigned Courier:</strong> {trans.courierName} ({trans.courierPhone}) — {trans.courierVehicle}
                        </p>
                      </div>

                      {/* Prominent OTP Display Box */}
                      <div className="p-3 bg-white rounded-xl border border-amber-300 flex items-center justify-between shadow-2xs">
                        <div>
                          <span className="text-[9px] uppercase font-bold text-amber-700 block tracking-wider">
                            Loading Dock Pickup OTP
                          </span>
                          <span className="text-xl font-black font-mono tracking-widest text-slate-900">
                            {trans.pickupOtp}
                          </span>
                        </div>
                        <button
                          onClick={() => {
                            if (navigator.clipboard) {
                              navigator.clipboard.writeText(trans.pickupOtp);
                              alert(`Copied Pickup OTP "${trans.pickupOtp}" to clipboard!`);
                            }
                          }}
                          className="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 rounded-lg text-xs font-bold border border-amber-200 transition flex items-center gap-1"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy OTP</span>
                        </button>
                      </div>

                      {/* Actions */}
                      <div className="space-y-1.5 pt-1">
                        <button
                          onClick={() => {
                            setVerifyTransferModal(trans);
                            setVerifyOtpInput('');
                            setVerifyOtpError('');
                          }}
                          className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center justify-center gap-1.5"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                          <span>Verify Courier Pickup & Complete Transfer</span>
                        </button>

                        <button
                          onClick={() => {
                            if (confirm(`Cancel outbound transfer of ${trans.quantity} ${trans.unit} to ${trans.toNgoName}? Stock will be restored to your local storage.`)) {
                              cancelNgoToNgoTransfer(trans.id);
                            }
                          }}
                          className="w-full text-center text-[10px] text-slate-400 hover:text-rose-600 font-bold transition py-1"
                        >
                          Cancel Transfer & Restore Reserved Stock
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SECTION: INBOUND PEER RELAY NOTICE */}
            {myInboundPendingTransfers.length > 0 && (
              <div className="p-4 bg-blue-50/80 rounded-2xl border border-blue-200 flex items-center justify-between text-xs text-blue-900">
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-blue-600 animate-pulse" />
                  <span>
                    <strong>Incoming Peer Transfers ({myInboundPendingTransfers.length}):</strong> Stock arriving from peer NGOs via courier relay. Handoff OTPs will be verified upon bay loading.
                  </span>
                </div>
              </div>
            )}

            {/* PARTITIONED INVENTORY ITEMS GRID */}
            {filteredInventory.length === 0 ? (
              <div className="p-12 bg-white rounded-3xl border border-dashed border-slate-200 text-center">
                <Package className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-700">
                  {inventoryPartition === 'COOKED_MEALS' && 'No cooked meals currently in storage.'}
                  {inventoryPartition === 'RAW_MATERIALS' && 'No raw produce or grain staples in storage.'}
                  {inventoryPartition === 'BAKERY' && 'No bakery items currently in storage.'}
                  {inventoryPartition === 'ALL' && 'No inventory items in stock.'}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {inventoryPartition === 'COOKED_MEALS'
                    ? 'Check incoming surplus from donors or use the "+ Log In-House Cooked Meals" button to prepare meals from raw stock.'
                    : 'Request surplus from donors or post a ration demand request on the broadcast network.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredInventory.map((item) => {
                  const safeRem = formatTimeRemaining(item.safeUntil);
                  const isCooked = item.category === 'COOKED_MEALS' || item.isPreparedMeal;
                  const isRaw = item.category === 'RAW_PRODUCE' || item.category === 'PACKAGED_GROCERY';
                  const isBakery = item.category === 'BAKERY';

                  return (
                    <div 
                      key={item.id}
                      className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between hover:border-slate-300 transition"
                    >
                      <div>
                        {/* Partition Badge & Storage Vault */}
                        <div className="flex items-center justify-between mb-2">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            isCooked
                              ? 'bg-amber-100 text-amber-900 border-amber-200'
                              : isRaw
                              ? 'bg-emerald-100 text-emerald-900 border-emerald-200'
                              : 'bg-purple-100 text-purple-900 border-purple-200'
                          }`}>
                            {isCooked && '🍲 Prepared Meal'}
                            {isRaw && '🌾 Raw Ingredients & Grains'}
                            {isBakery && '🥖 Bakery & Confectionery'}
                          </span>
                          <span className="text-[10px] font-bold text-slate-400">
                            Vault: {item.storageLocation}
                          </span>
                        </div>

                        <h4 className="font-bold text-slate-900 text-sm">{item.description}</h4>
                        <p className="text-xs text-slate-500 font-medium mt-0.5">
                          Source: {item.sourceDonorName}
                        </p>

                        <div className="my-3 p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                          <div className="flex items-center justify-between">
                            <div>
                              <span className="text-[10px] text-slate-400 font-semibold block uppercase">Available Stock</span>
                              <span className="text-base font-extrabold text-blue-600">
                                {item.quantityAvailable} {item.unit.toLowerCase().replace('_', ' ')}
                              </span>
                            </div>
                            <div className="text-right">
                              <span className="text-[10px] text-slate-400 font-semibold block uppercase">Remaining Safe Window</span>
                              <span className={`text-xs font-black px-2 py-0.5 rounded-md border flex items-center gap-1 justify-end ${
                                safeRem.isUrgent
                                  ? 'text-rose-700 bg-rose-50 border-rose-300 animate-pulse'
                                  : 'text-amber-700 bg-amber-50 border-amber-200'
                              }`}>
                                <Clock className="w-3 h-3" />
                                <span>{safeRem.text} left</span>
                              </span>
                              <span className="text-[10px] text-slate-500 font-medium block mt-0.5">
                                Until {formatDateTime(item.safeUntil)}
                              </span>
                            </div>
                          </div>
                          <div className="text-[10px] text-slate-400 border-t border-slate-200/60 pt-1 flex justify-between">
                            <span>Received: {formatDateTime(item.receivedAt)}</span>
                            <span className="italic text-emerald-700 font-semibold">
                              {item.isPreparedMeal ? '👨‍🍳 In-House Recipe' : '📦 Rescued Surplus'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Operational Action Buttons (COOK MEALS BUTTON REMOVED AS REQUESTED) */}
                      <div className="pt-3 border-t border-slate-100 space-y-2">
                        {/* Dispatch to Volunteer Fleet */}
                        <button
                          onClick={() => {
                            setTaskModalItem(item);
                            setTaskQuantity(Math.min(item.quantityAvailable, 30));
                          }}
                          disabled={item.quantityAvailable <= 0}
                          className="w-full py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition flex items-center justify-center gap-1.5 disabled:opacity-50"
                        >
                          <Bike className="w-3.5 h-3.5" />
                          <span>Dispatch to Volunteers</span>
                        </button>

                        {/* Transfer to Peer NGO (With Courier Pickup Verification) */}
                        <button
                          onClick={() => {
                            setTransferModalItem(item);
                            setTransferQuantity(Math.min(item.quantityAvailable, 25));
                          }}
                          disabled={item.quantityAvailable <= 0}
                          className="w-full py-1.5 px-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[11px] font-bold border border-slate-200 transition flex items-center justify-center gap-1 disabled:opacity-50"
                          title="Rebalance excess to peer NGO with pickup verification OTP"
                        >
                          <ArrowRightLeft className="w-3.5 h-3.5 text-slate-500" />
                          <span>Transfer to Peer NGO</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: VOLUNTEER ROSTER & KYC BADGING */}
        {activeTab === 'VOLUNTEERS' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Volunteer Courier Roster & Credentialing Hub</h3>
                <p className="text-xs text-slate-500 font-medium">
                  Review applicant transport licenses, approve affiliation badges, and coordinate verified last-mile couriers.
                </p>
              </div>
            </div>

            {/* Section A: Pending Applications */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
              <div className="flex items-center space-x-2 mb-4">
                <Users className="w-5 h-5 text-amber-600" />
                <h4 className="font-bold text-sm text-slate-900">
                  Pending Courier Affiliation Requests ({pendingApplicants.length})
                </h4>
              </div>

              {pendingApplicants.length === 0 ? (
                <div className="p-6 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-center">
                  <p className="text-xs text-slate-500 font-medium">
                    No pending courier verification applications at this time.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingApplicants.map((applicant) => (
                    <div 
                      key={applicant.id}
                      className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="flex items-start space-x-3.5">
                        <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-sm shrink-0">
                          {applicant.name.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h5 className="font-bold text-slate-900 text-sm">{applicant.name}</h5>
                            <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-amber-200 text-amber-900">
                              Applicant
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 font-medium mt-0.5">
                            Transport: <strong>{applicant.vehicleType || 'Scooter'}</strong> (Plate: {applicant.vehicleNumber || 'Pending'}) • Max Payload: <strong>{applicant.carryingCapacityKg || 25} kg</strong>
                          </p>
                          {applicant.applicationNotes && (
                            <p className="text-[11px] text-slate-500 italic mt-1 bg-white/80 p-2 rounded-xl border border-amber-200/60">
                              "{applicant.applicationNotes}"
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => {
                            rejectVolunteerAffiliation(applicant.id, 'org-ngo-1');
                            alert(`Application for ${applicant.name} declined.`);
                          }}
                          className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/60 transition"
                        >
                          Decline
                        </button>
                        <button
                          onClick={() => {
                            approveVolunteerAffiliation(applicant.id, 'org-ngo-1');
                            alert(`Verified & Badged ${applicant.name}! They are now authorized to collect and deliver food.`);
                          }}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve & Issue Courier Badge</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Section B: Active Verified Courier Network */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
              <div className="flex items-center space-x-2 mb-4">
                <Bike className="w-5 h-5 text-blue-600" />
                <h4 className="font-bold text-sm text-slate-900">
                  Active NGO-Verified Courier Pool ({myVerifiedVolunteers.length})
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {myVerifiedVolunteers.map((vol) => (
                  <div 
                    key={vol.id}
                    className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-800 flex items-center justify-center font-bold text-sm">
                        {vol.name.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h5 className="font-bold text-slate-900 text-sm">{vol.name}</h5>
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800">
                            Verified
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 font-medium">
                          {vol.vehicleType} ({vol.carryingCapacityKg}kg payload) • {vol.totalMealsDelivered} delivered
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-black text-emerald-600 bg-white px-2 py-0.5 rounded-lg border border-slate-200">
                        {vol.reliabilityScore}%
                      </span>
                      <span className="block text-[9px] text-slate-400 font-semibold mt-0.5">Reliability</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB 3: LAST-MILE DISTRIBUTION & CONSUMER ORG DISPATCH */}
        {activeTab === 'TASKS' && (
          <div className="space-y-6">
            
            {/* SECTION 0: STANDING SHELTER TIE-UPS & AUTOMATED RECURRING SUPPLY ENGINE */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-5">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 bg-gradient-to-tr from-amber-500 to-orange-500 text-white rounded-2xl shadow-xs">
                    <HeartHandshake className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">
                        Standing Shelter Tie-Ups & Automated Daily Supply Engine
                      </h3>
                      <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                        {activeTieUps.length} ACTIVE PARTNERSHIPS
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 font-medium">
                      Standing agreements with Old Age Homes & Shelters. The engine audits NGO vault inventory daily, auto-allotting cooked meals or auto-requisitioning deficits from donors.
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    const res = runAutomaticDailyAllotment();
                    setTieUpFeedback(`⚡ Daily Auto-Allotment Engine executed: ${res.dispatchedCount} slot(s) auto-dispatched from vault, ${res.deficitCount} slot(s) deficit auto-requisitioned from donors!`);
                  }}
                  className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-2xl text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-300" />
                  <span>Run Daily Auto-Allotment Engine</span>
                </button>
              </div>

              {/* Feedback toast */}
              {tieUpFeedback && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-900 flex items-center justify-between gap-3 animate-in fade-in">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="font-semibold">{tieUpFeedback}</span>
                  </div>
                  <button
                    onClick={() => setTieUpFeedback(null)}
                    className="text-emerald-700 hover:text-emerald-900 font-bold p-1 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* PENDING TIE-UP PROPOSALS AWAITING NGO ACCEPTANCE */}
              {pendingTieUps.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-xs font-extrabold uppercase text-amber-800 tracking-wider flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    <span>Incoming Standing Partnership Proposals Awaiting Your Approval ({pendingTieUps.length})</span>
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {pendingTieUps.map(proposal => (
                      <div 
                        key={proposal.id}
                        className="bg-amber-50/70 border-2 border-amber-300 rounded-3xl p-5 shadow-xs flex flex-col justify-between space-y-4"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-amber-900 border border-amber-200">
                              {proposal.consumerOrgType.replace('_', ' ')}
                            </span>
                            <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-950 border border-amber-400">
                              PROPOSAL PENDING
                            </span>
                          </div>

                          <h4 className="text-base font-bold text-slate-900">{proposal.consumerOrgName}</h4>
                          <div className="text-lg font-black text-amber-950 mt-1">
                            {proposal.totalDailyMeals} Total Meals / Day (Standing Agreement)
                          </div>

                          <div className="grid grid-cols-3 gap-2 mt-3 p-3 bg-white/90 rounded-2xl border border-amber-200 text-center text-xs">
                            <div className="p-1.5 bg-amber-50 rounded-xl">
                              <span className="block text-[10px] text-amber-700 font-bold">Breakfast</span>
                              <span className="font-black text-amber-950">{proposal.dailyQuotas?.breakfast?.mealCount || 0}</span>
                              <span className="block text-[9px] text-slate-400 font-semibold">{proposal.dailyQuotas?.breakfast?.targetTime || '8:00 AM'}</span>
                            </div>
                            <div className="p-1.5 bg-orange-50 rounded-xl">
                              <span className="block text-[10px] text-orange-700 font-bold">Lunch</span>
                              <span className="font-black text-orange-950">{proposal.dailyQuotas?.lunch?.mealCount || 0}</span>
                              <span className="block text-[9px] text-slate-400 font-semibold">{proposal.dailyQuotas?.lunch?.targetTime || '1:00 PM'}</span>
                            </div>
                            <div className="p-1.5 bg-indigo-50 rounded-xl">
                              <span className="block text-[10px] text-indigo-700 font-bold">Dinner</span>
                              <span className="font-black text-indigo-950">{proposal.dailyQuotas?.dinner?.mealCount || 0}</span>
                              <span className="block text-[9px] text-slate-400 font-semibold">{proposal.dailyQuotas?.dinner?.targetTime || '7:30 PM'}</span>
                            </div>
                          </div>

                          <div className="mt-2.5 text-[11px] text-slate-600 space-y-0.5">
                            <div><strong>Delivery To:</strong> {proposal.deliveryAddress}</div>
                            <div><strong>Contact Incharge:</strong> {proposal.contactPerson} ({proposal.contactPhone})</div>
                            {proposal.specialInstructions && (
                              <div className="italic text-amber-800 mt-1">"{proposal.specialInstructions}"</div>
                            )}
                          </div>
                        </div>

                        <div className="pt-3 border-t border-amber-200/80 flex items-center justify-end gap-2">
                          <button
                            onClick={() => {
                              rejectTieUp(proposal.id);
                              setTieUpFeedback(`Declined proposal from ${proposal.consumerOrgName}.`);
                            }}
                            className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-800 cursor-pointer"
                          >
                            Decline
                          </button>
                          <button
                            onClick={() => {
                              acceptTieUp(proposal.id);
                              setTieUpFeedback(`🎉 Tie-Up partnership with ${proposal.consumerOrgName} accepted! Automatic daily transactions activated.`);
                            }}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Accept Standing Tie-Up Partnership</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ACTIVE STANDING TIE-UPS & LIVE PIPELINE */}
              {activeTieUps.length === 0 && pendingTieUps.length === 0 ? (
                <div className="p-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-center">
                  <HeartHandshake className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs font-bold text-slate-700">No Standing Tie-Up Partnerships Active</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">When local shelters request a recurring supply tie-up, proposals will appear here for review and automated daily execution.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <h4 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider">
                    Active Standing Tie-Up Commitments & Today's Automated Pipeline ({todayDateStr})
                  </h4>
                  {activeTieUps.map(tieUp => {
                    const todaySlots = myTodaySlots.filter(s => s.tieUpId === tieUp.id);

                    return (
                      <div 
                        key={tieUp.id}
                        className="bg-slate-50/70 border border-slate-200 rounded-3xl p-5 space-y-4"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
                          <div>
                            <div className="flex items-center gap-2">
                              <h5 className="font-bold text-slate-900 text-base">{tieUp.consumerOrgName}</h5>
                              <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                                🟢 ACTIVE CONTRACT
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 font-medium mt-0.5">
                              Standing Demand: <strong className="text-emerald-700">{tieUp.totalDailyMeals} Meals / Day</strong> • {tieUp.deliveryAddress}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold text-slate-600 bg-white px-3 py-1 rounded-xl border border-slate-200">
                              Contact: {tieUp.contactPerson} ({tieUp.contactPhone})
                            </span>
                          </div>
                        </div>

                        {/* Slots Pipeline Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          {(['BREAKFAST', 'LUNCH', 'DINNER'] as SlotType[]).map(slotName => {
                            const slotKey = slotName.toLowerCase() as 'breakfast' | 'lunch' | 'dinner';
                            const quota = tieUp.dailyQuotas?.[slotKey];
                            const exec = todaySlots.find(s => s.slot === slotName);
                            const isDispatched = exec?.status === 'AUTO_DISPATCHED';
                            const isReceived = exec?.status === 'FULFILLED_AND_RECEIVED';
                            const isAwaiting = exec?.status === 'AWAITING_STOCK' || !exec;

                            const icon = slotName === 'BREAKFAST' ? <Coffee className="w-3.5 h-3.5 text-amber-600" /> :
                                         slotName === 'LUNCH' ? <Sun className="w-3.5 h-3.5 text-orange-600" /> :
                                         <Moon className="w-3.5 h-3.5 text-indigo-600" />;

                            return (
                              <div 
                                key={slotName}
                                className={`p-3.5 rounded-2xl border transition ${
                                  isReceived ? 'bg-emerald-50 border-emerald-300' :
                                  isDispatched ? 'bg-blue-50 border-blue-400 shadow-xs ring-1 ring-blue-300' :
                                  'bg-amber-50/70 border-amber-300'
                                }`}
                              >
                                <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                                  <span className="flex items-center gap-1.5">
                                    {icon}
                                    <span>{slotName}</span>
                                  </span>
                                  <span className="text-[10px] text-slate-500">{quota?.targetTime || 'Scheduled'}</span>
                                </div>

                                <div className="mt-1 flex items-baseline justify-between">
                                  <span className="text-lg font-black text-slate-900">
                                    {exec?.requiredCount || quota?.mealCount || 0} Meals
                                  </span>
                                  <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${
                                    isReceived ? 'bg-emerald-200 text-emerald-950' :
                                    isDispatched ? 'bg-blue-600 text-white animate-pulse' :
                                    'bg-amber-200 text-amber-950'
                                  }`}>
                                    {isReceived ? 'RECEIVED' : isDispatched ? 'IN TRANSIT' : 'AWAITING STOCK'}
                                  </span>
                                </div>

                                {isDispatched && (
                                  <div className="mt-2 p-2 bg-white rounded-xl text-[10px] text-slate-700 space-y-0.5 border border-blue-200">
                                    <div><strong>Courier:</strong> {exec?.transportCourierName}</div>
                                    <div><strong>Vehicle:</strong> {exec?.transportCourierVehicle}</div>
                                  </div>
                                )}

                                {isReceived && (
                                  <div className="mt-2 p-2 bg-white rounded-xl text-[10px] text-emerald-950 border border-emerald-200">
                                    ✅ Received by <strong>{exec?.receivedByPerson || 'Shelter'}</strong>
                                  </div>
                                )}

                                {isAwaiting && (
                                  <div className="mt-2 p-2 bg-white rounded-xl text-[10px] text-amber-900 border border-amber-200">
                                    📢 Vault stock deficit. Auto-demand broadcasted. Will auto-dispatch upon arrival.
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            
            {/* SECTION 1: INCOMING DAILY MEAL DEMANDS FROM AREA CONSUMER ORGS & SHELTERS */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-orange-100 text-orange-800 rounded-xl">
                      <HeartHandshake className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        Consumer Org & Shelter Daily Meal Demands
                      </h3>
                      <p className="text-xs text-slate-500 font-medium">
                        Requirements posted by local old age homes, shelters, and care homes awaiting fulfillment from NGO stock.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Filter Pills */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {[
                    { id: 'ALL' as const, label: 'All Requests' },
                    { id: 'PENDING' as const, label: 'Pending Dispatch' },
                    { id: 'IN_TRANSIT' as const, label: 'Out for Delivery' },
                    { id: 'RECEIVED' as const, label: 'Delivered & Received' }
                  ].map(f => (
                    <button
                      key={f.id}
                      onClick={() => setConsumerFilter(f.id)}
                      className={`px-3 py-1 rounded-xl text-xs font-bold transition cursor-pointer ${
                        consumerFilter === f.id
                          ? 'bg-orange-600 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Consumer Org Requests Grid */}
              {(() => {
                const list = (consumerRequests || []).filter(r => {
                  if (consumerFilter === 'PENDING') return r.status === 'PENDING_DISPATCH';
                  if (consumerFilter === 'IN_TRANSIT') return r.status === 'IN_TRANSIT';
                  if (consumerFilter === 'RECEIVED') return r.status === 'RECEIVED';
                  return true;
                });

                if (list.length === 0) {
                  return (
                    <div className="p-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-center">
                      <HeartHandshake className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                      <p className="text-xs font-bold text-slate-700">No shelter requirements found in this filter</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">When shelters and old age homes in your area submit daily requirements, they will appear here for one-click fulfillment.</p>
                    </div>
                  );
                }

                return (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {list.map(req => {
                      const typeLabel = 
                        req.consumerOrgType === 'OLD_AGE_HOME' ? '🏠 Old Age Home & Senior Care' :
                        req.consumerOrgType === 'NIGHT_SHELTER' ? '🌙 Rain Basera / Night Shelter' :
                        req.consumerOrgType === 'ORPHANAGE' ? '🧒 Children Orphanage' :
                        req.consumerOrgType === 'REFUGEE_CAMP' ? '🏕️ Relief / Refugee Camp' :
                        '🏥 Community Shelter';

                      const isPending = req.status === 'PENDING_DISPATCH';
                      const isInTransit = req.status === 'IN_TRANSIT';
                      const isReceived = req.status === 'RECEIVED';

                      return (
                        <div
                          key={req.id}
                          className={`rounded-2xl border p-5 flex flex-col justify-between transition ${
                            isPending 
                              ? 'bg-orange-50/40 border-orange-200 hover:border-orange-300' 
                              : isInTransit
                              ? 'bg-blue-50/40 border-blue-200'
                              : 'bg-emerald-50/40 border-emerald-200'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-slate-700 border border-slate-200">
                                {typeLabel}
                              </span>
                              <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                                isPending ? 'bg-amber-100 text-amber-900 border border-amber-300' :
                                isInTransit ? 'bg-blue-100 text-blue-900 border border-blue-300 animate-pulse' :
                                'bg-emerald-100 text-emerald-900 border border-emerald-300'
                              }`}>
                                {isPending ? 'AWAITING NGO DISPATCH' : isInTransit ? '🚚 IN TRANSIT TO SHELTER' : '✅ RECEIVED BY SHELTER'}
                              </span>
                            </div>

                            <h4 className="font-bold text-slate-900 text-sm">{req.consumerOrgName}</h4>
                            <p className="text-xs font-extrabold text-orange-900 mt-0.5">
                              {req.requestedMealCount} {req.dietaryPreference.toLowerCase()} meals • {req.mealType}
                            </p>
                            <p className="text-xs text-slate-700 font-medium mt-1">
                              <strong>Requirement:</strong> {req.mealTitle}
                            </p>

                            <div className="mt-2.5 p-2.5 bg-white rounded-xl border border-slate-200/70 text-[11px] space-y-1">
                              <div className="text-slate-600 flex justify-between">
                                <span>Needed By:</span>
                                <span className="font-bold text-slate-900">{req.neededByTime} today ({req.neededByDate})</span>
                              </div>
                              <div className="text-slate-600 flex justify-between">
                                <span>Shelter Address:</span>
                                <span className="font-medium text-slate-800 truncate max-w-[200px]">{req.location.address}</span>
                              </div>
                              <div className="text-slate-600 flex justify-between">
                                <span>Contact Incharge:</span>
                                <span className="font-medium text-slate-800">{req.contactPerson} ({req.contactPhone})</span>
                              </div>
                            </div>

                            {req.specialInstructions && (
                              <p className="text-[11px] text-amber-800 italic mt-2 bg-amber-50/80 p-2 rounded-xl border border-amber-200/60">
                                "{req.specialInstructions}"
                              </p>
                            )}

                            {/* In-Transit Delivery Info */}
                            {isInTransit && (
                              <div className="mt-2 p-2.5 bg-blue-100/60 rounded-xl border border-blue-200 text-[11px] text-blue-950 space-y-0.5">
                                <div className="font-bold flex items-center gap-1">
                                  <Truck className="w-3.5 h-3.5 text-blue-700" />
                                  <span>Fulfilling Courier: {req.courierName} ({req.courierPhone})</span>
                                </div>
                                <div className="text-blue-800">
                                  Vehicle: {req.courierVehicle} • From lot: {req.inventoryBatchTitle || 'Rescued cooked meals'}
                                </div>
                              </div>
                            )}

                            {/* Received Log */}
                            {isReceived && (
                              <div className="mt-2 p-2.5 bg-emerald-100/60 rounded-xl border border-emerald-200 text-[11px] text-emerald-950 space-y-0.5">
                                <div className="font-bold flex items-center gap-1">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                                  <span>Received by: {req.receivedByPerson}</span>
                                </div>
                                <div className="text-emerald-800 italic">
                                  "{req.receivedNotes || 'Meals distributed to residents successfully.'}"
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Action Button */}
                          <div className="pt-3 border-t border-slate-200/60 mt-3 flex items-center justify-between">
                            <span className="text-[10px] text-slate-400 font-medium">
                              Logged {formatDateTime(req.createdAt)}
                            </span>

                            {isPending && (
                              <button
                                onClick={() => {
                                  setFulfillModalRequest(req);
                                  const defaultItem = cookedItems.find(i => i.quantityAvailable > 0) || myInventory.find(i => i.quantityAvailable > 0);
                                  if (defaultItem) {
                                    setSelectedFulfillInventoryId(defaultItem.id);
                                    setFulfillQuantity(Math.min(req.requestedMealCount, defaultItem.quantityAvailable));
                                  } else {
                                    setSelectedFulfillInventoryId('');
                                    setFulfillQuantity(req.requestedMealCount);
                                  }
                                }}
                                className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                              >
                                <HeartHandshake className="w-3.5 h-3.5" />
                                <span>Fulfill & Dispatch Meals</span>
                              </button>
                            )}

                            {isInTransit && (
                              <span className="text-xs font-bold text-blue-700">
                                🚚 Awaiting Shelter Check-In
                              </span>
                            )}

                            {isReceived && (
                              <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                                <Check className="w-3.5 h-3.5" />
                                <span>Record Complete</span>
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            {/* SECTION 2: LAST-MILE COURIER DISTRIBUTION TASKS */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Volunteer Fleet Tasks (Last-Mile Deliveries)</h3>
                  <p className="text-xs text-slate-500 font-medium">
                    Assignments dispatched to verified volunteer couriers for distribution.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myTasks.map((task) => (
                  <div 
                    key={task.id}
                    className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                          task.status === 'DELIVERED_VERIFIED' ? 'bg-emerald-100 text-emerald-800' :
                          task.status === 'IN_TRANSIT' ? 'bg-amber-100 text-amber-800 animate-pulse' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {task.status.replace('_', ' ')}
                        </span>
                        <span className="text-xs font-bold text-slate-700">
                          {task.quantity} {task.unit.toLowerCase().replace('_', ' ')}
                        </span>
                      </div>

                      <h4 className="font-bold text-slate-900 text-base">{task.foodDescription}</h4>
                      
                      <div className="mt-3 space-y-1.5 text-xs text-slate-600 font-medium">
                        <div>
                          <strong className="text-slate-800">Destination:</strong> {task.beneficiaryType}
                        </div>
                        <div>
                          <strong className="text-slate-800">Dropoff Area:</strong> {task.dropoffLocation.address}
                        </div>
                        <div>
                          <strong className="text-slate-800">Assigned Driver:</strong> {task.assignedVolunteerName || "Unassigned"}
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between">
                      <span className="text-[11px] text-slate-400 font-medium">
                        Token: #{task.pickupQrCode.slice(-6)}
                      </span>
                      {!task.assignedVolunteerId && (
                        <button
                          onClick={() => {
                            assignVolunteer(task.id, 'user-volunteer-1');
                            alert("Assigned task to Arjun Sharma (Verified Scooter Courier)!");
                          }}
                          className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs"
                        >
                          Auto-Assign Volunteer Arjun
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB 4: VOLUNTEER ROSTER & KYC BADGING */}
        {activeTab === 'VOLUNTEERS' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Volunteer Courier Roster & Credentialing Hub</h3>
                <p className="text-xs text-slate-500 font-medium">
                  Review applicant transport licenses, approve affiliation badges, and coordinate verified last-mile couriers.
                </p>
              </div>
            </div>

            {/* Section A: Pending Applications */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
              <div className="flex items-center space-x-2 mb-4">
                <Users className="w-5 h-5 text-amber-600" />
                <h4 className="font-bold text-sm text-slate-900">
                  Pending Courier Affiliation Requests ({pendingApplicants.length})
                </h4>
              </div>

              {pendingApplicants.length === 0 ? (
                <div className="p-6 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-center">
                  <p className="text-xs text-slate-500 font-medium">
                    No pending courier verification applications at this time.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingApplicants.map((applicant) => (
                    <div 
                      key={applicant.id}
                      className="p-4 rounded-2xl border border-amber-200 bg-amber-50/40 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="flex items-start space-x-3.5">
                        <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-sm shrink-0">
                          {applicant.name.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h5 className="font-bold text-slate-900 text-sm">{applicant.name}</h5>
                            <span className="text-[10px] font-bold px-2 py-0.2 rounded-full bg-amber-200 text-amber-900">
                              Applicant
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 font-medium mt-0.5">
                            Transport: <strong>{applicant.vehicleType || 'Scooter'}</strong> (Plate: {applicant.vehicleNumber || 'Pending'}) • Max Payload: <strong>{applicant.carryingCapacityKg || 25} kg</strong>
                          </p>
                          {applicant.applicationNotes && (
                            <p className="text-[11px] text-slate-500 italic mt-1 bg-white/80 p-2 rounded-xl border border-amber-200/60">
                              "{applicant.applicationNotes}"
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => {
                            rejectVolunteerAffiliation(applicant.id, 'org-ngo-1');
                            alert(`Application for ${applicant.name} declined.`);
                          }}
                          className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/60 transition"
                        >
                          Decline
                        </button>
                        <button
                          onClick={() => {
                            approveVolunteerAffiliation(applicant.id, 'org-ngo-1');
                            alert(`Verified & Badged ${applicant.name}! They are now authorized to collect and deliver food.`);
                          }}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approve & Issue Courier Badge</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Section B: Active Verified Courier Network */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs">
              <div className="flex items-center space-x-2 mb-4">
                <Bike className="w-5 h-5 text-blue-600" />
                <h4 className="font-bold text-sm text-slate-900">
                  Active NGO-Verified Courier Pool ({myVerifiedVolunteers.length})
                </h4>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {myVerifiedVolunteers.map((vol) => (
                  <div 
                    key={vol.id}
                    className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-800 flex items-center justify-center font-bold text-sm">
                        {vol.name.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h5 className="font-bold text-slate-900 text-sm">{vol.name}</h5>
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800">
                            Verified
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 font-medium">
                          {vol.vehicleType} ({vol.carryingCapacityKg}kg payload) • {vol.totalMealsDelivered} delivered
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-black text-emerald-600 bg-white px-2 py-0.5 rounded-lg border border-slate-200">
                        {vol.reliabilityScore}%
                      </span>
                      <span className="block text-[9px] text-slate-400 font-semibold mt-0.5">Reliability</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

      </main>

      {/* MODAL 1: In-House Cooked Meals Preparation from Raw Stock */}
      {isCookModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 border border-slate-200 my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-100 text-amber-800 rounded-xl">
                  <Soup className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Log In-House Cooked Meals</h3>
                  <p className="text-xs text-slate-500 font-medium">Prepare hot meal packets using raw grains & produce from inventory</p>
                </div>
              </div>
              <button 
                onClick={() => setIsCookModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!cookMealTitle.trim() || cookMealCount <= 0) {
                  alert('Please enter a valid meal title and quantity.');
                  return;
                }

                const ingredientsUsed = Object.entries(cookDeductions)
                  .filter(([_, qty]) => Number(qty) > 0)
                  .map(([itemId, qty]) => ({
                    inventoryItemId: itemId,
                    quantityUsed: Number(qty)
                  }));

                logInHouseCookedMeals({
                  ngoOrgId: currentNgoId,
                  mealTitle: cookMealTitle,
                  mealCount: Number(cookMealCount),
                  dietaryType: cookDietary,
                  storageLocation: cookStorageLocation,
                  safeHours: Number(cookSafeHours),
                  ingredientsUsed,
                  notes: cookNotes
                });

                setIsCookModalOpen(false);
                setCookDeductions({});
                setInventoryPartition('COOKED_MEALS');
                alert(`Successfully logged ${cookMealCount} cooked meal packets! Raw materials deducted from storage inventory.`);
              }}
              className="py-4 space-y-4 text-xs"
            >
              {/* Meal Name & Count */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Prepared Meal Name</label>
                  <input
                    type="text"
                    required
                    value={cookMealTitle}
                    onChange={(e) => setCookMealTitle(e.target.value)}
                    placeholder="e.g. Hot Vegetable Khichdi & Toor Daal"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Portions / Packets</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={cookMealCount}
                    onChange={(e) => setCookMealCount(Math.max(1, Number(e.target.value)))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-extrabold focus:outline-amber-500"
                  />
                </div>
              </div>

              {/* Dietary & Safe Window */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Dietary Classification</label>
                  <select
                    value={cookDietary}
                    onChange={(e) => setCookDietary(e.target.value as DietaryType)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                  >
                    <option value="VEGETARIAN">Vegetarian</option>
                    <option value="VEGAN">Strict Vegan</option>
                    <option value="NON_VEGETARIAN">Non-Vegetarian</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Safe Consumption Window</label>
                  <select
                    value={cookSafeHours}
                    onChange={(e) => setCookSafeHours(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                  >
                    <option value={3}>3 Hours (Immediate Dinner Serve)</option>
                    <option value={4}>4 Hours (Standard Safe Window)</option>
                    <option value={6}>6 Hours (Insulated Thermal Casks)</option>
                  </select>
                </div>
              </div>

              {/* Holding Storage Vault */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Storage / Holding Location</label>
                <input
                  type="text"
                  value={cookStorageLocation}
                  onChange={(e) => setCookStorageLocation(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                />
              </div>

              {/* Raw Material Inventory Deductions */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                    <Wheat className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Raw Materials Consumed (Deducted from Inventory):</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-semibold">
                    {rawItems.length} Available in Vault
                  </span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Select grains, lentils, or produce used from your storage. Their available quantity will be automatically updated.
                </p>

                {rawItems.length === 0 ? (
                  <p className="text-[11px] text-amber-700 italic bg-amber-50 p-2 rounded-xl">
                    No raw materials currently in storage. You can still cook meals from non-inventoried direct kitchen donations.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {rawItems.map((raw) => {
                      const currentVal = cookDeductions[raw.id] || 0;
                      return (
                        <div 
                          key={raw.id}
                          className={`p-2.5 rounded-xl border transition flex items-center justify-between gap-3 ${
                            currentVal > 0 
                              ? 'bg-emerald-50/70 border-emerald-300' 
                              : 'bg-white border-slate-200'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <span className="font-bold text-slate-800 text-xs block truncate">
                              {raw.description}
                            </span>
                            <span className="text-[10px] text-slate-500 font-medium">
                              In Stock: <strong>{raw.quantityAvailable} {raw.unit.toLowerCase()}</strong> in {raw.storageLocation}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[10px] font-bold text-slate-500">Deduct:</span>
                            <div className="relative w-20">
                              <input
                                type="number"
                                min={0}
                                max={raw.quantityAvailable}
                                value={currentVal || ''}
                                placeholder="0"
                                onChange={(e) => {
                                  const val = Math.min(raw.quantityAvailable, Math.max(0, Number(e.target.value)));
                                  setCookDeductions(prev => ({ ...prev, [raw.id]: val }));
                                }}
                                className="w-full px-2 py-1 pr-6 rounded-lg border border-slate-300 text-xs font-bold text-right focus:outline-emerald-500"
                              />
                              <span className="absolute right-1.5 top-1 text-[9px] font-bold text-slate-400 uppercase">
                                {raw.unit.toLowerCase()}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Recipe Lineage Notice */}
              <div className="p-2.5 bg-amber-50 rounded-xl text-[11px] text-amber-800 border border-amber-200">
                <strong>Chain of Custody Notice:</strong> The new cooked meal batch will link to the deducted raw batches to maintain full food safety traceability.
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCookModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Soup className="w-3.5 h-3.5" />
                  <span>Log Cooked Meals & Update Inventory</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Transfer Surplus to Peer NGO Hub (With Courier & Pickup Verification OTP) */}
      {transferModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-blue-100 text-blue-700 rounded-xl">
                  <ArrowRightLeft className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Transfer Surplus to Peer NGO</h3>
                  <p className="text-xs text-slate-500 font-medium">Rebalance stock to prevent spoilage with gate OTP verification</p>
                </div>
              </div>
              <button 
                onClick={() => setTransferModalItem(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (transferQuantity <= 0 || transferQuantity > transferModalItem.quantityAvailable) {
                  alert('Please enter a valid transfer quantity.');
                  return;
                }

                const newTransfer = initiateNgoToNgoTransfer({
                  inventoryItemId: transferModalItem.id,
                  fromNgoId: currentNgoId,
                  toNgoId: transferTargetNgo,
                  quantity: Number(transferQuantity),
                  courierName: transferCourierName,
                  courierPhone: transferCourierPhone,
                  courierVehicle: transferCourierVehicle
                });

                setTransferModalItem(null);
                alert(`Transfer order initiated! Reserved ${transferQuantity} ${transferModalItem.unit}. Generated Dock Pickup OTP: ${newTransfer.pickupOtp}. Verify the courier at loading dock to complete handoff.`);
              }}
              className="py-4 space-y-3.5 text-xs"
            >
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/60 space-y-1">
                <span className="font-bold text-slate-800 text-xs block">{transferModalItem.description}</span>
                <div className="text-slate-500 flex justify-between text-[11px]">
                  <span>Available in Vault:</span>
                  <span className="font-extrabold text-blue-600">
                    {transferModalItem.quantityAvailable} {transferModalItem.unit.toLowerCase()}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Target Recipient NGO Hub</label>
                <select
                  value={transferTargetNgo}
                  onChange={(e) => setTransferTargetNgo(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                >
                  {peerNgos.map((ngo) => (
                    <option key={ngo.id} value={ngo.id}>
                      {ngo.name} ({ngo.location.cityArea} - Demand: {ngo.dailyMealDemand})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Transfer Quantity ({transferModalItem.unit.toLowerCase()})
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  max={transferModalItem.quantityAvailable}
                  value={transferQuantity}
                  onChange={(e) => setTransferQuantity(Math.min(transferModalItem.quantityAvailable, Math.max(1, Number(e.target.value))))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-900 focus:outline-blue-500"
                />
              </div>

              {/* Courier & Vehicle Logistics */}
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/70 space-y-2.5">
                <span className="text-[10px] font-bold text-slate-700 uppercase block tracking-wider">
                  Transport Courier & Loading Details
                </span>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Courier Name</label>
                  <input
                    type="text"
                    required
                    value={transferCourierName}
                    onChange={(e) => setTransferCourierName(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Contact Phone</label>
                    <input
                      type="text"
                      required
                      value={transferCourierPhone}
                      onChange={(e) => setTransferCourierPhone(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Vehicle Type / No.</label>
                    <input
                      type="text"
                      required
                      value={transferCourierVehicle}
                      onChange={(e) => setTransferCourierVehicle(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium"
                    />
                  </div>
                </div>
              </div>

              <div className="p-2.5 bg-blue-50 rounded-xl text-[11px] text-blue-900 border border-blue-200">
                🔒 <strong>Pickup Verification Process:</strong> Initiating will reserve the stock and issue a 6-digit OTP. The goods will transfer to the recipient NGO's ledger once the courier verifies the OTP at the loading dock.
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setTransferModalItem(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition"
                >
                  Generate Order & Pickup OTP
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2B: Verify Loading Dock Courier Pickup OTP */}
      {verifyTransferModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Verify Courier Pickup</h3>
                  <p className="text-xs text-slate-500 font-medium">Handoff at loading dock</p>
                </div>
              </div>
              <button 
                onClick={() => setVerifyTransferModal(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-3.5 text-xs">
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/70 space-y-1">
                <div className="font-bold text-slate-800">
                  {verifyTransferModal.quantity} {verifyTransferModal.unit.toLowerCase()} • {verifyTransferModal.itemDescription}
                </div>
                <div className="text-slate-500 flex justify-between">
                  <span>Transfer Recipient:</span>
                  <span className="font-bold text-slate-700">{verifyTransferModal.toNgoName}</span>
                </div>
                <div className="text-slate-500 flex justify-between">
                  <span>Courier:</span>
                  <span className="font-bold text-slate-700">{verifyTransferModal.courierName} ({verifyTransferModal.courierVehicle})</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Enter 6-Digit Pickup Verification OTP
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={verifyOtpInput}
                  onChange={(e) => {
                    setVerifyOtpInput(e.target.value.trim());
                    setVerifyOtpError('');
                  }}
                  placeholder="e.g. 482915"
                  className="w-full text-center text-2xl font-mono tracking-widest px-3 py-2.5 rounded-xl border border-slate-300 font-black focus:outline-emerald-500"
                />
                <p className="text-[10px] text-slate-400 mt-1 text-center">
                  Driver presents this code upon food packet loading.
                </p>
                {verifyOtpError && (
                  <p className="text-xs text-rose-600 font-bold mt-1 text-center">{verifyOtpError}</p>
                )}
              </div>

              <div className="p-2.5 bg-emerald-50 rounded-xl text-[10px] text-emerald-800 border border-emerald-200">
                <strong>Demo Helper:</strong> Expected OTP is <code className="font-mono font-bold text-emerald-950">{verifyTransferModal.pickupOtp}</code>. Click below or enter manually.
                <button
                  type="button"
                  onClick={() => setVerifyOtpInput(verifyTransferModal.pickupOtp)}
                  className="block mt-1 text-emerald-700 font-bold underline hover:text-emerald-900"
                >
                  Auto-fill "{verifyTransferModal.pickupOtp}"
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setVerifyTransferModal(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const success = verifyAndCompleteTransfer(verifyTransferModal.id, verifyOtpInput);
                  if (success) {
                    setVerifyTransferModal(null);
                    alert(`Pickup verified! ${verifyTransferModal.quantity} ${verifyTransferModal.unit} dispatched and successfully transferred to ${verifyTransferModal.toNgoName}.`);
                  } else {
                    setVerifyOtpError(`Invalid OTP code "${verifyOtpInput}". Please verify with driver.`);
                  }
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Verify & Complete</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Create Distribution Task */}
      {taskModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 border border-slate-200">
            <h3 className="text-base font-bold text-slate-900">Create Last-Mile Delivery Task</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Assign food to local courier network for delivery to shelters.
            </p>

            <div className="my-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Beneficiary Community / Shelter</label>
                <input
                  type="text"
                  value={taskBeneficiary}
                  onChange={(e) => setTaskBeneficiary(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Target Area / Locality</label>
                <input
                  type="text"
                  value={taskTargetArea}
                  onChange={(e) => setTaskTargetArea(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Packets to Dispatch</label>
                <input
                  type="number"
                  max={taskModalItem.quantityAvailable}
                  value={taskQuantity}
                  onChange={(e) => setTaskQuantity(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setTaskModalItem(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  createDistributionTask(taskModalItem, taskQuantity, taskTargetArea, taskBeneficiary);
                  setTaskModalItem(null);
                  setActiveTab('TASKS');
                  alert(`Task created for ${taskQuantity} packets! Dispatched to volunteer feed.`);
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs"
              >
                Create Task
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NGO Pickup Request Modal */}
      {requestModalListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-blue-100 text-blue-700 rounded-xl">
                  <Inbox className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Request Food Pickup</h3>
                  <p className="text-xs text-slate-500 font-medium">Submit formal request to {requestModalListing.sourceOrgName}</p>
                </div>
              </div>
              <button
                onClick={() => setRequestModalListing(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-4">
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/60 text-xs space-y-1.5">
                <div className="font-bold text-slate-800">{requestModalListing.title}</div>
                <div className="text-slate-500 flex justify-between">
                  <span>Available at Provider:</span>
                  <span className="font-extrabold text-blue-600">{requestModalListing.availableQuantity} {requestModalListing.unit.toLowerCase().replace('_', ' ')}</span>
                </div>
                <div className="text-slate-500 flex justify-between">
                  <span>Pickup Address:</span>
                  <span className="text-slate-700 truncate max-w-[220px]">{requestModalListing.pickupLocation.address}</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Quantity to Request ({requestModalListing.unit.toLowerCase().replace('_', ' ')})
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={requestModalListing.availableQuantity}
                    value={requestQuantity}
                    onChange={(e) => setRequestQuantity(Math.min(requestModalListing.availableQuantity, Math.max(1, Number(e.target.value))))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-900 focus:outline-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => setRequestQuantity(requestModalListing.availableQuantity)}
                    className="px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl whitespace-nowrap"
                  >
                    Request All
                  </button>
                </div>
                <p className="text-[11px] text-slate-400 mt-1 font-medium">
                  Provider can approve in full, counter-offer an adjusted quantity, or split with other NGOs.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Logistics Notes / Courier Information (Optional)
                </label>
                <textarea
                  rows={3}
                  value={requestNotes}
                  onChange={(e) => setRequestNotes(e.target.value)}
                  placeholder="e.g., Courier Pooja Verma arriving in insulated delivery van within 25 minutes."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:outline-blue-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => setRequestModalListing(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  submitNgoClaimRequest(requestModalListing.id, currentNgoId, requestQuantity, requestNotes);
                  setRequestModalListing(null);
                  alert(`Pickup request for ${requestQuantity} ${(requestModalListing.unit || 'units').toLowerCase().replace('_', ' ')} submitted to ${requestModalListing.sourceOrgName}! The provider will review and issue an OTP.`);
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition"
              >
                Submit Pickup Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Create Food / Ration Demand Broadcast Request */}
      {isDemandModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl border border-slate-100 my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 bg-emerald-100 text-emerald-800 rounded-2xl">
                  <HandHeart className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Broadcast Food / Ration Demand</h3>
                  <p className="text-xs text-slate-500 font-medium">Post hunger demand to commercial kitchens & donors</p>
                </div>
              </div>
              <button
                onClick={() => setIsDemandModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const now = new Date();
                const neededBy = new Date(now.getTime() + demandHoursNeeded * 60 * 60 * 1000).toISOString();

                createDemandRequest({
                  ngoOrgId: currentNgoId,
                  ngoOrgName: currentNgo?.name || 'Verified NGO Hub',
                  contactPerson: currentNgo?.contactPerson || 'Logistics Coordinator',
                  contactPhone: currentNgo?.phone || '+91 98112 34567',
                  requestType: demandType,
                  title: demandTitle,
                  category: demandType === 'PREPARED_MEALS' ? 'COOKED_MEALS' : demandCategory,
                  quantity: Number(demandQuantity),
                  unit: demandType === 'PREPARED_MEALS' ? 'MEAL_PACKETS' : 'KG',
                  dietaryPreference: demandDietary,
                  beneficiaryDescription: demandBeneficiary,
                  neededByTimestamp: neededBy,
                  urgencyLevel: demandUrgency,
                  deliveryMode: demandDeliveryMode,
                  dropoffAddress: demandDropoffAddress,
                  notes: demandNotes
                });

                setIsDemandModalOpen(false);
                alert(`Broadcasted demand for ${demandQuantity} ${demandType === 'PREPARED_MEALS' ? 'meals' : 'kg'} to local providers and kitchens!`);
              }}
              className="py-4 space-y-4 text-xs"
            >
              {/* Type Switcher: Prepared Meals vs Raw Groceries */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Demand Category & Unit Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDemandType('PREPARED_MEALS');
                      setDemandCategory('COOKED_MEALS');
                      if (demandTitle === 'Raw Basmati Rice, Toor Daal & Atta Sacks' || !demandTitle) {
                        setDemandTitle('Hot Cooked Dinner Meals (Khichdi / Veg Pulao)');
                      }
                    }}
                    className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition ${
                      demandType === 'PREPARED_MEALS'
                        ? 'border-blue-600 bg-blue-50/70 text-blue-900 shadow-xs ring-2 ring-blue-500/20'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <span className="font-bold text-sm block">🍲 Prepared Meals</span>
                    <span className="text-[11px] text-slate-500 mt-1">Measured in <strong>Number of Meals</strong> (e.g. 100 cooked meal boxes)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDemandType('RAW_GROCERIES');
                      setDemandCategory('PACKAGED_GROCERY');
                      if (demandTitle === 'Hot Cooked Dinner Meals (Khichdi / Veg Pulao)' || !demandTitle) {
                        setDemandTitle('Raw Basmati Rice, Toor Daal & Atta Sacks');
                      }
                    }}
                    className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition ${
                      demandType === 'RAW_GROCERIES'
                        ? 'border-emerald-600 bg-emerald-50/70 text-emerald-900 shadow-xs ring-2 ring-emerald-500/20'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <span className="font-bold text-sm block">🌾 Raw Groceries & Sacks</span>
                    <span className="text-[11px] text-slate-500 mt-1">Measured in <strong>Kilograms (KG)</strong> (e.g. Rice, Daal, Atta, Oil)</span>
                  </button>
                </div>
              </div>

              {/* Quick suggestions for Raw Groceries */}
              {demandType === 'RAW_GROCERIES' && (
                <div className="p-2.5 bg-slate-50 rounded-2xl border border-slate-200/70 space-y-1.5">
                  <span className="text-[10px] text-slate-500 font-bold block uppercase">Quick Staple Suggestions:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {['Basmati Rice (Chawal)', 'Toor / Moong Daal', 'Wheat Flour (Atta)', 'Potatoes & Onions', 'Refined Cooking Oil', 'Pulses & Chana'].map((item) => (
                      <button
                        type="button"
                        key={item}
                        onClick={() => setDemandTitle(prev => prev ? `${prev}, ${item}` : item)}
                        className="px-2 py-1 bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 rounded-lg text-[10px] font-semibold border border-slate-200 transition"
                      >
                        + {item}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Title & Quantity Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {demandType === 'PREPARED_MEALS' ? 'Meal Description' : 'Product / Ration Description'}
                  </label>
                  <input
                    type="text"
                    required
                    value={demandTitle}
                    onChange={(e) => setDemandTitle(e.target.value)}
                    placeholder={demandType === 'PREPARED_MEALS' ? 'e.g. Hot Khichdi & Mixed Vegetable Boxes' : 'e.g. 50kg Basmati Rice & 25kg Toor Daal'}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:outline-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Quantity ({demandType === 'PREPARED_MEALS' ? 'Meals' : 'KG'})
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      required
                      min={1}
                      value={demandQuantity}
                      onChange={(e) => setDemandQuantity(Math.max(1, Number(e.target.value)))}
                      className="w-full px-3 py-2 pr-12 rounded-xl border border-slate-200 text-xs font-extrabold focus:outline-blue-500"
                    />
                    <span className="absolute right-3 top-2 text-[10px] font-bold text-slate-400 uppercase">
                      {demandType === 'PREPARED_MEALS' ? 'Meals' : 'KG'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Dietary & Urgency Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Dietary Requirement</label>
                  <select
                    value={demandDietary}
                    onChange={(e) => setDemandDietary(e.target.value as DietaryType)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                  >
                    <option value="VEGETARIAN">Vegetarian</option>
                    <option value="VEGAN">Strict Vegan</option>
                    <option value="NON_VEGETARIAN">Non-Vegetarian / Any</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Urgency & Timeline Needed</label>
                  <select
                    value={demandHoursNeeded}
                    onChange={(e) => {
                      const hrs = Number(e.target.value);
                      setDemandHoursNeeded(hrs);
                      if (hrs <= 3) setDemandUrgency('CRITICAL_URGENT');
                      else if (hrs <= 12) setDemandUrgency('HIGH');
                      else setDemandUrgency('NORMAL');
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                  >
                    <option value={3}>Within 3 Hours (Critical / Today's Meal)</option>
                    <option value={6}>Within 6 Hours (High Priority)</option>
                    <option value={12}>Within 12 Hours (Tonight / Tomorrow AM)</option>
                    <option value={24}>Within 24 Hours (Standard Stocking)</option>
                    <option value={48}>Within 48 Hours (Weekly Ration Supply)</option>
                  </select>
                </div>
              </div>

              {/* Target Beneficiary */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Target Community / Beneficiary Group</label>
                <input
                  type="text"
                  required
                  value={demandBeneficiary}
                  onChange={(e) => setDemandBeneficiary(e.target.value)}
                  placeholder="e.g. Migrant Construction Workers Camp, Night Shelter, Old Age Home"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:outline-blue-500"
                />
              </div>

              {/* Transport & Dropoff Address */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Transport & Pickup Mode</label>
                  <select
                    value={demandDeliveryMode}
                    onChange={(e) => setDemandDeliveryMode(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                  >
                    <option value="NGO_PICKUP">NGO Courier Can Pick Up from Donor Bay</option>
                    <option value="DONOR_DROP_OFF">Request Donor / Caterer Delivery to Hub</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Delivery / Hub Address</label>
                  <input
                    type="text"
                    value={demandDropoffAddress}
                    onChange={(e) => setDemandDropoffAddress(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:outline-blue-500"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Additional Notes / Handling Instructions</label>
                <textarea
                  rows={2}
                  value={demandNotes}
                  onChange={(e) => setDemandNotes(e.target.value)}
                  placeholder="e.g., Sealed packaging preferred, clean dry containers, call on dispatch."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:outline-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsDemandModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition"
                >
                  Broadcast Demand Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Consumer Org Fulfill & Dispatch Modal */}
      {fulfillModalRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 border border-slate-200 my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-orange-100 text-orange-800 rounded-xl">
                  <HeartHandshake className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Fulfill & Dispatch Shelter Meals</h3>
                  <p className="text-xs text-slate-500 font-medium">Assign inventory stock and dispatch transport to shelter</p>
                </div>
              </div>
              <button 
                onClick={() => setFulfillModalRequest(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!selectedFulfillInventoryId) {
                  alert('Please select an available food lot from your inventory.');
                  return;
                }
                if (fulfillQuantity <= 0) {
                  alert('Please enter a valid meal quantity.');
                  return;
                }

                try {
                  fulfillConsumerMealRequest(
                    fulfillModalRequest.id,
                    currentNgoId,
                    selectedFulfillInventoryId,
                    Number(fulfillQuantity),
                    fulfillCourierName,
                    fulfillCourierPhone,
                    fulfillCourierVehicle
                  );

                  setFulfillModalRequest(null);
                  alert(`Successfully dispatched ${fulfillQuantity} meals to ${fulfillModalRequest.consumerOrgName}! Courier ${fulfillCourierName} has been assigned.`);
                } catch (err: any) {
                  alert(err.message || 'Error fulfilling request');
                }
              }}
              className="py-4 space-y-4 text-xs"
            >
              {/* Shelter Request Info */}
              <div className="p-3.5 bg-orange-50/70 rounded-2xl border border-orange-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-orange-950 text-xs">
                    {fulfillModalRequest.consumerOrgName}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-orange-800 border border-orange-200">
                    {fulfillModalRequest.consumerOrgType.replace('_', ' ')}
                  </span>
                </div>
                <div className="text-orange-900 font-semibold text-xs">
                  {fulfillModalRequest.requestedMealCount} {fulfillModalRequest.dietaryPreference.toLowerCase()} meals • {fulfillModalRequest.mealType}
                </div>
                <div className="text-[11px] text-slate-600 flex justify-between">
                  <span>Needed by: <strong>{fulfillModalRequest.neededByTime} today</strong></span>
                  <span>Contact: {fulfillModalRequest.contactPerson} ({fulfillModalRequest.contactPhone})</span>
                </div>
                <div className="text-[11px] text-slate-600">
                  Address: {fulfillModalRequest.location.address}
                </div>
                {fulfillModalRequest.specialInstructions && (
                  <div className="text-[11px] text-orange-800 italic pt-1 border-t border-orange-200/60">
                    "{fulfillModalRequest.specialInstructions}"
                  </div>
                )}
              </div>

              {/* Select Food Lot from Storage */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Select Cooked Food Lot from Storage Inventory
                </label>
                {cookedItems.filter(i => i.quantityAvailable > 0).length === 0 ? (
                  <div className="p-3 bg-rose-50 rounded-xl border border-rose-200 text-xs text-rose-800">
                    No prepared cooked meals currently available in storage. Cook fresh meals in the Kitchen tab or select from general inventory.
                  </div>
                ) : (
                  <select
                    required
                    value={selectedFulfillInventoryId}
                    onChange={(e) => {
                      const id = e.target.value;
                      setSelectedFulfillInventoryId(id);
                      const item = myInventory.find(i => i.id === id);
                      if (item) {
                        setFulfillQuantity(Math.min(fulfillModalRequest.requestedMealCount, item.quantityAvailable));
                      }
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-orange-500"
                  >
                    <option value="">-- Choose Food Lot --</option>
                    {cookedItems.filter(i => i.quantityAvailable > 0).map(item => (
                      <option key={item.id} value={item.id}>
                        {item.description} ({item.quantityAvailable} {item.unit.toLowerCase()} available • Vault: {item.storageLocation})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Quantity to Dispatch */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Meals to Dispatch
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={fulfillQuantity}
                  onChange={(e) => setFulfillQuantity(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-extrabold text-slate-900 focus:outline-orange-500"
                />
              </div>

              {/* Courier Assignment */}
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2.5">
                <span className="text-[10px] font-bold text-slate-700 uppercase block tracking-wider">
                  Assigned Transport Courier
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Courier Name</label>
                    <input
                      type="text"
                      required
                      value={fulfillCourierName}
                      onChange={(e) => setFulfillCourierName(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Phone Number</label>
                    <input
                      type="text"
                      required
                      value={fulfillCourierPhone}
                      onChange={(e) => setFulfillCourierPhone(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Vehicle</label>
                    <input
                      type="text"
                      required
                      value={fulfillCourierVehicle}
                      onChange={(e) => setFulfillCourierVehicle(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setFulfillModalRequest(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Truck className="w-3.5 h-3.5" />
                  <span>Confirm Dispatch to Shelter</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Code Scan Handoff Modal */}
      {scanModalListing && (
        <QRModal
          isOpen={!!scanModalListing}
          onClose={() => setScanModalListing(null)}
          title={`Scan Donor QR: ${scanModalListing.title}`}
          type="SCAN"
          qrValue={`TOKEN-RESCUE-${scanModalListing.id}`}
          pinValue={scanModalListing.verificationPin}
          subtitle="Point device camera at the Provider's screen or enter their 6-digit confirmation PIN."
          onConfirmSuccess={() => {
            confirmPickupHandoff(scanModalListing.id, 'org-ngo-1');
            setScanModalListing(null);
            setActiveTab('INVENTORY');
            alert("Verification confirmed! Food is now safely recorded in your NGO inventory.");
          }}
        />
      )}

    </div>
  );
}
