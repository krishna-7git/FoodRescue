'use client';

import React, { useState } from 'react';
import { 
  HeartHandshake, 
  UtensilsCrossed, 
  Clock, 
  Truck, 
  CheckCircle2, 
  PlusCircle, 
  Building2, 
  MapPin, 
  Phone, 
  Calendar, 
  AlertCircle, 
  Check, 
  X, 
  Trash2,
  FileText,
  Users,
  ShieldCheck,
  ChevronRight,
  Edit3,
  RefreshCw,
  Sparkles,
  Zap,
  Coffee,
  Sun,
  Moon,
  Flame
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import MultiRoleHeader from '@/components/MultiRoleHeader';
import { formatDateTime, formatTimeRemaining } from '@/lib/utils';
import { ConsumerMealRequest, ConsumerOrgType, DietaryType, TieUpAgreement, DailySlotExecution, SlotType } from '@/types';

export default function ConsumerPage() {
  const { 
    currentUser, 
    organizations, 
    consumerRequests, 
    tieUps,
    slotExecutions,
    createConsumerMealRequest, 
    markConsumerMealRequestReceived, 
    cancelConsumerMealRequest,
    requestTieUp,
    updateTieUpQuotas,
    runAutomaticDailyAllotment,
    markSlotReceived
  } = useApp();

  // Active facility selection
  const allConsumerOrgs = organizations.filter(o => 
    o.id.startsWith('org-consumer') || o.type === 'SHELTER' || o.id === 'org-ngo-3'
  );
  
  const [selectedOrgId, setSelectedOrgId] = useState<string>(
    currentUser.orgId || allConsumerOrgs[0]?.id || 'org-consumer-1'
  );

  const currentOrg = organizations.find(o => o.id === selectedOrgId) || allConsumerOrgs[0] || organizations[0] || {
    id: 'org-consumer-1',
    name: 'Anand Dham Senior Care & Old Age Home',
    type: 'SHELTER' as const,
    verificationStatus: 'VERIFIED' as const,
    licenseNumber: 'TRUST-DL-2019-9941',
    contactPerson: 'Sister Mary Joseph',
    phone: '+91 98101 22334',
    location: {
      lat: 28.6680,
      lng: 77.4420,
      address: 'Plot 18, Block B, Raj Nagar',
      cityArea: 'Ghaziabad East'
    },
    coldStorageCapacityLiters: 80,
    dailyMealDemand: 65,
    reliabilityScore: 99,
    acceptedDietary: ['VEGETARIAN', 'VEGAN']
  };

  // Active Standing Tie-Up for current organization
  const facilityTieUps = (tieUps || []).filter(t => 
    t.consumerOrgId === currentOrg?.id || t.consumerOrgName === currentOrg?.name
  );
  const activeTieUp = facilityTieUps.find(t => t.status === 'ACTIVE');
  const pendingTieUp = facilityTieUps.find(t => t.status === 'PENDING_APPROVAL');

  const todayDateStr = new Date().toISOString().split('T')[0];
  const todayTieUpSlots = (slotExecutions || []).filter(e => 
    e.tieUpId === activeTieUp?.id && e.date === todayDateStr
  );

  // Tabs
  const [activeTab, setActiveTab] = useState<'TIE_UP' | 'ACTIVE' | 'HISTORY' | 'PROFILE'>('TIE_UP');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'IN_TRANSIT'>('ALL');

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [receiveModalRequest, setReceiveModalRequest] = useState<ConsumerMealRequest | null>(null);
  const [receiveNotes, setReceiveNotes] = useState('Meals received in hot, fresh condition and distributed to residents.');
  const [receivePerson, setReceivePerson] = useState(currentOrg?.contactPerson || 'Resident Incharge');

  // Standing Tie-Up Modals & State
  const [isEditQuotaModalOpen, setIsEditQuotaModalOpen] = useState(false);
  const [editBreakfastCount, setEditBreakfastCount] = useState(80);
  const [editLunchCount, setEditLunchCount] = useState(150);
  const [editDinnerCount, setEditDinnerCount] = useState(130);

  const [isRequestTieUpModalOpen, setIsRequestTieUpModalOpen] = useState(false);
  const ngoOrganizations = organizations.filter(o => o.type === 'NGO');
  const [reqTieUpNgoId, setReqTieUpNgoId] = useState(ngoOrganizations[0]?.id || 'org-ngo-1');
  const [reqBreakfastCount, setReqBreakfastCount] = useState(80);
  const [reqLunchCount, setReqLunchCount] = useState(150);
  const [reqDinnerCount, setReqDinnerCount] = useState(130);
  const [reqDietary, setReqDietary] = useState<DietaryType>('VEGETARIAN');
  const [reqInstructions, setReqInstructions] = useState('Standing daily supply needed for shelter residents.');

  // Slot Reception Modal
  const [receiveSlotModal, setReceiveSlotModal] = useState<DailySlotExecution | null>(null);
  const [slotReceivePerson, setSlotReceivePerson] = useState(currentOrg?.contactPerson || 'Sister Mary Joseph');
  const [slotReceiveNotes, setSlotReceiveNotes] = useState('Meals received hot and served to facility residents.');

  // Engine feedback toast
  const [engineFeedback, setEngineFeedback] = useState<string | null>(null);

  // Sync edit quotas when activeTieUp changes
  React.useEffect(() => {
    if (activeTieUp) {
      setEditBreakfastCount(activeTieUp.dailyQuotas?.breakfast?.mealCount || 80);
      setEditLunchCount(activeTieUp.dailyQuotas?.lunch?.mealCount || 150);
      setEditDinnerCount(activeTieUp.dailyQuotas?.dinner?.mealCount || 130);
    }
  }, [activeTieUp]);

  // New Requirement Form States
  const [mealType, setMealType] = useState<'BREAKFAST' | 'LUNCH' | 'DINNER' | 'ANY_TIME'>('LUNCH');
  const [mealTitle, setMealTitle] = useState('Hot Cooked Lunch Meals (Dal, Rice & Mixed Veg)');
  const [mealCount, setMealCount] = useState<number>(currentOrg?.dailyMealDemand || 65);
  const [dietary, setDietary] = useState<DietaryType>('VEGETARIAN');
  const [neededTime, setNeededTime] = useState('1:15 PM');
  const [neededDate, setNeededDate] = useState(new Date().toISOString().split('T')[0]);
  const [specialNotes, setSpecialNotes] = useState('Warm soft food preferred for senior residents.');
  const [contactName, setContactName] = useState(currentOrg?.contactPerson || 'Sister Mary Joseph');
  const [contactPhone, setContactPhone] = useState(currentOrg?.phone || '+91 98101 22334');
  const [dropoffAddress, setDropoffAddress] = useState(currentOrg?.location?.address || 'Plot 18, Block B, Raj Nagar, Ghaziabad');

  // Filter requests belonging to this consumer organization
  const facilityRequests = (consumerRequests || []).filter(r => 
    r.consumerOrgId === currentOrg.id || r.consumerOrgName === currentOrg.name
  );

  const activeRequests = facilityRequests.filter(r => r.status === 'PENDING_DISPATCH' || r.status === 'IN_TRANSIT');
  const receivedRequests = facilityRequests.filter(r => r.status === 'RECEIVED');

  const pendingCount = activeRequests.filter(r => r.status === 'PENDING_DISPATCH').length;
  const inTransitCount = activeRequests.filter(r => r.status === 'IN_TRANSIT').length;
  const totalMealsReceived = receivedRequests.reduce((sum, r) => sum + (r.dispatchedMealCount || r.requestedMealCount || 0), 0);

  // Standing tie-up pipeline counts for today
  const tieUpInTransitSlots = todayTieUpSlots.filter(s => s.status === 'AUTO_DISPATCHED');
  const tieUpReceivedSlots = todayTieUpSlots.filter(s => s.status === 'FULFILLED_AND_RECEIVED');
  const tieUpPendingSlots = todayTieUpSlots.filter(s => s.status === 'AWAITING_STOCK');

  const totalInTransitCount = inTransitCount + tieUpInTransitSlots.length;
  const totalPendingCount = pendingCount + tieUpPendingSlots.length;
  const tieUpMealsDelivered = tieUpReceivedSlots.reduce((sum, s) => sum + s.requiredCount, 0);
  const totalDeliveredMeals = totalMealsReceived + tieUpMealsDelivered;
  const dailyTotalDemand = activeTieUp ? activeTieUp.totalDailyMeals : (currentOrg?.dailyMealDemand || 65);

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <MultiRoleHeader />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Top Facility Banner & Organization Switcher */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start space-x-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center text-white shadow-md shadow-orange-500/20 shrink-0">
              <HeartHandshake className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">
                  {currentOrg.name}
                </h2>
                <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-900 border border-orange-200">
                  CONSUMER ORG • SHELTER
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  Verified License: {currentOrg.licenseNumber || 'TRUST-2024'}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-1 flex items-center gap-3 flex-wrap">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  <span>{currentOrg.location?.address} ({currentOrg.location?.cityArea})</span>
                </span>
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>{currentOrg.phone}</span>
                </span>
              </p>
            </div>
          </div>

          {/* Quick Facility Switcher for Demo / Multi-Shelter testing */}
          <div className="flex items-center gap-2 self-stretch md:self-auto bg-slate-50 p-2 rounded-2xl border border-slate-200/80">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider pl-1">
              Active Facility:
            </span>
            <select
              value={selectedOrgId}
              onChange={(e) => {
                const id = e.target.value;
                setSelectedOrgId(id);
                const org = organizations.find(o => o.id === id);
                if (org) {
                  setContactName(org.contactPerson);
                  setContactPhone(org.phone);
                  setDropoffAddress(org.location?.address || '');
                  setMealCount(org.dailyMealDemand || 60);
                }
              }}
              className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-orange-500"
            >
              {allConsumerOrgs.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name} ({org.location?.cityArea || 'Local Zone'})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Facility Live Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Awaiting Dispatch</span>
              <div className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-slate-900">{totalPendingCount}</span>
              <span className="text-xs text-slate-500 font-semibold">Active Demand{totalPendingCount !== 1 ? 's' : ''}</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Out for Delivery</span>
              <Truck className="w-4 h-4 text-blue-600" />
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-blue-600">{totalInTransitCount}</span>
              <span className="text-xs text-slate-500 font-semibold">Shipment{totalInTransitCount !== 1 ? 's' : ''} Arriving</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Received</span>
              <UtensilsCrossed className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-emerald-600">{totalDeliveredMeals}</span>
              <span className="text-xs text-slate-500 font-semibold">Meals Delivered</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Daily Resident Demand</span>
              <Users className="w-4 h-4 text-purple-600" />
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-slate-900">{dailyTotalDemand}</span>
              <span className="text-xs text-slate-500 font-semibold">Meals / Day</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation & Action Button */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
            <button
              onClick={() => setActiveTab('TIE_UP')}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                activeTab === 'TIE_UP'
                  ? 'bg-orange-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <HeartHandshake className="w-3.5 h-3.5" />
              <span>Standing NGO Tie-Up & Auto Supply</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                activeTab === 'TIE_UP' 
                  ? 'bg-orange-700 text-white' 
                  : (activeTieUp ? 'bg-emerald-100 text-emerald-800' : (pendingTieUp ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-600'))
              }`}>
                {activeTieUp ? `Active (${activeTieUp.totalDailyMeals}/day)` : (pendingTieUp ? 'Pending' : 'Setup')}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('ACTIVE')}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                activeTab === 'ACTIVE'
                  ? 'bg-orange-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Ad-Hoc Daily Demands</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                activeTab === 'ACTIVE' ? 'bg-orange-700 text-white' : 'bg-slate-100 text-slate-600'
              }`}>
                {activeRequests.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('HISTORY')}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                activeTab === 'HISTORY'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Delivery History</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
                activeTab === 'HISTORY' ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-600'
              }`}>
                {receivedRequests.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('PROFILE')}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                activeTab === 'PROFILE'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Shelter Profile</span>
            </button>
          </div>

          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            <button
              onClick={() => setIsRequestTieUpModalOpen(true)}
              className="px-3.5 py-2 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white rounded-2xl text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <HeartHandshake className="w-3.5 h-3.5" />
              <span>+ Request NGO Tie-Up</span>
            </button>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-2xl text-xs font-bold shadow-2xs transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <PlusCircle className="w-3.5 h-3.5 text-orange-600" />
              <span>+ Post Ad-Hoc Request</span>
            </button>
          </div>
        </div>

        {/* Engine Notification Banner */}
        {engineFeedback && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-900 flex items-center justify-between gap-3 animate-in fade-in">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="font-semibold">{engineFeedback}</span>
            </div>
            <button
              onClick={() => setEngineFeedback(null)}
              className="text-emerald-700 hover:text-emerald-900 font-bold p-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* TAB: STANDING NGO TIE-UP & AUTOMATED DAILY SUPPLY */}
        {activeTab === 'TIE_UP' && (
          <div className="space-y-6">
            
            {/* 1. Active Agreement or Pending Proposal or Empty CTA */}
            {activeTieUp ? (
              <div className="bg-white rounded-3xl border-2 border-emerald-400 p-6 shadow-xs relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-emerald-600 text-white text-[10px] font-black px-4 py-1.5 rounded-bl-2xl flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>ACTIVE STANDING SUPPLY PARTNERSHIP</span>
                </div>

                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-100">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">
                        Partner NGO Logistics Hub:
                      </span>
                      <span className="text-base font-black text-slate-900">
                        {activeTieUp.ngoName}
                      </span>
                    </div>

                    <div className="text-2xl font-black text-emerald-700 flex items-baseline gap-2">
                      <span>{activeTieUp.totalDailyMeals} Safe Meals / Day</span>
                      <span className="text-xs font-semibold text-slate-500">
                        (Automatic Daily Standing Allocation)
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 flex items-center gap-3 flex-wrap">
                      <span><strong>Dietary:</strong> {activeTieUp.dietaryPreference}</span>
                      <span>•</span>
                      <span><strong>Dropoff Address:</strong> {activeTieUp.deliveryAddress}</span>
                      <span>•</span>
                      <span><strong>Incharge:</strong> {activeTieUp.contactPerson} ({activeTieUp.contactPhone})</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap shrink-0">
                    <button
                      onClick={() => setIsEditQuotaModalOpen(true)}
                      className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl text-xs font-bold shadow-xs transition flex items-center gap-2 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                      <span>Edit Daily Meal Quotas</span>
                    </button>
                    <button
                      onClick={() => {
                        const res = runAutomaticDailyAllotment();
                        setEngineFeedback(`⚡ Automated engine audit executed for today: ${res.dispatchedCount} slot(s) dispatched from vault stock, ${res.deficitCount} slot(s) auto-requisitioned from donors!`);
                      }}
                      className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-xs font-bold shadow-xs transition flex items-center gap-2 cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5 text-amber-300" />
                      <span>Run Daily Auto-Allotment Now</span>
                    </button>
                  </div>
                </div>

                {/* 3-Slot Daily Allocation Cards */}
                <div className="pt-6">
                  <h4 className="text-xs font-extrabold uppercase text-slate-400 tracking-wider mb-3">
                    Standing Daily Quota Breakdown (Configurable at any time)
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Breakfast */}
                    <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-xs font-extrabold text-amber-900">
                          <Coffee className="w-4 h-4 text-amber-600" />
                          <span>BREAKFAST</span>
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-200 text-amber-900">
                          {activeTieUp.dailyQuotas?.breakfast?.targetTime || '8:00 AM'}
                        </span>
                      </div>
                      <div className="text-2xl font-black text-amber-950">
                        {activeTieUp.dailyQuotas?.breakfast?.mealCount || 0} <span className="text-xs font-bold text-amber-800">Meals</span>
                      </div>
                      <p className="text-[11px] text-amber-800 font-medium">
                        Automatic morning supply. Hot soft breakfast packets.
                      </p>
                    </div>

                    {/* Lunch */}
                    <div className="p-4 rounded-2xl bg-orange-50/60 border border-orange-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-xs font-extrabold text-orange-900">
                          <Sun className="w-4 h-4 text-orange-600" />
                          <span>LUNCH</span>
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-200 text-orange-900">
                          {activeTieUp.dailyQuotas?.lunch?.targetTime || '1:00 PM'}
                        </span>
                      </div>
                      <div className="text-2xl font-black text-orange-950">
                        {activeTieUp.dailyQuotas?.lunch?.mealCount || 0} <span className="text-xs font-bold text-orange-800">Meals</span>
                      </div>
                      <p className="text-[11px] text-orange-800 font-medium">
                        Automatic afternoon nutrition. Dal, rice & cooked veg curries.
                      </p>
                    </div>

                    {/* Dinner */}
                    <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-xs font-extrabold text-indigo-900">
                          <Moon className="w-4 h-4 text-indigo-600" />
                          <span>DINNER</span>
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-200 text-indigo-900">
                          {activeTieUp.dailyQuotas?.dinner?.targetTime || '7:30 PM'}
                        </span>
                      </div>
                      <div className="text-2xl font-black text-indigo-950">
                        {activeTieUp.dailyQuotas?.dinner?.mealCount || 0} <span className="text-xs font-bold text-indigo-800">Meals</span>
                      </div>
                      <p className="text-[11px] text-indigo-800 font-medium">
                        Automatic evening supply. Fresh warm dinner packets.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : pendingTieUp ? (
              <div className="bg-amber-50 rounded-3xl border-2 border-amber-300 p-6 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-amber-900 font-bold">
                    <Clock className="w-5 h-5 text-amber-600 animate-spin" />
                    <span>Standing Tie-Up Proposal Awaiting NGO Approval</span>
                  </div>
                  <span className="text-[10px] font-extrabold px-3 py-1 bg-amber-200 text-amber-900 rounded-full border border-amber-300">
                    PENDING NGO REVIEW
                  </span>
                </div>
                <p className="text-xs text-amber-800">
                  Your standing partnership proposal for <strong>{pendingTieUp.totalDailyMeals} meals/day</strong> (Breakfast: {pendingTieUp.dailyQuotas?.breakfast?.mealCount || 0}, Lunch: {pendingTieUp.dailyQuotas?.lunch?.mealCount || 0}, Dinner: {pendingTieUp.dailyQuotas?.dinner?.mealCount || 0}) has been submitted to <strong>{pendingTieUp.ngoName}</strong>. Once approved, automatic daily transactions will begin immediately.
                </p>
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-xs text-center space-y-3">
                <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-3xl flex items-center justify-center mx-auto shadow-xs">
                  <HeartHandshake className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">No Standing NGO Tie-Up Active</h3>
                <p className="text-xs text-slate-500 max-w-lg mx-auto">
                  Eliminate daily manual ordering. Establish a standing supply tie-up with an accredited NGO to automatically receive breakfast, lunch, and dinner supplies every day based on your custom quotas.
                </p>
                <button
                  onClick={() => setIsRequestTieUpModalOpen(true)}
                  className="px-6 py-3 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-bold rounded-2xl text-xs shadow-md transition cursor-pointer inline-flex items-center gap-2"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Establish Standing NGO Tie-Up Partnership</span>
                </button>
              </div>
            )}

            {/* 2. Today's Automated Daily Supply Pipeline */}
            {activeTieUp && (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      <span>Today's Automated Daily Supply Pipeline ({todayDateStr})</span>
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">
                      Live status of scheduled automatic transactions for Breakfast, Lunch, and Dinner.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        const res = runAutomaticDailyAllotment();
                        setEngineFeedback(`⚡ Automated engine audit executed: ${res.dispatchedCount} slot(s) dispatched, ${res.deficitCount} slot(s) awaiting donor stock.`);
                      }}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Re-Audit Stock</span>
                    </button>
                  </div>
                </div>

                <div className="p-3.5 bg-blue-50/70 rounded-2xl border border-blue-200 text-xs text-blue-900 flex items-start gap-2.5">
                  <Zap className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>Fully Automated Operation:</strong> If the NGO has meals ready in storage, they are automatically allotted and courier transport is scheduled. If stock is insufficient, an urgent food demand is automatically broadcasted to commercial kitchens on behalf of the NGO, and delivery is automatically scheduled as soon as the meals arrive!
                  </div>
                </div>

                {/* Slots Execution Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                  {(['BREAKFAST', 'LUNCH', 'DINNER'] as SlotType[]).map(slotName => {
                    const exec = todayTieUpSlots.find(e => e.slot === slotName);
                    const slotKey = slotName.toLowerCase() as 'breakfast' | 'lunch' | 'dinner';
                    const quota = activeTieUp.dailyQuotas?.[slotKey];
                    const isDispatched = exec?.status === 'AUTO_DISPATCHED';
                    const isReceived = exec?.status === 'FULFILLED_AND_RECEIVED';
                    const isAwaiting = exec?.status === 'AWAITING_STOCK' || !exec;

                    const icon = slotName === 'BREAKFAST' ? <Coffee className="w-4 h-4 text-amber-600" /> :
                                 slotName === 'LUNCH' ? <Sun className="w-4 h-4 text-orange-600" /> :
                                 <Moon className="w-4 h-4 text-indigo-600" />;

                    return (
                      <div 
                        key={slotName}
                        className={`rounded-2xl border p-4 flex flex-col justify-between transition ${
                          isReceived 
                            ? 'bg-emerald-50/50 border-emerald-300' 
                            : isDispatched
                            ? 'bg-blue-50/60 border-blue-400 ring-2 ring-blue-400/20 shadow-xs'
                            : 'bg-amber-50/40 border-amber-300'
                        }`}
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5 font-bold text-slate-800 text-xs">
                              {icon}
                              <span>{slotName}</span>
                            </div>
                            <span className="text-[10px] font-bold text-slate-500">
                              Target: {quota?.targetTime || 'Scheduled'}
                            </span>
                          </div>

                          <div>
                            <div className="text-xl font-black text-slate-900">
                              {exec?.requiredCount || quota?.mealCount || 0} Meals
                            </div>
                            <span className={`inline-block mt-1 text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                              isReceived 
                                ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' 
                                : isDispatched 
                                ? 'bg-blue-600 text-white shadow-xs animate-pulse'
                                : 'bg-amber-100 text-amber-900 border border-amber-300'
                            }`}>
                              {isReceived ? '✅ FULFILLED & RECEIVED' : isDispatched ? '🚚 AUTO-DISPATCHED & IN-TRANSIT' : '📢 AWAITING STOCK (AUTO-REQUISITIONED)'}
                            </span>
                          </div>

                          {/* Details based on status */}
                          {isReceived && (
                            <div className="p-2.5 bg-white rounded-xl border border-emerald-200 text-[11px] text-emerald-950 space-y-1">
                              <div className="font-bold flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                <span>Served to Residents</span>
                              </div>
                              <div className="text-slate-600">
                                Received by: <strong>{exec?.receivedByPerson || 'Shelter Incharge'}</strong>
                              </div>
                              <div className="text-slate-500 italic">
                                "{exec?.receivedNotes || 'Completed and distributed successfully.'}"
                              </div>
                            </div>
                          )}

                          {isDispatched && (
                            <div className="p-2.5 bg-white rounded-xl border border-blue-200 text-[11px] text-blue-950 space-y-1">
                              <div className="font-bold flex items-center gap-1 text-blue-700">
                                <Truck className="w-3.5 h-3.5" />
                                <span>Courier In-Transit</span>
                              </div>
                              <div className="text-slate-700">
                                <strong>{exec?.transportCourierName || 'Arjun Sharma'}</strong> ({exec?.transportCourierPhone || '+91 98112 49120'})
                              </div>
                              <div className="text-slate-500">
                                Vehicle: {exec?.transportCourierVehicle || 'Delivery Scooter'}
                              </div>
                              <div className="text-[10px] text-blue-800 font-bold pt-1">
                                Dispatched from: {exec?.allottedBatchTitle || 'Vault Fresh Cooked Stock'}
                              </div>
                            </div>
                          )}

                          {isAwaiting && (
                            <div className="p-2.5 bg-white rounded-xl border border-amber-200 text-[11px] text-amber-950 space-y-1">
                              <div className="font-bold flex items-center gap-1 text-amber-800">
                                <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                                <span>Deficit Auto-Requisitioned</span>
                              </div>
                              <p className="text-slate-600">
                                NGO vault stock is currently below quota. The engine has automatically broadcasted an urgent demand to local donors on behalf of the NGO.
                              </p>
                              <p className="text-[10px] text-amber-800 font-semibold bg-amber-50 p-1.5 rounded-lg border border-amber-100">
                                🔄 As soon as meals arrive at the NGO hub, courier transport will be scheduled automatically!
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Action buttons */}
                        <div className="pt-3 mt-3 border-t border-slate-200/60 flex items-center justify-between">
                          {isDispatched ? (
                            <button
                              onClick={() => {
                                setReceiveSlotModal(exec!);
                                setSlotReceivePerson(currentOrg?.contactPerson || 'Sister Mary Joseph');
                                setSlotReceiveNotes(`Received ${exec!.requiredCount} fresh ${slotName.toLowerCase()} meals at shelter pantry.`);
                              }}
                              className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Mark as Received at Facility</span>
                            </button>
                          ) : isReceived ? (
                            <span className="text-[10px] text-emerald-700 font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>Delivery Completed</span>
                            </span>
                          ) : (
                            <button
                              onClick={() => {
                                const res = runAutomaticDailyAllotment();
                                setEngineFeedback(`Re-checked inventory: ${res.dispatchedCount} dispatched, ${res.deficitCount} awaiting.`);
                              }}
                              className="w-full py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-xl text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <RefreshCw className="w-3 h-3" />
                              <span>Check Inbound Stock</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 1: ACTIVE DAILY REQUIREMENTS & INBOUND DELIVERIES */}
        {activeTab === 'ACTIVE' && (
          <div className="space-y-4">
            
            {/* Filter buttons */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-700">Filter Status:</span>
                <button
                  onClick={() => setStatusFilter('ALL')}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition ${
                    statusFilter === 'ALL' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 border border-slate-200'
                  }`}
                >
                  All ({activeRequests.length})
                </button>
                <button
                  onClick={() => setStatusFilter('PENDING')}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition ${
                    statusFilter === 'PENDING' ? 'bg-amber-600 text-white' : 'bg-white text-slate-600 border border-slate-200'
                  }`}
                >
                  Pending NGO Pickup ({pendingCount})
                </button>
                <button
                  onClick={() => setStatusFilter('IN_TRANSIT')}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition ${
                    statusFilter === 'IN_TRANSIT' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 border border-slate-200'
                  }`}
                >
                  Out for Delivery ({inTransitCount})
                </button>
              </div>
            </div>

            {/* Inbound Arriving Deliveries (High Priority) */}
            {inTransitCount > 0 && statusFilter !== 'PENDING' && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Truck className="w-5 h-5 text-blue-600 animate-bounce" />
                  <h3 className="font-bold text-sm text-slate-900">
                    Inbound Meal Deliveries Out for Arrival ({inTransitCount})
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeRequests.filter(r => r.status === 'IN_TRANSIT').map((req) => (
                    <div 
                      key={req.id}
                      className="bg-white rounded-3xl border-2 border-blue-400 p-6 shadow-xs flex flex-col justify-between space-y-4 relative overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 bg-blue-600 text-white text-[10px] font-black px-4 py-1 rounded-bl-2xl">
                        OUT FOR DELIVERY
                      </div>

                      <div>
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                            Dispatched by: {req.fulfilledByNgoName}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                            {req.mealType}
                          </span>
                        </div>

                        <h4 className="text-base font-bold text-slate-900">{req.mealTitle}</h4>
                        <div className="text-xl font-black text-blue-700 mt-1">
                          {req.dispatchedMealCount || req.requestedMealCount} Hot Meal Packets
                        </div>
                        <p className="text-xs text-slate-500 font-medium">
                          From inventory lot: <strong>{req.inventoryBatchTitle || 'Cooked Meals'}</strong>
                        </p>

                        {/* Courier Details */}
                        <div className="mt-3 p-3 bg-blue-50/70 rounded-2xl border border-blue-200 text-xs space-y-1">
                          <div className="font-bold text-blue-950 flex items-center justify-between">
                            <span>Transport Courier:</span>
                            <span>{req.courierName}</span>
                          </div>
                          <div className="text-blue-800 flex justify-between">
                            <span>Courier Phone:</span>
                            <span className="font-bold">{req.courierPhone}</span>
                          </div>
                          <div className="text-blue-800 flex justify-between">
                            <span>Vehicle:</span>
                            <span>{req.courierVehicle}</span>
                          </div>
                        </div>

                        {req.specialInstructions && (
                          <p className="text-[11px] text-slate-600 italic mt-2 bg-slate-50 p-2 rounded-xl border border-slate-100">
                            "{req.specialInstructions}"
                          </p>
                        )}
                      </div>

                      {/* Prominent Mark as Received Button */}
                      <div className="pt-3 border-t border-slate-100 space-y-2">
                        <button
                          onClick={() => {
                            setReceiveModalRequest(req);
                            setReceiveNotes('Meals arrived hot and fresh. Distributed completely to residents.');
                            setReceivePerson(currentOrg?.contactPerson || 'Resident Incharge');
                          }}
                          className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-2xl text-xs font-bold shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Mark as Received & Complete Record</span>
                        </button>
                        <p className="text-[10px] text-center text-slate-400 font-medium">
                          Click upon food packet arrival at your shelter loading gate.
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Pending Requests Awaiting NGO Fulfillment */}
            {statusFilter !== 'IN_TRANSIT' && (
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-slate-900">
                    Requests Awaiting NGO Dispatch ({pendingCount})
                  </h3>
                  <span className="text-xs text-slate-500">
                    Live broadcast to nearby redistribution hubs
                  </span>
                </div>

                {activeRequests.filter(r => r.status === 'PENDING_DISPATCH').length === 0 ? (
                  <div className="p-8 bg-white rounded-3xl border border-dashed border-slate-200 text-center">
                    <HeartHandshake className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs font-bold text-slate-700">No pending meal requirements</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Need meals for lunch or dinner? Click "+ Post Daily Meal Requirement" above to broadcast to local NGOs.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeRequests.filter(r => r.status === 'PENDING_DISPATCH').map((req) => (
                      <div 
                        key={req.id}
                        className="bg-white rounded-3xl border border-amber-200 p-5 shadow-xs flex flex-col justify-between space-y-3 hover:border-amber-300 transition"
                      >
                        <div>
                          <div className="flex items-center justify-between text-xs mb-2">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                              {req.mealType} REQUIREMENT
                            </span>
                            <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
                              <Clock className="w-3 h-3 text-amber-600 animate-spin" />
                              <span>BROADCASTING LIVE</span>
                            </span>
                          </div>

                          <h4 className="font-bold text-slate-900 text-base">{req.mealTitle}</h4>
                          <div className="text-lg font-black text-orange-900 mt-1">
                            {req.requestedMealCount} {req.dietaryPreference.toLowerCase()} meals
                          </div>

                          <div className="mt-2.5 p-2.5 bg-slate-50 rounded-xl border border-slate-200/60 text-xs space-y-1">
                            <div className="text-slate-600 flex justify-between">
                              <span>Needed by Time:</span>
                              <span className="font-bold text-slate-900">{req.neededByTime} today</span>
                            </div>
                            <div className="text-slate-600 flex justify-between">
                              <span>Delivery Address:</span>
                              <span className="text-slate-800 truncate max-w-[200px]">{req.location.address}</span>
                            </div>
                            <div className="text-slate-600 flex justify-between">
                              <span>Contact Person:</span>
                              <span className="text-slate-800">{req.contactPerson} ({req.contactPhone})</span>
                            </div>
                          </div>

                          {req.specialInstructions && (
                            <p className="text-[11px] text-slate-500 italic mt-2 bg-amber-50/50 p-2 rounded-xl border border-amber-200/50">
                              "{req.specialInstructions}"
                            </p>
                          )}
                        </div>

                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                          <span className="text-[10px] text-slate-400">
                            Posted {formatDateTime(req.createdAt)}
                          </span>

                          <button
                            onClick={() => {
                              if (confirm(`Withdraw request for "${req.mealTitle}"?`)) {
                                cancelConsumerMealRequest(req.id);
                              }
                            }}
                            className="p-1.5 hover:bg-slate-100 text-slate-400 hover:text-rose-600 rounded-lg transition"
                            title="Cancel Request"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>
        )}

        {/* TAB 2: RECEIVED DELIVERY HISTORY */}
        {activeTab === 'HISTORY' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Received Meal Delivery Ledger & Archive</h3>
                <p className="text-xs text-slate-500 font-medium">
                  Verified record of all hot meals successfully delivered to {currentOrg.name}.
                </p>
              </div>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
                {totalMealsReceived} Total Meals Rescued & Received
              </span>
            </div>

            {receivedRequests.length === 0 ? (
              <div className="p-12 bg-white rounded-3xl border border-dashed border-slate-200 text-center">
                <CheckCircle2 className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-700">No completed deliveries on record yet</p>
                <p className="text-[11px] text-slate-400 mt-0.5">When arriving meal shipments are marked as received, their full delivery receipts and timestamps will be stored here.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {receivedRequests.map((req) => (
                  <div
                    key={req.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          ✅ VERIFIED & RECEIVED
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                          {req.mealType}
                        </span>
                        <span className="text-xs font-bold text-slate-500">
                          Received on: {req.receivedAt ? formatDateTime(req.receivedAt) : 'Recent'}
                        </span>
                      </div>

                      <h4 className="font-bold text-slate-900 text-base">{req.mealTitle}</h4>
                      
                      <div className="text-xs text-slate-600 flex items-center gap-3 flex-wrap">
                        <span>Fulfilling NGO: <strong>{req.fulfilledByNgoName}</strong></span>
                        <span>•</span>
                        <span>Courier: <strong>{req.courierName} ({req.courierVehicle})</strong></span>
                        <span>•</span>
                        <span>Lot: <strong>{req.inventoryBatchTitle}</strong></span>
                      </div>

                      {req.receivedNotes && (
                        <p className="text-[11px] text-emerald-900 bg-emerald-50/70 p-2 rounded-xl border border-emerald-200/70 mt-1 italic">
                          "{req.receivedNotes}"
                        </p>
                      )}
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-2xl font-black text-emerald-600 block">
                        {req.dispatchedMealCount || req.requestedMealCount}
                      </span>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                        Meals Delivered
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: SHELTER PROFILE & GUIDELINES */}
        {activeTab === 'PROFILE' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">Shelter Facility Profile & Dietary Guidelines</h3>
                <p className="text-xs text-slate-500 font-medium">
                  Verified details visible to partner NGOs when dispatching meal boxes.
                </p>
              </div>
              <span className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-bold">
                KYC Verified
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              <div className="space-y-3">
                <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">Facility Specifications</h4>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Official Name:</span>
                    <span className="font-bold text-slate-800">{currentOrg.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Facility Type:</span>
                    <span className="font-bold text-slate-800">{currentOrg.type.replace('_', ' ')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Registered Trust License:</span>
                    <span className="font-mono font-bold text-slate-800">{currentOrg.licenseNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Resident / Beneficiary Capacity:</span>
                    <span className="font-bold text-slate-800">{currentOrg.dailyMealDemand || 65} Residents</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Holding Cold Storage:</span>
                    <span className="font-bold text-slate-800">{currentOrg.coldStorageCapacityLiters || 80} Liters</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">Dietary Preferences & Handling</h4>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Accepted Dietary:</span>
                    <span className="font-bold text-emerald-700">Vegetarian & Vegan</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Spice Tolerance:</span>
                    <span className="font-bold text-slate-800">Mild to Low (Senior & Child Friendly)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Packaging Needed:</span>
                    <span className="font-bold text-slate-800">Warm insulated or boxed packets</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Dock Contact Incharge:</span>
                    <span className="font-bold text-slate-800">{currentOrg.contactPerson} ({currentOrg.phone})</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* MODAL 1: Post Daily Meal Requirement */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 border border-slate-200 my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-orange-100 text-orange-800 rounded-xl">
                  <HeartHandshake className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Post Daily Meal Requirement</h3>
                  <p className="text-xs text-slate-500 font-medium">Broadcast daily food needs to local NGOs in your city</p>
                </div>
              </div>
              <button 
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!mealTitle.trim() || mealCount <= 0) {
                  alert('Please enter valid meal requirement details.');
                  return;
                }

                createConsumerMealRequest({
                  consumerOrgId: currentOrg.id,
                  consumerOrgName: currentOrg.name,
                  consumerOrgType: (currentOrg.type === 'SHELTER' ? 'OLD_AGE_HOME' : 'OLD_AGE_HOME') as ConsumerOrgType,
                  contactPerson: contactName,
                  contactPhone: contactPhone,
                  location: {
                    lat: currentOrg.location?.lat || 28.668,
                    lng: currentOrg.location?.lng || 77.442,
                    address: dropoffAddress,
                    cityArea: currentOrg.location?.cityArea || 'Local Zone'
                  },
                  mealType,
                  mealTitle,
                  requestedMealCount: Number(mealCount),
                  dietaryPreference: dietary,
                  specialInstructions: specialNotes,
                  neededByDate: neededDate,
                  neededByTime: neededTime
                });

                setIsCreateModalOpen(false);
                alert(`Broadcasted requirement for ${mealCount} ${mealType.toLowerCase()} meals! Local NGOs will see this on their dispatch hub.`);
              }}
              className="py-4 space-y-4 text-xs"
            >
              {/* Meal Type & Title */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Meal Slot</label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: 'BREAKFAST' as const, label: 'Breakfast' },
                    { id: 'LUNCH' as const, label: 'Lunch' },
                    { id: 'DINNER' as const, label: 'Dinner' },
                    { id: 'ANY_TIME' as const, label: 'Any Slot' }
                  ].map(slot => (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => {
                        setMealType(slot.id);
                        if (slot.id === 'LUNCH') setNeededTime('1:15 PM');
                        else if (slot.id === 'DINNER') setNeededTime('8:00 PM');
                        else if (slot.id === 'BREAKFAST') setNeededTime('8:30 AM');
                      }}
                      className={`py-2 text-center rounded-xl border text-xs font-bold transition ${
                        mealType === slot.id
                          ? 'bg-orange-600 text-white border-orange-600 shadow-xs'
                          : 'bg-white text-slate-600 hover:bg-slate-50 border-slate-200'
                      }`}
                    >
                      {slot.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Requirement Description & Count */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Meal Title / Description</label>
                  <input
                    type="text"
                    required
                    value={mealTitle}
                    onChange={(e) => setMealTitle(e.target.value)}
                    placeholder="e.g. Hot Vegetable Khichdi or Dal Rice Meals"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Number of Meals</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={mealCount}
                    onChange={(e) => setMealCount(Math.max(1, Number(e.target.value)))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-extrabold focus:outline-orange-500"
                  />
                </div>
              </div>

              {/* Timing & Dietary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Needed By Time</label>
                  <input
                    type="text"
                    required
                    value={neededTime}
                    onChange={(e) => setNeededTime(e.target.value)}
                    placeholder="e.g. 1:15 PM"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Dietary Preference</label>
                  <select
                    value={dietary}
                    onChange={(e) => setDietary(e.target.value as DietaryType)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                  >
                    <option value="VEGETARIAN">Vegetarian (Recommended)</option>
                    <option value="VEGAN">Strict Vegan</option>
                    <option value="NON_VEGETARIAN">Non-Vegetarian / Any</option>
                  </select>
                </div>
              </div>

              {/* Special Instructions */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Special Handling / Resident Notes</label>
                <textarea
                  rows={2}
                  value={specialNotes}
                  onChange={(e) => setSpecialNotes(e.target.value)}
                  placeholder="e.g., Soft food preferred for senior citizens, low salt/spice, packed boxes."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:outline-orange-500"
                />
              </div>

              {/* Contact & Delivery Address */}
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Contact Incharge</label>
                    <input
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Phone Number</label>
                    <input
                      type="text"
                      required
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Dropoff / Delivery Point</label>
                  <input
                    type="text"
                    required
                    value={dropoffAddress}
                    onChange={(e) => setDropoffAddress(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Broadcast to Local NGOs</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Mark As Received & Complete Delivery Record */}
      {receiveModalRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Confirm Delivery Reception</h3>
                  <p className="text-xs text-slate-500 font-medium">Finalize custody handoff & complete delivery record</p>
                </div>
              </div>
              <button 
                onClick={() => setReceiveModalRequest(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-3.5 text-xs">
              <div className="p-3 bg-emerald-50/70 rounded-2xl border border-emerald-200 space-y-1">
                <div className="font-bold text-emerald-950 text-sm">
                  {receiveModalRequest.dispatchedMealCount || receiveModalRequest.requestedMealCount} Meals Arrived
                </div>
                <div className="text-emerald-800 flex justify-between">
                  <span>Dispatched by:</span>
                  <span className="font-bold">{receiveModalRequest.fulfilledByNgoName}</span>
                </div>
                <div className="text-emerald-800 flex justify-between">
                  <span>Courier:</span>
                  <span>{receiveModalRequest.courierName} ({receiveModalRequest.courierVehicle})</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Received By (Resident Incharge / Staff)
                </label>
                <input
                  type="text"
                  required
                  value={receivePerson}
                  onChange={(e) => setReceivePerson(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:outline-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Condition & Distribution Notes
                </label>
                <textarea
                  rows={3}
                  value={receiveNotes}
                  onChange={(e) => setReceiveNotes(e.target.value)}
                  placeholder="e.g. Meals received hot and fresh. Distributed completely to 65 residents."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:outline-emerald-500"
                />
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl text-[11px] text-slate-600 border border-slate-200">
                🔒 <strong>Auditable Record:</strong> Confirming marks the requirement as COMPLETED and updates impact metrics for both your shelter and the fulfilling NGO.
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setReceiveModalRequest(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  markConsumerMealRequestReceived(receiveModalRequest.id, receiveNotes, receivePerson);
                  setReceiveModalRequest(null);
                  setActiveTab('HISTORY');
                  alert(`Confirmed! Receipt of ${receiveModalRequest.dispatchedMealCount || receiveModalRequest.requestedMealCount} meals recorded in completed history.`);
                }}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Confirm & Mark Completed</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Edit Standing Daily Meal Quotas */}
      {isEditQuotaModalOpen && activeTieUp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-orange-100 text-orange-800 rounded-xl">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Edit Standing Daily Quotas</h3>
                  <p className="text-xs text-slate-500 font-medium">Update your recurring breakfast, lunch, or dinner demands</p>
                </div>
              </div>
              <button 
                onClick={() => setIsEditQuotaModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateTieUpQuotas(activeTieUp.id, {
                  breakfast: {
                    ...activeTieUp.dailyQuotas.breakfast,
                    mealCount: editBreakfastCount
                  },
                  lunch: {
                    ...activeTieUp.dailyQuotas.lunch,
                    mealCount: editLunchCount
                  },
                  dinner: {
                    ...activeTieUp.dailyQuotas.dinner,
                    mealCount: editDinnerCount
                  }
                });
                setIsEditQuotaModalOpen(false);
                setEngineFeedback(`✅ Standing quotas updated to ${editBreakfastCount + editLunchCount + editDinnerCount} total meals/day!`);
              }}
              className="py-4 space-y-4 text-xs"
            >
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                <div className="font-bold text-slate-800">
                  Partner: {activeTieUp.ngoName}
                </div>
                <div className="text-slate-500">
                  Updates take effect immediately on current and future automated daily dispatches.
                </div>
              </div>

              {/* Breakfast Input */}
              <div className="space-y-1">
                <label className="flex items-center justify-between font-bold text-slate-700">
                  <span className="flex items-center gap-1.5">
                    <Coffee className="w-3.5 h-3.5 text-amber-600" />
                    <span>Breakfast Quota ({activeTieUp.dailyQuotas.breakfast.targetTime})</span>
                  </span>
                  <span className="text-amber-700 font-extrabold">{editBreakfastCount} meals</span>
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={editBreakfastCount}
                  onChange={(e) => setEditBreakfastCount(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-900 focus:outline-orange-500"
                />
              </div>

              {/* Lunch Input */}
              <div className="space-y-1">
                <label className="flex items-center justify-between font-bold text-slate-700">
                  <span className="flex items-center gap-1.5">
                    <Sun className="w-3.5 h-3.5 text-orange-600" />
                    <span>Lunch Quota ({activeTieUp.dailyQuotas.lunch.targetTime})</span>
                  </span>
                  <span className="text-orange-700 font-extrabold">{editLunchCount} meals</span>
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={editLunchCount}
                  onChange={(e) => setEditLunchCount(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-900 focus:outline-orange-500"
                />
              </div>

              {/* Dinner Input */}
              <div className="space-y-1">
                <label className="flex items-center justify-between font-bold text-slate-700">
                  <span className="flex items-center gap-1.5">
                    <Moon className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Dinner Quota ({activeTieUp.dailyQuotas.dinner.targetTime})</span>
                  </span>
                  <span className="text-indigo-700 font-extrabold">{editDinnerCount} meals</span>
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={editDinnerCount}
                  onChange={(e) => setEditDinnerCount(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-900 focus:outline-orange-500"
                />
              </div>

              {/* Calculated Total */}
              <div className="p-3 bg-orange-50 rounded-2xl border border-orange-200 flex items-center justify-between">
                <span className="font-bold text-orange-950">New Total Daily Demand:</span>
                <span className="text-base font-black text-orange-700">
                  {editBreakfastCount + editLunchCount + editDinnerCount} Meals / Day
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditQuotaModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Save Updated Quotas</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: Request New Standing Tie-Up with NGO */}
      {isRequestTieUpModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-6 border border-slate-200 my-8 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-gradient-to-tr from-orange-500 to-amber-500 text-white rounded-xl">
                  <HeartHandshake className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Request Standing NGO Tie-Up</h3>
                  <p className="text-xs text-slate-500 font-medium">Establish a recurring daily supply partnership</p>
                </div>
              </div>
              <button 
                onClick={() => setIsRequestTieUpModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const selectedNgo = organizations.find(o => o.id === reqTieUpNgoId);
                const consumerOrgType: ConsumerOrgType = 
                  currentOrg.id.includes('consumer-1') ? 'OLD_AGE_HOME' :
                  currentOrg.id.includes('consumer-2') ? 'NIGHT_SHELTER' :
                  currentOrg.id.includes('consumer-3') ? 'ORPHANAGE' : 'COMMUNITY_CARE';

                requestTieUp({
                  consumerOrgId: currentOrg.id,
                  consumerOrgName: currentOrg.name,
                  consumerOrgType: consumerOrgType,
                  ngoId: reqTieUpNgoId,
                  ngoName: selectedNgo?.name || 'Partner NGO',
                  dailyQuotas: {
                    breakfast: { enabled: reqBreakfastCount > 0, mealCount: reqBreakfastCount, targetTime: '8:00 AM' },
                    lunch: { enabled: reqLunchCount > 0, mealCount: reqLunchCount, targetTime: '1:00 PM' },
                    dinner: { enabled: reqDinnerCount > 0, mealCount: reqDinnerCount, targetTime: '7:30 PM' }
                  },
                  totalDailyMeals: reqBreakfastCount + reqLunchCount + reqDinnerCount,
                  dietaryPreference: reqDietary,
                  deliveryAddress: currentOrg.location?.address || 'Shelter Facility Pantry Entrance',
                  contactPerson: currentOrg.contactPerson || 'Facility Coordinator',
                  contactPhone: currentOrg.phone || '+91 98765 43210',
                  specialInstructions: reqInstructions
                });

                setIsRequestTieUpModalOpen(false);
                setEngineFeedback(`🎉 Standing tie-up proposal submitted to ${selectedNgo?.name || 'NGO'}! You will be notified once accepted.`);
              }}
              className="py-4 space-y-4 text-xs"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Select Certified Redistribution NGO
                </label>
                <select
                  value={reqTieUpNgoId}
                  onChange={(e) => setReqTieUpNgoId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-orange-500"
                >
                  {ngoOrganizations.map(ngo => (
                    <option key={ngo.id} value={ngo.id}>
                      {ngo.name} ({ngo.location?.cityArea || 'Local Hub'}) • Reliability {ngo.reliabilityScore}%
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Breakfast Meals</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={reqBreakfastCount}
                    onChange={(e) => setReqBreakfastCount(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-orange-500"
                  />
                  <span className="text-[10px] text-slate-400 font-medium">8:00 AM target</span>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Lunch Meals</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={reqLunchCount}
                    onChange={(e) => setReqLunchCount(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-orange-500"
                  />
                  <span className="text-[10px] text-slate-400 font-medium">1:00 PM target</span>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Dinner Meals</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={reqDinnerCount}
                    onChange={(e) => setReqDinnerCount(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-orange-500"
                  />
                  <span className="text-[10px] text-slate-400 font-medium">7:30 PM target</span>
                </div>
              </div>

              <div className="p-3 bg-orange-50 rounded-2xl border border-orange-200 flex items-center justify-between">
                <span className="font-bold text-orange-950">Total Standing Demand:</span>
                <span className="text-base font-black text-orange-700">
                  {reqBreakfastCount + reqLunchCount + reqDinnerCount} Meals / Day
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Dietary Preference</label>
                <select
                  value={reqDietary}
                  onChange={(e) => setReqDietary(e.target.value as DietaryType)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:outline-orange-500"
                >
                  <option value="VEGETARIAN">Vegetarian (Recommended for Elder & Care Homes)</option>
                  <option value="VEGAN">Strict Vegan</option>
                  <option value="NON_VEGETARIAN">Non-Vegetarian Accepted</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Special Delivery Instructions</label>
                <textarea
                  rows={2}
                  value={reqInstructions}
                  onChange={(e) => setReqInstructions(e.target.value)}
                  placeholder="e.g. Low sodium meals preferred. Thermal boxes to be delivered to side kitchen door."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:outline-orange-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsRequestTieUpModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                >
                  <HeartHandshake className="w-4 h-4" />
                  <span>Send Tie-Up Request to NGO</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 5: Mark Scheduled Slot Execution Received */}
      {receiveSlotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Confirm Slot Arrival</h3>
                  <p className="text-xs text-slate-500 font-medium">Record receipt of scheduled {receiveSlotModal.slot.toLowerCase()} delivery</p>
                </div>
              </div>
              <button 
                onClick={() => setReceiveSlotModal(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-3.5 text-xs">
              <div className="p-3 bg-emerald-50/70 rounded-2xl border border-emerald-200 space-y-1">
                <div className="font-bold text-emerald-950 text-sm">
                  {receiveSlotModal.requiredCount} Meals ({receiveSlotModal.slot}) Arrived
                </div>
                <div className="text-emerald-800 flex justify-between">
                  <span>Courier:</span>
                  <span className="font-bold">{receiveSlotModal.transportCourierName || 'Arjun Sharma'} ({receiveSlotModal.transportCourierVehicle || 'Delivery Scooter'})</span>
                </div>
                <div className="text-emerald-800 flex justify-between">
                  <span>From Batch:</span>
                  <span>{receiveSlotModal.allottedBatchTitle || 'Vault Cooked Stock'}</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Received By (Shelter Care Staff / Resident Incharge)
                </label>
                <input
                  type="text"
                  required
                  value={slotReceivePerson}
                  onChange={(e) => setSlotReceivePerson(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:outline-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Serving & Distribution Notes
                </label>
                <textarea
                  rows={3}
                  value={slotReceiveNotes}
                  onChange={(e) => setSlotReceiveNotes(e.target.value)}
                  placeholder="e.g. Meals received hot. Served to all 150 residents in the dining hall."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:outline-emerald-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setReceiveSlotModal(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  markSlotReceived(receiveSlotModal.id, slotReceiveNotes, slotReceivePerson);
                  setReceiveSlotModal(null);
                  setEngineFeedback(`✅ Receipt confirmed for ${receiveSlotModal.requiredCount} ${receiveSlotModal.slot.toLowerCase()} meals! Delivery record marked complete.`);
                }}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Confirm Delivery Completion</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
