import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  Map as GoogleMap,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  AlertCircle,
  Bus,
  Car,
  ChevronDown,
  ChevronUp,
  Compass,
  Crosshair,
  ExternalLink,
  Footprints,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  Sparkles,
  X,
} from 'lucide-react';
import type { CentreCity, CentreOwnership, MentalHealthCentre } from '../types/wellness';
import {
  DEFAULT_USER_LOCATION,
  FALLBACK_HUBS,
  estimateEtaMinutes,
  formatDistance,
  formatDuration,
  haversineDistanceKm,
  inferAreaNameFromCoords,
  isQuotaError,
  sortCentresByProximity,
  type RankedCentre,
  type TravelModeKey,
  type UserLocation,
} from '../utils/geo';

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() || '';

const CITY_VIEWS: Record<'All' | CentreCity, { center: google.maps.LatLngLiteral; zoom: number }> = {
  All: { center: { lat: 19.65, lng: 75.7 }, zoom: 6 },
  Mumbai: { center: { lat: 19.086, lng: 72.885 }, zoom: 12 },
  Pune: { center: { lat: 18.5204, lng: 73.8567 }, zoom: 12 },
  Nagpur: { center: { lat: 21.1458, lng: 79.0882 }, zoom: 12 },
};

const PIN_STYLES: Record<CentreOwnership, { bg: string; border: string; badge: string; label: string }> = {
  Government: { bg: '#2E7D32', border: '#1B5E20', badge: 'bg-emerald-50 text-emerald-800 border-emerald-200', label: 'Government' },
  'Trust / NGO': { bg: '#6D28D9', border: '#4C1D95', badge: 'bg-violet-50 text-violet-800 border-violet-200', label: 'Trust / NGO' },
  Private: { bg: '#EA580C', border: '#9A3412', badge: 'bg-orange-50 text-orange-800 border-orange-200', label: 'Private' },
};

interface RouteStepInfo {
  instruction: string;
  distanceText: string;
  maneuver?: string | null;
}

interface ActiveRouteSummary {
  distanceMeters: number;
  durationMillis: number;
  steps: RouteStepInfo[];
  isEstimate: boolean;
}

type ComputeRoutesPromise = ReturnType<typeof google.maps.routes.Route.computeRoutes>;
type SearchNearbyPromise = ReturnType<typeof google.maps.places.Place.searchNearby>;

function stripHtml(input: string): string {
  return input.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function googleMapsDirectionsUrl(
  origin: { lat: number; lng: number },
  dest: MentalHealthCentre,
  mode: TravelModeKey
): string {
  const modeParam = mode === 'WALKING' ? 'walking' : mode === 'TRANSIT' ? 'transit' : 'driving';
  return `https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lng}&destination=${dest.lat},${dest.lng}&travelmode=${modeParam}`;
}

/**
 * Draws a crisp light-blue GPS accuracy circle around the live blue dot
 * using useRef so imperative SDK overlays never cause render loops.
 */
function AccuracyRing({
  lat,
  lng,
  accuracyMeters,
}: {
  lat: number;
  lng: number;
  accuracyMeters: number;
}) {
  const map = useMap();
  const circleRef = useRef<google.maps.Circle | null>(null);

  useEffect(() => {
    if (!map) return;
    if (!circleRef.current) {
      circleRef.current = new google.maps.Circle({
        map,
        center: { lat, lng },
        radius: Math.max(40, Math.min(accuracyMeters, 900)),
        fillColor: '#1A73E8',
        fillOpacity: 0.14,
        strokeColor: '#1A73E8',
        strokeOpacity: 0.35,
        strokeWeight: 1.5,
        clickable: false,
      });
    } else {
      circleRef.current.setCenter({ lat, lng });
      circleRef.current.setRadius(Math.max(40, Math.min(accuracyMeters, 900)));
      if (circleRef.current.getMap() !== map) {
        circleRef.current.setMap(map);
      }
    }
  }, [map, lat, lng, accuracyMeters]);

  useEffect(() => {
    return () => {
      circleRef.current?.setMap(null);
      circleRef.current = null;
    };
  }, []);

  return null;
}

/**
 * Uses Places API (New) Place.searchNearby to resolve a readable nearby
 * area label for GPS coordinates (avoids legacy Geocoder & CORS REST calls).
 */
function ReverseAreaResolver({
  lat,
  lng,
  source,
  centres,
  onResolved,
}: {
  lat: number;
  lng: number;
  source: UserLocation['source'];
  centres: MentalHealthCentre[];
  onResolved: (areaName: string) => void;
}) {
  const placesLib = useMapsLibrary('places');
  const lastResolvedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{ key: string; promise: SearchNearbyPromise } | null>(null);
  const onResolvedRef = useRef(onResolved);
  const centresRef = useRef(centres);

  useEffect(() => {
    onResolvedRef.current = onResolved;
    centresRef.current = centres;
  });

  useEffect(() => {
    if (source !== 'gps' || !placesLib) return;
    const key = `${lat.toFixed(4)},${lng.toFixed(4)}`;
    if (lastResolvedKeyRef.current === key) return;

    let cancelled = false;
    let activePromise: SearchNearbyPromise;

    if (inFlightRef.current?.key === key) {
      activePromise = inFlightRef.current.promise;
    } else {
      activePromise = placesLib.Place.searchNearby({
        fields: ['displayName', 'formattedAddress'],
        locationRestriction: {
          center: { lat, lng },
          radius: 750,
        },
        maxResultCount: 1,
      });
      inFlightRef.current = { key, promise: activePromise };
    }

    activePromise
      .then(({ places }) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === key) inFlightRef.current = null;
        lastResolvedKeyRef.current = key;
        const first = places?.[0];
        if (first?.formattedAddress) {
          const parts = first.formattedAddress
            .split(',')
            .map((p) => p.trim())
            .filter((p) => p && !/^\d{5,6}$/.test(p) && p.toLowerCase() !== 'india');
          const concise = parts.slice(-3, -1).join(', ') || first.displayName || '';
          if (concise) {
            onResolvedRef.current(concise);
            return;
          }
        }
        onResolvedRef.current(inferAreaNameFromCoords(lat, lng, centresRef.current));
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === key) inFlightRef.current = null;
        lastResolvedKeyRef.current = key;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        onResolvedRef.current(inferAreaNameFromCoords(lat, lng, centresRef.current));
      });

    return () => {
      cancelled = true;
    };
  }, [placesLib, lat, lng, source]);

  return null;
}

