import { useState } from 'react';
import { Compass } from 'lucide-react';
import type { CentreCity, CentreOwnership, MentalHealthCentre } from '../types/wellness';

const OWNERSHIP_COLOR: Record<CentreOwnership, { pin: string; label: string }> = {
  Government: { pin: '#9BB068', label: 'Government' },
  'Trust / NGO': { pin: '#9E8FF2', label: 'Trust / NGO' },
  Private: { pin: '#FE814B', label: 'Private' },
};

function MapLabel({
  x,
  y,
  text,
  anchor = 'middle',
  bright = false,
  color,
}: {
  x: number;
  y: number;
  text: string;
  anchor?: 'start' | 'middle' | 'end';
  bright?: boolean;
  color?: string;
}) {
  const estWidth = Math.max(36, text.length * 6.1 + 12);
  const rectX = anchor === 'start' ? x - 4 : anchor === 'end' ? x - estWidth + 4 : x - estWidth / 2;
  return (
    <g pointerEvents="none">
      <rect
        x={rectX}
        y={y - 10}
        width={estWidth}
        height={16}
        rx={5}
        fill="#0A0A0A"
        fillOpacity="0.82"
        stroke="rgba(255,255,255,0.08)"
        strokeWidth="0.75"
      />
      <text
        x={x}
        y={y + 1.5}
        textAnchor={anchor}
        fill={color || (bright ? '#F2F2F2' : '#B5B5B5')}
        fontSize="10"
        fontWeight={bright ? '700' : '600'}
        fontFamily="Urbanist, system-ui, sans-serif"
      >
        {text}
      </text>
    </g>
  );
}

function MumbaiGeography() {
  return (
    <g aria-hidden="true">
      {/* Arabian Sea water */}
      <rect width="640" height="420" fill="#0A1218" />
      <text
        x="48"
        y="220"
        fill="#64829A"
        fontSize="12"
        fontWeight="700"
        letterSpacing="2.4"
        transform="rotate(-90 48 220)"
        opacity="0.65"
        fontFamily="Urbanist, system-ui, sans-serif"
      >
        ARABIAN SEA
      </text>
      <path d="M18 98 Q52 90 86 100" stroke="#1E3140" strokeWidth="1.8" fill="none" />
      <path d="M26 278 Q60 270 92 280" stroke="#1E3140" strokeWidth="1.8" fill="none" />
      <path d="M20 352 Q56 344 88 354" stroke="#1E3140" strokeWidth="1.8" fill="none" />

      {/* Mumbai Island & Suburban landmass silhouette */}
      <path
        d="M148 16 L512 16 Q526 115 486 218 Q448 286 432 342 L392 385 L344 402 L226 404 L182 388 L142 342 Q122 284 134 226 Q116 178 134 128 Q126 70 148 16 Z"
        fill="#191919"
        stroke="#303030"
        strokeWidth="2"
      />
      {/* Sanjay Gandhi National Park / Aarey green patch */}
      <ellipse cx="368" cy="108" rx="64" ry="30" fill="#253018" opacity="0.72" />
      <text
        x="368"
        y="112"
        textAnchor="middle"
        fill="#A9C174"
        fontSize="9.5"
        fontWeight="600"
        opacity="0.9"
        fontFamily="Urbanist, system-ui, sans-serif"
      >
        SGNP / Green Belt
      </text>
      {/* Powai Lake */}
      <ellipse cx="408" cy="164" rx="22" ry="11" fill="#132634" stroke="#2D4A5E" strokeWidth="1" />
      {/* Thane Creek water eastern edge */}
      <path d="M512 16 Q526 115 486 218 Q448 286 432 342 L454 420 L640 420 L640 16 Z" fill="#0A1218" />
      <path d="M512 16 Q526 115 486 218 Q448 286 432 342 L454 420" stroke="#294052" strokeWidth="1.5" fill="none" />
      <text
        x="558"
        y="214"
        textAnchor="middle"
        fill="#64829A"
        fontSize="11"
        fontWeight="600"
        opacity="0.7"
        fontFamily="Urbanist, system-ui, sans-serif"
      >
        Thane Creek
      </text>

      {/* Arterial Highways (WEH & EEH) */}
      <path d="M206 24 L228 148 L256 244 L244 338 L218 396" stroke="#343434" strokeWidth="3.5" fill="none" />
      <path d="M468 48 L434 152 L354 242 L292 325" stroke="#2E2E2E" strokeWidth="3" fill="none" strokeDasharray="6 4" />
      <path d="M174 154 L430 168" stroke="#2C2C2C" strokeWidth="2.5" fill="none" />
      {/* Bandra-Worli Sea Link hint */}
      <path d="M166 246 Q140 272 170 302" stroke="#5A768C" strokeWidth="1.8" strokeDasharray="4 3" fill="none" />

      {/* Offset District Labels — clear of pins */}
      <MapLabel x={408} y={62} text="Thane" anchor="end" bright />
      <MapLabel x={256} y={76} text="Malad" anchor="start" />
      <MapLabel x={148} y={134} text="Andheri" anchor="end" bright />
      <MapLabel x={448} y={136} text="Powai" anchor="start" bright />
      <MapLabel x={122} y={208} text="Juhu / Vile Parle" anchor="end" />
      <MapLabel x={368} y={222} text="Sion" anchor="start" bright />
      <MapLabel x={324} y={272} text="Parel" anchor="start" bright />
      <MapLabel x={126} y={292} text="Lower Parel" anchor="end" />
      <MapLabel x={346} y={326} text="Byculla" anchor="start" />
      <MapLabel x={122} y={348} text="Tardeo" anchor="end" />
      <MapLabel x={276} y={376} text="Marine Lines" anchor="start" bright />
    </g>
  );
}

