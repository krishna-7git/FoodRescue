'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  UtensilsCrossed, 
  PlusCircle, 
  Sparkles, 
  Clock, 
  MapPin, 
  ShieldCheck, 
  QrCode, 
  CheckCircle2, 
  AlertTriangle,
  ArrowRight,
  Split,
  ChevronRight,
  Award,
  FileCheck2,
  SlidersHorizontal,
  Truck,
  Bike,
  Building2,
  Check,
  X,
  Phone,
  Search,
  Filter,
  RefreshCw,
  FileText,
  TrendingUp,
  Package,
  Layers,
  Calendar,
  AlertCircle,
  HelpCircle,
  Download,
  KeyRound,
  Inbox,
  Edit3,
  Zap
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import QRModal from '@/components/QRModal';
import CsrCertificateModal from '@/components/CsrCertificateModal';
import { formatDateTime, formatTimeRemaining, calculateDistanceKm } from '@/lib/utils';
import { FoodRedistributionEngine, MatchRecommendation } from '@/lib/engine';
import { 
  FoodListing, 
  FoodCategory, 
  DietaryType, 
  StorageRequirement, 
  CsrCertificate,
  NgoClaimRequest,
  DispatchedSliceRecord,
  ListingAllocation
} from '@/types';

interface ActivePickupDispatch {
  id: string;
  listingId: string;
  batchTitle: string;
  targetType: 'AI_ALLOCATION' | 'NGO_REQUEST';
  targetId: string;
  ngoName: string;
  quantity: number;
  unit: string;
  dietaryType: string;
  storageRequirement: string;
  courierName: string;
  courierPhone: string;
  courierVehicle: string;
  expectedOtp: string;
  etaMinutes: number;
  dispatchMethod: string;
}

interface DetailedHistoryRecord {
  id: string;
  listingId: string;
  batchTitle: string;
  foodCategory: string;
  dietaryType: string;
  dispatchedQuantity: number;
  unit: string;
  recipientNgoName: string;
  dispatchMethod: string;
  courierName: string;
  courierVehicle: string;
  pickupOtpVerified: string;
  completedAt: string;
  co2eAvertedKg: number;
  certificateNumber?: string;
}