/**
 * Computes and renders crisp blue route polylines using the modern Routes API
 * (`routesLib.Route.computeRoutes`), keeping overlays strictly inside useRef.
 */
function LiveRouteRenderer({
  originLat,
  originLng,
  destLat,
  destLng,
  destName,
  travelMode,
  onRouteUpdate,
  onLoadingChange,
}: {
  originLat: number;
  originLng: number;
  destLat: number;
  destLng: number;
  destName: string;
  travelMode: TravelModeKey;
  onRouteUpdate: (summary: ActiveRouteSummary | null) => void;
  onLoadingChange: (loading: boolean) => void;
}) {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{ key: string; promise: ComputeRoutesPromise } | null>(null);
  const onRouteUpdateRef = useRef(onRouteUpdate);
  const onLoadingChangeRef = useRef(onLoadingChange);
  const destNameRef = useRef(destName);

  useEffect(() => {
    onRouteUpdateRef.current = onRouteUpdate;
    onLoadingChangeRef.current = onLoadingChange;
    destNameRef.current = destName;
  });

  useEffect(() => {
    if (!map) return;

    const requestKey = `${originLat.toFixed(5)},${originLng.toFixed(5)}->${destLat.toFixed(5)},${destLng.toFixed(5)}:${travelMode}`;
    if (lastFetchedKeyRef.current === requestKey) {
      polylinesRef.current.forEach((p) => {
        if (p.getMap() !== map) p.setMap(map);
      });
      onLoadingChangeRef.current(false);
      return;
    }

    const drawFallbackLine = () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      const directLine = new google.maps.Polyline({
        path: [
          { lat: originLat, lng: originLng },
          { lat: destLat, lng: destLng },
        ],
        geodesic: true,
        strokeColor: '#1A73E8',
        strokeOpacity: 0.9,
        strokeWeight: 5,
        icons: [
          {
            icon: { path: 'M 0,-1 0,1', strokeOpacity: 1, scale: 3 },
            offset: '0',
            repeat: '16px',
          },
        ],
        map,
      });
      polylinesRef.current = [directLine];

      const bounds = new google.maps.LatLngBounds();
      bounds.extend({ lat: originLat, lng: originLng });
      bounds.extend({ lat: destLat, lng: destLng });
      map.fitBounds(bounds, { top: 88, right: 48, bottom: 160, left: 48 });

      const distKm = haversineDistanceKm(
        { lat: originLat, lng: originLng },
        { lat: destLat, lng: destLng }
      );
      const etaMins = estimateEtaMinutes(distKm, travelMode);
      onRouteUpdateRef.current({
        distanceMeters: Math.round(distKm * 1.28 * 1000),
        durationMillis: etaMins * 60000,
        isEstimate: true,
        steps: [
          {
            instruction: `Head toward ${destNameRef.current} via main road`,
            distanceText: formatDistance(Math.round(distKm * 1.28 * 1000)),
          },
          {
            instruction: 'Open Google Maps for live turn-by-turn voice guidance',
            distanceText: 'Final arrival',
          },
        ],
      });
    };

    if (!routesLib) {
      drawFallbackLine();
      onLoadingChangeRef.current(false);
      return;
    }

    let cancelled = false;
    let activePromise: ComputeRoutesPromise;

    if (inFlightRef.current?.key === requestKey) {
      activePromise = inFlightRef.current.promise;
    } else {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;

      const request: google.maps.routes.ComputeRoutesRequest = {
        origin: { lat: originLat, lng: originLng },
        destination: { lat: destLat, lng: destLng },
        travelMode,
        fields: ['path', 'distanceMeters', 'durationMillis', 'viewport', 'legs'],
      };
      activePromise = routesLib.Route.computeRoutes(request);
      inFlightRef.current = { key: requestKey, promise: activePromise };
    }

    onLoadingChangeRef.current(true);

    activePromise
      .then(({ routes }) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) inFlightRef.current = null;
        lastFetchedKeyRef.current = requestKey;
        onLoadingChangeRef.current(false);

        const primaryRoute = routes?.[0];
        if (!primaryRoute) {
          drawFallbackLine();
          return;
        }

        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline: google.maps.Polyline) => {
          polyline.setOptions({
            strokeColor: '#1A73E8',
            strokeOpacity: 0.95,
            strokeWeight: 6,
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport, {
            top: 90,
            right: 48,
            bottom: 165,
            left: 48,
          });
        }

        const rawSteps = primaryRoute.legs?.[0]?.steps ?? [];
        const steps: RouteStepInfo[] = rawSteps
          .slice(0, 10)
          .map((step) => ({
            instruction: stripHtml(step.instructions || 'Continue along the route'),
            distanceText: step.localizedValues?.distance || formatDistance(step.distanceMeters ?? 0),
            maneuver: step.maneuver,
          }))
          .filter((s) => s.instruction.length > 0);

        onRouteUpdateRef.current({
          distanceMeters: primaryRoute.distanceMeters ?? 0,
          durationMillis: primaryRoute.durationMillis ?? 0,
          isEstimate: false,
          steps:
            steps.length > 0
              ? steps
              : [
                  {
                    instruction: `Follow the highlighted blue route to ${destNameRef.current}`,
                    distanceText: formatDistance(primaryRoute.distanceMeters ?? 0),
                  },
                ],
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) inFlightRef.current = null;
        lastFetchedKeyRef.current = requestKey;
        onLoadingChangeRef.current(false);
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        drawFallbackLine();
      });

    return () => {
      cancelled = true;
    };
  }, [map, routesLib, originLat, originLng, destLat, destLng, travelMode]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  return null;
}

