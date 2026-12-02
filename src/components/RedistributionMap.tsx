'use client';

import React, { useState } from 'react';
import { 
  MapPin, 
  Navigation, 
  Building2, 
  UtensilsCrossed, 
  Bike, 
  Heart, 
  Sparkles, 
  Layers, 
  Info,
  Clock,
  ArrowRight
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Organization, FoodListing, DistributionTask } from '@/types';

export default function RedistributionMap() {
  const { organizations, listings, tasks } = useApp();
  const [selectedNode, setSelectedNode] = useState<{
    type: 'PROVIDER' | 'NGO' | 'VOLUNTEER' | 'BENEFICIARY';
    title: string;
    details: string;
    stats: string;
    address: string;
  } | null>(null);

  const [activeLayer, setActiveLayer] = useState<'ALL' | 'ACTIVE_SURPLUS' | 'DEMAND_CLUSTERS'>('ALL');

  const providers = organizations.filter(o => o.type === 'PROVIDER');
  const ngos = organizations.filter(o => o.type === 'NGO' || o.type === 'COMMUNITY_KITCHEN');
  const activeTasks = tasks.filter(t => t.status === 'IN_TRANSIT');

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col lg:flex-row">
      
      {/* Visual Simulated Map Canvas */}
      <div className="relative flex-1 min-h-[380px] bg-slate-950 p-4 sm:p-6 overflow-hidden flex flex-col justify-between">
        
        {/* Subtle Map Grid Background */}
        <div 
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage: `radial-gradient(#34d399 1px, transparent 1px), radial-gradient(#38bdf8 1px, transparent 1px)`,
            backgroundSize: `24px 24px`,
            backgroundPosition: `0 0, 12px 12px`
          }}
        />

        {/* Map Top Bar */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 bg-slate-900/80 backdrop-blur-md p-2 rounded-2xl border border-slate-800">
          <div className="flex items-center space-x-2 text-white">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-bold tracking-tight">Live Redistribution Corridor: Ghaziabad & NCR</span>
          </div>

          <div className="flex items-center space-x-1">
            <button
              onClick={() => setActiveLayer('ALL')}
              className={`px-2.5 py-1 text-[11px] rounded-lg font-medium transition ${
                activeLayer === 'ALL' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              All Entities
            </button>
            <button
              onClick={() => setActiveLayer('ACTIVE_SURPLUS')}
              className={`px-2.5 py-1 text-[11px] rounded-lg font-medium transition ${
                activeLayer === 'ACTIVE_SURPLUS' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Surplus Heatmap
            </button>
            <button
              onClick={() => setActiveLayer('DEMAND_CLUSTERS')}
              className={`px-2.5 py-1 text-[11px] rounded-lg font-medium transition ${
                activeLayer === 'DEMAND_CLUSTERS' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Demand Hubs
            </button>
          </div>
        </div>

        {/* Visual Map Nodes Graphic */}
        <div className="relative z-10 my-auto py-8 flex items-center justify-center">
          <div className="relative w-full max-w-lg h-64 border border-slate-800/80 rounded-2xl bg-slate-900/40 p-4">
            
            {/* Transit Route Connector Line */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              <defs>
                <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="50%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#f59e0b" />
                </linearGradient>
              </defs>
              <line 
                x1="22%" y1="28%" 
                x2="55%" y2="52%" 
                stroke="url(#routeGrad)" 
                strokeWidth="2.5" 
                strokeDasharray="4 4"
                className="animate-pulse"
              />
              <line 
                x1="55%" y1="52%" 
                x2="82%" y2="78%" 
                stroke="#f59e0b" 
                strokeWidth="2" 
                strokeDasharray="3 3"
              />
            </svg>

            {/* Provider Node (Grand Regency) */}
            <div 
              onClick={() => setSelectedNode({
                type: 'PROVIDER',
                title: 'The Grand Regency Hotel',
                details: '150 Vegetarian Meal Packets (Event Surplus)',
                stats: 'Deadline: In 2 hrs • FSSAI Verified',
                address: 'Raj Nagar District Center, Ghaziabad'
              })}
              className="absolute top-6 left-12 group cursor-pointer"
            >
              <div className="relative flex items-center justify-center w-11 h-11 rounded-2xl bg-emerald-500/20 border-2 border-emerald-400 text-emerald-400 group-hover:scale-110 transition shadow-lg shadow-emerald-500/30">
                <UtensilsCrossed className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-slate-950 flex items-center justify-center text-[8px] text-white font-bold">
                  !
                </span>
              </div>
              <div className="mt-1 px-2 py-0.5 rounded-md bg-slate-900/90 text-[10px] text-emerald-300 font-semibold border border-emerald-500/30 whitespace-nowrap">
                Grand Regency (150 Meals)
              </div>
            </div>

            {/* NGO Hub Node (Hope & Nourishment) */}
            <div 
              onClick={() => setSelectedNode({
                type: 'NGO',
                title: 'Hope & Nourishment Foundation (NGO A)',
                details: 'Cold Storage: 650L • Daily Demand: 160 meals',
                stats: 'Reliability: 96% • Verified Partner',
                address: 'Community Seva Kendra, Kavi Nagar'
              })}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
            >
              <div className="relative flex items-center justify-center w-13 h-13 rounded-2xl bg-blue-500/20 border-2 border-blue-400 text-blue-400 group-hover:scale-110 transition shadow-lg shadow-blue-500/30">
                <Building2 className="w-6 h-6" />
                <span className="absolute -bottom-1 -right-1 px-1.5 py-0.2 rounded-full bg-blue-500 text-[9px] text-white font-bold">
                  HUB
                </span>
              </div>
              <div className="mt-1 px-2 py-0.5 rounded-md bg-slate-900/90 text-[10px] text-blue-300 font-semibold border border-blue-500/30 whitespace-nowrap text-center">
                NGO Hub A (Kavi Nagar)
              </div>
            </div>

            {/* Active Volunteer Moving along Corridor */}
            <div 
              onClick={() => setSelectedNode({
                type: 'VOLUNTEER',
                title: 'Arjun Sharma (In-Transit)',
                details: 'Carrying 45 Meal Packets to Migrant Shelter',
                stats: 'ETA: 18 mins • Vehicle: Scooter (35kg)',
                address: 'En-route Vijay Nagar Corridor'
              })}
              className="absolute top-[38%] left-[36%] group cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center font-bold shadow-md shadow-amber-500/50 group-hover:scale-115 transition animate-bounce">
                <Bike className="w-4 h-4" />
              </div>
              <div className="mt-1 px-1.5 py-0.5 rounded bg-amber-500/20 text-[9px] text-amber-300 font-bold border border-amber-500/40 whitespace-nowrap">
                Volunteer Arjun
              </div>
            </div>

            {/* Beneficiary Dropoff Zone */}
            <div 
              onClick={() => setSelectedNode({
                type: 'BENEFICIARY',
                title: 'Migrant Workers Night Shelter',
                details: 'Target: 45 hot meals needed tonight',
                stats: 'Delivery in progress via Arjun',
                address: 'Sector 9, Vijay Nagar, Ghaziabad'
              })}
              className="absolute bottom-4 right-10 group cursor-pointer"
            >
              <div className="w-10 h-10 rounded-2xl bg-rose-500/20 border-2 border-rose-400 text-rose-400 flex items-center justify-center group-hover:scale-110 transition shadow-lg shadow-rose-500/30">
                <Heart className="w-5 h-5 fill-rose-500/30" />
              </div>
              <div className="mt-1 px-2 py-0.5 rounded-md bg-slate-900/90 text-[10px] text-rose-300 font-semibold border border-rose-500/30 whitespace-nowrap">
                Shelter (45 Beneficiaries)
              </div>
            </div>

          </div>
        </div>

        {/* Map Legend */}
        <div className="relative z-10 flex flex-wrap items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800">
          <div className="flex items-center space-x-4">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Food Provider
            </span>
            <span className="flex items-center gap-1.5 text-blue-400">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span> NGO Hub / Kitchen
            </span>
            <span className="flex items-center gap-1.5 text-amber-400">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span> Volunteer Courier
            </span>
            <span className="flex items-center gap-1.5 text-rose-400">
              <span className="w-2 h-2 rounded-full bg-rose-500"></span> Beneficiary Shelter
            </span>
          </div>
          <span className="text-slate-500 text-[10px]">Click any node to inspect telemetry</span>
        </div>

      </div>

      {/* Node Inspector Panel */}
      <div className="w-full lg:w-72 bg-slate-50 p-5 border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col justify-between">
        <div>
          <div className="flex items-center space-x-2 text-slate-900 mb-3">
            <Navigation className="w-4 h-4 text-emerald-600" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Dispatch Telemetry</h4>
          </div>

          {selectedNode ? (
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  selectedNode.type === 'PROVIDER' ? 'bg-emerald-100 text-emerald-800' :
                  selectedNode.type === 'NGO' ? 'bg-blue-100 text-blue-800' :
                  selectedNode.type === 'VOLUNTEER' ? 'bg-amber-100 text-amber-800' :
                  'bg-rose-100 text-rose-800'
                }`}>
                  {selectedNode.type}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Live</span>
              </div>

              <div>
                <h5 className="font-bold text-slate-900 text-sm">{selectedNode.title}</h5>
                <p className="text-xs text-slate-600 mt-1 font-medium">{selectedNode.details}</p>
              </div>

              <div className="text-[11px] text-slate-500 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{selectedNode.address}</span>
              </div>

              <div className="p-2 bg-slate-50 rounded-xl text-[11px] font-semibold text-slate-700 border border-slate-100">
                {selectedNode.stats}
              </div>
            </div>
          ) : (
            <div className="p-6 bg-white rounded-2xl border border-dashed border-slate-200 text-center">
              <MapPin className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-600 font-medium">Select a pin on the map to view real-time location details, ETA, and capacity.</p>
            </div>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-slate-200 text-[11px] text-slate-500 space-y-1.5">
          <div className="flex justify-between font-medium">
            <span>Average Dispatch ETA:</span>
            <span className="font-bold text-slate-800">22 mins</span>
          </div>
          <div className="flex justify-between font-medium">
            <span>Max Permissible Radius:</span>
            <span className="font-bold text-slate-800">25 km</span>
          </div>
          <div className="flex justify-between font-medium">
            <span>Cold-chain integrity:</span>
            <span className="font-bold text-emerald-600">100% compliant</span>
          </div>
        </div>

      </div>

    </div>
  );
}