function PuneGeography() {
  return (
    <g aria-hidden="true">
      <rect width="640" height="420" fill="#101010" />
      <ellipse cx="320" cy="212" rx="268" ry="170" fill="#181818" stroke="#2E2E2E" strokeWidth="2" />
      {/* Green hills (Pashan / Baner / Taljai / Katraj) */}
      <ellipse cx="144" cy="184" rx="46" ry="24" fill="#253018" opacity="0.62" />
      <ellipse cx="315" cy="340" rx="74" ry="28" fill="#253018" opacity="0.52" />
      {/* Mula & Mutha Rivers */}
      <path d="M52 152 Q188 192 310 198 Q442 198 588 172" stroke="#244257" strokeWidth="8.5" fill="none" strokeLinecap="round" opacity="0.72" />
      <path d="M118 322 Q232 246 310 198" stroke="#244257" strokeWidth="6.5" fill="none" strokeLinecap="round" opacity="0.72" />
      <text
        x="432"
        y="185"
        fill="#6D94B0"
        fontSize="9.5"
        fontWeight="600"
        fontFamily="Urbanist, system-ui, sans-serif"
      >
        Mula–Mutha River
      </text>

      {/* Major Highways */}
      <path d="M88 46 L246 142 L330 220 L315 390" stroke="#333333" strokeWidth="3.5" fill="none" />
      <path d="M55 245 L295 215 L580 265" stroke="#303030" strokeWidth="3" fill="none" strokeDasharray="6 4" />
      <path d="M350 40 L375 185 L445 340" stroke="#2D2D2D" strokeWidth="2.5" fill="none" />

      {/* Offset Neighbourhood Labels — clear of pins */}
      <MapLabel x={256} y={42} text="Pimpri-Chinchwad" anchor="start" bright />
      <MapLabel x={164} y={136} text="Aundh" anchor="end" />
      <MapLabel x={170} y={214} text="Pashan" anchor="end" />
      <MapLabel x={410} y={122} text="Yerawada" anchor="start" bright />
      <MapLabel x={488} y={160} text="Vadgaon Sheri" anchor="start" />
      <MapLabel x={342} y={248} text="Pune Station / Central" anchor="middle" bright />
      <MapLabel x={534} y={292} text="Hadapsar" anchor="middle" bright />
      <MapLabel x={108} y={302} text="Warje" anchor="end" />
      <MapLabel x={216} y={362} text="Vadgaon Bk" anchor="end" />
      <MapLabel x={442} y={346} text="Kondhwa" anchor="start" />
      <MapLabel x={326} y={370} text="Katraj" anchor="start" bright />
    </g>
  );
}

