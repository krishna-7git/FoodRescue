'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  User, 
  Settings, 
  ShieldCheck, 
  HelpCircle, 
  LogOut, 
  Check, 
  ChevronDown, 
  Sparkles, 
  Building2, 
  UtensilsCrossed, 
  Bike, 
  Gift, 
  X,
  FileText,
  Phone,
  Mail,
  Award,
  ExternalLink,
  UserPlus,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Layers,
  HeartHandshake
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { UserRole, UserProfile } from '@/types';

export default function ProfileMenu() {
  const router = useRouter();
  const { currentUser, currentRole, setCurrentRole, users, organizations, resetAllData } = useApp();
  
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'ACCOUNTS' | 'PROFILE' | 'GUIDELINES'>('ACCOUNTS');
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [mounted, setMounted] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentOrg = organizations.find(o => o.id === currentUser.orgId);

  // Available pre-configured logged-in accounts
  const demoAccounts: {
    userId: string;
    role: UserRole;
    name: string;
    title: string;
    orgName: string;
    path: string;
    icon: any;
    color: string;
    badge: string;
  }[] = [
    {
      userId: 'user-provider',
      role: 'PROVIDER',
      name: 'Chef Vikram Rathore',
      title: 'Executive Head Chef',
      orgName: 'The Grand Regency Hotel',
      path: '/provider',
      icon: UtensilsCrossed,
      color: 'bg-emerald-100 text-emerald-800',
      badge: 'Food Provider'
    },
    {
      userId: 'user-ngo',
      role: 'NGO',
      name: 'Dr. Ananya Sen',
      title: 'Redistribution Hub Director',
      orgName: 'Hope & Nourishment Foundation',
      path: '/ngo',
      icon: Building2,
      color: 'bg-blue-100 text-blue-800',
      badge: 'Redistribution Hub'
    },
    {
      userId: 'user-volunteer-1',
      role: 'VOLUNTEER',
      name: 'Arjun Sharma',
      title: 'NGO Verified Courier',
      orgName: 'Two-Wheeler (35 kg payload)',
      path: '/volunteer',
      icon: Bike,
      color: 'bg-amber-100 text-amber-800',
      badge: 'Courier'
    },
    {
      userId: 'user-supporter',
      role: 'SUPPORTER',
      name: 'Harish Narang',
      title: 'CSR & Logistics Donor',
      orgName: 'EcoPack Sustainable Packaging',
      path: '/supporter',
      icon: Gift,
      color: 'bg-purple-100 text-purple-800',
      badge: 'Supporter'
    },
    {
      userId: 'user-consumer',
      role: 'CONSUMER_ORG',
      name: 'Sister Mary Joseph',
      title: 'Shelter Superintendent',
      orgName: 'Anand Dham Senior Care & Old Age Home',
      path: '/consumer',
      icon: HeartHandshake,
      color: 'bg-orange-100 text-orange-800',
      badge: 'Consumer Org / Shelter'
    },
    {
      userId: 'user-admin',
      role: 'ADMIN',
      name: 'Supervisor Deepak',
      title: 'Platform Governance & Safety',
      orgName: 'FoodRescue AI Authority',
      path: '/admin',
      icon: ShieldCheck,
      color: 'bg-rose-100 text-rose-800',
      badge: 'Admin'
    }
  ];

  // 1-Touch Account Switcher
  const handleSwitchAccount = (account: typeof demoAccounts[0]) => {
    setCurrentRole(account.role);
    setIsOpen(false);
    router.push(account.path);
  };

  return (
    <div className="relative" ref={menuRef}>
      
      {/* Top-Right Profile Avatar Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2.5 p-1.5 pl-2.5 rounded-2xl border border-slate-200 hover:border-slate-300 bg-white shadow-xs transition hover:bg-slate-50 focus:outline-hidden"
      >
        <div className="text-left hidden sm:block" suppressHydrationWarning>
          <p className="text-xs font-bold text-slate-900 leading-tight truncate max-w-[130px]">
            {mounted ? currentUser.name : 'User Profile'}
          </p>
          <p className="text-[10px] text-slate-500 font-semibold capitalize flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            {mounted ? currentRole.replace('_', ' ').toLowerCase() : 'portal'}
          </p>
        </div>

        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-slate-900 to-slate-700 text-white flex items-center justify-center font-bold text-xs ring-2 ring-emerald-500/30 shrink-0" suppressHydrationWarning>
          {mounted && currentUser.name ? currentUser.name.charAt(0) : 'U'}
        </div>

        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* DROPDOWN MENU POPOVER (Properly bounded & scrollable) */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-84 sm:w-96 max-w-[calc(100vw-1.5rem)] bg-white rounded-3xl shadow-2xl border border-slate-200 z-50 animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[calc(100vh-5rem)] overflow-hidden">
          
          {/* Header: Active Identity Bar */}
          <div className="p-4 bg-gradient-to-r from-slate-50 via-slate-100/80 to-slate-50 border-b border-slate-200 shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-black text-sm shrink-0 ring-2 ring-emerald-500/30">
                  {currentUser.name.charAt(0)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h4 className="font-extrabold text-slate-900 text-xs sm:text-sm truncate">{currentUser.name}</h4>
                    <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-800 shrink-0">
                      Active
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium truncate">{currentUser.email}</p>
                  {currentOrg && (
                    <p className="text-[10px] text-slate-600 font-semibold truncate flex items-center gap-1 mt-0.5">
                      <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{currentOrg.name}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="text-right shrink-0 pl-2">
                <span className="text-xs font-black text-emerald-600 bg-white px-2 py-0.5 rounded-lg border border-slate-200">
                  {currentUser.reliabilityScore}%
                </span>
                <span className="block text-[8px] text-slate-400 font-bold uppercase mt-0.5">Reliability</span>
              </div>
            </div>
          </div>

          {/* Subscreen Rearranged Tab Navigation */}
          <div className="flex border-b border-slate-200 bg-slate-50 p-1.5 gap-1 shrink-0 text-xs font-bold">
            <button
              onClick={() => setActiveTab('ACCOUNTS')}
              className={`flex-1 py-1.5 px-2 rounded-xl transition text-center text-[11px] flex items-center justify-center gap-1 ${
                activeTab === 'ACCOUNTS'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200 font-bold'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Accounts ({demoAccounts.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('PROFILE')}
              className={`flex-1 py-1.5 px-2 rounded-xl transition text-center text-[11px] flex items-center justify-center gap-1 ${
                activeTab === 'PROFILE'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200 font-bold'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>KYC & Profile</span>
            </button>
            <button
              onClick={() => setActiveTab('GUIDELINES')}
              className={`flex-1 py-1.5 px-2 rounded-xl transition text-center text-[11px] flex items-center justify-center gap-1 ${
                activeTab === 'GUIDELINES'
                  ? 'bg-white text-slate-900 shadow-xs border border-slate-200 font-bold'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Safety & SOP</span>
            </button>
          </div>

          {/* SCROLLABLE SUBSCREEN TAB BODY */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2 overscroll-contain">
            
            {/* TAB 1: ACCOUNTS SWITCHER */}
            {activeTab === 'ACCOUNTS' && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between px-1 pb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    1-Touch Demo Switcher
                  </span>
                  <Link 
                    href="/register" 
                    onClick={() => setIsOpen(false)}
                    className="text-[10px] font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-0.5"
                  >
                    <span>+ New Account</span>
                  </Link>
                </div>

                {demoAccounts.map((account) => {
                  const Icon = account.icon;
                  const isCurrent = currentRole === account.role;

                  return (
                    <button
                      key={account.userId}
                      onClick={() => handleSwitchAccount(account)}
                      className={`w-full flex items-center justify-between p-2.5 rounded-2xl transition text-left ${
                        isCurrent 
                          ? 'bg-emerald-50/90 border border-emerald-300 shadow-xs' 
                          : 'hover:bg-slate-100/80 border border-slate-100 bg-white'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5 min-w-0">
                        <div className={`p-2 rounded-xl shrink-0 ${account.color}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="truncate">
                          <div className="flex items-center gap-1.5">
                            <p className={`text-xs font-bold leading-tight truncate ${isCurrent ? 'text-emerald-950 font-extrabold' : 'text-slate-900'}`}>
                              {account.name}
                            </p>
                            <span className="text-[9px] font-semibold px-1.5 py-0.2 rounded-full bg-slate-100 text-slate-600 shrink-0">
                              {account.badge}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-500 truncate mt-0.5">
                            {account.orgName}
                          </p>
                        </div>
                      </div>

                      {isCurrent ? (
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 ml-2" />
                      ) : (
                        <span className="text-[10px] font-bold text-slate-400 group-hover:text-slate-600 shrink-0 ml-2">
                          Switch →
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* TAB 2: PROFILE & KYC DETAILS */}
            {activeTab === 'PROFILE' && (
              <div className="space-y-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 font-medium">Participant Name:</span>
                    <span className="font-bold text-slate-900">{currentUser.name}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 font-medium">Role:</span>
                    <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                      {currentUser.role}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 font-medium">Verification Status:</span>
                    <span className="font-bold text-emerald-600 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      KYC Verified
                    </span>
                  </div>
                </div>

                {currentOrg && (
                  <div className="p-3 bg-blue-50/60 rounded-2xl border border-blue-200 space-y-1.5">
                    <span className="text-[10px] font-bold text-blue-900 uppercase tracking-wider block">
                      Organization Entity
                    </span>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Org Name:</span>
                      <span className="font-bold text-slate-900 truncate max-w-[170px]">{currentOrg.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">FSSAI / License:</span>
                      <span className="font-mono font-bold text-slate-900">{currentOrg.licenseNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Cold Storage:</span>
                      <span className="font-bold text-slate-900">{currentOrg.coldStorageCapacityLiters}L Capacity</span>
                    </div>
                  </div>
                )}

                {currentUser.role === 'VOLUNTEER' && (
                  <div className="p-3 bg-amber-50/60 rounded-2xl border border-amber-200 space-y-1.5">
                    <span className="text-[10px] font-bold text-amber-900 uppercase tracking-wider block">
                      Courier Courier Transport
                    </span>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Vehicle Mode:</span>
                      <span className="font-bold text-slate-900">{currentUser.vehicleType || 'Two-Wheeler'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Max Carrying:</span>
                      <span className="font-bold text-slate-900">{currentUser.carryingCapacityKg || 35} kg payload</span>
                    </div>
                  </div>
                )}

                <button
                  onClick={() => {
                    setShowSettingsModal(true);
                    setIsOpen(false);
                  }}
                  className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold text-center transition flex items-center justify-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Full Verification Modal</span>
                </button>
              </div>
            )}

            {/* TAB 3: SAFETY & GUIDELINES */}
            {activeTab === 'GUIDELINES' && (
              <div className="space-y-2 text-xs">
                <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-100">
                  <span className="font-bold text-emerald-950 block">Hot Cooked Meals</span>
                  <p className="text-[11px] text-emerald-800 mt-0.5">
                    Maintain &gt;65°C in heat-sealed packs. Max 2h transit window.
                  </p>
                </div>

                <div className="p-2.5 bg-blue-50 rounded-xl border border-blue-100">
                  <span className="font-bold text-blue-950 block">Cold Chain Storage</span>
                  <p className="text-[11px] text-blue-800 mt-0.5">
                    Perishables kept at 2°C–8°C. Cold storage verified transfer only.
                  </p>
                </div>

                <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-100">
                  <span className="font-bold text-amber-950 block">Dual-Token Handshake</span>
                  <p className="text-[11px] text-amber-800 mt-0.5">
                    Scan QR or enter 6-digit PIN on every transfer to verify custody.
                  </p>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-900 block">Dispatch Help Desk</span>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Toll-free hotline: <strong>1800-FOOD-AI</strong> (6 AM - 12 AM)
                  </p>
                </div>

                <button
                  onClick={() => {
                    setShowHelpModal(true);
                    setIsOpen(false);
                  }}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold text-center transition flex items-center justify-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>View Full FSSAI SOP Manual</span>
                </button>
              </div>
            )}

          </div>

          {/* Sticky Footer: Reset Data Button */}
          <div className="border-t border-slate-200 p-2.5 bg-slate-50 shrink-0">
            <button
              onClick={() => {
                if (confirm("Reset demo data to initial factory state?")) {
                  resetAllData();
                  setIsOpen(false);
                  router.push('/');
                }
              }}
              className="w-full flex items-center justify-center space-x-1.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold text-rose-600 hover:bg-rose-100/60 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset State & Clear Local Cache</span>
            </button>
          </div>

        </div>
      )}

      {/* MODAL 1: EXPANDED PROFILE & VERIFICATION SETTINGS (Fully Scrollable) */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col max-h-[85vh] overflow-hidden">
            
            {/* Modal Header */}
            <div className="p-5 sm:p-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center space-x-2.5">
                <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Profile & Verification Settings</h3>
                  <p className="text-xs text-slate-500 font-medium">Participant ID: {currentUser.id}</p>
                </div>
              </div>
              <button 
                onClick={() => setShowSettingsModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-200/60 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-5 sm:p-6 space-y-4 text-xs text-slate-700 overflow-y-auto flex-1 overscroll-contain">
              
              {/* Identity & Legal Info */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Primary Participant Record
                </span>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-semibold">Full Legal Name:</span>
                  <span className="font-bold text-slate-900">{currentUser.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-semibold">Registered Email:</span>
                  <span className="font-bold text-slate-900">{currentUser.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-semibold">Platform Role:</span>
                  <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                    {currentUser.role}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 font-semibold">Reliability Score:</span>
                  <span className="font-bold text-emerald-600">{currentUser.reliabilityScore}%</span>
                </div>
              </div>

              {/* Organization Entity Details */}
              {currentOrg ? (
                <div className="p-4 bg-blue-50/60 rounded-2xl border border-blue-200 space-y-2">
                  <div className="flex items-center space-x-2 text-blue-900 font-bold mb-1">
                    <Building2 className="w-4 h-4 text-blue-600" />
                    <span>Affiliated Organization Entity</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 font-medium">Organization Name:</span>
                    <span className="font-bold text-slate-900">{currentOrg.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 font-medium">FSSAI / Trust License:</span>
                    <span className="font-mono font-bold text-slate-900">{currentOrg.licenseNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 font-medium">Compliance Verification:</span>
                    <span className="font-bold text-emerald-600 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Audited & Verified
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 font-medium">Cold Storage Capacity:</span>
                    <span className="font-bold text-slate-900">{currentOrg.coldStorageCapacityLiters} Liters</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 font-medium">Operating Hub Address:</span>
                    <span className="font-medium text-slate-800 text-right">{currentOrg.location.address}</span>
                  </div>
                </div>
              ) : currentUser.role === 'VOLUNTEER' ? (
                <div className="p-4 bg-amber-50/60 rounded-2xl border border-amber-200 space-y-2">
                  <div className="flex items-center space-x-2 text-amber-900 font-bold mb-1">
                    <Bike className="w-4 h-4 text-amber-600" />
                    <span>Courier Transport Profile</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 font-medium">Vehicle Mode:</span>
                    <span className="font-bold text-slate-900">{currentUser.vehicleType || 'Scooter'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 font-medium">Registration Plate:</span>
                    <span className="font-mono font-bold text-slate-900">{currentUser.vehicleNumber || 'UP-14-EA-4912'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 font-medium">Carrying Payload Limit:</span>
                    <span className="font-bold text-slate-900">{currentUser.carryingCapacityKg || 35} kg</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 font-medium">Credential Status:</span>
                    <span className="font-bold text-emerald-600 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      NGO Verified Courier
                    </span>
                  </div>
                </div>
              ) : null}

              {/* Security Status */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-800 block">Two-Factor Dual Token Handshake</span>
                  <span className="text-[11px] text-slate-500">Secured via OTP & Dual-Token Handshake.</span>
                </div>
                <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-bold text-[10px] rounded-lg">
                  ENABLED
                </span>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end shrink-0">
              <button
                onClick={() => setShowSettingsModal(false)}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold"
              >
                Done
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL 2: FOOD SAFETY SOP & HELP (Fully Scrollable) */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col max-h-[85vh] overflow-hidden">
            
            {/* Modal Header */}
            <div className="p-5 sm:p-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center space-x-2">
                <HelpCircle className="w-5 h-5 text-emerald-600" />
                <h3 className="text-base font-bold text-slate-900">Food Safety & Operational SOP</h3>
              </div>
              <button 
                onClick={() => setShowHelpModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="p-5 sm:p-6 space-y-3.5 text-xs text-slate-700 overflow-y-auto flex-1 overscroll-contain">
              <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-100 space-y-1">
                <h5 className="font-bold text-emerald-950">1. Hot Cooked Food Handling</h5>
                <p className="text-[11px] text-emerald-800 leading-relaxed">
                  Cooked meals must be maintained above 65°C in heat-sealed aluminum containers. Transport window must not exceed 2 hours from cooking timestamp.
                </p>
              </div>

              <div className="p-3 bg-blue-50 rounded-2xl border border-blue-100 space-y-1">
                <h5 className="font-bold text-blue-950">2. Cold-Chain Perishables</h5>
                <p className="text-[11px] text-blue-800 leading-relaxed">
                  Dairy, salads, and cooked desserts requiring refrigeration (2°C - 8°C) may only be assigned to NGOs with certified cold storage and couriers with thermal insulated bags.
                </p>
              </div>

              <div className="p-3 bg-amber-50 rounded-2xl border border-amber-100 space-y-1">
                <h5 className="font-bold text-amber-950">3. Physical Handshake Protocol</h5>
                <p className="text-[11px] text-amber-800 leading-relaxed">
                  Never hand over or accept food without scanning the system QR token or entering the 6-digit confirmation PIN. This verifies custody and protects both parties from liability.
                </p>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                <h5 className="font-bold text-slate-900">Emergency Support Hotline</h5>
                <p className="text-[11px] text-slate-500">
                  Toll-Free Redistribution Dispatch Desk: <strong>1800-FOOD-AI</strong> (Available 6:00 AM - Midnight)
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end shrink-0">
              <button
                onClick={() => setShowHelpModal(false)}
                className="px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold"
              >
                Close Guidelines
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
