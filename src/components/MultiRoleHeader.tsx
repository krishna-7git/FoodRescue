'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  UtensilsCrossed, 
  Building2, 
  Bike, 
  Gift, 
  ShieldCheck, 
  Sparkles,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  HeartHandshake
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { UserRole } from '@/types';

export default function MultiRoleHeader() {
  const pathname = usePathname();
  const { currentRole, setCurrentRole, currentUser, organizations } = useApp();

  const userOrg = organizations.find(o => o.id === currentUser.orgId);

  const roleMeta: Record<UserRole, { 
    title: string; 
    subtitle: string; 
    icon: any; 
    badgeColor: string; 
    path: string;
    description: string;
  }> = {
    PROVIDER: {
      title: "Food Provider Portal",
      subtitle: userOrg ? `${userOrg.name} (${userOrg.location.cityArea})` : "Surplus Donating Business",
      icon: UtensilsCrossed,
      badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-300",
      path: "/provider",
      description: "List surplus cooked meals or raw groceries early. The AI engine pairs you with nearby verified NGOs based on demand urgency."
    },
    NGO: {
      title: "NGO & Redistribution Operations Hub",
      subtitle: userOrg ? `${userOrg.name} (${userOrg.location.cityArea})` : "Verified Redistribution Partner",
      icon: Building2,
      badgeColor: "bg-blue-100 text-blue-800 border-blue-300",
      path: "/ngo",
      description: "Manage incoming surplus claims, maintain storage inventory, prepare meals from donated ingredients, and dispatch volunteers."
    },
    VOLUNTEER: {
      title: "Volunteer & Last-Mile Distributor",
      subtitle: `${currentUser.name} • ${currentUser.vehicleType || 'Scooter'} (${currentUser.carryingCapacityKg || 25}kg capacity)`,
      icon: Bike,
      badgeColor: "bg-amber-100 text-amber-800 border-amber-300",
      path: "/volunteer",
      description: "Accept delivery tasks, navigate to pickup & dropoff sites, and scan QR tokens for verified chain-of-custody delivery."
    },
    SUPPORTER: {
      title: "Supporter & Resource Portal",
      subtitle: "Pledge transport vehicles, cold boxes, packaging & logistics support",
      icon: Gift,
      badgeColor: "bg-purple-100 text-purple-800 border-purple-300",
      path: "/supporter",
      description: "Support redistribution hubs without handling food directly by donating transport runs, packaging boxes, and fuel allowances."
    },
    ADMIN: {
      title: "System Supervision & Governance",
      subtitle: "Platform Administrator Control Panel",
      icon: ShieldCheck,
      badgeColor: "bg-rose-100 text-rose-800 border-rose-300",
      path: "/admin",
      description: "Review KYC licenses for providers & NGOs, arbitrate disputes, monitor food-safety alerts, and manage AI threshold parameters."
    },
    CONSUMER_ORG: {
      title: "Consumer Org & Shelter Portal",
      subtitle: userOrg ? `${userOrg.name} (${userOrg.location.cityArea})` : "Old Age Home, Shelter & Refuge Camp",
      icon: HeartHandshake,
      badgeColor: "bg-orange-100 text-orange-800 border-orange-300",
      path: "/consumer",
      description: "List daily meal requirements for old age homes, shelters, and care homes. Track inbound deliveries dispatched by nearby NGOs and mark them as received upon arrival."
    }
  };

  const activeRole: UserRole = React.useMemo(() => {
    if (pathname?.startsWith('/consumer')) return 'CONSUMER_ORG';
    if (pathname?.startsWith('/ngo')) return 'NGO';
    if (pathname?.startsWith('/provider')) return 'PROVIDER';
    if (pathname?.startsWith('/volunteer')) return 'VOLUNTEER';
    if (pathname?.startsWith('/supporter')) return 'SUPPORTER';
    if (pathname?.startsWith('/admin')) return 'ADMIN';
    return currentRole;
  }, [pathname, currentRole]);

  // Sync context role if mismatched
  React.useEffect(() => {
    if (activeRole !== currentRole) {
      setCurrentRole(activeRole);
    }
  }, [activeRole, currentRole, setCurrentRole]);

  const formatRoleLabel = (role: UserRole) => {
    switch (role) {
      case 'PROVIDER': return 'Provider';
      case 'NGO': return 'NGO';
      case 'VOLUNTEER': return 'Volunteer';
      case 'SUPPORTER': return 'Supporter';
      case 'ADMIN': return 'Admin';
      case 'CONSUMER_ORG': return 'Consumer Org';
    }
  };

  const meta = roleMeta[activeRole] || roleMeta.PROVIDER;
  const Icon = meta.icon;

  return (
    <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white border-b border-slate-700 py-6 px-4 sm:px-6 lg:px-8 mb-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Active Persona Info */}
          <div className="flex items-start space-x-4">
            <div className="p-3 bg-white/10 rounded-2xl border border-white/10 backdrop-blur-sm shadow-inner text-emerald-400">
              <Icon className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight">{meta.title}</h1>
                <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${meta.badgeColor} bg-white text-slate-800`}>
                  Active Persona
                </span>
              </div>
              <p className="text-sm text-slate-300 font-medium mt-0.5">{meta.subtitle}</p>
              <p className="text-xs text-slate-400 max-w-2xl mt-1.5 leading-relaxed">{meta.description}</p>
            </div>
          </div>

          {/* Quick Switcher Buttons */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 bg-white/5 p-2 rounded-xl border border-white/10">
            <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold px-2">
              Switch Persona:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(roleMeta) as UserRole[]).map((role) => {
                const item = roleMeta[role];
                const ItemIcon = item.icon;
                const isSelected = activeRole === role;
                return (
                  <Link
                    key={role}
                    href={item.path}
                    onClick={() => setCurrentRole(role)}
                    className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      isSelected
                        ? 'bg-emerald-500 text-white shadow-sm font-bold'
                        : 'bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white'
                    }`}
                  >
                    <ItemIcon className="w-3.5 h-3.5" />
                    <span>{formatRoleLabel(role)}</span>
                  </Link>
                );
              })}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