function NagpurGeography() {
  return (
    <g aria-hidden="true">
      <rect width="640" height="420" fill="#101010" />
      {/* Outer & Inner Ring Roads */}
      <circle cx="320" cy="208" r="168" fill="#181818" stroke="#323232" strokeWidth="3" />
      <circle cx="320" cy="208" r="95" fill="none" stroke="#292929" strokeWidth="1.8" strokeDasharray="6 5" />

      {/* Ambazari Lake (west) & Seminary Hills */}
      <ellipse cx="144" cy="216" rx="32" ry="20" fill="#152B3B" stroke="#2D4A5E" strokeWidth="1" />
      <text
        x="110"
        y="254"
        textAnchor="middle"
        fill="#6D94B0"
        fontSize="9.5"
        fontWeight="600"
        fontFamily="Urbanist, system-ui, sans-serif"
      >
        Ambazari Lake
      </text>
      <ellipse cx="215" cy="128" rx="38" ry="19" fill="#253018" opacity="0.62" />

      {/* Radial Arterials */}
      <path d="M320 22 V398" stroke="#303030" strokeWidth="3" />
      <path d="M62 208 H578" stroke="#303030" strokeWidth="3" />
      <path d="M135 62 L505 352" stroke="#2A2A2A" strokeWidth="2.2" />
      <path d="M510 58 L140 356" stroke="#2A2A2A" strokeWidth="2.2" />

      {/* Offset Area Labels — clear of pins */}
      <MapLabel x={344} y={48} text="Koradi Rd / Nelson Sq" anchor="start" bright />
      <MapLabel x={206} y={96} text="Sadar" anchor="end" bright />
      <MapLabel x={440} y={132} text="Central Ave / Mayo" anchor="start" />
      <MapLabel x={198} y={158} text="Ramdaspeth" anchor="end" bright />
      <MapLabel x={356} y={208} text="Dhantoli" anchor="start" bright />
      <MapLabel x={412} y={244} text="Medical Sq" anchor="start" />
      <MapLabel x={516} y={310} text="Sakkardara" anchor="middle" />
      <MapLabel x={274} y={376} text="MIHAN / AIIMS Nagpur" anchor="start" bright />
    </g>
  );
}