/**
 * Syncs camera pan/zoom commands imperatively without locking user drag/zoom.
 */
function CameraController({
  target,
}: {
  target: { lat: number; lng: number; zoom: number; nonce: number } | null;
}) {
  const map = useMap();
  const lastNonceRef = useRef<number>(0);

  useEffect(() => {
    if (!map || !target || target.nonce === lastNonceRef.current) return;
    lastNonceRef.current = target.nonce;
    map.panTo({ lat: target.lat, lng: target.lng });
    map.setZoom(target.zoom);
  }, [map, target]);

  return null;
}

/**
 * Crisp bright-white Google-Maps-style fallback canvas displayed when an API key
 * is missing or the Google Maps JS script is blocked/quota-limited.
 */
function LightFallbackCanvas({
  userLocation,
  centres,
  selectedId,
  routeTarget,
  onSelectCentre,
}: {
  userLocation: UserLocation;
  centres: MentalHealthCentre[];
  selectedId: string;
  routeTarget: MentalHealthCentre | null;
  onSelectCentre: (id: string) => void;
}) {
  // Project lat/lng around the active user location (or city cluster) into 640x420 view
  const spanLat = 0.22;
  const spanLng = 0.3;
  const toXY = (lat: number, lng: number) => ({
    x: 320 + ((lng - userLocation.lng) / spanLng) * 560,
    y: 210 - ((lat - userLocation.lat) / spanLat) * 360,
  });

  const userPt = toXY(userLocation.lat, userLocation.lng);
  const routePt = routeTarget ? toXY(routeTarget.lat, routeTarget.lng) : null;

  const nearbyPins = centres
    .map((c) => ({ c, pt: toXY(c.lat, c.lng) }))
    .filter(({ pt }) => pt.x >= 20 && pt.x <= 620 && pt.y >= 20 && pt.y <= 400);

  return (
    <svg
      viewBox="0 0 640 420"
      className="h-full w-full select-none bg-[#F8F9FA]"
      aria-label="Clean light map centered on your active location"
    >
      {/* Clean white land background */}
      <rect width="640" height="420" fill="#F8F9FA" />

      {/* Subtle pale blue water body (west coast / creek hint) */}
      <path d="M0 0 L86 0 Q62 120 78 240 Q94 340 60 420 L0 420 Z" fill="#C9E3F9" />
      <text
        x="34"
        y="210"
        fill="#4A7A9C"
        fontSize="10"
        fontWeight="700"
        letterSpacing="2"
        transform="rotate(-90 34 210)"
      >
        WATER BODY
      </text>

      {/* Soft mint green parks */}
      <ellipse cx="265" cy="96" rx="68" ry="34" fill="#CEEAD6" />
      <ellipse cx="492" cy="306" rx="76" ry="38" fill="#CEEAD6" />
      <ellipse cx="182" cy="322" rx="44" ry="22" fill="#CEEAD6" />
      <text x="265" y="100" textAnchor="middle" fill="#1E6B3A" fontSize="9.5" fontWeight="600">
        Green Park
      </text>

      {/* Minor light-grey street grid */}
      <g stroke="#E8EAED" strokeWidth="1.5">
        <path d="M86 60 H640" />
        <path d="M86 130 H640" />
        <path d="M86 210 H640" />
        <path d="M86 290 H640" />
        <path d="M86 360 H640" />
        <path d="M160 0 V420" />
        <path d="M250 0 V420" />
        <path d="M350 0 V420" />
        <path d="M460 0 V420" />
        <path d="M560 0 V420" />
      </g>

      {/* Arterial white roads with crisp border */}
      <g fill="none" strokeLinecap="round">
        <path d="M110 20 L290 190 L590 250" stroke="#DADCE0" strokeWidth="10" />
        <path d="M110 20 L290 190 L590 250" stroke="#FFFFFF" strokeWidth="7" />
        <path d="M240 420 L315 210 L425 0" stroke="#F6C84C" strokeWidth="8" opacity="0.85" />
        <path d="M240 420 L315 210 L425 0" stroke="#FDE293" strokeWidth="5" />
        <path d="M88 180 L640 162" stroke="#D2E3FC" strokeWidth="6" />
      </g>

      {/* Crisp Google Maps blue route line */}
      {routePt && (
        <g>
          <path
            d={`M ${userPt.x} ${userPt.y} Q ${(userPt.x + routePt.x) / 2} ${Math.min(userPt.y, routePt.y) - 24} ${routePt.x} ${routePt.y}`}
            fill="none"
            stroke="#1557B0"
            strokeWidth="8"
            strokeLinecap="round"
            opacity="0.25"
          />
          <path
            d={`M ${userPt.x} ${userPt.y} Q ${(userPt.x + routePt.x) / 2} ${Math.min(userPt.y, routePt.y) - 24} ${routePt.x} ${routePt.y}`}
            fill="none"
            stroke="#1A73E8"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Nearby centre markers */}
      {nearbyPins.map(({ c, pt }) => {
        const isSelected = c.id === selectedId || c.id === routeTarget?.id;
        const pStyle = PIN_STYLES[c.ownership];
        return (
          <g
            key={c.id}
            role="button"
            tabIndex={0}
            aria-label={`${c.sno}. ${c.name}, ${c.areaLabel}`}
            onClick={() => onSelectCentre(c.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectCentre(c.id);
              }
            }}
            className="cursor-pointer focus:outline-none"
          >
            {isSelected && <circle cx={pt.x} cy={pt.y} r="19" fill="#1A73E8" fillOpacity="0.22" />}
            <circle
              cx={pt.x}
              cy={pt.y}
              r={isSelected ? 14 : 11}
              fill={isSelected ? '#1A73E8' : pStyle.bg}
              stroke="#FFFFFF"
              strokeWidth="2.5"
            />
            <text
              x={pt.x}
              y={pt.y + 3.5}
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="9.5"
              fontWeight="800"
              fontFamily="Urbanist, system-ui, sans-serif"
            >
              {c.sno}
            </text>
          </g>
        );
      })}

      {/* Live pulsing blue GPS dot + accuracy ring */}
      <g pointerEvents="none">
        <circle cx={userPt.x} cy={userPt.y} r="32" fill="#1A73E8" fillOpacity="0.14" stroke="#1A73E8" strokeOpacity="0.35" strokeWidth="1.2" />
        <circle cx={userPt.x} cy={userPt.y} r="11" fill="#1A73E8" fillOpacity="0.28" />
        <circle cx={userPt.x} cy={userPt.y} r="7.5" fill="#1A73E8" stroke="#FFFFFF" strokeWidth="2.5" />
        <rect x={userPt.x - 58} y={userPt.y - 34} width="116" height="20" rx="10" fill="#FFFFFF" stroke="#DADCE0" />
        <text
          x={userPt.x}
          y={userPt.y - 20.5}
          textAnchor="middle"
          fill="#202124"
          fontSize="9.5"
          fontWeight="700"
          fontFamily="Urbanist, system-ui, sans-serif"
        >
          {userLocation.areaName}
        </text>
      </g>
    </svg>
  );
}