export default function ProviderPage() {
  const { 
    listings, 
    organizations, 
    demands,
    createListing, 
    reserveListing, 
    approveAllAllocations,
    handleNgoRequest,
    verifyAndCompleteDispatch,
    cancelListing,
    confirmPickupHandoff, 
    getMatchesForListing,
    generateCsrCertificate,
    certificates,
    impact,
    fulfillDemandFromProvider
  } = useApp();
  
  // Mount / Hydration Guard
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // Tab State
  const [activeTab, setActiveTab] = useState<'ACTIVE_LISTINGS' | 'REVERSE_DEMANDS' | 'IN_TRANSIT' | 'AUDIT_LEDGER' | 'ESG_IMPACT'>('ACTIVE_LISTINGS');
  
  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeQrListing, setActiveQrListing] = useState<FoodListing | null>(null);
  const [activeCert, setActiveCert] = useState<CsrCertificate | null>(null);

  // Reverse Demand 1-Click Fulfillment Modal State (P2)
  const [demandFulfillModal, setDemandFulfillModal] = useState<{
    isOpen: boolean;
    demand: any;
    fulfillQty: number;
    notes: string;
  } | null>(null);
  const [demandFilter, setDemandFilter] = useState<'ALL' | 'TIEUP_DEFICIT' | 'COOKED_MEALS' | 'RAW_PRODUCE'>('ALL');

  // OTP Verification Modal State
  const [otpModalData, setOtpModalData] = useState<{
    isOpen: boolean;
    listingId: string;
    targetType: 'AI_ALLOCATION' | 'NGO_REQUEST';
    targetId: string;
    ngoName: string;
    quantity: number;
    unit: string;
    courierName: string;
    courierPhone: string;
    expectedOtp: string;
  } | null>(null);
  const [enteredOtp, setEnteredOtp] = useState('');
  const [otpError, setOtpError] = useState(false);

  // Modify Request Modal State
  const [modifyModalData, setModifyModalData] = useState<{
    isOpen: boolean;
    listingId: string;
    requestId: string;
    ngoName: string;
    originalQty: number;
    unit: string;
    availableQty: number;
  } | null>(null);
  const [modifiedQtyInput, setModifiedQtyInput] = useState(30);
  
  // Filter and Search for Audit Ledger
  const [ledgerFilter, setLedgerFilter] = useState<'ALL' | 'COMPLETED' | 'EXPIRED' | 'CANCELLED'>('ALL');
  const [ledgerSearch, setLedgerSearch] = useState('');

  // Form State for Simple Surplus Creation
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<FoodCategory>('COOKED_MEALS');
  const [dietary, setDietary] = useState<DietaryType>('VEGETARIAN');
  const [storage, setStorage] = useState<StorageRequirement>('HOT_INSULATED');
  const [quantity, setQuantity] = useState(150);
  const [unit, setUnit] = useState<'MEAL_PACKETS' | 'KG' | 'TRAYS'>('MEAL_PACKETS');
  const [hoursUntilDeadline, setHoursUntilDeadline] = useState(2);
  const [pickupAddress, setPickupAddress] = useState('Service Gate 3, Raj Nagar District Center, Ghaziabad');
  const [notes, setNotes] = useState('');

  // Provider specific listings
  const providerListings = listings.filter(l => l.sourceOrgId === 'org-provider-1');
  
  // 1. Active Listings: Keep visible until fully finished (not completed, expired, or cancelled)
  const activeListings = providerListings.filter(l => 
    l.status !== 'COMPLETED' && l.status !== 'EXPIRED' && l.status !== 'CANCELLED'
  );
  
  // 2. Active Individual Courier Pickups in Transit / Approved:
  // Extract every distinct approved slice and NGO request across all active listings
  const activePickupDispatches: ActivePickupDispatch[] = [];

  activeListings.forEach(l => {
    // Approved AI allocation slices
    l.allocations?.forEach(a => {
      if (a.status === 'ACCEPTED') {
        activePickupDispatches.push({
          id: `disp-ai-${a.id}`,
          listingId: l.id,
          batchTitle: l.title,
          targetType: 'AI_ALLOCATION',
          targetId: a.id,
          ngoName: a.recipientOrgName,
          quantity: a.allocatedQuantity,
          unit: l.unit,
          dietaryType: l.dietaryType,
          storageRequirement: l.storageRequirement,
          courierName: a.assignedCourierName || 'Arjun Sharma',
          courierPhone: a.assignedCourierPhone || '+91 98765 11223',
          courierVehicle: a.assignedCourierVehicle || 'Two-Wheeler (Insulated Bag)',
          expectedOtp: a.pickupPin || l.verificationPin,
          etaMinutes: a.etaMinutes || 15,
          dispatchMethod: 'AI-Recommended Split'
        });
      }
    });

    // Approved incoming NGO requests
    l.incomingRequests?.forEach(r => {
      if (r.status === 'APPROVED' || r.status === 'MODIFIED') {
        activePickupDispatches.push({
          id: `disp-req-${r.id}`,
          listingId: l.id,
          batchTitle: l.title,
          targetType: 'NGO_REQUEST',
          targetId: r.id,
          ngoName: r.ngoOrgName,
          quantity: r.approvedQuantity || r.requestedQuantity,
          unit: l.unit,
          dietaryType: l.dietaryType,
          storageRequirement: l.storageRequirement,
          courierName: r.assignedCourierName || 'Pooja Verma',
          courierPhone: r.assignedCourierPhone || '+91 99112 88410',
          courierVehicle: r.assignedVehicle || 'Delivery Van',
          expectedOtp: r.pickupOtp || l.verificationPin,
          etaMinutes: 12,
          dispatchMethod: 'Incoming NGO Request'
        });
      }
    });
  });

  // 3. Build comprehensive list of all individual dispatched slices for Detailed History Log
  const allDispatchedRecords: DetailedHistoryRecord[] = [];

  providerListings.forEach(l => {
    if (l.dispatchedSlices && l.dispatchedSlices.length > 0) {
      l.dispatchedSlices.forEach(s => allDispatchedRecords.push(s));
    } else if (l.status === 'COMPLETED') {
      const collectedAllocations = l.allocations?.filter(a => a.status === 'COLLECTED' || a.status === 'ACCEPTED');
      const collectedRequests = l.incomingRequests?.filter(r => r.status === 'DISPATCHED_VERIFIED' || r.status === 'APPROVED');
      
      if (collectedAllocations && collectedAllocations.length > 0) {
        collectedAllocations.forEach((a, idx) => {
          allDispatchedRecords.push({
            id: `hist-alloc-${l.id}-${idx}`,
            listingId: l.id,
            batchTitle: l.title,
            foodCategory: l.foodCategory,
            dietaryType: l.dietaryType,
            dispatchedQuantity: a.allocatedQuantity,
            unit: l.unit,
            recipientNgoName: a.recipientOrgName,
            dispatchMethod: 'AI-Recommended Split',
            courierName: a.assignedCourierName || 'Arjun Sharma',
            courierVehicle: a.assignedCourierVehicle || 'Two-Wheeler (Insulated Bag)',
            pickupOtpVerified: a.pickupPin || l.verificationPin,
            completedAt: l.completedAt || l.createdAt,
            co2eAvertedKg: Math.round(a.allocatedQuantity * 0.4 * 2.5),
            certificateNumber: `ESG-FR-2024-${l.id.slice(-4).toUpperCase()}`
          });
        });
      } else if (collectedRequests && collectedRequests.length > 0) {
        collectedRequests.forEach((r, idx) => {
          allDispatchedRecords.push({
            id: `hist-req-${l.id}-${idx}`,
            listingId: l.id,
            batchTitle: l.title,
            foodCategory: l.foodCategory,
            dietaryType: l.dietaryType,
            dispatchedQuantity: r.approvedQuantity || r.requestedQuantity,
            unit: l.unit,
            recipientNgoName: r.ngoOrgName,
            dispatchMethod: 'Incoming NGO Request',
            courierName: r.assignedCourierName || 'Pooja Verma',
            courierVehicle: r.assignedVehicle || 'Delivery Van',
            pickupOtpVerified: r.pickupOtp || l.verificationPin,
            completedAt: l.completedAt || l.createdAt,
            co2eAvertedKg: Math.round((r.approvedQuantity || r.requestedQuantity) * 0.4 * 2.5),
            certificateNumber: `ESG-FR-2024-${l.id.slice(-4).toUpperCase()}`
          });
        });
      } else {
        allDispatchedRecords.push({
          id: `hist-single-${l.id}`,
          listingId: l.id,
          batchTitle: l.title,
          foodCategory: l.foodCategory,
          dietaryType: l.dietaryType,
          dispatchedQuantity: l.initialQuantity,
          unit: l.unit,
          recipientNgoName: l.inTransitNgoName || "Hope & Nourishment Foundation (NGO A)",
          dispatchMethod: 'Direct Verified Redistribution',
          courierName: l.inTransitCourierName || 'Arjun Sharma',
          courierVehicle: l.inTransitVehicle || 'Two-Wheeler',
          pickupOtpVerified: l.verificationPin,
          completedAt: l.completedAt || l.createdAt,
          co2eAvertedKg: Math.round(l.initialQuantity * 0.4 * 2.5),
          certificateNumber: `ESG-FR-2024-${l.id.slice(-4).toUpperCase()}`
        });
      }
    }
  });

  const allExpiredListings = providerListings.filter(l => l.status === 'EXPIRED');
  const allCancelledListings = providerListings.filter(l => l.status === 'CANCELLED');

  // Filtered detailed audit log
  const filteredRecords = allDispatchedRecords.filter(slice => {
    if (ledgerFilter !== 'ALL' && ledgerFilter !== 'COMPLETED') return false;
    const matchSearch = slice.batchTitle.toLowerCase().includes(ledgerSearch.toLowerCase()) ||
                        slice.recipientNgoName.toLowerCase().includes(ledgerSearch.toLowerCase()) ||
                        slice.courierName.toLowerCase().includes(ledgerSearch.toLowerCase());
    return matchSearch;
  });

  const filteredExpired = allExpiredListings.filter(item => {
    if (ledgerFilter !== 'ALL' && ledgerFilter !== 'EXPIRED') return false;
    return item.title.toLowerCase().includes(ledgerSearch.toLowerCase());
  });

  const filteredCancelled = allCancelledListings.filter(item => {
    if (ledgerFilter !== 'ALL' && ledgerFilter !== 'CANCELLED') return false;
    return item.title.toLowerCase().includes(ledgerSearch.toLowerCase());
  });

  // 4. Metrics Computed Strictly from Available History Records
  const thisMonthDispatchedMeals = allDispatchedRecords.reduce((sum, s) => sum + s.dispatchedQuantity, 0);
  const thisMonthWastedKg = allExpiredListings.reduce((sum, l) => sum + l.initialQuantity, 0);
  const thisMonthWastedMeals = Math.round(thisMonthWastedKg * 2.5);
  
  const lifetimeMealsDispatched = allDispatchedRecords.reduce((sum, s) => sum + s.dispatchedQuantity, 0);
  const lifetimeFoodRescuedKg = Math.round(lifetimeMealsDispatched * 0.4);
  const lifetimeCo2eAvertedKg = Math.round(lifetimeFoodRescuedKg * 2.5);
  const lifetimeCsrTaxBenefit = lifetimeMealsDispatched * 50; // Section 80G @ ₹50/meal

  const totalTrackedMeals = lifetimeMealsDispatched + thisMonthWastedMeals;
  const zeroWasteComplianceRate = totalTrackedMeals > 0 
    ? ((lifetimeMealsDispatched / totalTrackedMeals) * 100).toFixed(1) + '%'
    : '100%';

  const openDemands = (demands || []).filter(d => d.status === 'OPEN' || d.status === 'PARTIALLY_FULFILLED');
  const tieUpDeficitDemands = openDemands.filter(d => !!d.relatedTieUpSlotExecutionId || d.title.toLowerCase().includes('tie-up'));
  const cookedDemands = openDemands.filter(d => d.category === 'COOKED_MEALS');
  const rawDemands = openDemands.filter(d => d.category === 'RAW_PRODUCE' || d.category === 'PACKAGED_GROCERY');

  const filteredDemands = (demands || []).filter(d => {
    if (demandFilter === 'TIEUP_DEFICIT') return !!d.relatedTieUpSlotExecutionId || d.title.toLowerCase().includes('tie-up');
    if (demandFilter === 'COOKED_MEALS') return d.category === 'COOKED_MEALS';
    if (demandFilter === 'RAW_PRODUCE') return d.category === 'RAW_PRODUCE' || d.category === 'PACKAGED_GROCERY';
    return true;
  });

  // Handle Simple Listing Creation
  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date();
    const collectionDeadline = new Date(now.getTime() + hoursUntilDeadline * 60 * 60 * 1000).toISOString();
    const consumptionDeadline = new Date(now.getTime() + hoursUntilDeadline * 60 * 60 * 1000).toISOString();

    createListing({
      sourceOrgId: 'org-provider-1',
      sourceOrgName: 'The Grand Regency Banquet & Hotel',
      sourceOrgType: 'PROVIDER',
      title: title || `${quantity} ${unit.replace('_', ' ')} of Fresh Surplus Food`,
      foodCategory: category,
      dietaryType: dietary,
      storageRequirement: storage,
      initialQuantity: Number(quantity),
      availableQuantity: Number(quantity),
      unit,
      preparationTimestamp: now.toISOString(),
      collectionDeadline,
      consumptionDeadline,
      pickupLocation: {
        lat: 28.6692,
        lng: 77.4538,
        address: pickupAddress,
        cityArea: 'Ghaziabad East'
      },
      notes
    });

    setShowCreateModal(false);
    setTitle('');
    setActiveTab('ACTIVE_LISTINGS');
  };

  // Submit Courier OTP Verification
  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpModalData) return;

    const success = verifyAndCompleteDispatch(
      otpModalData.listingId,
      otpModalData.targetType,
      otpModalData.targetId,
      enteredOtp
    );

    if (success) {
      setOtpError(false);
      setOtpModalData(null);
      setEnteredOtp('');
      alert(`Gate dispatch verified! ${otpModalData.quantity} ${otpModalData.unit.toLowerCase().replace('_', ' ')} handed over to Courier ${otpModalData.courierName} for ${otpModalData.ngoName}. Provider handoff completed.`);
    } else {
      setOtpError(true);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <main className="max-w-7xl mx-auto space-y-6">
        
        {/* Top Header & Donor Credentials */}
        <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start space-x-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold shrink-0 shadow-xs">
              <UtensilsCrossed className="w-7 h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  The Grand Regency Banquet & Hotel
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>FSSAI Certified Donor</span>
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-1">
                License: <span className="font-mono font-bold text-slate-700">FSSAI-2024-GHZ-9821</span> • Executive Chef: <span className="font-bold text-slate-700">Chef Vikram Rathore</span> • Raj Nagar District Center
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center space-x-2 px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all hover:scale-102"
            >
              <PlusCircle className="w-4 h-4" />
              <span>+ List Surplus Food</span>
            </button>
          </div>
        </div>

        {/* Top Metrics Bar (Computed Strictly from Available History) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* Card 1: Total Meals Dispatched */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Total Meals Dispatched (History)
            </span>
            <span suppressHydrationWarning className="text-2xl font-black text-emerald-700">{thisMonthDispatchedMeals.toLocaleString()}</span>
            <span suppressHydrationWarning className="text-[11px] text-emerald-600 font-bold block mt-0.5">
              ~{Math.round(thisMonthDispatchedMeals * 0.4)} kg food rescued
            </span>
          </div>

          {/* Card 2: Active Surplus */}
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Active Surplus
            </span>
            <span suppressHydrationWarning className="text-2xl font-black text-slate-900">{activeListings.length} Batches</span>
            <span className="text-[11px] text-slate-500 font-medium block mt-0.5">
              Ready for AI split or NGO requests
            </span>
          </div>

          {/* Card 3: Approved & Ready for Pickup */}
          <div className="p-4 rounded-2xl bg-white border border-blue-200 bg-blue-50/20 shadow-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 block flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></span>
              <span>Approved & Ready for Pickup</span>
            </span>
            <span suppressHydrationWarning className="text-2xl font-black text-blue-700">{activePickupDispatches.length} Couriers Dispatched</span>
            <span className="text-[11px] text-blue-600 font-semibold block mt-0.5">
              Awaiting gate OTP verification
            </span>
          </div>

          {/* Card 4: Wasted Food */}
          <div className="p-4 rounded-2xl bg-white border border-rose-200 bg-rose-50/20 shadow-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 block">
              Wasted Food (Tracked History)
            </span>
            <span suppressHydrationWarning className="text-2xl font-black text-rose-600">
              {thisMonthWastedKg} kg <span className="text-xs font-normal text-rose-500 font-sans">({thisMonthWastedMeals} meals)</span>
            </span>
            <span className="text-[11px] text-rose-600 font-semibold block mt-0.5">
              Safe consumption window exceeded
            </span>
          </div>
        </div>

        {/* WORKSPACE NAVIGATION TABS */}
        <div className="flex border-b border-slate-200 bg-white p-1.5 rounded-2xl shadow-xs gap-1.5 overflow-x-auto">
          <button
            onClick={() => setActiveTab('ACTIVE_LISTINGS')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition shrink-0 ${
              activeTab === 'ACTIVE_LISTINGS'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <UtensilsCrossed className="w-4 h-4" />
            <span>Active Surplus & Dispatch Desk ({activeListings.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('REVERSE_DEMANDS')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition shrink-0 ${
              activeTab === 'REVERSE_DEMANDS'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Sparkles className="w-4 h-4 text-purple-300" />
            <span>Reverse Demand Requisitions ({openDemands.length})</span>
            {tieUpDeficitDemands.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[9px] font-black animate-pulse">
                {tieUpDeficitDemands.length} URGENT
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('IN_TRANSIT')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition shrink-0 ${
              activeTab === 'IN_TRANSIT'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>Gate Pickup & Courier Verification ({activePickupDispatches.length})</span>
            {activePickupDispatches.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('AUDIT_LEDGER')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition shrink-0 ${
              activeTab === 'AUDIT_LEDGER'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Detailed History Log ({allDispatchedRecords.length + allExpiredListings.length + allCancelledListings.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('ESG_IMPACT')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition shrink-0 ${
              activeTab === 'ESG_IMPACT'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>ESG & Tax Certificates</span>
          </button>
        </div>

        {/* ======================================================== */}
        {/* TAB 1: ACTIVE SURPLUS & 2-CHANNEL DISPATCH DESK */}
        {/* ======================================================== */}
        {activeTab === 'ACTIVE_LISTINGS' && (
          <div className="space-y-6">

            {/* NGO DEMANDS BANNER FOR PROVIDERS */}
            {openDemands.length > 0 && (
              <div className="p-5 bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 rounded-3xl text-white shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 uppercase tracking-wider">
                      Area NGO Hunger Demands
                    </span>
                    <span className="text-xs font-bold text-emerald-300">
                      {openDemands.length} Open NGO Requests Awaiting Food Donors
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] text-slate-400 hidden sm:inline">1-Click Fulfill & Auto-Dispatch</span>
                    <button 
                      onClick={() => setActiveTab('REVERSE_DEMANDS')}
                      className="text-xs font-bold text-emerald-300 hover:text-emerald-200 underline underline-offset-2 flex items-center gap-1"
                    >
                      <span>Open Requisitions Workspace ({openDemands.length})</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {openDemands.slice(0, 2).map((demand) => {
                    const timeRem = formatTimeRemaining(demand.neededByTimestamp);
                    const isTieUpDeficit = !!demand.relatedTieUpSlotExecutionId || demand.title.toLowerCase().includes('tie-up');

                    return (
                      <div 
                        key={demand.id}
                        className="p-4 bg-white/10 backdrop-blur-xs rounded-2xl border border-white/10 hover:border-emerald-500/50 transition flex flex-col justify-between space-y-2.5"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/20 text-white">
                              {demand.ngoOrgName}
                            </span>
                            {isTieUpDeficit ? (
                              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-purple-500/30 text-purple-200 border border-purple-400/30 flex items-center gap-1">
                                <Sparkles className="w-3 h-3 text-purple-300" />
                                Standing Tie-Up Deficit
                              </span>
                            ) : (
                              <span suppressHydrationWarning className="text-[10px] font-bold text-amber-300 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                Needed within {timeRem.text}
                              </span>
                            )}
                          </div>

                          <h4 className="font-extrabold text-sm text-white">
                            {demand.quantity} {demand.unit === 'MEAL_PACKETS' ? 'Meals' : 'KG'} • {demand.title}
                          </h4>

                          <p className="text-[11px] text-slate-300 mt-0.5">
                            Target: {demand.beneficiaryDescription}
                          </p>

                          <div className="flex gap-2 text-[10px] text-slate-400 mt-1">
                            <span>Type: {demand.requestType === 'PREPARED_MEALS' ? 'Cooked Meals' : 'Raw Groceries'}</span>
                            <span>•</span>
                            <span>Pickup: Hotel Loading Bay Gate 3</span>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                          <span className="text-[10px] text-emerald-300 font-semibold">
                            Section 80G Tax Exemption Eligible
                          </span>
                          <button
                            onClick={() => {
                              setDemandFulfillModal({
                                isOpen: true,
                                demand,
                                fulfillQty: demand.quantity,
                                notes: `Freshly prepared banquet meals from Executive Chef Vikram Rathore for ${demand.beneficiaryDescription}.`
                              });
                            }}
                            className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-xs transition flex items-center gap-1.5 shadow-xs"
                          >
                            <Zap className="w-3.5 h-3.5" />
                            <span>1-Click Fulfill Demand</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Active Surplus Listings (Choose: AI Split Suggestions OR Incoming NGO Requests)
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Dispatch your surplus through automated AI distribution or review incoming pickup requests from verified NGOs.
                </p>
              </div>
              <span className="text-xs font-bold px-3 py-1 bg-slate-200/80 rounded-full text-slate-700 w-fit">
                {activeListings.length} Active Batches
              </span>
            </div>

            {activeListings.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-xs">
                <UtensilsCrossed className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h4 className="text-base font-bold text-slate-800">No Active Surplus Listings Right Now</h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-5">
                  Have banquet excess or prepared kitchen meals? Post a listing to initiate instant courier dispatch and safe redistribution.
                </p>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-2xl shadow-xs transition"
                >
                  + List Surplus Food
                </button>
              </div>
            ) : (
              activeListings.map((listing) => {
                const timeRem = formatTimeRemaining(listing.collectionDeadline);
                const incomingReqs = listing.incomingRequests || [];

                // 1. Accepted / Collected AI allocations
                const acceptedAllocations = (listing.allocations || []).filter(
                  a => a.status === 'ACCEPTED' || a.status === 'COLLECTED'
                );

                // 2. Identify already served organizations across allocations & approved requests
                const alreadyServedOrgIds = new Set([
                  ...acceptedAllocations.map(a => a.recipientOrgId),
                  ...incomingReqs.filter(r => r.status === 'APPROVED' || r.status === 'MODIFIED' || r.status === 'DISPATCHED_VERIFIED').map(r => r.ngoOrgId)
                ]);

                // 3. Dynamic AI split recommendations for the remaining available quantity
                const remainingQty = listing.availableQuantity;
                const candidateNgos = organizations.filter(o => 
                  (o.type === 'NGO' || o.type === 'COMMUNITY_KITCHEN' || o.type === 'SHELTER') &&
                  !alreadyServedOrgIds.has(o.id)
                );

                const dynamicSplitSuggestions: MatchRecommendation[] = remainingQty > 0
                  ? FoodRedistributionEngine.runMatchingAndAllocation(
                      { ...listing, availableQuantity: remainingQty },
                      candidateNgos.length > 0 ? candidateNgos : organizations.filter(o => o.type === 'NGO' || o.type === 'COMMUNITY_KITCHEN' || o.type === 'SHELTER')
                    ).filter((m: MatchRecommendation) => m.eligible && m.allocatedQuantity > 0)
                  : [];

                return (
                  <div 
                    key={listing.id}
                    className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden transition hover:border-slate-300"
                  >
                    {/* Listing Card Header */}
                    <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/50">
                      <div className="flex items-start space-x-3.5">
                        <div className="p-3 rounded-2xl bg-emerald-100 text-emerald-700 shrink-0">
                          <UtensilsCrossed className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-base font-bold text-slate-900">{listing.title}</h4>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              listing.dietaryType === 'VEGETARIAN' ? 'bg-emerald-100 text-emerald-800' :
                              listing.dietaryType === 'VEGAN' ? 'bg-teal-100 text-teal-800' :
                              'bg-amber-100 text-amber-800'
                            }`}>
                              {listing.dietaryType}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                              {listing.storageRequirement.replace('_', ' ')}
                            </span>
                            <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                              listing.status === 'PUBLISHED' ? 'bg-emerald-500 text-white animate-pulse' :
                              listing.status === 'PARTIALLY_RESERVED' ? 'bg-amber-500 text-white' :
                              listing.status === 'FULLY_RESERVED' ? 'bg-blue-600 text-white' :
                              'bg-slate-700 text-white'
                            }`}>
                              {listing.status.replace('_', ' ')}
                            </span>
                          </div>
                          
                          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 font-medium mt-2">
                            <span className="flex items-center gap-1 text-slate-700 font-semibold">
                              Available to Dispatch: <span className="text-emerald-600 font-extrabold text-sm">{listing.availableQuantity}</span> 
                              / {listing.initialQuantity} {listing.unit.toLowerCase().replace('_', ' ')}
                            </span>
                            <span suppressHydrationWarning className={`flex items-center gap-1 font-medium ${
                              timeRem.isUrgent ? 'text-rose-600' : 'text-amber-600'
                            }`}>
                              <Clock className="w-3.5 h-3.5" />
                              Safe collection window: {formatDateTime(listing.collectionDeadline)} ({timeRem.text})
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-slate-400" />
                              {listing.pickupLocation.address}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Header Actions */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          onClick={() => setActiveQrListing(listing)}
                          className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-xs transition"
                        >
                          <QrCode className="w-4 h-4 text-emerald-400" />
                          <span>Show Gate QR / PIN</span>
                        </button>

                        <button
                          onClick={() => {
                            if (confirm(`Withdraw listing "${listing.title}"?`)) {
                              cancelListing(listing.id, 'Withdrawn by provider kitchen staff');
                            }
                          }}
                          className="p-2 text-slate-400 hover:text-rose-600 rounded-xl hover:bg-rose-50 transition"
                          title="Cancel Listing"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* ========================================== */}
                    {/* CHANNEL 1: AI SUGGESTION DISPATCH BOX */}
                    {/* ========================================== */}
                    <div className="p-6 border-b border-slate-100 bg-white">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                        <div className="flex items-center space-x-2">
                          <div className="p-1.5 bg-emerald-100 text-emerald-700 rounded-lg">
                            <Sparkles className="w-4 h-4" />
                          </div>
                          <div>
                            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                              Method 1: AI-Recommended Split Dispatch
                            </h5>
                            <p className="text-[11px] text-slate-500 font-medium">
                              Algorithmically computed multi-hub distribution based on proximity, cold storage, and daily meal deficit.
                            </p>
                          </div>
                        </div>

                        {remainingQty > 0 && dynamicSplitSuggestions.length > 0 ? (
                          <button
                            onClick={() => {
                              approveAllAllocations(listing.id);
                              alert("Approved all AI-recommended splits! Pickups dispatched for each hub.");
                            }}
                            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>⚡ Approve All AI Suggestions ({remainingQty} {listing.unit.toLowerCase().replace('_', ' ')})</span>
                          </button>
                        ) : remainingQty === 0 ? (
                          <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-xl flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>100% Surplus Allocated</span>
                          </span>
                        ) : null}
                      </div>

                      {/* AI Matches Grid - Persistent accepted shares first, dynamic suggestions for remainder next */}
                      {acceptedAllocations.length === 0 && dynamicSplitSuggestions.length === 0 ? (
                        <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
                          {remainingQty === 0 ? (
                            <span>All {listing.initialQuantity} {listing.unit.toLowerCase().replace('_', ' ')} have been allocated to incoming NGO requests below. No surplus remaining for AI split.</span>
                          ) : (
                            <span>No other verified NGOs within safe radius match the remaining {remainingQty} {listing.unit.toLowerCase().replace('_', ' ')}. Waiting for direct NGO requests or courier availability.</span>
                          )}
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {/* 1. Accepted / Collected AI allocations */}
                          {acceptedAllocations.map((alloc) => {
                            const isApproved = alloc.status === 'ACCEPTED';
                            const courierName = alloc.assignedCourierName || "Arjun Sharma";
                            const courierPhone = alloc.assignedCourierPhone || "+91 98765 11223";
                            const pickupOtp = alloc.pickupPin || listing.verificationPin;
                            const targetOrg = organizations.find(o => o.id === alloc.recipientOrgId);

                            return (
                              <div 
                                key={alloc.id}
                                className={`p-4 rounded-2xl border transition-all ${
                                  isApproved 
                                    ? 'bg-emerald-50/80 border-emerald-300 ring-2 ring-emerald-400/40 shadow-xs' 
                                    : 'bg-slate-50 border-slate-200'
                                }`}
                              >
                                <div className="flex items-start justify-between">
                                  <div>
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                      {targetOrg?.type ? targetOrg.type.replace('_', ' ') : 'NGO HUB'}
                                    </span>
                                    <h6 className="font-bold text-slate-900 text-sm">{alloc.recipientOrgName}</h6>
                                    <p className="text-xs text-slate-500 font-medium">{targetOrg?.location.cityArea || 'Ghaziabad'}</p>
                                  </div>
                                  
                                  <div className="text-right">
                                    <span className="text-xs font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200">
                                      {alloc.aiScore} pts
                                    </span>
                                  </div>
                                </div>

                                {/* Reasoning */}
                                <div className="my-2.5 space-y-1 text-[11px] text-slate-600">
                                  {alloc.reasoning.slice(0, 2).map((r, i) => (
                                    <div key={i} className="flex items-center gap-1.5 font-medium">
                                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
                                      <span>{r}</span>
                                    </div>
                                  ))}
                                </div>

                                {/* Slice Actions & Lifecycle */}
                                <div className="pt-3 border-t border-slate-100/80">
                                  {isApproved ? (
                                    <div className="space-y-2">
                                      <div className="flex items-center justify-between text-xs">
                                        <span className="px-2 py-0.5 bg-emerald-600 text-white font-extrabold rounded-md text-[10px] uppercase tracking-wider">
                                          ✓ Approved • Ready for Pickup
                                        </span>
                                        <span className="font-extrabold text-emerald-950">
                                          {alloc.allocatedQuantity} {listing.unit.toLowerCase().replace('_', ' ')}
                                        </span>
                                      </div>

                                      <div className="p-2.5 bg-white rounded-xl border border-emerald-200 text-xs space-y-1">
                                        <div className="flex justify-between items-center text-[11px]">
                                          <span className="text-slate-500">Assigned Courier:</span>
                                          <span className="font-bold text-slate-900">{courierName}</span>
                                        </div>
                                        <div className="flex justify-between items-center text-[11px]">
                                          <span className="text-slate-500">Pickup OTP Code:</span>
                                          <span className="font-mono font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                            {pickupOtp}
                                          </span>
                                        </div>
                                      </div>

                                      <button
                                        onClick={() => {
                                          setOtpModalData({
                                            isOpen: true,
                                            listingId: listing.id,
                                            targetType: 'AI_ALLOCATION',
                                            targetId: alloc.id,
                                            ngoName: alloc.recipientOrgName,
                                            quantity: alloc.allocatedQuantity,
                                            unit: listing.unit,
                                            courierName,
                                            courierPhone,
                                            expectedOtp: pickupOtp
                                          });
                                        }}
                                        className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center justify-center gap-1.5"
                                      >
                                        <KeyRound className="w-3.5 h-3.5" />
                                        <span>Verify Courier OTP & Complete Gate Dispatch</span>
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="flex items-center justify-between text-xs py-1">
                                      <span className="px-2.5 py-1 bg-slate-100 text-slate-700 font-bold rounded-lg flex items-center gap-1">
                                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                        <span>Dispatch Completed ({alloc.allocatedQuantity})</span>
                                      </span>
                                      <span className="text-[11px] text-slate-400 font-mono">Handoff Verified</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}

                          {/* 2. Dynamic suggestions for remaining available quantity */}
                          {dynamicSplitSuggestions.map((sugg: MatchRecommendation, idx: number) => {
                            const targetOrg = sugg.ngo;
                            return (
                              <div 
                                key={`sugg-${listing.id}-${targetOrg.id}-${idx}`}
                                className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-emerald-300 shadow-xs transition-all flex flex-col justify-between"
                              >
                                <div>
                                  <div className="flex items-start justify-between">
                                    <div>
                                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                        {targetOrg.type.replace('_', ' ')}
                                      </span>
                                      <h6 className="font-bold text-slate-900 text-sm">{targetOrg.name}</h6>
                                      <p className="text-xs text-slate-500 font-medium">{targetOrg.location.cityArea || 'Ghaziabad'}</p>
                                    </div>
                                    
                                    <div className="text-right">
                                      <span className="text-xs font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200">
                                        {sugg.score} pts
                                      </span>
                                    </div>
                                  </div>

                                  {/* Reasoning */}
                                  <div className="my-2.5 space-y-1 text-[11px] text-slate-600">
                                    {sugg.reasoning.slice(0, 2).map((r: string, i: number) => (
                                      <div key={i} className="flex items-center gap-1.5 font-medium">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
                                        <span>{r}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                {/* Action Row */}
                                <div className="pt-3 border-t border-slate-100 flex items-center justify-between mt-2">
                                  <div>
                                    <span className="text-[10px] text-slate-400 block font-medium">Suggested Share:</span>
                                    <span className="text-xs font-extrabold text-slate-900">
                                      {sugg.allocatedQuantity} {listing.unit.toLowerCase().replace('_', ' ')}
                                    </span>
                                  </div>

                                  <button
                                    onClick={() => {
                                      reserveListing(listing.id, targetOrg.id, Math.min(sugg.allocatedQuantity, listing.availableQuantity));
                                    }}
                                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition"
                                  >
                                    Approve Share ({Math.min(sugg.allocatedQuantity, listing.availableQuantity)})
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* ========================================== */}
                    {/* CHANNEL 2: INCOMING REQUESTS FROM NGOS BOX */}
                    {/* ========================================== */}
                    <div className="p-6 bg-slate-50/60">
                      <div className="flex items-center space-x-2 mb-4">
                        <div className="p-1.5 bg-blue-100 text-blue-700 rounded-lg">
                          <Inbox className="w-4 h-4" />
                        </div>
                        <div>
                          <h5 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                            Method 2: Incoming Requests from Nearby Verified NGOs ({incomingReqs.length})
                          </h5>
                          <p className="text-[11px] text-slate-500 font-medium">
                            Redistribution organizations that discovered this surplus in their portal and submitted requests.
                          </p>
                        </div>
                      </div>

                      {incomingReqs.length === 0 ? (
                        <div className="p-4 bg-white rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
                          <span>No direct requests submitted yet. NGOs are notified across Ghaziabad & NCR.</span>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {incomingReqs.map((req) => {
                            const isApproved = req.status === 'APPROVED' || req.status === 'MODIFIED';
                            const isRejected = req.status === 'REJECTED';
                            const isCollected = req.status === 'DISPATCHED_VERIFIED';
                            const allocatedQty = req.approvedQuantity || req.requestedQuantity;
                            const courierName = req.assignedCourierName || "Pooja Verma";
                            const courierPhone = req.assignedCourierPhone || "+91 99112 88410";
                            const pickupOtp = req.pickupOtp || "740192";

                            return (
                              <div 
                                key={req.id}
                                className={`p-4 rounded-2xl border transition-all ${
                                  isApproved 
                                    ? 'bg-blue-50/80 border-blue-300 ring-2 ring-blue-400/40 shadow-xs' 
                                    : isCollected 
                                    ? 'bg-slate-100/70 border-slate-200' 
                                    : isRejected 
                                    ? 'bg-rose-50/40 border-rose-200 opacity-60' 
                                    : 'bg-white border-slate-200 hover:border-blue-300 shadow-xs'
                                }`}
                              >
                                <div className="flex items-start justify-between">
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <h6 className="font-bold text-slate-900 text-sm">{req.ngoOrgName}</h6>
                                      <span className={`text-[9px] font-extrabold px-2 py-0.2 rounded-full ${
                                        isApproved ? 'bg-blue-100 text-blue-800' :
                                        isCollected ? 'bg-slate-200 text-slate-700' :
                                        isRejected ? 'bg-rose-100 text-rose-800' :
                                        'bg-amber-100 text-amber-800'
                                      }`}>
                                        {req.status}
                                      </span>
                                    </div>
                                    <p className="text-xs text-slate-500 font-medium">
                                      Contact: {req.ngoContactPerson} ({req.ngoPhone})
                                    </p>
                                    {req.notes && (
                                      <p className="text-[11px] text-slate-600 bg-white/80 p-1.5 rounded-lg border border-slate-100 mt-1 italic">
                                        "{req.notes}"
                                      </p>
                                    )}
                                  </div>

                                  <div className="text-right">
                                    <span className="text-xs font-black text-blue-700 bg-white px-2 py-0.5 rounded-lg border border-blue-200">
                                      {allocatedQty} {listing.unit.toLowerCase().replace('_', ' ')}
                                    </span>
                                    <span className="block text-[9px] text-slate-400 font-semibold mt-0.5">Requested</span>
                                  </div>
                                </div>

                                {/* Controls */}
                                <div className="pt-3 border-t border-slate-100 mt-3">
                                  {isApproved ? (
                                    <div className="space-y-2">
                                      <div className="p-2.5 bg-white rounded-xl border border-blue-200 text-xs space-y-1">
                                        <div className="flex justify-between items-center text-[11px]">
                                          <span className="text-slate-500">Assigned Courier:</span>
                                          <span className="font-bold text-slate-900">{courierName} ({courierPhone})</span>
                                        </div>
                                        <div className="flex justify-between items-center text-[11px]">
                                          <span className="text-slate-500">Pickup OTP Code:</span>
                                          <span className="font-mono font-black text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                                            {pickupOtp}
                                          </span>
                                        </div>
                                      </div>

                                      <button
                                        onClick={() => {
                                          setOtpModalData({
                                            isOpen: true,
                                            listingId: listing.id,
                                            targetType: 'NGO_REQUEST',
                                            targetId: req.id,
                                            ngoName: req.ngoOrgName,
                                            quantity: allocatedQty,
                                            unit: listing.unit,
                                            courierName,
                                            courierPhone,
                                            expectedOtp: pickupOtp
                                          });
                                        }}
                                        className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center justify-center gap-1.5"
                                      >
                                        <KeyRound className="w-3.5 h-3.5" />
                                        <span>Verify Courier OTP & Complete Gate Dispatch</span>
                                      </button>
                                    </div>
                                  ) : isCollected ? (
                                    <div className="flex items-center justify-between text-xs py-1">
                                      <span className="px-2.5 py-1 bg-slate-100 text-slate-700 font-bold rounded-lg flex items-center gap-1">
                                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                        <span>Dispatch Completed ({allocatedQty})</span>
                                      </span>
                                      <span className="text-[11px] text-slate-400 font-mono">Handoff Verified</span>
                                    </div>
                                  ) : isRejected ? (
                                    <span className="text-xs text-rose-600 font-semibold block py-1">Request Declined</span>
                                  ) : (
                                    <div className="flex items-center justify-between gap-2">
                                      <div className="flex items-center gap-1.5">
                                        <button
                                          onClick={() => handleNgoRequest(listing.id, req.id, 'ACCEPT')}
                                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-xs"
                                        >
                                          Accept ({req.requestedQuantity})
                                        </button>
                                        
                                        <button
                                          onClick={() => {
                                            setModifyModalData({
                                              isOpen: true,
                                              listingId: listing.id,
                                              requestId: req.id,
                                              ngoName: req.ngoOrgName,
                                              originalQty: req.requestedQuantity,
                                              unit: listing.unit,
                                              availableQty: listing.availableQuantity
                                            });
                                            setModifiedQtyInput(Math.min(req.requestedQuantity, listing.availableQuantity));
                                          }}
                                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition"
                                        >
                                          Modify Qty
                                        </button>
                                      </div>

                                      <button
                                        onClick={() => handleNgoRequest(listing.id, req.id, 'REJECT')}
                                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                                        title="Reject Request"
                                      >
                                        <X className="w-4 h-4" />
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                  </div>
                );
              })
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 1B: REVERSE DEMAND REQUISITIONS & 1-CLICK FULFILLMENT (P2) */}
        {/* ======================================================== */}
        {activeTab === 'REVERSE_DEMANDS' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
                    Reverse Demand Requisitions Feed
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-800 border border-purple-200 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                    P2 Provider Direct Requisition
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Fulfill open local NGO hunger demands and automated shelter tie-up deficits in one click. Courier pickup is automatically scheduled from Hotel Gate 3, and ESG CSR tax certificates are instantly minted.
                </p>
              </div>

              {/* Filter Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                <button
                  onClick={() => setDemandFilter('ALL')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
                    demandFilter === 'ALL' ? 'bg-slate-900 text-white shadow-xs' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  All Requisitions ({demands.length})
                </button>
                <button
                  onClick={() => setDemandFilter('TIEUP_DEFICIT')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 flex items-center gap-1 ${
                    demandFilter === 'TIEUP_DEFICIT' ? 'bg-purple-600 text-white shadow-xs' : 'bg-white border border-purple-200 text-purple-700 hover:bg-purple-50'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Standing Tie-Up Deficits ({tieUpDeficitDemands.length})
                </button>
                <button
                  onClick={() => setDemandFilter('COOKED_MEALS')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
                    demandFilter === 'COOKED_MEALS' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Cooked Meals ({cookedDemands.length})
                </button>
                <button
                  onClick={() => setDemandFilter('RAW_PRODUCE')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition shrink-0 ${
                    demandFilter === 'RAW_PRODUCE' ? 'bg-amber-600 text-white shadow-xs' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Raw Produce / Sacks ({rawDemands.length})
                </button>
              </div>
            </div>

            {/* Requisitions Grid */}
            {filteredDemands.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-xs">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
                <h4 className="text-base font-bold text-slate-800">No Open Deficits In This Category</h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-4">
                  All local NGO demands and standing shelter tie-up quotas have been fulfilled.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredDemands.map((demand) => {
                  const isTieUpDeficit = !!demand.relatedTieUpSlotExecutionId || demand.title.toLowerCase().includes('tie-up');
                  const timeRem = formatTimeRemaining(demand.neededByTimestamp);
                  const isFulfilled = demand.status === 'FULFILLED';

                  return (
                    <div 
                      key={demand.id}
                      className={`bg-white rounded-3xl border p-6 shadow-xs flex flex-col justify-between transition-all ${
                        isTieUpDeficit ? 'border-purple-300 ring-2 ring-purple-400/20' : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div>
                        {/* Header Badge Row */}
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                          <div className="flex items-center gap-1.5">
                            {isTieUpDeficit ? (
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-purple-100 text-purple-800 border border-purple-200 flex items-center gap-1">
                                <Sparkles className="w-3 h-3 text-purple-600" />
                                STANDING TIE-UP DEFICIT
                              </span>
                            ) : (
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-blue-100 text-blue-800 border border-blue-200">
                                COMMUNITY DEMAND
                              </span>
                            )}

                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                              {demand.category.replace('_', ' ')}
                            </span>
                          </div>

                          <span suppressHydrationWarning className={`text-[11px] font-bold flex items-center gap-1 ${
                            isFulfilled ? 'text-emerald-600' : timeRem.isUrgent ? 'text-rose-600 animate-pulse' : 'text-amber-600'
                          }`}>
                            <Clock className="w-3.5 h-3.5" />
                            {isFulfilled ? 'Deficit Satisfied' : `Needed within ${timeRem.text}`}
                          </span>
                        </div>

                        {/* Title & Beneficiary */}
                        <h4 className="font-extrabold text-base text-slate-900 leading-snug">
                          {demand.quantity} {demand.unit === 'MEAL_PACKETS' ? 'Meal Packets' : 'KG'} • {demand.title}
                        </h4>

                        <div className="mt-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5 text-xs">
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-slate-400 font-semibold shrink-0">Beneficiary Shelter:</span>
                            <span className="font-bold text-slate-900 text-right">{demand.beneficiaryDescription}</span>
                          </div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-slate-400 font-semibold shrink-0">Managing NGO Hub:</span>
                            <span className="font-bold text-slate-700 text-right">{demand.ngoOrgName} ({demand.contactPerson})</span>
                          </div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-slate-400 font-semibold shrink-0">Delivery Destination:</span>
                            <span className="text-slate-600 font-medium text-right">{demand.dropoffAddress}</span>
                          </div>
                          {demand.notes && (
                            <p className="pt-1.5 border-t border-slate-200/60 text-[11px] text-slate-500 italic">
                              "{demand.notes}"
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Card Footer Actions */}
                      <div className="pt-4 border-t border-slate-100 mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="text-[11px] text-emerald-700 font-bold">
                          Tax Benefit: Section 80G • ~₹{(demand.quantity * 50).toLocaleString()}
                        </div>

                        {isFulfilled ? (
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-emerald-800 bg-emerald-100 px-3 py-1.5 rounded-xl border border-emerald-200 flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              Fulfilled by The Grand Regency
                            </span>
                            {demand.csrCertificateNumber && (
                              <button
                                onClick={() => {
                                  const cert = certificates.find(c => c.certificateNumber === demand.csrCertificateNumber);
                                  if (cert) setActiveCert(cert);
                                }}
                                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-1"
                              >
                                <Award className="w-3.5 h-3.5 text-amber-400" />
                                <span>Certificate</span>
                              </button>
                            )}
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setDemandFulfillModal({
                                isOpen: true,
                                demand,
                                fulfillQty: demand.quantity,
                                notes: `Fresh banquet hot meals from Chef Vikram Rathore dedicated to ${demand.beneficiaryDescription}.`
                              });
                            }}
                            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-md shadow-emerald-600/20 transition flex items-center justify-center gap-1.5 hover:scale-102"
                          >
                            <Zap className="w-4 h-4 text-emerald-200" />
                            <span>1-Click Fulfill Demand</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: IN-TRANSIT & GATE PICKUP MONITOR */}
        {/* ======================================================== */}
        {activeTab === 'IN_TRANSIT' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Gate Pickup & Courier Verification (Provider Loading Bay)
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Each approved allocation slice or NGO request is tracked here as an individual courier arrival. Verify their 6-digit OTP to hand off food.
              </p>
            </div>

            {activePickupDispatches.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-xs">
                <Truck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h4 className="text-base font-bold text-slate-800">No Couriers Currently En Route</h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-4">
                  When you approve AI splits or accept incoming NGO requests, individual courier pickup cards will appear here for live loading dock tracking and OTP verification.
                </p>
                <button
                  onClick={() => setActiveTab('ACTIVE_LISTINGS')}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition"
                >
                  View Active Surplus Listings
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {activePickupDispatches.map((dispatch) => (
                  <div 
                    key={dispatch.id}
                    className="bg-white rounded-3xl border border-blue-200 shadow-sm p-6 space-y-4 relative overflow-hidden"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
                        <Truck className="w-3.5 h-3.5 text-blue-600 animate-bounce" />
                        <span>Pickup In-Transit</span>
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-500">
                        ETA: ~{dispatch.etaMinutes} mins
                      </span>
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{dispatch.dispatchMethod}</span>
                        <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
                          {dispatch.storageRequirement.replace('_', ' ')}
                        </span>
                      </div>
                      <h4 className="text-base font-black text-slate-900 mt-0.5">
                        {dispatch.quantity} {dispatch.unit.toLowerCase().replace('_', ' ')} → {dispatch.ngoName}
                      </h4>
                      <p className="text-xs text-slate-500 font-medium">
                        Surplus Batch: <strong className="text-slate-800">{dispatch.batchTitle}</strong>
                      </p>
                    </div>

                    {/* Step Progress Tracker */}
                    <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700 relative">
                        <div className="flex flex-col items-center gap-1 z-10">
                          <span className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-[9px]">✓</span>
                          <span className="text-emerald-700 font-bold text-[10px]">Approved</span>
                        </div>
                        <div className="flex-1 h-0.5 bg-emerald-400 mx-1"></div>
                        
                        <div className="flex flex-col items-center gap-1 z-10">
                          <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-[9px] animate-pulse">2</span>
                          <span className="text-blue-700 font-bold text-[10px]">Courier En Route</span>
                        </div>
                        <div className="flex-1 h-0.5 bg-slate-200 mx-1"></div>

                        <div className="flex flex-col items-center gap-1 z-10">
                          <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-[9px]">3</span>
                          <span className="text-slate-400 text-[10px]">Gate OTP</span>
                        </div>
                        <div className="flex-1 h-0.5 bg-slate-200 mx-1"></div>

                        <div className="flex flex-col items-center gap-1 z-10">
                          <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-[9px]">4</span>
                          <span className="text-slate-400 text-[10px]">Complete</span>
                        </div>
                      </div>
                    </div>

                    {/* Courier Profile */}
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">Assigned Courier</span>
                        <span className="font-bold text-slate-900 block mt-0.5">{dispatch.courierName}</span>
                        <span className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                          <Phone className="w-3 h-3" />
                          <span>{dispatch.courierPhone}</span>
                        </span>
                      </div>

                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">Transport Mode</span>
                        <span className="font-bold text-slate-900 block mt-0.5 truncate">{dispatch.courierVehicle}</span>
                        <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1 mt-0.5">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Verified Courier</span>
                        </span>
                      </div>
                    </div>

                    {/* Gate OTP Verification Button */}
                    <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold uppercase text-emerald-800 block">
                          Courier Verification OTP
                        </span>
                        <span className="text-xl font-mono font-black text-slate-900">
                          {dispatch.expectedOtp}
                        </span>
                        <p className="text-[11px] text-emerald-700 mt-0.5">
                          Courier presents this code at your gate.
                        </p>
                      </div>

                      <button
                        onClick={() => {
                          setOtpModalData({
                            isOpen: true,
                            listingId: dispatch.listingId,
                            targetType: dispatch.targetType,
                            targetId: dispatch.targetId,
                            ngoName: dispatch.ngoName,
                            quantity: dispatch.quantity,
                            unit: dispatch.unit,
                            courierName: dispatch.courierName,
                            courierPhone: dispatch.courierPhone,
                            expectedOtp: dispatch.expectedOtp
                          });
                        }}
                        className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-xs flex items-center gap-1.5"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        <span>Verify OTP & Handoff</span>
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 3: DETAILED HISTORY LOG PER DISTRIBUTED SLICE */}
        {/* ======================================================== */}
        {activeTab === 'AUDIT_LEDGER' && (
          <div className="space-y-6">
            
            {/* Lifetime Performance & ESG Summary Banner (Computed from Available History) */}
            <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white rounded-3xl p-6 sm:p-7 shadow-md">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block mb-1">
                Tracked History & Verified ESG Performance
              </span>
              <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white mb-4">
                Grand Regency Hotel • Historical CSR Ledger
              </h3>
              
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-white/10 text-xs">
                <div>
                  <span className="text-slate-400 font-medium block">Historical Meals Rescued</span>
                  <span className="text-2xl font-black text-emerald-400">{lifetimeMealsDispatched.toLocaleString()}</span>
                  <span className="text-[11px] text-slate-400 block mt-0.5">~{lifetimeFoodRescuedKg.toLocaleString()} kg food diverted</span>
                </div>

                <div>
                  <span className="text-slate-400 font-medium block">CO2e Emissions Averted</span>
                  <span className="text-2xl font-black text-cyan-400">{lifetimeCo2eAvertedKg.toLocaleString()} kg</span>
                  <span className="text-[11px] text-slate-400 block mt-0.5">Verified organic methane abatement</span>
                </div>

                <div>
                  <span className="text-slate-400 font-medium block">Section 80G CSR Valuation</span>
                  <span className="text-2xl font-black text-amber-400">₹{lifetimeCsrTaxBenefit.toLocaleString()}</span>
                  <span className="text-[11px] text-slate-400 block mt-0.5">At institutional rate (₹50/meal)</span>
                </div>

                <div>
                  <span className="text-slate-400 font-medium block">Zero-Waste Compliance</span>
                  <span className="text-2xl font-black text-white">{zeroWasteComplianceRate}</span>
                  <span className="text-[11px] text-emerald-400 block mt-0.5">Audited from tracked batch records</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Granular Slice-by-Slice Dispatch Audit Trail
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Detailed distribution records showing exact meal quantities dispatched to each specific NGO hub.
                </p>
              </div>

              {/* Status Filters */}
              <div className="flex items-center space-x-1.5 bg-white p-1 rounded-2xl border border-slate-200">
                <button
                  onClick={() => setLedgerFilter('ALL')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    ledgerFilter === 'ALL'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  All ({allDispatchedRecords.length + allExpiredListings.length + allCancelledListings.length})
                </button>
                <button
                  onClick={() => setLedgerFilter('COMPLETED')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    ledgerFilter === 'COMPLETED'
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Completed Slices ({allDispatchedRecords.length})
                </button>
                <button
                  onClick={() => setLedgerFilter('EXPIRED')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    ledgerFilter === 'EXPIRED'
                      ? 'bg-rose-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Expired ({allExpiredListings.length})
                </button>
                <button
                  onClick={() => setLedgerFilter('CANCELLED')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    ledgerFilter === 'CANCELLED'
                      ? 'bg-slate-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  Cancelled ({allCancelledListings.length})
                </button>
              </div>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search by title, NGO, or courier..."
                value={ledgerSearch}
                onChange={(e) => setLedgerSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white rounded-xl border border-slate-200 text-xs font-medium focus:outline-emerald-500"
              />
            </div>

            {/* Granular Slices List */}
            <div className="space-y-3">
              {filteredRecords.map((slice) => (
                <div 
                  key={slice.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-emerald-300 transition flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start space-x-3.5">
                    <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-700 shrink-0">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-base font-black text-slate-900">
                          {slice.dispatchedQuantity} {slice.unit.toLowerCase().replace('_', ' ')}
                        </span>
                        <span className="text-xs font-bold text-slate-700">→ {slice.recipientNgoName}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          COMPLETED DISPATCH
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                          {slice.dispatchMethod}
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 font-medium">
                        Surplus Batch: <strong className="text-slate-800">{slice.batchTitle}</strong> ({slice.foodCategory.replace('_', ' ')} • {slice.dietaryType})
                      </p>

                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 font-medium">
                        <span>Courier: <strong>{slice.courierName}</strong> ({slice.courierVehicle})</span>
                        <span>•</span>
                        <span>OTP Verified: <code className="font-mono text-slate-700 font-bold">{slice.pickupOtpVerified}</code></span>
                        <span>•</span>
                        <span>Dispatched: {formatDateTime(slice.completedAt)}</span>
                        <span>•</span>
                        <span className="text-emerald-600 font-bold">Offset: {slice.co2eAvertedKg} kg CO2e</span>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 self-end md:self-center">
                    <button
                      onClick={() => {
                        const cert = generateCsrCertificate(slice.listingId);
                        setActiveCert(cert);
                      }}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold transition shadow-xs"
                    >
                      <Award className="w-4 h-4 text-amber-600" />
                      <span>View ESG Certificate</span>
                    </button>
                  </div>
                </div>
              ))}

              {/* Expired Batches */}
              {filteredExpired.map((exp) => (
                <div 
                  key={exp.id}
                  className="bg-white rounded-2xl border border-rose-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start space-x-3.5">
                    <div className="p-2.5 rounded-xl bg-rose-100 text-rose-700 shrink-0">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-slate-900 text-sm">{exp.title}</h4>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                          EXPIRED ({exp.initialQuantity} {exp.unit.toLowerCase().replace('_', ' ')})
                        </span>
                      </div>
                      <p className="text-xs text-rose-700 bg-rose-50 p-2 rounded-lg font-medium mt-1">
                        <strong>Reason:</strong> {exp.failureReason || "Safe consumption deadline expired prior to pickup."}
                      </p>
                    </div>
                  </div>
                </div>
              ))}

              {/* Cancelled Batches */}
              {filteredCancelled.map((can) => (
                <div 
                  key={can.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start space-x-3.5">
                    <div className="p-2.5 rounded-xl bg-slate-100 text-slate-700 shrink-0">
                      <AlertCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-slate-900 text-sm">{can.title}</h4>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-800">
                          CANCELLED
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 bg-slate-50 p-2 rounded-lg font-medium mt-1">
                        <strong>Reason:</strong> {can.failureReason || "Withdrawn by hotel kitchen staff."}
                      </p>
                    </div>
                  </div>
                </div>
              ))}

              {filteredRecords.length === 0 && filteredExpired.length === 0 && filteredCancelled.length === 0 && (
                <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-xs">
                  <Layers className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <h4 className="text-base font-bold text-slate-800">No Historical Dispatches Found</h4>
                  <p className="text-xs text-slate-500 mt-1">
                    Try adjusting your status filter or search keywords.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 4: ESG & CSR IMPACT DASHBOARD */}
        {/* ======================================================== */}
        {activeTab === 'ESG_IMPACT' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                Corporate Social Responsibility (CSR) & ESG Tax Deductions
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Official documentation under Section 80G and Companies Act CSR Schedule VII for zero-food-waste enterprise compliance.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-5 rounded-3xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-md">
                <span className="text-xs text-emerald-100 uppercase tracking-wider font-bold block">
                  Cumulative Meals Rescued
                </span>
                <span className="text-3xl font-black block mt-1">{lifetimeMealsDispatched.toLocaleString()} Meals</span>
                <p className="text-xs text-emerald-100 mt-2">
                  Diverted from municipal landfills across Ghaziabad & NCR feeding centers.
                </p>
              </div>

              <div className="p-5 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-md">
                <span className="text-xs text-blue-100 uppercase tracking-wider font-bold block">
                  Estimated Section 80G Value
                </span>
                <span className="text-3xl font-black block mt-1">₹{lifetimeCsrTaxBenefit.toLocaleString()}</span>
                <p className="text-xs text-blue-100 mt-2">
                  Calculated at institutional rate (₹50/meal) for corporate CSR balance sheet claim.
                </p>
              </div>

              <div className="p-5 rounded-3xl bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-md">
                <span className="text-xs text-slate-300 uppercase tracking-wider font-bold block">
                  CO2e Greenhouse Averted
                </span>
                <span className="text-3xl font-black block mt-1">{lifetimeCo2eAvertedKg.toLocaleString()} kg</span>
                <p className="text-xs text-slate-300 mt-2">
                  Verified organic methane abatement based on 2.5kg CO2e per kg prepared food.
                </p>
              </div>
            </div>

            {/* Certificates Vault */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-base">Generated CSR Compliance Certificates</h4>
                  <p className="text-xs text-slate-500 font-medium">
                    Tamper-proof cryptographic hashes verified by municipal supervisors.
                  </p>
                </div>
                <span className="text-xs font-bold text-slate-500">{certificates.length} Issued</span>
              </div>

              <div className="divide-y divide-slate-100">
                {certificates.map((cert) => (
                  <div key={cert.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start space-x-3">
                      <div className="p-2 rounded-xl bg-amber-100 text-amber-800 shrink-0">
                        <Award className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-xs sm:text-sm">{cert.certificateNumber}</span>
                          <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                            Valid Hash
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 font-medium mt-0.5">
                          {cert.mealsRescued} Meals Rescued • Issued to {cert.donorOrgName}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Recipient: {cert.recipientNgoName} • Date: {formatDateTime(cert.issueDate)}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => setActiveCert(cert)}
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 self-start sm:self-center"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Print / PDF Certificate</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ======================================================== */}
        {/* MODAL 1: SIMPLE STREAMLINED SURPLUS CREATION */}
        {/* ======================================================== */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
            <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col max-h-[85vh] overflow-hidden">
              
              <div className="p-5 sm:p-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between shrink-0">
                <div className="flex items-center space-x-2.5">
                  <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
                    <PlusCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">List Fresh Surplus Food</h3>
                    <p className="text-xs text-slate-500 font-medium">Simple 1-step surplus publishing</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowCreateModal(false)}
                  className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateSubmit} className="p-5 sm:p-6 space-y-4 text-xs text-slate-700 overflow-y-auto flex-1">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Surplus Batch Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 150 Fresh Paneer & Dal Meal Packets"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Food Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as FoodCategory)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                    >
                      <option value="COOKED_MEALS">Cooked Meals</option>
                      <option value="RAW_PRODUCE">Raw Produce</option>
                      <option value="BAKERY">Bakery & Breads</option>
                      <option value="PACKAGED_GROCERY">Packaged Grocery</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Dietary Classification</label>
                    <select
                      value={dietary}
                      onChange={(e) => setDietary(e.target.value as DietaryType)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                    >
                      <option value="VEGETARIAN">Vegetarian</option>
                      <option value="VEGAN">Vegan</option>
                      <option value="NON_VEGETARIAN">Non-Vegetarian</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Quantity</label>
                    <input
                      type="number"
                      min="5"
                      required
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Unit</label>
                    <select
                      value={unit}
                      onChange={(e) => setUnit(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                    >
                      <option value="MEAL_PACKETS">Meal Packets</option>
                      <option value="KG">Kilograms (kg)</option>
                      <option value="TRAYS">Trays</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Storage Requirement</label>
                    <select
                      value={storage}
                      onChange={(e) => setStorage(e.target.value as StorageRequirement)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                    >
                      <option value="HOT_INSULATED">Hot Insulated (&gt;65°C)</option>
                      <option value="ROOM_TEMPERATURE">Room Temperature</option>
                      <option value="REFRIGERATED">Refrigerated (2°C-8°C)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Collection Deadline</label>
                    <select
                      value={hoursUntilDeadline}
                      onChange={(e) => setHoursUntilDeadline(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                    >
                      <option value={1}>1 Hour (Urgent)</option>
                      <option value={2}>2 Hours (Standard Cooked)</option>
                      <option value={4}>4 Hours (Ambient Bakery)</option>
                      <option value={8}>8 Hours (Raw Produce)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Loading Bay / Service Dock Address</label>
                  <input
                    type="text"
                    value={pickupAddress}
                    onChange={(e) => setPickupAddress(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Kitchen Packaging Notes</label>
                  <textarea
                    rows={2}
                    placeholder="Packed in heat-sealed aluminum foils. Maintained above 65°C."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                  />
                </div>

                <div className="p-3 bg-slate-50 border-t border-slate-100 flex justify-end gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition"
                  >
                    Publish Surplus Listing
                  </button>
                </div>
              </form>

            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* MODAL 2: VERIFY COURIER OTP AT GATE HANDOFF */}
        {/* ======================================================== */}
        {otpModalData && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
            <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
              <div className="p-5 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <KeyRound className="w-5 h-5 text-emerald-600" />
                  <h3 className="text-base font-bold text-slate-900">Verify Courier Pickup OTP</h3>
                </div>
                <button 
                  onClick={() => setOtpModalData(null)}
                  className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleOtpSubmit} className="p-6 space-y-4 text-xs">
                <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-1">
                  <div className="flex justify-between">
                    <span className="text-emerald-800 font-medium">Recipient NGO:</span>
                    <span className="font-bold text-emerald-950">{otpModalData.ngoName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-emerald-800 font-medium">Allocated Quantity:</span>
                    <span className="font-extrabold text-emerald-950">
                      {otpModalData.quantity} {otpModalData.unit.toLowerCase().replace('_', ' ')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-emerald-800 font-medium">Assigned Courier:</span>
                    <span className="font-bold text-emerald-950">{otpModalData.courierName} ({otpModalData.courierPhone})</span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Enter Courier's 6-Digit Verification Code *
                  </label>
                  <p className="text-[11px] text-slate-500 mb-2">
                    The arriving courier received this code from their NGO app to authorize custody transfer.
                  </p>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="e.g. 847291"
                    value={enteredOtp}
                    onChange={(e) => {
                      setEnteredOtp(e.target.value);
                      setOtpError(false);
                    }}
                    className="w-full text-center tracking-widest text-lg font-mono font-black py-3 rounded-xl border border-slate-300 focus:outline-emerald-500"
                  />
                  {otpError && (
                    <p className="text-[11px] text-rose-600 font-bold mt-1">
                      Invalid OTP code! Please verify the code displayed on courier's screen.
                    </p>
                  )}
                  <div className="mt-2 text-right">
                    <button
                      type="button"
                      onClick={() => setEnteredOtp(otpModalData.expectedOtp)}
                      className="text-[10px] font-bold text-emerald-600 hover:text-emerald-700 underline"
                    >
                      Demo shortcut: Autofill Code ({otpModalData.expectedOtp})
                    </button>
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setOtpModalData(null)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition"
                  >
                    Verify & Complete Dispatch
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* MODAL 3: MODIFY NGO REQUEST QUANTITY */}
        {/* ======================================================== */}
        {modifyModalData && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
            <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
              <div className="p-5 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Edit3 className="w-5 h-5 text-blue-600" />
                  <h3 className="text-base font-bold text-slate-900">Counter-Offer / Modify Quantity</h3>
                </div>
                <button 
                  onClick={() => setModifyModalData(null)}
                  className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4 text-xs">
                <p className="text-slate-600">
                  <strong>{modifyModalData.ngoName}</strong> requested {modifyModalData.originalQty} {modifyModalData.unit.toLowerCase().replace('_', ' ')}.
                  Current available surplus: <strong className="text-emerald-700">{modifyModalData.availableQty} {modifyModalData.unit.toLowerCase().replace('_', ' ')}</strong>.
                  Adjust the approved amount below:
                </p>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Approved Quantity ({modifyModalData.unit.toLowerCase().replace('_', ' ')})</label>
                  <input
                    type="number"
                    min="1"
                    max={Math.min(modifyModalData.originalQty, modifyModalData.availableQty)}
                    value={modifiedQtyInput}
                    onChange={(e) => setModifiedQtyInput(Math.min(modifyModalData.availableQty, Math.max(1, Number(e.target.value))))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-900"
                  />
                  <p className="text-[11px] text-slate-400 mt-1 font-medium">
                    Allocating {modifiedQtyInput} units leaves {Math.max(0, modifyModalData.availableQty - modifiedQtyInput)} units for other NGO requests or AI split.
                  </p>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    onClick={() => setModifyModalData(null)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      handleNgoRequest(modifyModalData.listingId, modifyModalData.requestId, 'MODIFY', modifiedQtyInput);
                      setModifyModalData(null);
                      alert(`Modified request approved! Allocated ${modifiedQtyInput} units to ${modifyModalData.ngoName}.`);
                    }}
                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition"
                  >
                    Confirm Modified Allocation
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* MODAL: 1-CLICK DEMAND FULFILLMENT & AUTO-COURIER DISPATCH (P2) */}
        {/* ======================================================== */}
        {demandFulfillModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
            <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
              <div className="p-5 bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 text-white flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Zap className="w-5 h-5 text-emerald-400" />
                  <div>
                    <h3 className="text-base font-extrabold text-white">1-Click Demand Fulfillment</h3>
                    <p className="text-[11px] text-emerald-300 font-medium">Automatic Courier Transport & ESG Tax Certificate</p>
                  </div>
                </div>
                <button 
                  onClick={() => setDemandFulfillModal(null)}
                  className="text-slate-400 hover:text-white p-1 rounded-full"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-4 text-xs">
                {/* Target Demand Summary */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Beneficiary Shelter</span>
                    <span className="font-extrabold text-slate-900 text-right">{demandFulfillModal.demand.beneficiaryDescription}</span>
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Managing NGO</span>
                    <span className="font-bold text-slate-800 text-right">{demandFulfillModal.demand.ngoOrgName}</span>
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Requisition Title</span>
                    <span className="font-bold text-emerald-950 text-right">{demandFulfillModal.demand.title}</span>
                  </div>
                </div>

                {/* Fulfilling Quantity Input */}
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Meals / Produce Quantity to Fulfill
                  </label>
                  <input
                    type="number"
                    min="1"
                    max={demandFulfillModal.demand.quantity * 2}
                    value={demandFulfillModal.fulfillQty}
                    onChange={(e) => setDemandFulfillModal({ ...demandFulfillModal, fulfillQty: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-extrabold text-slate-900 text-sm focus:outline-emerald-500"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Pre-filled to total required deficit ({demandFulfillModal.demand.quantity} {demandFulfillModal.demand.unit.replace('_', ' ')}).
                  </span>
                </div>

                {/* Donor Guarantee & Preparation Notes */}
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    Kitchen Preparation & Hygiene Guarantee
                  </label>
                  <input
                    type="text"
                    value={demandFulfillModal.notes}
                    onChange={(e) => setDemandFulfillModal({ ...demandFulfillModal, notes: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 font-medium text-xs focus:outline-emerald-500"
                    placeholder="e.g. Freshly cooked vegetarian dinner thalis packed at 65°C."
                  />
                </div>

                {/* Automated Courier & ESG Perks Banner */}
                <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-1.5 text-[11px] text-emerald-900">
                  <div className="flex items-center gap-1.5 font-bold">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Instant Execution Pipeline:</span>
                  </div>
                  <ul className="list-disc list-inside space-y-0.5 text-emerald-800 font-medium">
                    <li>Automated courier transport task created for Hotel Gate 3 loading bay.</li>
                    <li>Closest active on-duty volunteer courier auto-assigned by proximity.</li>
                    <li>Standing shelter tie-up slot execution immediately satisfied.</li>
                    <li>CSR Tax Certificate generated under Section 80G (~₹{(demandFulfillModal.fulfillQty * 50).toLocaleString()} exemption value).</li>
                  </ul>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    onClick={() => setDemandFulfillModal(null)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      const cert = fulfillDemandFromProvider(
                        demandFulfillModal.demand.id,
                        demandFulfillModal.fulfillQty,
                        'org-provider-1',
                        demandFulfillModal.notes
                      );
                      setDemandFulfillModal(null);
                      if (cert) {
                        setActiveCert(cert);
                      }
                      alert(`Demand fulfilled! ${demandFulfillModal.fulfillQty} meals committed for ${demandFulfillModal.demand.beneficiaryDescription}. Courier pickup auto-scheduled at Gate 3.`);
                    }}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md shadow-emerald-600/20 transition flex items-center gap-1.5"
                  >
                    <Zap className="w-4 h-4" />
                    <span>Confirm & Mint CSR Certificate</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* QR Modal for Gate Handshake */}
        {activeQrListing && (
          <QRModal
            isOpen={true}
            onClose={() => setActiveQrListing(null)}
            title="Loading Bay Handshake Token"
            type="GENERATE"
            qrValue={`FOOD-HANDOVER-LISTING-${activeQrListing.id}`}
            pinValue={activeQrListing.verificationPin}
            subtitle={`Show this QR or PIN "${activeQrListing.verificationPin}" to the arriving courier to verify custody.`}
            onConfirmSuccess={() => {
              confirmPickupHandoff(activeQrListing.id);
              setActiveQrListing(null);
              alert("Pickup handshake confirmed! Food transferred to destination hub.");
            }}
          />
        )}

        {/* ESG Certificate Modal */}
        {activeCert && (
          <CsrCertificateModal
            isOpen={true}
            onClose={() => setActiveCert(null)}
            certificate={activeCert}
          />
        )}

      </main>
    </div>
  );
}
