'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  ShieldCheck, 
  Building2, 
  CheckCircle2, 
  XCircle, 
  Sliders, 
  AlertTriangle, 
  Sparkles, 
  FileText,
  Activity,
  Users,
  MapPin,
  ChevronRight,
  Truck,
  Handshake,
  Gift,
  Utensils,
  Clock,
  ArrowRight,
  Phone,
  Search,
  Filter,
  AlertCircle,
  Calendar,
  Package,
  Heart,
  Timer,
  Check
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { 
  Organization, 
  DistributionTask, 
  TieUpAgreement, 
  FoodListing, 
  ConsumerMealRequest, 
  ResourcePledge 
} from '@/types';

type AdminTab = 
  | 'TIE_UPS' 
  | 'NGO_TO_CONSUMER' 
  | 'PROVIDER_TO_NGO' 
  | 'SUPPORTER_DONATIONS' 
  | 'PROVIDER_SURPLUS' 
  | 'CONSUMER_DEMANDS' 
  | 'GOVERNANCE';

export default function AdminPage() {
  const { 
    organizations, 
    verifyNgoKYC, 
    listings, 
    tasks, 
    pledges, 
    tieUps, 
    slotExecutions, 
    consumerRequests, 
    impact,
    users
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('TIE_UPS');
  const [mounted, setMounted] = useState(false);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [tieUpFilter, setTieUpFilter] = useState<'ALL' | 'ACTIVE' | 'PENDING_APPROVAL'>('ALL');
  const [taskFilter, setTaskFilter] = useState<'ALL' | 'IN_TRANSIT' | 'OPEN' | 'DELIVERED'>('ALL');
  const [providerSurplusFilter, setProviderSurplusFilter] = useState<'ALL' | 'COOKED_MEALS' | 'RAW_PRODUCE' | 'BAKERY' | 'PACKAGED_GROCERY'>('ALL');
  const [consumerDemandFilter, setConsumerDemandFilter] = useState<'ALL' | 'PENDING_DISPATCH' | 'IN_TRANSIT' | 'RECEIVED'>('ALL');
  const [pledgeFilter, setPledgeFilter] = useState<'ALL' | 'AVAILABLE' | 'CLAIMED_BY_NGO' | 'COMPLETED'>('ALL');

  // AI Algorithm Sliders
  const [maxRadius, setMaxRadius] = useState(25);
  const [minBatchSize, setMinBatchSize] = useState(15);
  const [urgencyWeight, setUrgencyWeight] = useState(35);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Filtered Data Calculations
  const activeTieUpsList = tieUps.filter(t => {
    if (tieUpFilter === 'ACTIVE') return t.status === 'ACTIVE';
    if (tieUpFilter === 'PENDING_APPROVAL') return t.status === 'PENDING_APPROVAL';
    return true;
  });

  const ngoToConsumerTasks = tasks.filter(t => t.taskType === 'NGO_TO_CONSUMER').filter(t => {
    if (taskFilter === 'IN_TRANSIT') return t.status === 'IN_TRANSIT';
    if (taskFilter === 'OPEN') return t.status === 'OPEN';
    if (taskFilter === 'DELIVERED') return t.status === 'DELIVERED_VERIFIED';
    return true;
  });

  const providerToNgoTasks = tasks.filter(t => t.taskType === 'PROVIDER_TO_NGO').filter(t => {
    if (taskFilter === 'IN_TRANSIT') return t.status === 'IN_TRANSIT';
    if (taskFilter === 'OPEN') return t.status === 'OPEN';
    return true;
  });

  const supporterDonationsList = pledges.filter(p => {
    if (pledgeFilter === 'ALL') return true;
    return p.status === pledgeFilter;
  });

  const providerSurplusList = listings.filter(l => {
    if (providerSurplusFilter === 'ALL') return true;
    return l.foodCategory === providerSurplusFilter;
  }).filter(l => {
    if (!searchQuery) return true;
    return l.sourceOrgName.toLowerCase().includes(searchQuery.toLowerCase()) || 
           l.title.toLowerCase().includes(searchQuery.toLowerCase());
  });

  // Standalone Consumer Demands: Demands not tied up or from consumer requests list
  const standaloneDemandsList = consumerRequests.filter(r => {
    if (consumerDemandFilter === 'ALL') return true;
    return r.status === consumerDemandFilter;
  }).filter(r => {
    if (!searchQuery) return true;
    return r.consumerOrgName.toLowerCase().includes(searchQuery.toLowerCase()) ||
           r.mealTitle.toLowerCase().includes(searchQuery.toLowerCase());
  });

  // Time remaining helper
  const formatTimeRemaining = (deadlineStr: string) => {
    if (!mounted) return '--';
    const diffMs = new Date(deadlineStr).getTime() - Date.now();
    if (diffMs <= 0) return 'Expired';
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    if (hours > 0) return `${hours}h ${mins}m safe`;
    return `${mins}m safe remaining`;
  };

  // Counts for tab badges
  const activeTieUpsCount = tieUps.filter(t => t.status === 'ACTIVE').length;
  const ngoToConsumerCount = tasks.filter(t => t.taskType === 'NGO_TO_CONSUMER').length;
  const providerToNgoCount = tasks.filter(t => t.taskType === 'PROVIDER_TO_NGO').length;
  const supporterDonationsCount = pledges.length;
  const providerSurplusCount = listings.length;
  const standaloneDemandsCount = consumerRequests.length;
  const activeVolunteersCount = users.filter(u => u.role === 'VOLUNTEER' && u.isOnDuty).length;

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Banner */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start space-x-4">
            <div className="p-3 bg-rose-100 text-rose-700 rounded-2xl">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-xl font-bold text-slate-900">Platform Governance & Real-Time Logistics Operations</h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
                  Supervisor Level
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Live multi-tier control across 15 Providers, 5 NGOs, 10 Consumer Shelters, 30 Volunteers ({activeVolunteersCount} Active On Duty), and Resource Donors.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
              <Activity className="w-4 h-4" />
              All Redistribution Pipelines Active
            </span>
          </div>
        </div>

        {/* Tab Navigation Bar (6 Specialized Tracking Tabs + Governance) */}
        <div className="bg-white rounded-2xl p-2 border border-slate-200 shadow-xs mb-8 overflow-x-auto">
          <div className="flex items-center space-x-1.5 min-w-max">
            
            {/* Tab 1: Active Tie-Ups */}
            <button
              onClick={() => { setActiveTab('TIE_UPS'); setSearchQuery(''); }}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                activeTab === 'TIE_UPS'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Handshake className="w-4 h-4" />
              <span>Standing Tie-Ups</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                activeTab === 'TIE_UPS' ? 'bg-indigo-700 text-white' : 'bg-slate-200 text-slate-700'
              }`}>
                {tieUps.length} ({activeTieUpsCount} Active)
              </span>
            </button>

            {/* Tab 2: NGO to Consumer Transports */}
            <button
              onClick={() => { setActiveTab('NGO_TO_CONSUMER'); setSearchQuery(''); }}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                activeTab === 'NGO_TO_CONSUMER'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Truck className="w-4 h-4" />
              <span>NGO ➔ Consumer Transports</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                activeTab === 'NGO_TO_CONSUMER' ? 'bg-blue-700 text-white' : 'bg-slate-200 text-slate-700'
              }`}>
                {ngoToConsumerCount} Runs
              </span>
            </button>

            {/* Tab 3: Provider to NGO Transports */}
            <button
              onClick={() => { setActiveTab('PROVIDER_TO_NGO'); setSearchQuery(''); }}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                activeTab === 'PROVIDER_TO_NGO'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Utensils className="w-4 h-4" />
              <span>Provider ➔ NGO Transports</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                activeTab === 'PROVIDER_TO_NGO' ? 'bg-amber-700 text-white' : 'bg-slate-200 text-slate-700'
              }`}>
                {providerToNgoCount} Runs
              </span>
            </button>

            {/* Tab 4: Supporter Donations */}
            <button
              onClick={() => { setActiveTab('SUPPORTER_DONATIONS'); setSearchQuery(''); }}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                activeTab === 'SUPPORTER_DONATIONS'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Gift className="w-4 h-4" />
              <span>Supporter Donations</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                activeTab === 'SUPPORTER_DONATIONS' ? 'bg-purple-700 text-white' : 'bg-slate-200 text-slate-700'
              }`}>
                {supporterDonationsCount} Pledges
              </span>
            </button>

            {/* Tab 5: Active Provider Surplus */}
            <button
              onClick={() => { setActiveTab('PROVIDER_SURPLUS'); setSearchQuery(''); }}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                activeTab === 'PROVIDER_SURPLUS'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Package className="w-4 h-4" />
              <span>Provider Surplus Listings</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                activeTab === 'PROVIDER_SURPLUS' ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-slate-700'
              }`}>
                15 Providers ({providerSurplusCount})
              </span>
            </button>

            {/* Tab 6: Standalone Consumer Demands */}
            <button
              onClick={() => { setActiveTab('CONSUMER_DEMANDS'); setSearchQuery(''); }}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                activeTab === 'CONSUMER_DEMANDS'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Heart className="w-4 h-4" />
              <span>Standalone Shelter Demands</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                activeTab === 'CONSUMER_DEMANDS' ? 'bg-rose-700 text-white' : 'bg-slate-200 text-slate-700'
              }`}>
                {standaloneDemandsCount} Non-TieUp
              </span>
            </button>

            {/* Tab 7: Platform Governance & KYC */}
            <button
              onClick={() => { setActiveTab('GOVERNANCE'); setSearchQuery(''); }}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                activeTab === 'GOVERNANCE'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>KYC & AI Parameters</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                activeTab === 'GOVERNANCE' ? 'bg-slate-700 text-white' : 'bg-slate-200 text-slate-700'
              }`}>
                {organizations.length} Orgs
              </span>
            </button>

          </div>
        </div>

        {/* ============================================================== */}
        {/* TAB 1: ACTIVE STANDING TIE-UPS & DAILY SLOT PIPELINES */}
        {/* ============================================================== */}
        {activeTab === 'TIE_UPS' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Handshake className="w-5 h-5 text-indigo-600" />
                    <span>Standing NGO & Consumer Organization Tie-Ups</span>
                  </h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    Automated daily recurring allotments across Breakfast, Lunch, and Dinner slots without manual daily tickets.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500">Filter Status:</span>
                  <select
                    value={tieUpFilter}
                    onChange={(e) => setTieUpFilter(e.target.value as any)}
                    className="text-xs font-bold bg-slate-100 border border-slate-200 rounded-xl px-3 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="ALL">All Partnerships ({tieUps.length})</option>
                    <option value="ACTIVE">Active Only ({activeTieUpsCount})</option>
                    <option value="PENDING_APPROVAL">Pending Approval ({tieUps.length - activeTieUpsCount})</option>
                  </select>
                </div>
              </div>

              {/* Tie-Ups Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {activeTieUpsList.map((tieUp) => {
                  const tieUpSlots = slotExecutions.filter(s => s.tieUpId === tieUp.id);

                  return (
                    <div 
                      key={tieUp.id}
                      className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition space-y-4"
                    >
                      {/* Card Header */}
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-slate-900">{tieUp.consumerOrgName}</span>
                            <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                              tieUp.status === 'ACTIVE' 
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' 
                                : 'bg-amber-100 text-amber-800 border border-amber-200'
                            }`}>
                              {tieUp.status === 'ACTIVE' ? 'ACTIVE PARTNERSHIP' : 'REQUESTED (PENDING)'}
                            </span>
                          </div>
                          <p className="text-xs text-indigo-700 font-semibold mt-0.5">
                            Supplied by: {tieUp.ngoName}
                          </p>
                          <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-1">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span>{tieUp.deliveryAddress}</span>
                          </p>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-lg font-extrabold text-slate-900">{tieUp.totalDailyMeals}</span>
                          <span className="text-[10px] block text-slate-500 font-bold uppercase">Meals / Day</span>
                        </div>
                      </div>

                      {/* Quotas Breakdown */}
                      <div className="grid grid-cols-3 gap-2 bg-white p-3 rounded-xl border border-slate-200 text-center">
                        <div className="space-y-0.5">
                          <span className="text-[10px] font-bold text-slate-500 uppercase block">Breakfast</span>
                          <span className="text-xs font-extrabold text-slate-800">
                            {tieUp.dailyQuotas.breakfast.enabled ? `${tieUp.dailyQuotas.breakfast.mealCount} meals` : 'Disabled'}
                          </span>
                          <span className="text-[10px] text-slate-400 block">{tieUp.dailyQuotas.breakfast.targetTime}</span>
                        </div>
                        <div className="space-y-0.5 border-x border-slate-100">
                          <span className="text-[10px] font-bold text-slate-500 uppercase block">Lunch</span>
                          <span className="text-xs font-extrabold text-slate-800">
                            {tieUp.dailyQuotas.lunch.enabled ? `${tieUp.dailyQuotas.lunch.mealCount} meals` : 'Disabled'}
                          </span>
                          <span className="text-[10px] text-slate-400 block">{tieUp.dailyQuotas.lunch.targetTime}</span>
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-[10px] font-bold text-slate-500 uppercase block">Dinner</span>
                          <span className="text-xs font-extrabold text-slate-800">
                            {tieUp.dailyQuotas.dinner.enabled ? `${tieUp.dailyQuotas.dinner.mealCount} meals` : 'Disabled'}
                          </span>
                          <span className="text-[10px] text-slate-400 block">{tieUp.dailyQuotas.dinner.targetTime}</span>
                        </div>
                      </div>

                      {/* Today's Daily Slot Execution Pipeline */}
                      {tieUp.status === 'ACTIVE' && (
                        <div className="space-y-2 pt-2 border-t border-slate-200">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-700 flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                              <span>Today's Slot Execution Pipeline</span>
                            </span>
                            <span className="text-[11px] font-mono font-bold text-slate-500">
                              {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </span>
                          </div>

                          <div className="space-y-2">
                            {tieUpSlots.map((slot) => (
                              <div 
                                key={slot.id}
                                className="p-2.5 bg-white rounded-xl border border-slate-200 flex items-center justify-between gap-3 text-xs"
                              >
                                <div className="flex items-center gap-2">
                                  <span className={`w-2 h-2 rounded-full ${
                                    slot.status === 'FULFILLED_AND_RECEIVED' ? 'bg-emerald-500' :
                                    slot.status === 'AUTO_DISPATCHED' ? 'bg-blue-500 animate-pulse' :
                                    'bg-amber-500'
                                  }`} />
                                  <span className="font-extrabold text-slate-800 uppercase text-[11px]">
                                    {slot.slot} ({slot.requiredCount} meals)
                                  </span>
                                  <span className="text-slate-400 text-[10px]">@{slot.targetTime}</span>
                                </div>

                                <div className="flex items-center gap-2">
                                  {slot.status === 'FULFILLED_AND_RECEIVED' && (
                                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                                      <CheckCircle2 className="w-3 h-3" />
                                      <span>Received by {slot.receivedByPerson || 'Shelter'}</span>
                                    </span>
                                  )}
                                  {slot.status === 'AUTO_DISPATCHED' && (
                                    <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200 flex items-center gap-1">
                                      <Truck className="w-3 h-3" />
                                      <span>In Transit ({slot.transportCourierName})</span>
                                    </span>
                                  )}
                                  {slot.status === 'AWAITING_STOCK' && (
                                    <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200 flex items-center gap-1">
                                      <AlertTriangle className="w-3 h-3" />
                                      <span>Auto-Requisition Triggered</span>
                                    </span>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Contact & Footer */}
                      <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-xs text-slate-500">
                        <span>Contact: {tieUp.contactPerson} ({tieUp.contactPhone})</span>
                        <span className="font-semibold text-indigo-600">Diet: {tieUp.dietaryPreference}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 2: NGO TO CONSUMER ACTIVE TRANSPORTS */}
        {/* ============================================================== */}
        {activeTab === 'NGO_TO_CONSUMER' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Truck className="w-5 h-5 text-blue-600" />
                    <span>NGO Hub ➔ Consumer Shelter Active Meal Deliveries</span>
                  </h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    Live tracking of meal dispatch runs from redistribution centers to old age homes, child ashrams, and destitute shelters.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500">Status:</span>
                  <select
                    value={taskFilter}
                    onChange={(e) => setTaskFilter(e.target.value as any)}
                    className="text-xs font-bold bg-slate-100 border border-slate-200 rounded-xl px-3 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="ALL">All Deliveries ({tasks.filter(t => t.taskType === 'NGO_TO_CONSUMER').length})</option>
                    <option value="IN_TRANSIT">In Transit</option>
                    <option value="OPEN">Waiting for Courier (Open Queue)</option>
                    <option value="DELIVERED">Delivered & Verified</option>
                  </select>
                </div>
              </div>

              {/* Tasks List */}
              <div className="space-y-4">
                {ngoToConsumerTasks.map((task) => (
                  <div
                    key={task.id}
                    className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-blue-300 transition shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-2 max-w-xl">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">{task.foodDescription}</span>
                        <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                          task.status === 'IN_TRANSIT' ? 'bg-blue-100 text-blue-800' :
                          task.status === 'OPEN' ? 'bg-amber-100 text-amber-800' :
                          'bg-emerald-100 text-emerald-800'
                        }`}>
                          {task.status.replace('_', ' ')}
                        </span>
                        {task.isAutoDispatched && (
                          <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.2 rounded-full border border-purple-200">
                            ⚡ AUTO-DISPATCHED
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
                        <div>
                          <span className="text-slate-400 font-semibold block text-[11px]">From NGO Hub:</span>
                          <span className="font-bold text-slate-800">{task.managingNgoName}</span>
                          <p className="text-[11px] text-slate-400 truncate">{task.pickupLocation.address}</p>
                        </div>
                        <div>
                          <span className="text-slate-400 font-semibold block text-[11px]">Destination Shelter:</span>
                          <span className="font-bold text-slate-800">{task.beneficiaryType}</span>
                          <p className="text-[11px] text-slate-400 truncate">{task.dropoffLocation.address}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-4 shrink-0 border-t md:border-t-0 md:border-l border-slate-100 pt-3 md:pt-0 md:pl-5">
                      {task.assignedVolunteerName ? (
                        <div className="space-y-1 text-right sm:text-left">
                          <span className="text-[10px] uppercase font-bold text-slate-400 block">Assigned Active Volunteer</span>
                          <div className="flex items-center gap-1.5 font-bold text-slate-900 text-xs">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            <span>{task.assignedVolunteerName}</span>
                          </div>
                          <span className="text-[11px] text-slate-500 block">{task.assignedVolunteerVehicle}</span>
                          <span className="text-[11px] font-mono text-blue-600 font-bold block">{task.assignedVolunteerPhone}</span>
                          {task.estimatedDistanceKm && (
                            <span className="text-[10px] text-slate-400 block">
                              Route: {task.estimatedDistanceKm} km (~{task.estimatedDurationMinutes} mins)
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800 max-w-xs">
                          <span className="font-bold block">⏳ Open Dispatch Queue</span>
                          <span className="text-[11px]">Waiting for an active on-duty volunteer to complete existing mission or become free for automatic allocation.</span>
                        </div>
                      )}

                      <div className="text-right">
                        <span className="text-base font-extrabold text-slate-900 block">{task.quantity} {task.unit}</span>
                        <span className="text-[10px] font-bold text-slate-500 block">
                          Deadline: {new Date(task.deadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 3: PROVIDER TO NGO ACTIVE TRANSPORTS */}
        {/* ============================================================== */}
        {activeTab === 'PROVIDER_TO_NGO' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Utensils className="w-5 h-5 text-amber-600" />
                    <span>Food Provider ➔ NGO Vault Surplus Pickups</span>
                  </h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    Live tracking of commercial surplus food rescue operations from banquets, hotel buffets, and central kitchens.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500">Status:</span>
                  <select
                    value={taskFilter}
                    onChange={(e) => setTaskFilter(e.target.value as any)}
                    className="text-xs font-bold bg-slate-100 border border-slate-200 rounded-xl px-3 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  >
                    <option value="ALL">All Provider Pickups ({tasks.filter(t => t.taskType === 'PROVIDER_TO_NGO').length})</option>
                    <option value="IN_TRANSIT">In Transit</option>
                    <option value="OPEN">Waiting for Courier</option>
                  </select>
                </div>
              </div>

              {/* Provider to NGO Tasks */}
              <div className="space-y-4">
                {providerToNgoTasks.map((task) => (
                  <div
                    key={task.id}
                    className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-amber-300 transition shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-2 max-w-xl">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">{task.foodDescription}</span>
                        <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                          task.status === 'IN_TRANSIT' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-800'
                        }`}>
                          {task.status.replace('_', ' ')}
                        </span>
                        {task.isAutoDispatched && (
                          <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.2 rounded-full border border-purple-200">
                            ⚡ AUTO-DISPATCHED
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
                        <div>
                          <span className="text-slate-400 font-semibold block text-[11px]">Pickup Location (Provider):</span>
                          <span className="font-bold text-slate-800">{task.pickupLocation.address}</span>
                          <p className="text-[11px] text-slate-400">{task.pickupLocation.cityArea}</p>
                        </div>
                        <div>
                          <span className="text-slate-400 font-semibold block text-[11px]">Receiving NGO Hub:</span>
                          <span className="font-bold text-slate-800">{task.managingNgoName}</span>
                          <p className="text-[11px] text-slate-400">{task.dropoffLocation.address}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-4 shrink-0 border-t md:border-t-0 md:border-l border-slate-100 pt-3 md:pt-0 md:pl-5">
                      {task.assignedVolunteerName ? (
                        <div className="space-y-1 text-right sm:text-left">
                          <span className="text-[10px] uppercase font-bold text-slate-400 block">Assigned Courier</span>
                          <div className="flex items-center gap-1.5 font-bold text-slate-900 text-xs">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            <span>{task.assignedVolunteerName}</span>
                          </div>
                          <span className="text-[11px] text-slate-500 block">{task.assignedVolunteerVehicle}</span>
                          <span className="text-[11px] font-mono text-amber-600 font-bold block">{task.assignedVolunteerPhone}</span>
                          {task.estimatedDistanceKm && (
                            <span className="text-[10px] text-slate-400 block">
                              Transit: {task.estimatedDistanceKm} km (~{task.estimatedDurationMinutes} mins)
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800 max-w-xs">
                          <span className="font-bold block">⏳ Open Volunteer Request</span>
                          <span className="text-[11px]">Waiting for active volunteer to become available for automated pickup allocation.</span>
                        </div>
                      )}

                      <div className="text-right">
                        <span className="text-base font-extrabold text-slate-900 block">{task.quantity} {task.unit}</span>
                        <span className="text-[10px] font-bold text-slate-500 block">
                          Pickup OTP: <span className="font-mono text-slate-900 font-bold">VERIFIED</span>
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 4: SUPPORTER DONATIONS & LOGISTICS */}
        {/* ============================================================== */}
        {activeTab === 'SUPPORTER_DONATIONS' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Gift className="w-5 h-5 text-purple-600" />
                    <span>Supporter Pledges, Packaging & Logistics Donations</span>
                  </h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    Philanthropic assets provided by corporate partners: insulated vans, biodegradable meal boxes, and dry grains.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500">Status:</span>
                  <select
                    value={pledgeFilter}
                    onChange={(e) => setPledgeFilter(e.target.value as any)}
                    className="text-xs font-bold bg-slate-100 border border-slate-200 rounded-xl px-3 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="ALL">All Pledges ({pledges.length})</option>
                    <option value="AVAILABLE">Available</option>
                    <option value="CLAIMED_BY_NGO">Claimed by NGO</option>
                    <option value="COMPLETED">Completed Donations</option>
                  </select>
                </div>
              </div>

              {/* Pledges Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {supporterDonationsList.map((pledge) => (
                  <div 
                    key={pledge.id}
                    className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-purple-300 transition shadow-xs space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-sm font-bold text-slate-900 block">{pledge.title}</span>
                        <span className="text-xs font-semibold text-purple-700 block mt-0.5">{pledge.supporterName}</span>
                        <span className="text-[11px] text-slate-400 block">{pledge.supporterType} • {pledge.cityArea}</span>
                      </div>
                      <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                        pledge.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800' :
                        pledge.status === 'CLAIMED_BY_NGO' ? 'bg-blue-100 text-blue-800' :
                        'bg-purple-100 text-purple-800'
                      }`}>
                        {pledge.status.replace('_', ' ')}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      {pledge.quantityDescription}
                    </p>

                    <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                      <span className="text-slate-500">
                        {pledge.claimedByNgoName ? `Allocated to: ${pledge.claimedByNgoName}` : 'Open for NGO claim'}
                      </span>
                      <span className="font-mono font-bold text-slate-700">{pledge.contactNumber}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 5: ACTIVE PROVIDER SURPLUS LISTINGS */}
        {/* ============================================================== */}
        {activeTab === 'PROVIDER_SURPLUS' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Package className="w-5 h-5 text-emerald-600" />
                    <span>Active Surplus Food Created across All 15 Providers</span>
                  </h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    Real-time catalog of surplus food batches, initial vs available quantities, and safe consumption countdowns.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Search provider or item..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="text-xs bg-slate-100 border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <select
                    value={providerSurplusFilter}
                    onChange={(e) => setProviderSurplusFilter(e.target.value as any)}
                    className="text-xs font-bold bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="ALL">All Categories</option>
                    <option value="COOKED_MEALS">Cooked Meals</option>
                    <option value="RAW_PRODUCE">Raw Produce</option>
                    <option value="BAKERY">Bakery</option>
                    <option value="PACKAGED_GROCERY">Packaged Grocery</option>
                  </select>
                </div>
              </div>

              {/* Listings Table */}
              <div className="divide-y divide-slate-100 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      <th className="py-3 px-3">Provider Name & Location</th>
                      <th className="py-3 px-3">Surplus Batch Title</th>
                      <th className="py-3 px-3">Category</th>
                      <th className="py-3 px-3 text-center">Initial / Available</th>
                      <th className="py-3 px-3 text-center">Safe Consumption Window</th>
                      <th className="py-3 px-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {providerSurplusList.map((listing) => (
                      <tr key={listing.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-3.5 px-3">
                          <span className="font-bold text-slate-900 block">{listing.sourceOrgName}</span>
                          <span className="text-[11px] text-slate-400">{listing.pickupLocation.cityArea}</span>
                        </td>
                        <td className="py-3.5 px-3">
                          <span className="font-semibold text-slate-800 block">{listing.title}</span>
                          <span className="text-[11px] text-slate-500">{listing.notes}</span>
                        </td>
                        <td className="py-3.5 px-3">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                            {listing.foodCategory}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-center font-mono">
                          <span className="font-bold text-slate-900">{listing.availableQuantity}</span>
                          <span className="text-slate-400"> / {listing.initialQuantity} {listing.unit}</span>
                        </td>
                        <td className="py-3.5 px-3 text-center">
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                            <Clock className="w-3 h-3 text-amber-600" />
                            <span>{formatTimeRemaining(listing.consumptionDeadline)}</span>
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-right">
                          <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                            listing.status === 'PUBLISHED' ? 'bg-emerald-100 text-emerald-800' :
                            listing.status === 'IN_TRANSIT' ? 'bg-blue-100 text-blue-800' :
                            listing.status === 'COMPLETED' ? 'bg-slate-100 text-slate-800' :
                            'bg-rose-100 text-rose-800'
                          }`}>
                            {listing.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 6: STANDALONE CONSUMER ORG DEMANDS (NON-TIE-UP) */}
        {/* ============================================================== */}
        {activeTab === 'CONSUMER_DEMANDS' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Heart className="w-5 h-5 text-rose-600" />
                    <span>Consumer Shelter Demands (Not Under Active Tie-Up)</span>
                  </h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    Individual daily requisitions from night shelters, orphanages, and destitute homes requiring ad-hoc NGO fulfillment.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-500">Status:</span>
                  <select
                    value={consumerDemandFilter}
                    onChange={(e) => setConsumerDemandFilter(e.target.value as any)}
                    className="text-xs font-bold bg-slate-100 border border-slate-200 rounded-xl px-3 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-500"
                  >
                    <option value="ALL">All Shelter Demands ({consumerRequests.length})</option>
                    <option value="PENDING_DISPATCH">Pending Dispatch</option>
                    <option value="IN_TRANSIT">In Transit</option>
                    <option value="RECEIVED">Received & Record Complete</option>
                  </select>
                </div>
              </div>

              {/* Shelter Demands Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {standaloneDemandsList.map((req) => (
                  <div
                    key={req.id}
                    className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-rose-300 transition shadow-xs space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-sm font-bold text-slate-900 block">{req.consumerOrgName}</span>
                        <span className="text-xs font-semibold text-rose-700 block mt-0.5">{req.mealTitle}</span>
                        <span className="text-[11px] text-slate-400 block">{req.consumerOrgType} • {req.location.cityArea}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-base font-extrabold text-slate-900 block">{req.requestedMealCount} meals</span>
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                          req.status === 'PENDING_DISPATCH' ? 'bg-amber-100 text-amber-800' :
                          req.status === 'IN_TRANSIT' ? 'bg-blue-100 text-blue-800' :
                          'bg-emerald-100 text-emerald-800'
                        }`}>
                          {req.status.replace('_', ' ')}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1 text-xs">
                      <div className="flex justify-between text-slate-600">
                        <span>Meal Timing: <strong>{req.mealType} ({req.neededByTime})</strong></span>
                        <span>Date: <strong>{req.neededByDate}</strong></span>
                      </div>
                      {req.specialInstructions && (
                        <p className="text-[11px] text-slate-500 italic mt-1">
                          Note: "{req.specialInstructions}"
                        </p>
                      )}
                    </div>

                    {req.fulfilledByNgoName && (
                      <div className="p-2.5 bg-blue-50/60 rounded-xl border border-blue-100 text-xs flex items-center justify-between">
                        <div>
                          <span className="text-blue-900 font-bold block">Dispatched by: {req.fulfilledByNgoName}</span>
                          <span className="text-[11px] text-blue-700 font-medium">Courier: {req.courierName} ({req.courierVehicle})</span>
                        </div>
                        {req.status === 'RECEIVED' && (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                            <Check className="w-3 h-3" />
                            <span>Received</span>
                          </span>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 text-slate-500">
                      <span>Contact: {req.contactPerson}</span>
                      <span className="font-mono font-bold text-slate-700">{req.contactPhone}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 7: PLATFORM GOVERNANCE, KYC AUDITS & AI PARAMETERS */}
        {/* ============================================================== */}
        {activeTab === 'GOVERNANCE' && (
          <div className="space-y-8">
            
            {/* Coverage Map Link */}
            <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 shadow-md relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-1.5 max-w-xl">
                <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold border border-blue-400/30">
                  <MapPin className="w-3.5 h-3.5 text-blue-400" />
                  <span>Municipal Sector Intelligence</span>
                </div>
                <h3 className="text-xl font-bold">City NGO Operational Coverage & Food Desert Map</h3>
                <p className="text-xs text-blue-100">
                  Inspect registered NGO sector coverage across Ghaziabad & NCR, monitor daily meal capacities, and route resources to underserved clusters.
                </p>
              </div>

              <Link
                href="/admin/coverage"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-blue-500 hover:bg-blue-400 text-white font-bold text-xs shadow-md transition shrink-0"
              >
                <span>Launch Coverage Map</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Organization Directory & KYC Audits (2 cols) */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">Partner Organization Directory & KYC Audits</h3>
                      <p className="text-xs text-slate-500 font-medium">
                        FSSAI food hygiene licenses and NGO registration verification status across 30 partners.
                      </p>
                    </div>
                    <span className="text-xs font-bold text-slate-500">
                      {organizations.length} Organizations Enrolled
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto pr-2">
                    {organizations.map((org) => (
                      <div key={org.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-start space-x-3">
                          <div className="w-10 h-10 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-700 font-bold shrink-0">
                            <Building2 className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold text-slate-900 text-sm">{org.name}</h4>
                              <span className={`text-[10px] font-bold px-2 py-0.2 rounded-full ${
                                org.verificationStatus === 'VERIFIED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                              }`}>
                                {org.verificationStatus}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 font-medium mt-0.5">
                              Type: {org.type} • License: {org.licenseNumber}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {org.location.address} ({org.location.cityArea})
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2 shrink-0">
                          {org.verificationStatus === 'PENDING' ? (
                            <button
                              onClick={() => {
                                verifyNgoKYC(org.id);
                                alert(`Verified organization ${org.name}! Granted full food rescue permissions.`);
                              }}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Approve KYC</span>
                            </button>
                          ) : (
                            <span className="text-xs font-semibold text-slate-500 px-3 py-1 bg-slate-50 rounded-xl border border-slate-200">
                              Audited & Active
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Food Safety Ledger */}
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
                  <div className="flex items-center space-x-2 mb-3">
                    <FileText className="w-4 h-4 text-emerald-600" />
                    <h3 className="text-base font-bold text-slate-900">Food Safety & Quality Traceability Ledger</h3>
                  </div>
                  <p className="text-xs text-slate-500 font-medium mb-4">
                    Automated compliance checks running on every food batch across temperature, transport, and consumption windows.
                  </p>

                  <div className="space-y-2.5">
                    <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-2.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <div>
                          <p className="font-bold text-emerald-950">Temperature Control Chain Verified</p>
                          <p className="text-[11px] text-emerald-700">All cooked meal consignments maintained above 65°C during transit.</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-emerald-800 font-bold">100% PASS</span>
                    </div>

                    <div className="p-3 bg-blue-50 rounded-2xl border border-blue-100 flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-2.5">
                        <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                        <div>
                          <p className="font-bold text-blue-950">Dietary Stream Segregation Audit</p>
                          <p className="text-[11px] text-blue-700">Vegetarian and non-vegetarian pipelines operated with zero contamination.</p>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-blue-800 font-bold">100% PASS</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* AI Redistribution Engine Configuration (1 col) */}
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
                  <div className="flex items-center space-x-2 mb-2">
                    <Sliders className="w-5 h-5 text-rose-600" />
                    <h3 className="text-base font-bold text-slate-900">Redistribution Engine Parameters</h3>
                  </div>
                  <p className="text-xs text-slate-500 font-medium mb-6">
                    Dynamic thresholds governing mathematical matching, route perimeter, and allocation fair shares.
                  </p>

                  <div className="space-y-5">
                    <div>
                      <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                        <span>Max Safe Transit Perimeter</span>
                        <span className="text-rose-600">{maxRadius} km</span>
                      </div>
                      <input
                        type="range"
                        min="5"
                        max="50"
                        value={maxRadius}
                        onChange={(e) => setMaxRadius(Number(e.target.value))}
                        className="w-full accent-rose-600 cursor-pointer"
                      />
                      <span className="text-[10px] text-slate-400">Restricts matching to NGOs within collection deadline travel time.</span>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                        <span>Minimum Viable Batch Size</span>
                        <span className="text-rose-600">{minBatchSize} meals</span>
                      </div>
                      <input
                        type="range"
                        min="5"
                        max="50"
                        value={minBatchSize}
                        onChange={(e) => setMinBatchSize(Number(e.target.value))}
                        className="w-full accent-rose-600 cursor-pointer"
                      />
                      <span className="text-[10px] text-slate-400">Prevents inefficient micro-splitting during multi-NGO allocations.</span>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                        <span>Hunger Demand Urgency Weight</span>
                        <span className="text-rose-600">{urgencyWeight}%</span>
                      </div>
                      <input
                        type="range"
                        min="10"
                        max="60"
                        value={urgencyWeight}
                        onChange={(e) => setUrgencyWeight(Number(e.target.value))}
                        className="w-full accent-rose-600 cursor-pointer"
                      />
                      <span className="text-[10px] text-slate-400">Prioritizes shelters with highest active unserved beneficiary queues.</span>
                    </div>

                    <div className="pt-2">
                      <button
                        onClick={() => alert("Redistribution parameters synchronized across matching nodes!")}
                        className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs transition"
                      >
                        Save & Deploy Thresholds
                      </button>
                    </div>
                  </div>
                </div>

                {/* System Health Summary */}
                <div className="p-6 bg-slate-900 text-white rounded-3xl space-y-4">
                  <h4 className="text-xs uppercase font-extrabold tracking-wider text-emerald-400">
                    System Health Summary
                  </h4>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between text-slate-300">
                      <span>Total Surplus Rescued:</span>
                      <span className="font-bold text-white">{impact.totalMealsRescued.toLocaleString()} meals</span>
                    </div>
                    <div className="flex justify-between text-slate-300">
                      <span>Carbon Offset Total:</span>
                      <span className="font-bold text-white">{(impact.totalCo2AvertedKg / 1000).toFixed(1)} tons CO₂e</span>
                    </div>
                    <div className="flex justify-between text-slate-300">
                      <span>Handshake QR Success Rate:</span>
                      <span className="font-bold text-emerald-400">{impact.successfulHandoffsRate}%</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800">
                    <Link
                      href="/test-pipeline"
                      className="inline-flex items-center space-x-1.5 text-[11px] font-semibold text-slate-400 hover:text-emerald-400 transition"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Internal Developer Test Harness →</span>
                    </Link>
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}

      </main>
    </div>
  );
}
