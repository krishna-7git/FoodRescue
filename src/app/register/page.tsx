'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  UtensilsCrossed, 
  Building2, 
  Bike, 
  Gift, 
  Sparkles, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowRight,
  UserPlus,
  Zap,
  MapPin,
  HeartHandshake
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { UserRole, OrganizationType, VehicleType } from '@/types';

export default function RegisterPage() {
  const router = useRouter();
  const { registerOrganization, registerUser, generateDemoAccount } = useApp();

  const [activeTab, setActiveTab] = useState<UserRole>('PROVIDER');
  const [generatedSuccessMsg, setGeneratedSuccessMsg] = useState<string | null>(null);

  // Common User fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');

  // Provider Form State
  const [providerOrgName, setProviderOrgName] = useState('');
  const [fssaiLicense, setFssaiLicense] = useState('FSSAI-2024-DEL-');
  const [providerPhone, setProviderPhone] = useState('');
  const [providerAddress, setProviderAddress] = useState('');
  const [providerCityArea, setProviderCityArea] = useState('Indirapuram / Ghaziabad');
  const [coldStorage, setColdStorage] = useState(500);

  // NGO Form State
  const [ngoName, setNgoName] = useState('');
  const [ngoLicense, setNgoLicense] = useState('NGO-UP-2024-');
  const [ngoPhone, setNgoPhone] = useState('');
  const [dailyDemand, setDailyDemand] = useState(150);
  const [ngoAddress, setNgoAddress] = useState('');
  const [ngoCityArea, setNgoCityArea] = useState('Ghaziabad Central');

  // Volunteer Form State
  const [volunteerVehicle, setVolunteerVehicle] = useState<VehicleType>('SCOOTER');
  const [vehicleReg, setVehicleReg] = useState('UP-14-');
  const [carryingCapacity, setCarryingCapacity] = useState(30);

  // Supporter Form State
  const [supporterCompany, setSupporterCompany] = useState('');
  const [supporterPhone, setSupporterPhone] = useState('');

  // Consumer Org Form State
  const [consumerOrgName, setConsumerOrgName] = useState('');
  const [consumerOrgType, setConsumerOrgType] = useState('OLD_AGE_HOME');
  const [consumerMeals, setConsumerMeals] = useState(70);
  const [consumerPhone, setConsumerPhone] = useState('');
  const [consumerAddress, setConsumerAddress] = useState('');
  const [consumerCityArea, setConsumerCityArea] = useState('Ghaziabad Central');

  // 1-Click Fast Generator
  const handleQuickGenerate = (role: UserRole) => {
    const generated = generateDemoAccount(role);
    setGeneratedSuccessMsg(`Generated and logged in as ${generated.name} (${role})!`);
    setTimeout(() => {
      if (role === 'PROVIDER') router.push('/provider');
      else if (role === 'NGO') router.push('/ngo');
      else if (role === 'VOLUNTEER') router.push('/volunteer');
      else if (role === 'CONSUMER_ORG') router.push('/consumer');
      else router.push('/supporter');
    }, 900);
  };

  // Submit Manual Form
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (activeTab === 'PROVIDER') {
      const org = registerOrganization({
        name: providerOrgName || 'New Hotel Partner',
        type: 'PROVIDER',
        verificationStatus: 'VERIFIED',
        licenseNumber: fssaiLicense || 'FSSAI-2024-DEL-9912',
        contactPerson: fullName || 'Kitchen Manager',
        phone: providerPhone || '+91 98110 00000',
        location: {
          lat: 28.6400,
          lng: 77.3800,
          address: providerAddress || 'Plot 10, Commercial Zone',
          cityArea: providerCityArea
        },
        coldStorageCapacityLiters: Number(coldStorage),
        dailyMealDemand: 0,
        acceptedDietary: ['VEGETARIAN', 'NON_VEGETARIAN'],
        avatarUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=150&auto=format&fit=crop&q=80'
      });

      registerUser({
        name: fullName || 'Chef Partner',
        email: email || 'chef@hotel.com',
        role: 'PROVIDER',
        orgId: org.id
      });

      router.push('/provider');
    } else if (activeTab === 'NGO') {
      const org = registerOrganization({
        name: ngoName || 'New NGO Relief Society',
        type: 'NGO',
        verificationStatus: 'VERIFIED',
        licenseNumber: ngoLicense || 'NGO-2024-8899',
        contactPerson: fullName || 'Director',
        phone: ngoPhone || '+91 99880 00000',
        location: {
          lat: 28.6600,
          lng: 77.4400,
          address: ngoAddress || 'Community Center, Sector 4',
          cityArea: ngoCityArea
        },
        coldStorageCapacityLiters: 400,
        dailyMealDemand: Number(dailyDemand),
        acceptedDietary: ['VEGETARIAN', 'VEGAN'],
        avatarUrl: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?w=150&auto=format&fit=crop&q=80'
      });

      registerUser({
        name: fullName || 'NGO Director',
        email: email || 'contact@ngo.org',
        role: 'NGO',
        orgId: org.id
      });

      router.push('/ngo');
    } else if (activeTab === 'VOLUNTEER') {
      registerUser({
        name: fullName || 'New Courier Volunteer',
        email: email || 'volunteer@relief.net',
        role: 'VOLUNTEER',
        volunteerTier: 'INDEPENDENT_APPLICANT',
        affiliationStatus: 'INDEPENDENT',
        vehicleType: volunteerVehicle,
        vehicleNumber: vehicleReg,
        carryingCapacityKg: Number(carryingCapacity)
      });

      router.push('/volunteer');
    } else if (activeTab === 'CONSUMER_ORG') {
      const org = registerOrganization({
        name: consumerOrgName || 'New Care Shelter Home',
        type: 'SHELTER',
        verificationStatus: 'VERIFIED',
        licenseNumber: `TRUST-DL-2024-${Math.floor(1000 + Math.random() * 9000)}`,
        contactPerson: fullName || 'Shelter Incharge',
        phone: consumerPhone || '+91 98100 00000',
        location: {
          lat: 28.6680,
          lng: 77.4420,
          address: consumerAddress || 'Plot 12, Shelter Point',
          cityArea: consumerCityArea
        },
        coldStorageCapacityLiters: 80,
        dailyMealDemand: Number(consumerMeals),
        acceptedDietary: ['VEGETARIAN', 'VEGAN'],
        avatarUrl: 'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?w=150&auto=format&fit=crop&q=80'
      });

      registerUser({
        name: fullName || 'Shelter Superintendent',
        email: email || 'care@shelter.org',
        role: 'CONSUMER_ORG',
        orgId: org.id
      });

      router.push('/consumer');
    } else {
      registerUser({
        name: fullName || supporterCompany || 'Supporter Partner',
        email: email || 'partner@support.in',
        role: 'SUPPORTER'
      });

      router.push('/supporter');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mb-3">
            <UserPlus className="w-4 h-4 text-emerald-600" />
            <span>Onboarding & Test Generator</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Create or Generate an Account
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium max-w-xl mx-auto mt-1.5">
            Register your restaurant, redistribution NGO, courier profile, or use 1-click test generation to simulate real platform scenarios instantly.
          </p>
        </div>

        {/* 1-CLICK INSTANT DEMO ACCOUNT GENERATOR */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white rounded-3xl p-6 shadow-md mb-8 border border-slate-800">
          <div className="flex items-center space-x-2 mb-3">
            <Zap className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-sm uppercase tracking-wider text-amber-300">
              Instant Test Account Generator (1-Click)
            </h3>
          </div>
          <p className="text-xs text-slate-300 font-medium mb-4">
            Skip filling forms! Click any persona below to auto-generate a realistic account with valid FSSAI license numbers and log in automatically:
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            <button
              onClick={() => handleQuickGenerate('PROVIDER')}
              className="p-3 bg-white/10 hover:bg-emerald-600/80 rounded-2xl border border-white/10 text-left transition hover:scale-102"
            >
              <UtensilsCrossed className="w-5 h-5 text-emerald-400 mb-1" />
              <span className="font-bold text-xs block text-white">Generate Provider</span>
              <span className="text-[10px] text-slate-400 block">Hotel / Banquet Donor</span>
            </button>

            <button
              onClick={() => handleQuickGenerate('NGO')}
              className="p-3 bg-white/10 hover:bg-blue-600/80 rounded-2xl border border-white/10 text-left transition hover:scale-102"
            >
              <Building2 className="w-5 h-5 text-blue-400 mb-1" />
              <span className="font-bold text-xs block text-white">Generate NGO Hub</span>
              <span className="text-[10px] text-slate-400 block">Redistribution Center</span>
            </button>

            <button
              onClick={() => handleQuickGenerate('VOLUNTEER')}
              className="p-3 bg-white/10 hover:bg-amber-600/80 rounded-2xl border border-white/10 text-left transition hover:scale-102"
            >
              <Bike className="w-5 h-5 text-amber-400 mb-1" />
              <span className="font-bold text-xs block text-white">Generate Volunteer</span>
              <span className="text-[10px] text-slate-400 block">Independent Courier</span>
            </button>

            <button
              onClick={() => handleQuickGenerate('CONSUMER_ORG')}
              className="p-3 bg-white/10 hover:bg-orange-600/80 rounded-2xl border border-white/10 text-left transition hover:scale-102"
            >
              <HeartHandshake className="w-5 h-5 text-orange-400 mb-1" />
              <span className="font-bold text-xs block text-white">Generate Shelter Org</span>
              <span className="text-[10px] text-slate-400 block">Old Age Home / Refuge</span>
            </button>

            <button
              onClick={() => handleQuickGenerate('SUPPORTER')}
              className="p-3 bg-white/10 hover:bg-purple-600/80 rounded-2xl border border-white/10 text-left transition hover:scale-102"
            >
              <Gift className="w-5 h-5 text-purple-400 mb-1" />
              <span className="font-bold text-xs block text-white">Generate Supporter</span>
              <span className="text-[10px] text-slate-400 block">Logistics / Box Donor</span>
            </button>
          </div>

          {generatedSuccessMsg && (
            <div className="mt-4 p-3 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{generatedSuccessMsg} Redirecting...</span>
            </div>
          )}
        </div>

        {/* MANUAL REGISTRATION FORM */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          
          {/* Tab Selector */}
          <div className="grid grid-cols-2 sm:grid-cols-5 border-b border-slate-200 bg-slate-50">
            {[
              { role: 'PROVIDER' as UserRole, label: 'Food Provider', icon: UtensilsCrossed },
              { role: 'NGO' as UserRole, label: 'NGO Hub', icon: Building2 },
              { role: 'VOLUNTEER' as UserRole, label: 'Volunteer Courier', icon: Bike },
              { role: 'CONSUMER_ORG' as UserRole, label: 'Consumer Org', icon: HeartHandshake },
              { role: 'SUPPORTER' as UserRole, label: 'Supporter', icon: Gift }
            ].map(tab => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.role;
              return (
                <button
                  key={tab.role}
                  type="button"
                  onClick={() => setActiveTab(tab.role)}
                  className={`p-3.5 flex items-center justify-center space-x-2 text-xs font-bold transition border-b-2 ${
                    isSelected 
                      ? 'border-emerald-600 text-emerald-800 bg-white shadow-xs' 
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Form Fields */}
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-4">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Your Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vikram Rathore"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 focus:outline-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. contact@business.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-900 focus:outline-emerald-500"
                />
              </div>
            </div>

            {/* Role-Specific Fields */}
            {activeTab === 'PROVIDER' && (
              <div className="space-y-4 pt-2 border-t border-slate-100">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Establishment / Business Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Crown Plaza Banquets"
                      value={providerOrgName}
                      onChange={(e) => setProviderOrgName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">FSSAI Hygiene License Number</label>
                    <input
                      type="text"
                      required
                      value={fssaiLicense}
                      onChange={(e) => setFssaiLicense(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Kitchen Dispatch Phone</label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98765 00000"
                      value={providerPhone}
                      onChange={(e) => setProviderPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">City Locality / Sector</label>
                    <input
                      type="text"
                      value={providerCityArea}
                      onChange={(e) => setProviderCityArea(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Cold Storage (Liters)</label>
                    <input
                      type="number"
                      value={coldStorage}
                      onChange={(e) => setColdStorage(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Pickup Address / Kitchen Dock</label>
                  <input
                    type="text"
                    required
                    placeholder="Gate 2, Service Road, Indirapuram"
                    value={providerAddress}
                    onChange={(e) => setProviderAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                  />
                </div>
              </div>
            )}

            {activeTab === 'NGO' && (
              <div className="space-y-4 pt-2 border-t border-slate-100">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Registered NGO / Trust Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Jeevan Rekha Feeding Society"
                      value={ngoName}
                      onChange={(e) => setNgoName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">NGO Trust Registration ID</label>
                    <input
                      type="text"
                      required
                      value={ngoLicense}
                      onChange={(e) => setNgoLicense(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Daily Hunger / Meal Target</label>
                    <input
                      type="number"
                      required
                      value={dailyDemand}
                      onChange={(e) => setDailyDemand(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Distribution Center Locality</label>
                    <input
                      type="text"
                      value={ngoCityArea}
                      onChange={(e) => setNgoCityArea(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'VOLUNTEER' && (
              <div className="space-y-4 pt-2 border-t border-slate-100">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Transport Vehicle</label>
                    <select
                      value={volunteerVehicle}
                      onChange={(e) => setVolunteerVehicle(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                    >
                      <option value="SCOOTER">Two-Wheeler / Scooter</option>
                      <option value="BICYCLE">Bicycle</option>
                      <option value="CAR_VAN">Car / Delivery Van</option>
                      <option value="WALKING">On Foot</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Vehicle License Plate</label>
                    <input
                      type="text"
                      value={vehicleReg}
                      onChange={(e) => setVehicleReg(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Carrying Capacity (kg)</label>
                    <input
                      type="number"
                      value={carryingCapacity}
                      onChange={(e) => setCarryingCapacity(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'CONSUMER_ORG' && (
              <div className="space-y-4 pt-2 border-t border-slate-100">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Shelter / Facility Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Anand Dham Senior Citizens Home"
                      value={consumerOrgName}
                      onChange={(e) => setConsumerOrgName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Organization Type</label>
                    <select
                      value={consumerOrgType}
                      onChange={(e) => setConsumerOrgType(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                    >
                      <option value="OLD_AGE_HOME">Old Age Home & Senior Care</option>
                      <option value="NIGHT_SHELTER">Rain Basera / Night Shelter</option>
                      <option value="REFUGEE_CAMP">Refugee & Disaster Relief Camp</option>
                      <option value="ORPHANAGE">Children Orphanage & Care Home</option>
                      <option value="COMMUNITY_CARE">Community Care Shelter</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Daily Meal Requirement</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={consumerMeals}
                      onChange={(e) => setConsumerMeals(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Direct Contact Phone</label>
                    <input
                      type="text"
                      required
                      placeholder="+91 98100 00000"
                      value={consumerPhone}
                      onChange={(e) => setConsumerPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">City Locality / Area</label>
                    <input
                      type="text"
                      value={consumerCityArea}
                      onChange={(e) => setConsumerCityArea(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Facility Address</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Plot 18, Block B, Raj Nagar, Ghaziabad"
                    value={consumerAddress}
                    onChange={(e) => setConsumerAddress(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium"
                  />
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500 font-medium">
                Verified with instant FSSAI audit logging.
              </span>
              <button
                type="submit"
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/20 transition flex items-center gap-1.5"
              >
                <span>Register & Open Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </form>

        </div>

      </div>
    </div>
  );
}
