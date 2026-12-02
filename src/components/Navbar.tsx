'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { HeartHandshake } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { UserRole } from '@/types';
import ProfileMenu from './ProfileMenu';

export default function Navbar() {
  const pathname = usePathname();
  const { currentRole } = useApp();

  const roleMeta: Record<UserRole, { title: string; badge: string; color: string; home: string }> = {
    PROVIDER: { 
      title: 'Food Provider Portal', 
      badge: 'Provider', 
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200', 
      home: '/provider' 
    },
    NGO: { 
      title: 'NGO Redistribution Hub', 
      badge: 'NGO Hub', 
      color: 'bg-blue-50 text-blue-700 border-blue-200', 
      home: '/ngo' 
    },
    VOLUNTEER: { 
      title: 'Courier & Volunteer Workspace', 
      badge: 'Courier', 
      color: 'bg-amber-50 text-amber-800 border-amber-200', 
      home: '/volunteer' 
    },
    SUPPORTER: { 
      title: 'Supporter & Logistics Portal', 
      badge: 'Supporter', 
      color: 'bg-purple-50 text-purple-700 border-purple-200', 
      home: '/supporter' 
    },
    ADMIN: { 
      title: 'Governance & Compliance Center', 
      badge: 'Admin', 
      color: 'bg-rose-50 text-rose-700 border-rose-200', 
      home: '/admin' 
    },
    CONSUMER_ORG: {
      title: 'Consumer Org & Shelter Portal',
      badge: 'Consumer Org / Shelter',
      color: 'bg-orange-50 text-orange-800 border-orange-200',
      home: '/consumer'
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

  const currentBadge = roleMeta[activeRole] || roleMeta.PROVIDER;

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Website Info */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            <Link href={currentBadge.home} className="flex items-center space-x-2.5 group">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-black tracking-tight text-slate-900 leading-none">
                  FoodRescue <span className="text-emerald-600">AI</span>
                </span>
                <span className="text-[10px] text-slate-400 font-medium hidden sm:block mt-0.5">
                  Smart Surplus Redistribution Network
                </span>
              </div>
            </Link>

            {/* Role / Workspace Indicator */}
            <div className="hidden sm:flex items-center pl-3 border-l border-slate-200">
              <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${currentBadge.color}`}>
                {currentBadge.title}
              </span>
            </div>
          </div>

          {/* Right Section: Only the Profile Navigation Button */}
          <div className="flex items-center">
            <ProfileMenu />
          </div>

        </div>
      </div>
    </header>
  );
}