export function GoogleCentresMap({
  activeCity,
  onSelectCity,
  allCentres,
  visibleCentres,
  selectedId,
  onSelectCentre,
}: {
  activeCity: 'All' | CentreCity;
  onSelectCity: (city: 'All' | CentreCity) => void;
  allCentres: MentalHealthCentre[];
  visibleCentres: MentalHealthCentre[];
  selectedId: string;
  onSelectCentre: (id: string) => void;
}) {
  const [userLocation, setUserLocation] = useState<UserLocation>(DEFAULT_USER_LOCATION);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'locating' | 'active' | 'denied'>('idle');
  const [gpsNotice, setGpsNotice] = useState<string | null>(null);
  const [travelMode, setTravelMode] = useState<TravelModeKey>('DRIVING');
  const [routeTargetId, setRouteTargetId] = useState<string | null>(null);
  const [routeSummary, setRouteSummary] = useState<ActiveRouteSummary | null>(null);
  const [routeLoading, setRouteLoading] = useState<boolean>(false);
  const [showSteps, setShowSteps] = useState<boolean>(false);
  const [sdkLoadError, setSdkLoadError] = useState<boolean>(false);
  const [cameraTarget, setCameraTarget] = useState<{
    lat: number;
    lng: number;
    zoom: number;
    nonce: number;
  } | null>(null);
  const watchIdRef = useRef<number | null>(null);
  const nonceRef = useRef<number>(1);

  const flyTo = useCallback((lat: number, lng: number, zoom: number) => {
    nonceRef.current += 1;
    setCameraTarget({ lat, lng, zoom, nonce: nonceRef.current });
  }, []);

  // Cleanup any live GPS watch on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  // Listen for quota errors so fallback UI handles gracefully
  useEffect(() => {
    const onQuota = () => setSdkLoadError(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  const handleCityTab = (city: 'All' | CentreCity) => {
    onSelectCity(city);
    const v = CITY_VIEWS[city];
    flyTo(v.center.lat, v.center.lng, v.zoom);
  };

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus('denied');
      setGpsNotice('GPS is not supported in this browser. Pick an area below instead.');
      return;
    }

    setGpsStatus('locating');
    setGpsNotice(null);

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        const quickLabel = inferAreaNameFromCoords(latitude, longitude, allCentres);
        setUserLocation({
          lat: latitude,
          lng: longitude,
          accuracy: accuracy || 50,
          areaName: quickLabel,
          source: 'gps',
        });
        setGpsStatus('active');
        setGpsNotice(null);
        flyTo(latitude, longitude, 13);

        // Gently keep live GPS marker fresh as user moves
        watchIdRef.current = navigator.geolocation.watchPosition(
          (update) => {
            setUserLocation((prev) => ({
              ...prev,
              lat: update.coords.latitude,
              lng: update.coords.longitude,
              accuracy: update.coords.accuracy || prev.accuracy,
              source: 'gps',
            }));
          },
          () => {
            // Silently ignore transient watch errors once initial fix succeeded
          },
          { enableHighAccuracy: false, maximumAge: 15000, timeout: 15000 }
        );
      },
      (err) => {
        setGpsStatus('denied');
        const msg =
          err.code === err.PERMISSION_DENIED
            ? 'Location access was denied. Showing Ghatkopar, Mumbai — switch areas below anytime.'
            : 'Unable to detect GPS right now. Pick an area below to explore nearby care centres.';
        setGpsNotice(msg);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 10000 }
    );
  };

  const handlePickHub = (hubId: string) => {
    const hub = FALLBACK_HUBS.find((h) => h.id === hubId);
    if (!hub) return;
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setUserLocation({
      lat: hub.lat,
      lng: hub.lng,
      accuracy: 65,
      areaName: hub.label,
      source: 'manual',
    });
    setGpsStatus('idle');
    setGpsNotice(null);
    flyTo(hub.lat, hub.lng, 13);
  };

  const handleAreaResolved = useCallback((areaName: string) => {
    setUserLocation((prev) => (prev.source === 'gps' ? { ...prev, areaName } : prev));
  }, []);

  const rankedNearby: RankedCentre[] = useMemo(() => {
    const pool = visibleCentres.length > 0 ? visibleCentres : allCentres;
    return sortCentresByProximity(pool, userLocation, travelMode).slice(0, 4);
  }, [visibleCentres, allCentres, userLocation, travelMode]);

  const routeTarget = useMemo(
    () => (routeTargetId ? allCentres.find((c) => c.id === routeTargetId) || null : null),
    [routeTargetId, allCentres]
  );

  const handleStartDirections = (centre: MentalHealthCentre) => {
    onSelectCentre(centre.id);
    setRouteTargetId(centre.id);
    setShowSteps(false);
    if (activeCity !== 'All' && activeCity !== centre.city) {
      onSelectCity('All');
    }
  };

  const handleClearRoute = () => {
    setRouteTargetId(null);
    setRouteSummary(null);
    setShowSteps(false);
  };

  const handleRecenter = () => {
    flyTo(userLocation.lat, userLocation.lng, 13);
  };

  const useLiveGoogleMap = Boolean(MAPS_API_KEY) && !sdkLoadError;

  return (
    <div className="space-y-4">
      {/* Top Toolbar: City Tabs & Ownership Legend (keeps outer dark theme clean) */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap gap-1.5 rounded-full bg-[#0B0B0B] p-1 border border-white/[0.08]">
          {(['All', 'Mumbai', 'Pune', 'Nagpur'] as const).map((tab) => {
            const count =
              tab === 'All'
                ? allCentres.length
                : allCentres.filter((c) => c.city === tab).length;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => handleCityTab(tab)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                  activeCity === tab
                    ? 'bg-[#FFFFFF] text-[#111827]'
                    : 'text-[#B8B8B8] hover:text-white'
                }`}
              >
                {tab === 'All' ? `All (${count})` : `${tab} (${count})`}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-[#E5E5E5]">
          {(Object.keys(PIN_STYLES) as CentreOwnership[]).map((own) => (
            <span key={own} className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full ring-2 ring-white/40"
                style={{ backgroundColor: PIN_STYLES[own].bg }}
              />
              {PIN_STYLES[own].label}
            </span>
          ))}
        </div>
      </div>

      {/* BRIGHT WHITE STANDARD GOOGLE MAPS VIEWPORT */}
      <div className="relative h-[440px] sm:h-[490px] w-full overflow-hidden rounded-[24px] bg-[#F8F9FA] shadow-[0_18px_40px_-16px_rgba(0,0,0,0.65)] border border-slate-200">
        {useLiveGoogleMap ? (
          <APIProvider
            apiKey={MAPS_API_KEY}
            language="en"
            region="IN"
            libraries={['places', 'routes']}
            onError={() => setSdkLoadError(true)}
          >
            <GoogleMap
              defaultCenter={{ lat: DEFAULT_USER_LOCATION.lat, lng: DEFAULT_USER_LOCATION.lng }}
              defaultZoom={12}
              mapId="DEMO_MAP_ID"
              colorScheme="LIGHT"
              gestureHandling="greedy"
              streetViewControl={false}
              mapTypeControl={false}
              fullscreenControl={false}
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              className="h-full w-full"
            >
              <CameraController target={cameraTarget} />

              <ReverseAreaResolver
                lat={userLocation.lat}
                lng={userLocation.lng}
                source={userLocation.source}
                centres={allCentres}
                onResolved={handleAreaResolved}
              />

              {/* Live pulsing blue GPS dot + accuracy ring */}
              <AccuracyRing
                lat={userLocation.lat}
                lng={userLocation.lng}
                accuracyMeters={userLocation.accuracy ?? 65}
              />
              <AdvancedMarker
                position={{ lat: userLocation.lat, lng: userLocation.lng }}
                title={`You are at ${userLocation.areaName}`}
                zIndex={90}
              >
                <div className="relative flex h-6 w-6 items-center justify-center">
                  <span className="absolute h-6 w-6 animate-ping rounded-full bg-[#1A73E8]/45" />
                  <span className="relative h-4 w-4 rounded-full bg-[#1A73E8] border-[2.5px] border-white shadow-md" />
                </div>
              </AdvancedMarker>

              {/* Interactive Custom Mental-Health Centre Markers */}
              {visibleCentres.map((c) => {
                const isSelected = c.id === selectedId || c.id === routeTarget?.id;
                const style = PIN_STYLES[c.ownership];
                return (
                  <AdvancedMarker
                    key={c.id}
                    position={{ lat: c.lat, lng: c.lng }}
                    title={`${c.sno}. ${c.name}`}
                    zIndex={isSelected ? 80 : 20}
                    onClick={() => onSelectCentre(c.id)}
                  >
                    <button
                      type="button"
                      aria-label={`${c.sno}. ${c.name}, ${c.areaLabel}`}
                      style={{
                        backgroundColor: isSelected ? '#1A73E8' : style.bg,
                      }}
                      className={`flex items-center justify-center rounded-full text-white font-extrabold border-2 border-white shadow-md transition cursor-pointer tabular-nums ${
                        isSelected
                          ? 'h-9 w-9 text-xs ring-4 ring-[#1A73E8]/35 scale-110'
                          : 'h-7 w-7 text-[10px] hover:scale-110'
                      }`}
                    >
                      {c.sno}
                    </button>
                  </AdvancedMarker>
                );
              })}

              {/* Turn-by-Turn Blue Route Polyline via Modern Routes API */}
              {routeTarget && (
                <LiveRouteRenderer
                  originLat={userLocation.lat}
                  originLng={userLocation.lng}
                  destLat={routeTarget.lat}
                  destLng={routeTarget.lng}
                  destName={routeTarget.name}
                  travelMode={travelMode}
                  onRouteUpdate={setRouteSummary}
                  onLoadingChange={setRouteLoading}
                />
              )}
            </GoogleMap>
          </APIProvider>
        ) : (
          <LightFallbackCanvas
            userLocation={userLocation}
            centres={visibleCentres}
            selectedId={selectedId}
            routeTarget={routeTarget}
            onSelectCentre={(id) => onSelectCentre(id)}
          />
        )}

        {/* FLOATING WHITE TOP BAR: Live Location + Use My GPS + Fallback Hub Picker */}
        <div className="pointer-events-none absolute left-3 right-3 top-3 z-20 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2">
          <div className="pointer-events-auto flex items-center gap-2 rounded-2xl bg-white/95 backdrop-blur-sm px-3 py-1.5 shadow-lg border border-slate-200 min-w-0 max-w-full">
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              {gpsStatus === 'active' && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#1A73E8] opacity-60" />
              )}
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#1A73E8]" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-slate-900 leading-tight truncate">
                {gpsStatus === 'locating'
                  ? 'Detecting GPS…'
                  : userLocation.areaName}
              </p>
              <p className="text-[10px] text-slate-500 leading-tight truncate">
                {userLocation.source === 'gps'
                  ? `Live GPS · ±${Math.round(userLocation.accuracy ?? 50)}m`
                  : userLocation.source === 'manual'
                    ? 'Selected area'
                    : 'Default area'}
              </p>
            </div>

            <select
              aria-label="Choose fallback area"
              value={FALLBACK_HUBS.find((h) => h.label === userLocation.areaName)?.id || ''}
              onChange={(e) => {
                if (e.target.value) handlePickHub(e.target.value);
              }}
              className="hidden sm:block ml-1 rounded-full bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-700 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#1A73E8] max-w-[132px]"
            >
              <option value="">Switch…</option>
              {FALLBACK_HUBS.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.label}
                </option>
              ))}
            </select>
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleUseGps}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[#1A73E8] px-3 py-1.5 text-[11px] font-bold text-white shadow-lg hover:bg-[#1557B0] transition cursor-pointer whitespace-nowrap"
            >
              {gpsStatus === 'locating' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Crosshair className="h-3.5 w-3.5" />
              )}
              Use My GPS
            </button>

            <button
              type="button"
              onClick={handleRecenter}
              aria-label="Recenter map on current location"
              title="Recenter on your location"
              className="inline-flex h-[36px] w-[36px] items-center justify-center rounded-full bg-white text-slate-700 shadow-lg border border-slate-200 hover:bg-slate-50 transition cursor-pointer"
            >
              <Compass className="h-4 w-4 text-[#1A73E8]" />
            </button>
          </div>
        </div>

        {/* GPS Permission / Offline Fallback Notice */}
        {gpsNotice && (
          <div className="absolute left-3 right-3 sm:right-auto sm:max-w-[380px] top-[72px] z-20 flex items-start gap-2 rounded-2xl bg-white/98 px-3.5 py-2.5 text-xs text-slate-700 shadow-lg border border-amber-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span className="flex-1">{gpsNotice}</span>
            <button
              type="button"
              aria-label="Dismiss location notice"
              onClick={() => setGpsNotice(null)}
              className="text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* COMPACT FLOATING WHITE ROUTE BANNER (sits above Google attribution) */}
        {routeTarget && (
          <div className="absolute bottom-7 left-3 right-3 z-20 rounded-2xl bg-white/97 backdrop-blur-sm px-3.5 py-2.5 shadow-xl border border-slate-200 text-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F0FE] px-2.5 py-0.5 text-[10px] font-bold text-[#1A73E8]">
                    <Navigation className="h-3 w-3" />
                    {routeLoading
                      ? 'Calculating…'
                      : routeSummary
                        ? `${formatDistance(routeSummary.distanceMeters)} · ${formatDuration(routeSummary.durationMillis)}${routeSummary.isEstimate ? ' est.' : ''}`
                        : 'Route active'}
                  </span>
                  <span className="text-[11px] font-bold text-slate-900 truncate">
                    #{routeTarget.sno} {routeTarget.name}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <a
                  href={googleMapsDirectionsUrl(userLocation, routeTarget, travelMode)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-[#1A73E8] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#1557B0] transition whitespace-nowrap"
                >
                  <ExternalLink className="h-3 w-3" />
                  Navigate
                </a>
                <button
                  type="button"
                  onClick={handleClearRoute}
                  aria-label="Clear active route"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1 rounded-full bg-slate-100 p-0.5 border border-slate-200">
                {(
                  [
                    { key: 'DRIVING', label: 'Drive', icon: Car },
                    { key: 'WALKING', label: 'Walk', icon: Footprints },
                    { key: 'TRANSIT', label: 'Transit', icon: Bus },
                  ] as const
                ).map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTravelMode(key)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold transition cursor-pointer ${
                      travelMode === key
                        ? 'bg-white text-[#1A73E8] shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    {label}
                  </button>
                ))}
              </div>

              {routeSummary && routeSummary.steps.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowSteps((s) => !s)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1A73E8] hover:underline cursor-pointer"
                >
                  {showSteps ? 'Hide steps' : `Turn-by-turn (${routeSummary.steps.length})`}
                  {showSteps ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Map fallback hint badge when live key isn't active */}
        {!useLiveGoogleMap && !routeTarget && (
          <div className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-slate-600 shadow border border-slate-200">
            Light preview map centered on {userLocation.areaName}
          </div>
        )}
      </div>

      {/* Mobile Area Switcher (shown cleanly below map on narrow screens) */}
      <div className="flex sm:hidden items-center justify-between gap-2 rounded-2xl bg-white px-3.5 py-2.5 text-slate-900 border border-slate-200 shadow-sm">
        <span className="text-xs font-bold text-slate-700">Switch area</span>
        <select
          aria-label="Choose area on mobile"
          value={FALLBACK_HUBS.find((h) => h.label === userLocation.areaName)?.id || ''}
          onChange={(e) => {
            if (e.target.value) handlePickHub(e.target.value);
          }}
          className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-800 border border-slate-200"
        >
          <option value="">Choose hub…</option>
          {FALLBACK_HUBS.map((h) => (
            <option key={h.id} value={h.id}>
              {h.label}
            </option>
          ))}
        </select>
      </div>

      {/* Expandable Turn-by-Turn Directions Panel (keeps blue route map 100% clear!) */}
      {routeTarget && showSteps && routeSummary && routeSummary.steps.length > 0 && (
        <div className="rounded-[22px] bg-white p-4 text-slate-900 shadow-lg border border-slate-200">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200">
            <h4 className="text-sm font-extrabold text-slate-900">
              Turn-by-Turn Directions to {routeTarget.name}
            </h4>
            <span className="text-xs font-bold text-[#1A73E8] tabular-nums whitespace-nowrap">
              {formatDistance(routeSummary.distanceMeters)} · {formatDuration(routeSummary.durationMillis)}
            </span>
          </div>
          <ol className="mt-2.5 max-h-[220px] overflow-y-auto space-y-2 pr-1">
            {routeSummary.steps.map((step, idx) => (
              <li key={`${idx}-${step.distanceText}`} className="flex items-start gap-2.5 text-xs text-slate-700">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E8F0FE] text-[10px] font-extrabold text-[#1A73E8]">
                  {idx + 1}
                </span>
                <span className="flex-1 leading-snug">{step.instruction}</span>
                <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap tabular-nums">
                  {step.distanceText}
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* CLEAN FLOATING WHITE "WHERE SHOULD I GO & WHAT TO DO NEXT?" GUIDANCE CARD */}
      <div className="rounded-[24px] bg-white p-5 text-slate-900 shadow-[0_14px_34px_-14px_rgba(0,0,0,0.55)] border border-slate-200 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#1A73E8]">
              <Sparkles className="h-3.5 w-3.5" />
              Live Nearby Guidance
            </p>
            <h3 className="text-lg font-extrabold text-slate-900">
              Where should I go &amp; what should I do next?
            </h3>
            <p className="text-xs text-slate-500">
              Closest options to <strong className="text-slate-800">{userLocation.areaName}</strong> · sorted by proximity ({travelMode.toLowerCase()})
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-full bg-slate-100 p-0.5 border border-slate-200">
            {(
              [
                { key: 'DRIVING', label: 'Drive' },
                { key: 'WALKING', label: 'Walk' },
                { key: 'TRANSIT', label: 'Transit' },
              ] as const
            ).map((m) => (
              <button
                key={m.key}
                type="button"
                onClick={() => setTravelMode(m.key)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold transition cursor-pointer ${
                  travelMode === m.key
                    ? 'bg-[#1A73E8] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {rankedNearby.map(({ centre, distanceKm, etaMinutes, reason }) => {
            const isActive = centre.id === routeTarget?.id || centre.id === selectedId;
            const style = PIN_STYLES[centre.ownership];
            return (
              <div
                key={centre.id}
                className={`flex flex-col justify-between rounded-2xl p-3.5 border transition ${
                  isActive
                    ? 'border-[#1A73E8] bg-[#F4F8FF] shadow-sm'
                    : 'border-slate-200 bg-slate-50/70 hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${style.badge}`}>
                          {centre.ownership}
                        </span>
                        <span className="text-[11px] font-bold text-[#1A73E8] tabular-nums">
                          {distanceKm.toFixed(1)} km · ~{etaMinutes} min
                        </span>
                      </div>
                      <h4 className="mt-1.5 text-sm font-extrabold text-slate-900 leading-snug">
                        #{centre.sno} {centre.name}
                      </h4>
                      <p className="text-[11px] font-medium text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="h-3 w-3 shrink-0" />
                        {centre.areaLabel}, {centre.city} · {centre.category}
                      </p>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-slate-700 leading-relaxed">{reason}</p>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleStartDirections(centre)}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-[#1A73E8] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#1557B0] transition cursor-pointer"
                  >
                    <Navigation className="h-3 w-3" />
                    Go Here
                  </button>
                  {centre.phone && (
                    <a
                      href={`tel:${centre.phone.replace(/[^+\d]/g, '')}`}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-100 transition"
                    >
                      <Phone className="h-3 w-3 text-emerald-700" />
                      Call
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
