'use client';

import React, { useState } from 'react';
import { 
  Gift, 
  PlusCircle, 
  Truck, 
  Box, 
  Fuel, 
  ShoppingBag, 
  Building2, 
  CheckCircle2, 
  Sparkles,
  Heart
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { ResourcePledge } from '@/types';

export default function SupporterPage() {
  const { pledges, pledgeResource } = useApp();
  const [showPledgeModal, setShowPledgeModal] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [supporterName, setSupporterName] = useState('EcoPack Sustainable Solutions');
  const [resourceType, setResourceType] = useState<ResourcePledge['resourceType']>('PACKAGING_BOXES');
  const [quantityDesc, setQuantityDesc] = useState('500 Food-grade bagasse meal trays with lids');
  const [cityArea, setCityArea] = useState('Ghaziabad & Noida');
  const [contactNumber, setContactNumber] = useState('+91 98711 22334');

  const handlePledgeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    pledgeResource({
      supporterName,
      supporterType: 'BUSINESS',
      resourceType,
      title: title || `${quantityDesc} (${resourceType.replace('_', ' ')})`,
      quantityDescription: quantityDesc,
      cityArea,
      contactNumber
    });
    setShowPledgeModal(false);
    setTitle('');
  };

  const resourceIcons: Record<ResourcePledge['resourceType'], any> = {
    VEHICLE_LOGISTICS: Truck,
    PACKAGING_BOXES: Box,
    COLD_STORAGE: Building2,
    DRY_GROCERIES: ShoppingBag,
    FUEL_SUPPORT: Fuel
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Banner */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start space-x-4">
            <div className="p-3 bg-purple-100 text-purple-700 rounded-2xl">
              <Gift className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-xl font-bold text-slate-900">Resource & Logistics Support Network</h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-800">
                  Supporter Network
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Empower food rescue hubs by donating transport vehicles, packaging materials, or dry groceries.
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowPledgeModal(true)}
            className="flex items-center space-x-2 px-5 py-2.5 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs shadow-md shadow-purple-600/20 transition hover:scale-102"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Pledge Supplies or Transport</span>
          </button>
        </div>

        {/* Pledges List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Active Community Resource Contributions</h3>
              <p className="text-xs text-slate-500 font-medium">
                Verified redistribution NGOs claim these resources to package and transport hot food.
              </p>
            </div>
            <span className="text-xs font-semibold px-3 py-1 bg-slate-200/80 rounded-full text-slate-700">
              {pledges.length} Pledges
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pledges.map((pledge) => {
              const Icon = resourceIcons[pledge.resourceType] || Gift;

              return (
                <div 
                  key={pledge.id}
                  className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between hover:border-purple-300 transition"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 flex items-center gap-1">
                        <Icon className="w-3.5 h-3.5" />
                        {pledge.resourceType.replace('_', ' ')}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        pledge.status === 'AVAILABLE' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {pledge.status === 'AVAILABLE' ? 'Available to Claim' : 'Claimed by NGO'}
                      </span>
                    </div>

                    <h4 className="font-bold text-slate-900 text-base">{pledge.title}</h4>
                    <p className="text-xs text-slate-600 font-medium mt-1">
                      {pledge.quantityDescription}
                    </p>

                    <div className="mt-3 p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs text-slate-600 space-y-1">
                      <div>
                        <strong className="text-slate-800">Donor:</strong> {pledge.supporterName} ({pledge.supporterType})
                      </div>
                      <div>
                        <strong className="text-slate-800">Coverage Area:</strong> {pledge.cityArea}
                      </div>
                      {pledge.claimedByNgoName && (
                        <div className="text-blue-700 font-semibold flex items-center gap-1 mt-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                          <span>Mobilized by: {pledge.claimedByNgoName}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between text-xs text-slate-500 font-medium">
                    <span>Direct Helpline: {pledge.contactNumber}</span>
                    <span className="text-purple-600 font-bold flex items-center gap-1">
                      <Heart className="w-3.5 h-3.5 fill-purple-600" />
                      Community Backed
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </main>

      {/* Modal: Pledge Resources */}
      {showPledgeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 border border-slate-200">
            <h3 className="text-base font-bold text-slate-900">Pledge Community Resources</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Support the redistribution network with material or transport aid.
            </p>

            <form onSubmit={handlePledgeSubmit} className="my-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Your Name / Business</label>
                <input
                  type="text"
                  required
                  value={supporterName}
                  onChange={(e) => setSupporterName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Resource Category</label>
                <select
                  value={resourceType}
                  onChange={(e) => setResourceType(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                >
                  <option value="PACKAGING_BOXES">Packaging Boxes / Trays</option>
                  <option value="VEHICLE_LOGISTICS">Transport Vehicle / Driver</option>
                  <option value="COLD_STORAGE">Cold Storage / Thermal Bags</option>
                  <option value="DRY_GROCERIES">Dry Groceries / Grains</option>
                  <option value="FUEL_SUPPORT">Fuel Allowance Vouchers</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Title / Short Summary</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 500 Biodegradable Meal Containers"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Quantity / Details</label>
                <input
                  type="text"
                  value={quantityDesc}
                  onChange={(e) => setQuantityDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Operating City / Area</label>
                <input
                  type="text"
                  value={cityArea}
                  onChange={(e) => setCityArea(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPledgeModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-semibold shadow-xs"
                >
                  Publish Resource Pledge
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
