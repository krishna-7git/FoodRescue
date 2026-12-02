'use client';

import React from 'react';
import { Utensils, Scale, CloudRain, Users, Award, TrendingUp } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export default function ImpactStats() {
  const { impact } = useApp();

  const metrics = [
    {
      label: 'Meals Rescued',
      value: impact.totalMealsRescued.toLocaleString(),
      subtext: '+320 meals today',
      icon: Utensils,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
      borderColor: 'border-emerald-200'
    },
    {
      label: 'Food Diverted',
      value: `${(impact.totalKgDiverted / 1000).toFixed(1)} Tonnes`,
      subtext: `${impact.totalKgDiverted.toLocaleString()} kg total`,
      icon: Scale,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200'
    },
    {
      label: 'CO₂e Prevented',
      value: `${(impact.totalCo2AvertedKg / 1000).toFixed(1)} Tons`,
      subtext: 'Methane emission offset',
      icon: CloudRain,
      color: 'text-teal-600',
      bgColor: 'bg-teal-50',
      borderColor: 'border-teal-200'
    },
    {
      label: 'Network Nodes',
      value: impact.activeOrganizations.toString(),
      subtext: `${impact.verifiedVolunteers} verified couriers`,
      icon: Users,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200'
    },
    {
      label: 'Handoff Fidelity',
      value: `${impact.successfulHandoffsRate}%`,
      subtext: 'QR verified chain of custody',
      icon: Award,
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200'
    }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4 my-6">
      {metrics.map((m, idx) => {
        const Icon = m.icon;
        return (
          <div 
            key={idx}
            className={`p-4 rounded-2xl bg-white border ${m.borderColor} shadow-xs hover:shadow-md transition-all group`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-500">{m.label}</span>
              <div className={`p-2 rounded-xl ${m.bgColor} ${m.color} group-hover:scale-110 transition-transform`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {m.value}
            </div>
            <p className="text-[11px] text-slate-500 font-medium mt-1 truncate">
              {m.subtext}
            </p>
          </div>
        );
      })}
    </div>
  );
}