function MaharashtraOverviewMap({
  centres,
  onSelectCity,
}: {
  centres: MentalHealthCentre[];
  onSelectCity: (city: CentreCity) => void;
}) {
  // Spaced cleanly so cluster badges and corridor labels never overlap
  const cities: Array<{
    name: CentreCity;
    x: number;
    y: number;
    labelX: number;
    labelY: number;
    color: string;
  }> = [
    { name: 'Mumbai', x: 144, y: 192, labelX: 118, labelY: 138, color: '#FE814B' },
    { name: 'Pune', x: 242, y: 274, labelX: 300, labelY: 312, color: '#9BB068' },
    { name: 'Nagpur', x: 486, y: 134, labelX: 486, labelY: 196, color: '#9E8FF2' },
  ];

  return (
    <div className="relative aspect-[640/420] w-full overflow-hidden rounded-[24px] bg-[#0B1116] border border-[#FFFFFF]/[0.08]">
      <svg
        viewBox="0 0 640 420"
        className="h-full w-full"
        aria-label="Maharashtra map showing Mumbai, Pune, and Nagpur mental-health centre hubs"
      >
        <defs>
          <pattern id="mhGrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.035)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="640" height="420" fill="url(#mhGrid)" />

        {/* Arabian Sea */}
        <text
          x="44"
          y="272"
          fill="#5D7B93"
          fontSize="12"
          fontWeight="700"
          letterSpacing="2.2"
          transform="rotate(-78 44 272)"
          opacity="0.7"
          fontFamily="Urbanist, system-ui, sans-serif"
        >
          ARABIAN SEA
        </text>

        {/* Stylized Maharashtra State outline */}
        <path
          d="M126 118 L188 106 L252 84 L322 86 L402 96 L478 86 L552 102 L584 148 L560 202 L498 214 L468 242 L432 238 L392 268 L334 294 L274 328 L206 346 L168 378 L142 356 L138 296 L128 242 L116 184 Z"
          fill="#191919"
          stroke="#3A3A3A"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Major state corridors */}
        <path
          d="M144 192 Q192 232 242 274"
          stroke="#9BB068"
          strokeWidth="3"
          strokeDasharray="6 4"
          fill="none"
          opacity="0.8"
        />
        <path
          d="M242 274 Q364 204 486 134"
          stroke="#9E8FF2"
          strokeWidth="2.4"
          strokeDasharray="6 5"
          fill="none"
          opacity="0.65"
        />
        <path
          d="M144 192 Q314 142 486 134"
          stroke="#FE814B"
          strokeWidth="2"
          strokeDasharray="4 6"
          fill="none"
          opacity="0.55"
        />

        <text
          x="398"
          y="252"
          fill="#6B6B6B"
          fontSize="10.5"
          fontWeight="700"
          letterSpacing="3"
          fontFamily="Urbanist, system-ui, sans-serif"
        >
          MAHARASHTRA
        </text>
        <MapLabel x={316} y={142} text="Mumbai–Nagpur Corridor" color="#B8B8B8" />
        <MapLabel x={162} y={260} text="Expressway" color="#C5D49B" />

        {/* Leader lines from circles to cleanly offset labels */}
        {cities.map((city) => {
          const count = centres.filter((c) => c.city === city.name).length;
          const govCount = centres.filter((c) => c.city === city.name && c.ownership === 'Government').length;
          return (
            <g
              key={city.name}
              role="button"
              tabIndex={0}
              aria-label={`${city.name}: ${count} centres, ${govCount} government. Click to zoom in.`}
              onClick={() => onSelectCity(city.name)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectCity(city.name);
                }
              }}
              className="cursor-pointer focus:outline-none group"
            >
              <line
                x1={city.x}
                y1={city.y}
                x2={city.labelX}
                y2={city.labelY}
                stroke={city.color}
                strokeWidth="1.5"
                strokeOpacity="0.55"
              />
              {/* Soft outer ring */}
              <circle cx={city.x} cy={city.y} r={32} fill={city.color} fillOpacity="0.14" />
              <circle
                cx={city.x}
                cy={city.y}
                r={26}
                fill={city.color}
                stroke="rgba(255,255,255,0.45)"
                strokeWidth="3"
                className="transition group-hover:scale-105"
                style={{ transformOrigin: `${city.x}px ${city.y}px` }}
              />
              <text
                x={city.x}
                y={city.y + 6}
                textAnchor="middle"
                fill="#0B0B0B"
                fontSize="17"
                fontWeight="800"
                fontFamily="Urbanist, system-ui, sans-serif"
              >
                {count}
              </text>

              {/* Offset label card with zero collision */}
              <g transform={`translate(${city.labelX - 58}, ${city.labelY - 20})`}>
                <rect
                  width="116"
                  height="38"
                  rx="10"
                  fill="#0B0B0B"
                  fillOpacity="0.94"
                  stroke={city.color}
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                />
                <text
                  x="58"
                  y="16"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="12"
                  fontWeight="800"
                  fontFamily="Urbanist, system-ui, sans-serif"
                >
                  {city.name}
                </text>
                <text
                  x="58"
                  y="30"
                  textAnchor="middle"
                  fill="#B8B8B8"
                  fontSize="9.5"
                  fontWeight="600"
                  fontFamily="Urbanist, system-ui, sans-serif"
                >
                  {govCount} Govt · Click to zoom
                </text>
              </g>
            </g>
          );
        })}
      </svg>

      {/* Compass Badge */}
      <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-1 rounded-full bg-[#0B0B0B]/88 px-2.5 py-1 text-[10px] font-bold text-[#B8B8B8] border border-white/10">
        <Compass className="h-3.5 w-3.5 text-[#9BB068]" />N
      </div>
      <p className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-[#0B0B0B]/88 px-3 py-1 text-[11px] font-semibold text-[#E5E5E5] border border-white/10">
        Click any city marker to view its neighbourhood map
      </p>
    </div>
  );
}

