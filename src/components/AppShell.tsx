import { useState, type ReactNode } from 'react';
import {
  Home,
  Activity,
  ClipboardCheck,
  Sparkles,
  BarChart3,
  MessageCircleHeart,
  BookOpen,
  MapPin,
  LifeBuoy,
  Settings,
  Plus,
  Menu,
  X,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import type { PageId, StudentProfile } from '../types/wellness';
import { GeometricAvatar, MindfulBrandMark } from './Illustrations';

interface NavItem {
  id: PageId;
  label: string;
  icon: typeof Home;
  group: 'primary' | 'support';
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Home, group: 'primary' },
  { id: 'tracker', label: 'Daily Tracker', icon: Activity, group: 'primary' },
  { id: 'phq4', label: 'PHQ-4 Check-in', icon: ClipboardCheck, group: 'primary' },
  { id: 'score', label: 'Score Explained', icon: Sparkles, group: 'primary' },
  { id: 'analytics', label: 'Analytics', icon: BarChart3, group: 'primary' },
  { id: 'chat', label: 'AI Companion', icon: MessageCircleHeart, group: 'primary' },
  { id: 'journal', label: 'Private Journal', icon: BookOpen, group: 'primary' },
  { id: 'centres', label: 'Care Centres', icon: MapPin, group: 'support' },
  { id: 'help', label: 'Get Help', icon: LifeBuoy, group: 'support' },
  { id: 'consent', label: 'Privacy & Consent', icon: ShieldCheck, group: 'support' },
  { id: 'settings', label: 'Settings', icon: Settings, group: 'support' },
];

