import type { ReactNode } from 'react';
import { ChevronLeft, AlertTriangle, CheckCircle2, Info } from 'lucide-react';

/** Signature circular outlined back button from Figma screens */
export function CircularBackButton({
  onClick,
  label = 'Go back',
  className = '',
}: {
  onClick: () => void;
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#FFFFFF]/35 bg-[#0B0B0B]/15 text-[#FFFFFF] transition hover:bg-[#FFFFFF]/15 cursor-pointer ${className}`}
    >
      <ChevronLeft className="h-5 w-5" />
    </button>
  );
}

/** Accessible pill toggle switch matching Figma Settings & Privacy screens */
export function ToggleSwitch({
  checked,
  onChange,
  label,
  description,
  accent = 'green',
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
  accent?: 'green' | 'orange' | 'purple';
}) {
  const activeBg =
    accent === 'orange'
      ? 'bg-[#FE814B]'
      : accent === 'purple'
        ? 'bg-[#9E8FF2]'
        : 'bg-[#9BB068]';

  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-[#F5F5F5] sm:text-[15px]">{label}</p>
        {description && <p className="mt-0.5 text-xs text-[#B8B8B8]">{description}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ${
          checked ? activeBg : 'bg-[#262626]'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-[#FFFFFF] shadow transition-transform duration-200 ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}

/** Organic rounded curved header block matching Figma dome hero sections */
export function CurvedHeroHeader({
  tone,
  children,
  className = '',
}: {
  tone: 'green' | 'orange' | 'purple' | 'brown' | 'olive' | 'yellow';
  children: ReactNode;
  className?: string;
}) {
  const bgMap: Record<typeof tone, string> = {
    green: 'bg-gradient-to-br from-[#9BB068] via-[#8EA55A] to-[#748B44]',
    olive: 'bg-gradient-to-br from-[#4F6130] via-[#405026] to-[#323E1E]',
    orange: 'bg-gradient-to-br from-[#FE814B] via-[#F2733E] to-[#DD5F2B]',
    purple: 'bg-gradient-to-br from-[#9E8FF2] via-[#8C7CE6] to-[#6E5DCA]',
    brown: 'bg-gradient-to-br from-[#202020] via-[#222222] to-[#141414]',
    yellow: 'bg-gradient-to-br from-[#83620C] via-[#6B4F08] to-[#543E06]',
  };

  return (
    <div
      className={`relative overflow-hidden rounded-[32px] px-6 py-7 sm:px-8 sm:py-9 shadow-[0_20px_48px_-18px_rgba(0, 0, 0,0.65)] ${bgMap[tone]} ${className}`}
    >
      {/* Subtle topographic organic circles matching Figma */}
      <svg
        viewBox="0 0 600 220"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <circle cx="90" cy="40" r="110" stroke="#FFFFFF" strokeWidth="1.5" fill="none" />
        <circle cx="90" cy="40" r="150" stroke="#FFFFFF" strokeWidth="1.5" fill="none" />
        <circle cx="520" cy="180" r="120" stroke="#FFFFFF" strokeWidth="1.5" fill="none" />
        <circle cx="520" cy="180" r="165" stroke="#FFFFFF" strokeWidth="1.5" fill="none" />
      </svg>
      <div className="relative z-10">{children}</div>
    </div>
  );
}

/** Inline accessible feedback banner */
export function StatusBanner({
  tone,
  title,
  message,
  action,
}: {
  tone: 'error' | 'success' | 'info' | 'warning';
  title?: string;
  message: string;
  action?: ReactNode;
}) {
  const styles = {
    error: 'bg-[#5E2108]/85 border-[#FE814B]/45 text-[#FFD9C8]',
    warning: 'bg-[#543F06]/85 border-[#FFCE54]/45 text-[#FFF0B8]',
    success: 'bg-[#37431F]/85 border-[#9BB068]/50 text-[#E5EFCB]',
    info: 'bg-[#2B1F74]/75 border-[#9E8FF2]/45 text-[#E5E0FF]',
  };
  const Icon =
    tone === 'error' || tone === 'warning'
      ? AlertTriangle
      : tone === 'success'
        ? CheckCircle2
        : Info;

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm ${styles[tone]}`}
    >
      <div className="flex items-start gap-2.5">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" />
        <div>
          {title && <p className="font-semibold">{title}</p>}
          <p className="opacity-95">{message}</p>
        </div>
      </div>
      {action}
    </div>
  );
}

/** Reusable warm dark-brown card surface matching Figma rounding & soft shadow */
export function WarmCard({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-[26px] bg-[#161616] p-5 sm:p-6 shadow-[0_14px_34px_-14px_rgba(0, 0, 0,0.6)] border border-[#FFFFFF]/[0.06] ${className}`}
    >
      {children}
    </div>
  );
}

/** Loading skeleton for cards */
export function PageSkeleton() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading wellness data">
      <div className="h-44 rounded-[32px] bg-[#161616]" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-36 rounded-[24px] bg-[#161616]" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="h-72 rounded-[26px] bg-[#161616] lg:col-span-2" />
        <div className="h-72 rounded-[26px] bg-[#161616]" />
      </div>
    </div>
  );
}
