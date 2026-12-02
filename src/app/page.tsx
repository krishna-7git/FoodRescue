'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';

export default function RootPage() {
  const router = useRouter();
  const { currentRole } = useApp();

  useEffect(() => {
    const roleRoutes: Record<string, string> = {
      PROVIDER: '/provider',
      NGO: '/ngo',
      VOLUNTEER: '/volunteer',
      SUPPORTER: '/supporter',
      ADMIN: '/admin',
      CONSUMER_ORG: '/consumer'
    };

    const target = roleRoutes[currentRole] || '/provider';
    router.replace(target);
  }, [currentRole, router]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-3"></div>
      <p className="text-xs font-bold text-slate-500">Loading your FoodRescue AI workspace...</p>
    </div>
  );
}
