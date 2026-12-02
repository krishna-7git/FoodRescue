'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  Building2, 
  MapPin, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Users, 
  Package, 
  Search, 
  Filter, 
  ArrowLeft,
  ChevronRight,
  TrendingUp,
  Snowflake,
  Utensils
} from 'lucide-react';
import { useApp } from '@/context/AppContext';

interface CitySectorCoverage {
  sectorId: string;
  sectorName: string;
  zone: string;
  status: 'WELL_COVERED' | 'MODERATE' | 'UNDERSERVED_FOOD_DESERT';
  estimatedDailyDemand: number;
  currentFulfilledCapacity: number;
  primaryShelters: string[];
  assignedNgoIds: string[];
}

export default function CityCoveragePage() {
  const { organizations, users } = useApp();

  const [selectedFilter, setSelectedFilter] = useState<'ALL' | 'WELL_COVERED' | 'UNDERSERVED_FOOD_DESERT'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const citySectors: CitySectorCoverage[] = [
    {
      sectorId: 'sec-1',
      sectorName: 'Kavi Nagar & Raj Nagar District',
      zone: 'Ghaziabad Central / East',
      status: 'WELL_COVERED',
      estimatedDailyDemand: 160,
      currentFulfilledCapacity: 160,
      primaryShelters: ['Community Seva Kendra', 'Patel Nagar Senior Home', 'District Hospital Feeding Point'],
      assignedNgoIds: ['org-ngo-1']
    },
    {
      sectorId: 'sec-2',
      sectorName: 'Vasundhara & Indirapuram Cluster',
      zone: 'Ghaziabad West',
      status: 'WELL_COVERED',
      estimatedDailyDemand: 140,
      currentFulfilledCapacity: 140,
      primaryShelters: ['Sector 12 Relief Center', 'Vaishali Transit Camp'],
      assignedNgoIds: ['org-ngo-2']
    },
    {
      sectorId: 'sec-3',
      sectorName: 'Old Bus Stand & Railway Colony',
      zone: 'Old Ghaziabad',
      status: 'MODERATE',
      estimatedDailyDemand: 90,
      currentFulfilledCapacity: 60,
      primaryShelters: ['Near Old Bus Stand Transit Hub', 'Station Night Shelter'],
      assignedNgoIds: ['org-ngo-3']
    },
    {
      sectorId: 'sec-4',
      sectorName: 'Vijay Nagar & Crossings Republik Belt',
      zone: 'Ghaziabad South-East',
      status: 'UNDERSERVED_FOOD_DESERT',
      estimatedDailyDemand: 180,
      currentFulfilledCapacity: 45, // Deficit!
      primaryShelters: ['Sector 9 Migrant Construction Shelter', 'Bhim Nagar Slum Cluster'],
      assignedNgoIds: ['org-ngo-1'] // NGO A covers it via long transit couriers, but no local kitchen
    },
    {
      sectorId: 'sec-5',
      sectorName: 'Sahibabad Industrial Area Site 4',
      zone: 'Ghaziabad Industrial Fringe',
      status: 'UNDERSERVED_FOOD_DESERT',
      estimatedDailyDemand: 220,
      currentFulfilledCapacity: 0, // No registered NGO hub!
      primaryShelters: ['Factory Labor Night Settlement', 'Jhandapur Workers Colony'],
      assignedNgoIds: []
    },
    {
      sectorId: 'sec-6',
      sectorName: 'University Enclave & North Campus',
      zone: 'North Delhi Border',
      status: 'WELL_COVERED',
      estimatedDailyDemand: 80,
      currentFulfilledCapacity: 80,
      primaryShelters: ['University Mess Community Relief Pantry'],
      assignedNgoIds: ['org-ngo-2']
    }
  ];

  const filteredSectors = citySectors.filter(sec => {
    const matchesFilter = selectedFilter === 'ALL' || sec.status === selectedFilter;
    const matchesSearch = sec.sectorName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          sec.zone.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const totalDemand = citySectors.reduce((sum, s) => sum + s.estimatedDailyDemand, 0);
  const totalCovered = citySectors.reduce((sum, s) => sum + s.currentFulfilledCapacity, 0);
  const underservedCount = citySectors.filter(s => s.status === 'UNDERSERVED_FOOD_DESERT').length;

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Breadcrumb & Navigation */}
        <div className="flex items-center space-x-2 text-xs text-slate-500">
          <Link href="/admin" className="hover:text-slate-900 flex items-center gap-1 font-semibold">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Admin Control Panel</span>
          </Link>
          <span>/</span>
          <span className="text-slate-900 font-bold">City NGO Operational Coverage</span>
        </div>

        {/* Header Banner */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
                Administrative Intelligence
              </span>
              <span className="text-xs text-slate-400 font-medium">Ghaziabad & NCR Jurisdiction</span>
            </div>
            <h1 className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight">
              City NGO Operational Coverage & Food Desert Map
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium max-w-3xl mt-1 leading-relaxed">
              Monitors which registered NGOs cover and operate in different sectors of the city. Pinpoints underserved food deserts to direct future NGO partner recruitment and surplus rebalancing.
            </p>
          </div>

          <div className="flex sm:flex-col items-center sm:items-end justify-between shrink-0">
            <span className="text-xs font-bold text-slate-500">Coverage Ratio</span>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 font-serif">
              {Math.round((totalCovered / totalDemand) * 100)}%
            </div>
            <span className="text-[11px] text-slate-500 font-medium">
              {totalCovered} / {totalDemand} meals/day capacity
            </span>
          </div>
        </div>

        {/* City Summary Metrics Bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Monitored Sectors</span>
            <span className="text-xl font-black text-slate-900">{citySectors.length} Sectors</span>
            <span className="text-[11px] text-slate-500 font-medium block mt-0.5">Across 4 municipal zones</span>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Active NGO Hubs</span>
            <span className="text-xl font-black text-blue-600">
              {organizations.filter(o => o.type === 'NGO' || o.type === 'COMMUNITY_KITCHEN').length} Registered
            </span>
            <span className="text-[11px] text-slate-500 font-medium block mt-0.5">Verified redistribution centers</span>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Active Couriers Assigned</span>
            <span className="text-xl font-black text-amber-600">
              {users.filter(u => u.role === 'VOLUNTEER').length} Couriers
            </span>
            <span className="text-[11px] text-slate-500 font-medium block mt-0.5">Two-wheelers & delivery vans</span>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-rose-200 bg-rose-50/20 shadow-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 block">Underserved Food Deserts</span>
            <span className="text-xl font-black text-rose-600">{underservedCount} Wards</span>
            <span className="text-[11px] text-rose-700 font-bold block mt-0.5">Deficit: ~{totalDemand - totalCovered} meals/day</span>
          </div>
        </div>

        {/* Filters and Search Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200">
          <div className="flex items-center space-x-1.5 w-full sm:w-auto">
            <button
              onClick={() => setSelectedFilter('ALL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                selectedFilter === 'ALL'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All Sectors ({citySectors.length})
            </button>
            <button
              onClick={() => setSelectedFilter('WELL_COVERED')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                selectedFilter === 'WELL_COVERED'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
              }`}
            >
              Well Covered ({citySectors.filter(s => s.status === 'WELL_COVERED').length})
            </button>
            <button
              onClick={() => setSelectedFilter('UNDERSERVED_FOOD_DESERT')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                selectedFilter === 'UNDERSERVED_FOOD_DESERT'
                  ? 'bg-rose-600 text-white'
                  : 'bg-rose-50 text-rose-800 hover:bg-rose-100'
              }`}
            >
              Underserved Deserts ({underservedCount})
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Filter by sector or locality..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs font-medium focus:outline-emerald-500"
            />
          </div>
        </div>

        {/* Sector Coverage Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSectors.map((sector) => {
            const assignedNgos = organizations.filter(o => sector.assignedNgoIds.includes(o.id));
            const isDesert = sector.status === 'UNDERSERVED_FOOD_DESERT';
            const isWellCovered = sector.status === 'WELL_COVERED';

            return (
              <div 
                key={sector.sectorId}
                className={`rounded-3xl border p-6 flex flex-col justify-between shadow-xs transition ${
                  isDesert 
                    ? 'bg-white border-rose-300 ring-1 ring-rose-300/40' 
                    : isWellCovered 
                    ? 'bg-white border-slate-200 hover:border-emerald-300' 
                    : 'bg-white border-slate-200 hover:border-amber-300'
                }`}
              >
                <div>
                  
                  {/* Status Tag */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {sector.zone}
                    </span>
                    <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                      isDesert 
                        ? 'bg-rose-100 text-rose-800' 
                        : isWellCovered 
                        ? 'bg-emerald-100 text-emerald-800' 
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {isDesert ? (
                        <>
                          <AlertTriangle className="w-3 h-3 text-rose-600" />
                          <span>Underserved Food Desert</span>
                        </>
                      ) : isWellCovered ? (
                        <>
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          <span>Well Covered</span>
                        </>
                      ) : (
                        <span>Moderate Coverage</span>
                      )}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900">{sector.sectorName}</h3>

                  {/* Feeding Capacity Ratio */}
                  <div className="my-3 p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between text-xs">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">Daily Feeding Need</span>
                      <span className="font-extrabold text-slate-800">{sector.estimatedDailyDemand} meals/day</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">Fulfilled Capacity</span>
                      <span className={`font-black ${
                        isDesert ? 'text-rose-600' : isWellCovered ? 'text-emerald-600' : 'text-amber-600'
                      }`}>
                        {sector.currentFulfilledCapacity} meals/day
                      </span>
                    </div>
                  </div>

                  {/* Operating NGOs */}
                  <div className="space-y-2 mt-4">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Operating NGOs in Sector:
                    </span>

                    {assignedNgos.length === 0 ? (
                      <div className="p-3 bg-rose-50/60 rounded-xl border border-rose-200 text-xs text-rose-800 font-medium">
                        <strong>No local NGO kitchen operating here!</strong>
                        <p className="text-[11px] text-rose-700 mt-0.5">
                          High food waste & hunger vulnerability zone. Priority for new NGO partner registration.
                        </p>
                      </div>
                    ) : (
                      assignedNgos.map(ngo => (
                        <div key={ngo.id} className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                          <div className="flex items-center justify-between font-bold text-slate-900">
                            <span className="truncate">{ngo.name}</span>
                            <span className="text-[10px] font-mono text-emerald-700 font-bold">
                              {ngo.dailyMealDemand} meals
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500">
                            Cold Storage: {ngo.coldStorageCapacityLiters}L • Contact: {ngo.phone}
                          </p>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Shelters & Distribution Points */}
                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      Designated Shelters Served:
                    </span>
                    <ul className="text-xs text-slate-600 space-y-0.5">
                      {sector.primaryShelters.map((shelter, i) => (
                        <li key={i} className="flex items-center gap-1.5 font-medium">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                          <span className="truncate">{shelter}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                </div>

                {/* Footer Action */}
                {isDesert && (
                  <div className="mt-5 pt-3 border-t border-rose-100">
                    <Link
                      href="/register"
                      className="w-full py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-xs transition flex items-center justify-center gap-1"
                    >
                      <span>Onboard New NGO for this Sector</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