export function AppShell({
  activePage,
  onNavigate,
  profile,
  isDemoMode,
  onQuickCheckin,
  children,
}: {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  profile: StudentProfile;
  isDemoMode: boolean;
  onQuickCheckin: () => void;
  children: ReactNode;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleNav = (id: PageId) => {
    onNavigate(id);
    setDrawerOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F5F5F5] flex">
      {/* Desktop Left Sidebar Rail */}
      <aside
        aria-label="Workspace navigation"
        className="hidden lg:flex lg:w-[260px] lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 bg-[#050505] border-r border-[#FFFFFF]/[0.07] px-4 py-6 z-30"
      >
        <button
          type="button"
          onClick={() => handleNav('landing')}
          className="flex items-center gap-3 px-2 pb-6 text-left cursor-pointer group"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#161616] group-hover:bg-[#222222] transition">
            <MindfulBrandMark className="h-6 w-6" />
          </span>
          <span className="text-lg font-bold tracking-tight text-[#FFFFFF] whitespace-nowrap">
            Mindful Student
          </span>
        </button>

        <nav className="flex-1 space-y-6 overflow-y-auto pr-1">
          <div className="space-y-1">
            {NAV_ITEMS.filter((i) => i.group === 'primary').map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition cursor-pointer ${
                    isActive
                      ? 'bg-[#9BB068] text-[#0B0B0B] shadow-[0_8px_20px_-8px_rgba(155,176,104,0.65)]'
                      : 'text-[#B8B8B8] hover:bg-[#161616] hover:text-[#FFFFFF]'
                  }`}
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="border-t border-[#FFFFFF]/[0.08] pt-4 space-y-1">
            <p className="px-3.5 pb-1 text-xs font-medium text-[#8E8E8E]">Support &amp; Account</p>
            {NAV_ITEMS.filter((i) => i.group === 'support').map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              const isHelp = item.id === 'help';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition cursor-pointer ${
                    isActive
                      ? isHelp
                        ? 'bg-[#FE814B] text-[#0B0B0B]'
                        : 'bg-[#9BB068] text-[#0B0B0B]'
                      : isHelp
                        ? 'text-[#FFA57D] hover:bg-[#5E2108]/50 hover:text-[#FFFFFF]'
                        : 'text-[#B8B8B8] hover:bg-[#161616] hover:text-[#FFFFFF]'
                  }`}
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <div className="mt-4 space-y-3 border-t border-[#FFFFFF]/[0.08] pt-4">
          {isDemoMode && (
            <button
              type="button"
              onClick={() => handleNav('settings')}
              className="w-full rounded-2xl bg-[#37431F]/80 px-3 py-2 text-left text-xs text-[#DCE7B9] hover:bg-[#4B5B2A]/80 transition cursor-pointer"
            >
              Demo mode · Synthetic data
            </button>
          )}
          <div className="flex items-center justify-between gap-2 px-1">
            <button
              type="button"
              onClick={() => handleNav('settings')}
              className="flex min-w-0 items-center gap-2.5 text-left cursor-pointer"
            >
              <GeometricAvatar avatarId={profile.avatarId} size={36} />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#FFFFFF]">
                  {profile.preferredName}
                </p>
                <p className="truncate text-xs text-[#8E8E8E]">{profile.university}</p>
              </div>
            </button>
            <button
              type="button"
              onClick={() => handleNav('auth')}
              aria-label="Sign out or switch account"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#8E8E8E] hover:bg-[#161616] hover:text-[#FFFFFF] cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-[260px]">
        {/* Compact Mobile Top Header */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 bg-[#0B0B0B]/92 backdrop-blur-md border-b border-[#FFFFFF]/[0.06] px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            className="flex h-11 w-11 items-center justify-center rounded-full text-[#F5F5F5] hover:bg-[#161616] cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className="flex items-center gap-2 cursor-pointer"
          >
            <MindfulBrandMark className="h-6 w-6" />
            <span className="text-base font-bold text-[#FFFFFF] whitespace-nowrap">
              Mindful Student
            </span>
          </button>
          <button
            type="button"
            onClick={() => handleNav('help')}
            aria-label="Get immediate help"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FE814B]/20 text-[#FFA57D] hover:bg-[#FE814B]/30 cursor-pointer"
          >
            <LifeBuoy className="h-5 w-5" />
          </button>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 pt-5 pb-28 sm:px-6 lg:px-10 lg:py-8">
          {children}
        </main>
      </div>

      {/* Signature Figma Floating Bottom Navigation Bar on Mobile */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed bottom-0 inset-x-0 z-30 lg:hidden bg-[#111111]/95 backdrop-blur-md border-t border-[#FFFFFF]/[0.08] px-2 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 items-center h-16">
          {[
            { id: 'dashboard' as PageId, label: 'Home', icon: Home },
            { id: 'chat' as PageId, label: 'Chat', icon: MessageCircleHeart },
          ].map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
                  active ? 'text-[#C5D49B]' : 'text-[#8E8E8E]'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </button>
            );
          })}

          <div className="flex justify-center">
            <button
              type="button"
              onClick={onQuickCheckin}
              aria-label="Quick mood and PHQ-4 check-in"
              className="flex h-12 w-12 -mt-6 items-center justify-center rounded-full bg-[#9BB068] text-[#0B0B0B] shadow-[0_10px_24px_-4px_rgba(155,176,104,0.65)] ring-4 ring-[#0B0B0B] cursor-pointer active:scale-95 transition"
            >
              <Plus className="h-6 w-6 stroke-[2.5]" />
            </button>
          </div>

          {[
            { id: 'analytics' as PageId, label: 'Stats', icon: BarChart3 },
            { id: 'settings' as PageId, label: 'Profile', icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
                  active ? 'text-[#C5D49B]' : 'text-[#8E8E8E]'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile Full Navigation Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-black/65 backdrop-blur-xs cursor-pointer"
          />
          <aside className="relative z-10 flex w-[285px] max-w-[85vw] flex-col bg-[#080808] p-5 shadow-2xl border-r border-[#FFFFFF]/10">
            <div className="flex items-center justify-between pb-5 border-b border-[#FFFFFF]/10">
              <div className="flex items-center gap-2.5">
                <MindfulBrandMark className="h-6 w-6" />
                <span className="text-lg font-bold text-[#FFFFFF]">Mindful Student</span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#B8B8B8] hover:bg-[#161616] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 flex-1 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-semibold transition cursor-pointer ${
                      active
                        ? 'bg-[#9BB068] text-[#0B0B0B]'
                        : 'text-[#B8B8B8] hover:bg-[#161616] hover:text-[#FFFFFF]'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-4 border-t border-[#FFFFFF]/10 pt-4">
              <button
                type="button"
                onClick={() => handleNav('onboarding')}
                className="w-full rounded-2xl bg-[#262626] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] hover:bg-[#333333] cursor-pointer"
              >
                Restart Onboarding
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
