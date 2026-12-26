import type { MentalHealthCentre } from '../types/wellness';

export type TravelModeKey = 'DRIVING' | 'WALKING' | 'TRANSIT';

export interface UserLocation {
  lat: number;
  lng: number;
  accuracy?: number;
  areaName: string;
  source: 'gps' | 'fallback' | 'manual';
}

export interface FallbackHub {
  id: string;
  label: string;
  lat: number;
  lng: number;
}

export const FALLBACK_HUBS: FallbackHub[] = [
  { id: 'ghatkopar', label: 'Ghatkopar, Mumbai', lat: 19.086, lng: 72.9081 },
  { id: 'parel', label: 'Parel, Mumbai', lat: 18.9986, lng: 72.8424 },
  { id: 'andheri', label: 'Andheri West, Mumbai', lat: 19.1364, lng: 72.8296 },
  { id: 'pune-central', label: 'Yerawada, Pune', lat: 18.5529, lng: 73.8797 },
  { id: 'nagpur-sadar', label: 'Sadar, Nagpur', lat: 21.1618, lng: 79.0764 },
];

export const DEFAULT_USER_LOCATION: UserLocation = {
  lat: 19.086,
  lng: 72.9081,
  accuracy: 65,
  areaName: 'Ghatkopar, Mumbai',
  source: 'fallback',
};

export interface RankedCentre {
  centre: MentalHealthCentre;
  distanceKm: number;
  etaMinutes: number;
  reason: string;
}

export function haversineDistanceKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

/**
 * Estimates travel ETA in minutes for initial proximity sorting or when
 * live route data is still loading. Accounts for typical urban road detour.
 */
export function estimateEtaMinutes(distanceKm: number, mode: TravelModeKey): number {
  const roadKm = Math.max(0.1, distanceKm * 1.28);
  const speedKmh = mode === 'WALKING' ? 4.8 : mode === 'TRANSIT' ? 20 : 24;
  const mins = Math.round((roadKm / speedKmh) * 60);
  return Math.max(1, mode === 'TRANSIT' ? mins + 5 : mins);
}

export function formatDistance(meters: number): string {
  if (!Number.isFinite(meters) || meters < 0) return '—';
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

export function formatDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return '—';
  const totalMins = Math.max(1, Math.round(ms / 60000));
  if (totalMins < 60) return `${totalMins} min`;
  const hrs = Math.floor(totalMins / 60);
  const rem = totalMins % 60;
  return rem > 0 ? `${hrs} hr ${rem} min` : `${hrs} hr`;
}

export function buildGuidanceReason(
  centre: MentalHealthCentre,
  distanceKm: number
): string {
  const nearbyTag = distanceKm <= 5 ? 'Right nearby' : distanceKm <= 12 ? 'Short ride' : 'Regional option';
  if (centre.ownership === 'Government') {
    if (centre.category === 'Hospital psychiatry dept') {
      return `${nearbyTag} · Low-cost public hospital OPD — bring student ID & visit morning hours.`;
    }
    return `${nearbyTag} · Public mental-health institute offering affordable psychiatric care.`;
  }
  if (centre.ownership === 'Trust / NGO') {
    return `${nearbyTag} · Trust/NGO support centre — good for subsidised therapy & counselling.`;
  }
  if (centre.category === 'Counselling / therapy centre') {
    return `${nearbyTag} · Private counselling centre — call ahead to book a quiet student session.`;
  }
  if (centre.category === 'Rehab / de-addiction') {
    return `${nearbyTag} · Structured recovery & inpatient mental-health support — verify availability.`;
  }
  return `${nearbyTag} · ${centre.category} — confirm appointment slot by phone before heading out.`;
}

export function sortCentresByProximity(
  centres: MentalHealthCentre[],
  origin: { lat: number; lng: number },
  mode: TravelModeKey
): RankedCentre[] {
  return centres
    .map((centre) => {
      const distanceKm = haversineDistanceKm(origin, { lat: centre.lat, lng: centre.lng });
      return {
        centre,
        distanceKm,
        etaMinutes: estimateEtaMinutes(distanceKm, mode),
        reason: buildGuidanceReason(centre, distanceKm),
      };
    })
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

/**
 * Resolves a readable area name when live place lookup is unavailable.
 */
export function inferAreaNameFromCoords(
  lat: number,
  lng: number,
  centres: MentalHealthCentre[]
): string {
  const nearestHub = [...FALLBACK_HUBS]
    .map((hub) => ({ hub, d: haversineDistanceKm({ lat, lng }, hub) }))
    .sort((a, b) => a.d - b.d)[0];
  if (nearestHub && nearestHub.d <= 5) {
    return nearestHub.hub.label;
  }
  const nearestCentre = [...centres]
    .map((c) => ({ c, d: haversineDistanceKm({ lat, lng }, { lat: c.lat, lng: c.lng }) }))
    .sort((a, b) => a.d - b.d)[0];
  if (nearestCentre && nearestCentre.d <= 15) {
    return `${nearestCentre.c.areaLabel}, ${nearestCentre.c.city}`;
  }
  if (nearestCentre && nearestCentre.d <= 45) {
    return `${nearestCentre.c.city} Region, Maharashtra`;
  }
  return `${lat.toFixed(3)}°N, ${lng.toFixed(3)}°E`;
}

export function isQuotaError(err: unknown): boolean {
  const msg = String(
    err && typeof err === 'object' && 'message' in err
      ? (err as { message?: unknown }).message
      : err ?? ''
  );
  return (
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('OverQuotaMapError') ||
    msg.includes('QuotaExceededError')
  );
}
