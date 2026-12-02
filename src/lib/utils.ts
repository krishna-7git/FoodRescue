import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { GeoLocation } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Calculate distance in kilometers using Haversine formula
export function calculateDistanceKm(loc1: GeoLocation, loc2: GeoLocation): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((loc2.lat - loc1.lat) * Math.PI) / 180;
  const dLng = ((loc2.lng - loc1.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((loc1.lat * Math.PI) / 180) *
      Math.cos((loc2.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function formatDateTime(isoString: string): string {
  try {
    const d = new Date(isoString);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + 
      ', ' + d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  } catch {
    return isoString;
  }
}

export function formatTimeOnly(isoString: string): string {
  try {
    const d = new Date(isoString);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return isoString;
  }
}

export function getTimeRemainingMinutes(deadlineIso: string): number {
  const diff = new Date(deadlineIso).getTime() - new Date().getTime();
  return Math.max(0, Math.round(diff / (1000 * 60)));
}

export function formatTimeRemaining(deadlineIso: string): { text: string; isUrgent: boolean } {
  const mins = getTimeRemainingMinutes(deadlineIso);
  if (mins <= 0) return { text: "Expired", isUrgent: true };
  if (mins < 60) return { text: `${mins}m left`, isUrgent: true };
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  return { 
    text: `${hours}h ${remMins > 0 ? `${remMins}m` : ''} left`, 
    isUrgent: hours < 2 
  };
}
