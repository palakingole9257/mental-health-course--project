import { useMemo, useState } from 'react';
import {
  Search,
  MapPin,
  Phone,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
  Download,
  LayoutGrid,
  Table2,
  Navigation,
} from 'lucide-react';
import type { CentreCity, MentalHealthCentre, PageId } from '../types/wellness';
import { TELE_MANAS_INFO } from '../data/centresData';
import { GoogleCentresMap } from '../components/GoogleCentresMap';
import { CircularBackButton, CurvedHeroHeader, StatusBanner, WarmCard } from '../components/UiPrimitives';
import { filterCentres } from '../utils/wellness';

const CATEGORIES = [
  'All',
  'Mental hospital',
  'Hospital psychiatry dept',
  'Rehab / de-addiction',
  'Psychiatry clinic',
  'Counselling / therapy centre',
];

const OWNERSHIP_OPTIONS = ['All', 'Government', 'Trust / NGO', 'Private'];

export function CentresPage({
  centres,
  onNavigate,
}: {
  centres: MentalHealthCentre[];
  onNavigate: (page: PageId) => void;
}) {
  const [query, setQuery] = useState('');
  const [city, setCity] = useState<'All' | CentreCity>('All');
  const [category, setCategory] = useState('All');
  const [ownership, setOwnership] = useState('All');
  const [hasPhoneOnly, setHasPhoneOnly] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'table'>('list');
  const [selectedId, setSelectedId] = useState<string>(centres[0]?.id || '');

  const visible = useMemo(
    () => filterCentres(centres, query, category, city, ownership, hasPhoneOnly),
    [centres, query, category, city, ownership, hasPhoneOnly]
  );

  const selected = visible.find((c) => c.id === selectedId) || visible[0] || null;

  const summaryCounts = useMemo(() => {
    const mumbai = centres.filter((c) => c.city === 'Mumbai').length;
    const pune = centres.filter((c) => c.city === 'Pune').length;
    const nagpur = centres.filter((c) => c.city === 'Nagpur').length;
    const withPhone = centres.filter((c) => Boolean(c.phone)).length;
    return { total: centres.length, mumbai, pune, nagpur, withPhone };
  }, [centres]);

  const handleExportCsv = () => {
    const header = 'S.No,Name,City,Category,Ownership,Address,PIN,Phone,Verification,Source URL';
    const esc = (v?: string | number) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = visible.map((c) =>
      [c.sno, c.name, c.city, c.category, c.ownership, c.address, c.pin, c.phone, c.verification, c.sourceUrl]
        .map(esc)
        .join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mental-health-centres-${city.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const verificationBadge = (v: MentalHealthCentre['verification']) => {
    if (v === 'Official / institute page' || v === 'Own website') {
      return { cls: 'bg-[#37431F] text-[#DCE7B9]', icon: ShieldCheck };
    }
    return { cls: 'bg-[#543F06] text-[#FFE082]', icon: AlertCircle };
  };

  const ownershipColor = (o: MentalHealthCentre['ownership']) => {
    if (o === 'Government') return 'text-[#C5D49B]';
    if (o === 'Trust / NGO') return 'text-[#BDB2F7]';
    return 'text-[#FFA57D]';
  };

  const googleMapsUrl = (c: MentalHealthCentre) =>
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${c.name}, ${c.address}, ${c.city}${c.pin ? ` ${c.pin}` : ''}, Maharashtra`
    )}`;

  return (
    <div className="space-y-6">
      <CurvedHeroHeader tone="purple">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <CircularBackButton onClick={() => onNavigate('dashboard')} label="Back to dashboard" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#FFFFFF]">
                Mental-Health Centre Locator
              </h1>
              <p className="text-sm text-[#EDE8FF]">
                {summaryCounts.total} centres across Mumbai ({summaryCounts.mumbai}), Pune (
                {summaryCounts.pune}), and Nagpur ({summaryCounts.nagpur})
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <a
              href={`tel:${TELE_MANAS_INFO.helpline}`}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#FFFFFF] px-4 py-2 text-xs font-extrabold text-[#0B0B0B] hover:bg-[#E5E5E5] transition whitespace-nowrap"
            >
              <Phone className="h-3.5 w-3.5" />
              Tele-MANAS {TELE_MANAS_INFO.helpline}
            </a>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#0B0B0B]/35 px-4 py-2 text-xs font-bold text-[#FFFFFF] hover:bg-[#0B0B0B]/55 transition cursor-pointer whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </div>
        </div>
      </CurvedHeroHeader>

      {/* Summary KPI Strip matching PDF page 9 */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: 'Total Centres', value: summaryCounts.total, accent: 'text-[#FFFFFF]', target: 'All' as const },
          { label: 'Mumbai', value: summaryCounts.mumbai, accent: 'text-[#FFA57D]', target: 'Mumbai' as const },
          { label: 'Pune', value: summaryCounts.pune, accent: 'text-[#C5D49B]', target: 'Pune' as const },
          { label: 'Nagpur', value: summaryCounts.nagpur, accent: 'text-[#BDB2F7]', target: 'Nagpur' as const },
          { label: 'With Phone', value: summaryCounts.withPhone, accent: 'text-[#FFE082]', target: null },
        ].map((stat) => (
          <button
            key={stat.label}
            type="button"
            onClick={() => {
              if (stat.target) {
                setCity(stat.target);
                setHasPhoneOnly(false);
              } else {
                setHasPhoneOnly((v) => !v);
              }
            }}
            className={`rounded-[22px] bg-[#161616] px-4 py-3 text-left border transition cursor-pointer ${
              stat.target === city && !hasPhoneOnly
                ? 'border-[#9E8FF2]'
                : stat.target === null && hasPhoneOnly
                  ? 'border-[#FFCE54]'
                  : 'border-[#FFFFFF]/[0.06] hover:bg-[#1D1D1D]'
            }`}
          >
            <p className="text-[11px] font-semibold text-[#8E8E8E]">{stat.label}</p>
            <p className={`mt-0.5 text-2xl font-extrabold tabular-nums ${stat.accent}`}>
              {stat.value}
            </p>
          </button>
        ))}
      </div>

      {/* Search & Filters */}
      <WarmCard className="space-y-3.5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E8E8E]" />
            <input
              type="search"
              aria-label="Search mental-health centres by name, area, PIN, or phone"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, area (e.g. Parel, Katraj, Sadar), PIN code, or phone..."
              className="w-full rounded-full border border-[#333333] bg-[#0B0B0B] py-3 pl-11 pr-4 text-sm text-[#FFFFFF] placeholder-[#686868] focus:border-[#9E8FF2] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by ownership"
              value={ownership}
              onChange={(e) => setOwnership(e.target.value)}
              className="min-h-[44px] rounded-full border border-[#333333] bg-[#0B0B0B] px-4 text-xs font-bold text-[#FFFFFF] focus:border-[#9E8FF2] focus:outline-none"
            >
              {OWNERSHIP_OPTIONS.map((o) => (
                <option key={o} value={o}>
                  {o === 'All' ? 'All Ownership' : o}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setHasPhoneOnly((v) => !v)}
              aria-pressed={hasPhoneOnly}
              className={`min-h-[44px] rounded-full px-4 py-2 text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                hasPhoneOnly
                  ? 'bg-[#9BB068] text-[#0B0B0B]'
                  : 'bg-[#0B0B0B] text-[#E5E5E5] border border-[#333333]'
              }`}
            >
              {hasPhoneOnly ? 'Has Phone ✓' : 'With Phone Only'}
            </button>

            <div className="flex rounded-full bg-[#0B0B0B] p-1 border border-[#333333]">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="Map and list view"
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold cursor-pointer ${
                  viewMode === 'list' ? 'bg-[#9E8FF2] text-[#0B0B0B]' : 'text-[#B8B8B8]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Map
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-label="Spreadsheet table view"
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold cursor-pointer ${
                  viewMode === 'table' ? 'bg-[#9E8FF2] text-[#0B0B0B]' : 'text-[#B8B8B8]'
                }`}
              >
                <Table2 className="h-3.5 w-3.5" />
                Table
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                category === cat
                  ? 'bg-[#9BB068] text-[#0B0B0B]'
                  : 'bg-[#0B0B0B] text-[#B8B8B8] hover:bg-[#222222]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </WarmCard>

      {viewMode === 'list' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* Interactive Map + Selected Centre Detail */}
          <WarmCard className="lg:col-span-7 space-y-5">
            <GoogleCentresMap
              activeCity={city}
              onSelectCity={(nextCity) => setCity(nextCity)}
              allCentres={centres}
              visibleCentres={visible}
              selectedId={selected?.id || ''}
              onSelectCentre={(id) => setSelectedId(id)}
            />

            {selected && (
              <div className="rounded-[24px] bg-[#0B0B0B] p-5 border border-[#FFFFFF]/[0.08] space-y-3">
                {(() => {
                  const badge = verificationBadge(selected.verification);
                  const VerIcon = badge.icon;
                  return (
                    <>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#B8B8B8]">
                            #{selected.sno} ·{' '}
                            <span className={ownershipColor(selected.ownership)}>
                              {selected.ownership}
                            </span>{' '}
                            · {selected.city} · {selected.category}
                          </p>
                          <h3 className="mt-1 text-xl font-extrabold text-[#FFFFFF]">
                            {selected.name}
                          </h3>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold shrink-0 ${badge.cls}`}
                        >
                          <VerIcon className="h-3.5 w-3.5" />
                          {selected.verification}
                        </span>
                      </div>

                      <div className="flex flex-col gap-1.5 text-sm text-[#E5E5E5]">
                        <p className="inline-flex items-start gap-2">
                          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#9E8FF2]" />
                          <span>
                            {selected.address}
                            {selected.pin ? ` — PIN ${selected.pin}` : ''}
                          </span>
                        </p>
                        <p className="inline-flex items-center gap-2">
                          <Phone className="h-4 w-4 shrink-0 text-[#9BB068]" />
                          {selected.phone ? (
                            <a
                              href={`tel:${selected.phone.replace(/[^+\d]/g, '')}`}
                              className="font-bold text-[#C5D49B] hover:underline"
                            >
                              {selected.phone}
                            </a>
                          ) : (
                            <span className="text-[#8E8E8E]">
                              No reliable phone number listed — verify via source or Google Maps
                            </span>
                          )}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 pt-2">
                        <a
                          href={googleMapsUrl(selected)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#9BB068] px-5 py-2 text-xs font-bold text-[#0B0B0B] hover:bg-[#ACC07A] transition"
                        >
                          <Navigation className="h-3.5 w-3.5" />
                          Open in Google Maps
                        </a>
                        {selected.sourceUrl && (
                          <a
                            href={selected.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[#262626] px-4 py-2 text-xs font-bold text-[#FFFFFF] hover:bg-[#333333] transition"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            Source Page
                          </a>
                        )}
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
          </WarmCard>

          {/* Directory List */}
          <div className="lg:col-span-5 space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
            <p className="px-1 text-xs font-semibold text-[#8E8E8E]">
              Showing {visible.length} of {centres.length} centres
            </p>
            {visible.length === 0 ? (
              <WarmCard className="py-12 text-center">
                <p className="text-base font-bold text-[#FFFFFF]">No centres match your filters</p>
                <p className="mt-1 text-sm text-[#B8B8B8]">
                  Try clearing search text or switching back to Maharashtra (All).
                </p>
              </WarmCard>
            ) : (
              visible.map((c) => {
                const isSelected = selected?.id === c.id;
                const dotColor =
                  c.ownership === 'Government'
                    ? 'bg-[#9BB068]'
                    : c.ownership === 'Trust / NGO'
                      ? 'bg-[#9E8FF2]'
                      : 'bg-[#FE814B]';
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(c.id);
                      if (city === 'All') {
                        setCity(c.city);
                      }
                    }}
                    className={`w-full rounded-[22px] p-4 text-left transition cursor-pointer border ${
                      isSelected
                        ? 'bg-[#222222] border-[#FE814B]/80'
                        : 'bg-[#161616] border-[#FFFFFF]/[0.06] hover:bg-[#1D1D1D]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-[#0B0B0B] tabular-nums ${dotColor}`}
                      >
                        {c.sno}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-[#FFFFFF] leading-snug">{c.name}</p>
                        <p className="mt-0.5 text-xs text-[#B8B8B8] truncate">
                          {c.city} · {c.areaLabel} · {c.category}
                        </p>
                        <p className="mt-1 text-[11px] text-[#8E8E8E] truncate">
                          {c.ownership}
                          {c.pin ? ` · PIN ${c.pin}` : ''}
                          {c.phone ? ` · ${c.phone}` : ' · Verify phone'}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      ) : (
        /* Full Excel-like Spreadsheet Table View */
        <div className="overflow-hidden rounded-[26px] bg-[#161616] shadow-[0_14px_34px_-14px_rgba(0,0,0,0.6)] border border-[#FFFFFF]/[0.06]">
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.08]">
            <div>
              <h2 className="text-lg font-bold text-[#FFFFFF]">
                Directory Table ({visible.length} rows)
              </h2>
              <p className="text-xs text-[#B8B8B8]">
                Click any row to jump directly to its location on the city map.
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-xs">
              <thead className="bg-[#0B0B0B] text-[#B8B8B8] border-b border-white/[0.08]">
                <tr>
                  <th className="px-3 py-3 font-bold">#</th>
                  <th className="px-3 py-3 font-bold">Name</th>
                  <th className="px-3 py-3 font-bold">City</th>
                  <th className="px-3 py-3 font-bold">Category</th>
                  <th className="px-3 py-3 font-bold">Ownership</th>
                  <th className="px-3 py-3 font-bold">Address / Area</th>
                  <th className="px-3 py-3 font-bold">PIN</th>
                  <th className="px-3 py-3 font-bold">Phone</th>
                  <th className="px-3 py-3 font-bold">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {visible.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => {
                      setSelectedId(c.id);
                      setCity(c.city);
                      setViewMode('list');
                    }}
                    className="hover:bg-[#222222] transition cursor-pointer"
                  >
                    <td className="px-3 py-2.5 font-bold text-[#FFFFFF] tabular-nums">{c.sno}</td>
                    <td className="px-3 py-2.5 font-bold text-[#FFFFFF] min-w-[160px] max-w-[210px] leading-snug">{c.name}</td>
                    <td className="px-3 py-2.5 text-[#E5E5E5] whitespace-nowrap">{c.city}</td>
                    <td className="px-3 py-2.5 text-[#B8B8B8] whitespace-nowrap">{c.category}</td>
                    <td className={`px-3 py-2.5 font-semibold whitespace-nowrap ${ownershipColor(c.ownership)}`}>
                      {c.ownership}
                    </td>
                    <td className="px-3 py-2.5 text-[#B8B8B8] max-w-[190px] truncate">{c.address}</td>
                    <td className="px-3 py-2.5 text-[#E5E5E5] tabular-nums whitespace-nowrap">
                      {c.pin || '—'}
                    </td>
                    <td className="px-3 py-2.5 text-[#C5D49B] whitespace-nowrap tabular-nums">
                      {c.phone || <span className="text-[#686868]">—</span>}
                    </td>
                    <td className="px-3 py-2.5 text-[#B8B8B8] whitespace-nowrap">{c.verification}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Disclaimer & Tele-MANAS footer note from PDF page 10 */}
      <StatusBanner
        tone="info"
        title={TELE_MANAS_INFO.label}
        message={TELE_MANAS_INFO.note}
        action={
          <a
            href={`tel:${TELE_MANAS_INFO.helpline}`}
            className="rounded-full bg-[#FFFFFF] px-4 py-1.5 text-xs font-extrabold text-[#0B0B0B] whitespace-nowrap"
          >
            Call {TELE_MANAS_INFO.helpline}
          </a>
        }
      />
    </div>
  );
}