export function MaharashtraMap({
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
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const hovered = visibleCentres.find((c) => c.id === hoveredId) || null;

  // Render non-selected pins first, selected pin last so it stays on top
  const sortedPins = [...visibleCentres].sort((a, b) =>
    a.id === selectedId ? 1 : b.id === selectedId ? -1 : 0
  );

  return (
    <div className="space-y-3">
      {/* Map Header Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2">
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
                onClick={() => onSelectCity(tab)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                  activeCity === tab
                    ? 'bg-[#9E8FF2] text-[#0B0B0B]'
                    : 'text-[#B8B8B8] hover:text-white'
                }`}
              >
                {tab === 'All' ? `Maharashtra (${count})` : `${tab} (${count})`}
              </button>
            );
          })}
        </div>

        {/* Colour Legend */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-[#B8B8B8]">
          {(Object.keys(OWNERSHIP_COLOR) as CentreOwnership[]).map((own) => (
            <span key={own} className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: OWNERSHIP_COLOR[own].pin }}
              />
              {OWNERSHIP_COLOR[own].label}
            </span>
          ))}
        </div>
      </div>

      {/* Map Viewport */}
      {activeCity === 'All' ? (
        <MaharashtraOverviewMap
          centres={visibleCentres}
          onSelectCity={(city) => onSelectCity(city)}
        />
      ) : (
        <div className="relative aspect-[640/420] w-full overflow-hidden rounded-[24px] bg-[#101010] border border-[#FFFFFF]/[0.08]">
          <svg
            viewBox="0 0 640 420"
            className="h-full w-full"
            aria-label={`${activeCity} mental-health centres neighbourhood map`}
          >
            {activeCity === 'Mumbai' ? (
              <MumbaiGeography />
            ) : activeCity === 'Pune' ? (
              <PuneGeography />
            ) : (
              <NagpurGeography />
            )}

            {/* Pins in identical viewBox space for exact alignment at every viewport size */}
            {sortedPins.map((c) => {
              const cx = (c.mapX / 100) * 640;
              const cy = (c.mapY / 100) * 420;
              const isSelected = c.id === selectedId;
              const isHovered = c.id === hoveredId;
              const fill = isSelected ? '#FFFFFF' : OWNERSHIP_COLOR[c.ownership].pin;
              const radius = isSelected ? 17 : isHovered ? 15 : 12.5;

              return (
                <g
                  key={c.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`${c.sno}. ${c.name}, ${c.areaLabel}`}
                  onClick={() => onSelectCentre(c.id)}
                  onMouseEnter={() => setHoveredId(c.id)}
                  onMouseLeave={() => setHoveredId((prev) => (prev === c.id ? null : prev))}
                  onFocus={() => setHoveredId(c.id)}
                  onBlur={() => setHoveredId((prev) => (prev === c.id ? null : prev))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectCentre(c.id);
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  {isSelected && (
                    <circle cx={cx} cy={cy} r={22} fill="#FE814B" fillOpacity="0.95" />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={radius}
                    fill={fill}
                    stroke={isSelected ? '#FFFFFF' : '#0B0B0B'}
                    strokeWidth={isSelected ? 2 : 1.5}
                  />
                  <text
                    x={cx}
                    y={cy + 3.8}
                    textAnchor="middle"
                    fill="#0B0B0B"
                    fontSize={isSelected ? '11.5' : '10'}
                    fontWeight="800"
                    fontFamily="Urbanist, system-ui, sans-serif"
                  >
                    {c.sno}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Hover Tooltip */}
          {hovered && (
            <div className="pointer-events-none absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-[340px] z-40 rounded-2xl bg-[#0B0B0B]/95 px-4 py-2.5 shadow-2xl border border-white/15">
              <p className="text-[11px] font-bold" style={{ color: OWNERSHIP_COLOR[hovered.ownership].pin }}>
                #{hovered.sno} · {hovered.ownership} · {hovered.areaLabel}
              </p>
              <p className="text-sm font-bold text-white truncate">{hovered.name}</p>
              <p className="text-xs text-[#B8B8B8] truncate">
                {hovered.category}
                {hovered.phone ? ` · ${hovered.phone}` : ''}
              </p>
            </div>
          )}

          {/* Compass & Zoom out */}
          <div className="absolute right-3 top-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectCity('All')}
              className="rounded-full bg-[#0B0B0B]/92 px-3 py-1 text-[11px] font-bold text-white border border-white/15 hover:bg-[#222222] cursor-pointer"
            >
              ← All Cities
            </button>
            <div className="flex items-center gap-1 rounded-full bg-[#0B0B0B]/88 px-2.5 py-1 text-[10px] font-bold text-[#B8B8B8] border border-white/10">
              <Compass className="h-3.5 w-3.5 text-[#9BB068]" />N
            </div>
          </div>

          {/* Caption */}
          {!hovered && (
            <p className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-[#0B0B0B]/88 px-3 py-1 text-[11px] text-[#B8B8B8] border border-white/10">
              {activeCity} schematic · Pin numbers match directory S.No
            </p>
          )}
        </div>
      )}
    </div>
  );
}
