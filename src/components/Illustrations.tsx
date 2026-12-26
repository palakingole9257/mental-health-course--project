import type { MoodKey } from '../types/wellness';
import { DEMO_AVATARS } from '../data/demoData';

/** Signature 4-circle diamond mark from the Figma reference */
export function MindfulBrandMark({
  className = 'w-8 h-8',
  color = '#C5D49B',
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="18" cy="8.5" r="5" fill={color} />
      <circle cx="18" cy="27.5" r="5" fill={color} />
      <circle cx="8.5" cy="18" r="5" fill={color} />
      <circle cx="27.5" cy="18" r="5" fill={color} />
    </svg>
  );
}

/** Friendly flat organic robot companion inspired by Figma Welcome & AI Chatbot screens */
export function RobotCompanionIllustration({ className = 'w-56 h-56' }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 260" fill="none" className={className} aria-hidden="true">
      {/* Background sage circle halo */}
      <circle cx="130" cy="132" r="96" fill="#46562B" opacity="0.55" />
      <circle cx="130" cy="132" r="74" fill="#63783A" opacity="0.45" />
      {/* Floating small organic accents */}
      <circle cx="48" cy="78" r="7" fill="#9E8FF2" opacity="0.85" />
      <circle cx="212" cy="88" r="5" stroke="#FFCE54" strokeWidth="3" />
      <path d="M54 176L72 162" stroke="#9BB068" strokeWidth="4" strokeLinecap="round" />
      <path d="M196 154L214 140" stroke="#FE814B" strokeWidth="4" strokeLinecap="round" />
      {/* Antenna */}
      <line x1="112" y1="68" x2="104" y2="48" stroke="#C5D49B" strokeWidth="5" strokeLinecap="round" />
      <circle cx="102" cy="44" r="7" fill="#9BB068" />
      <line x1="148" y1="68" x2="156" y2="48" stroke="#C5D49B" strokeWidth="5" strokeLinecap="round" />
      <circle cx="158" cy="44" r="7" fill="#9BB068" />
      {/* Ears */}
      <rect x="70" y="88" width="16" height="30" rx="8" fill="#7B8E4E" />
      <rect x="174" y="88" width="16" height="30" rx="8" fill="#7B8E4E" />
      {/* Head */}
      <rect x="82" y="64" width="96" height="72" rx="34" fill="#C5D49B" />
      {/* Face visor */}
      <rect x="96" y="80" width="68" height="42" rx="20" fill="#FFFFFF" />
      {/* Eyes */}
      <circle cx="116" cy="99" r="5" fill="#161616" />
      <circle cx="144" cy="99" r="5" fill="#161616" />
      {/* Smile */}
      <path d="M122 108C125 113 135 113 138 108" stroke="#161616" strokeWidth="3.5" strokeLinecap="round" />
      {/* Body */}
      <rect x="88" y="142" width="84" height="62" rx="26" fill="#9BB068" />
      {/* Chest badge */}
      <rect x="108" y="158" width="44" height="28" rx="12" fill="#FFFFFF" />
      <circle cx="122" cy="172" r="5" fill="#FE814B" />
      <rect x="131" y="167" width="14" height="4" rx="2" fill="#333333" />
      <rect x="131" y="174" width="10" height="4" rx="2" fill="#9BB068" />
      {/* Arms */}
      <path d="M88 162C66 160 58 178 66 190" stroke="#7B8E4E" strokeWidth="14" strokeLinecap="round" />
      <path d="M172 162C194 156 206 142 200 128" stroke="#7B8E4E" strokeWidth="14" strokeLinecap="round" />
      {/* Base wheel / grounded cushion */}
      <rect x="96" y="200" width="68" height="22" rx="11" fill="#333333" />
      <circle cx="108" cy="211" r="10" fill="#161616" />
      <circle cx="108" cy="211" r="4" fill="#9E9E9E" />
      <circle cx="152" cy="211" r="10" fill="#161616" />
      <circle cx="152" cy="211" r="4" fill="#9E9E9E" />
      {/* Floating warm insight icons */}
      <circle cx="52" cy="120" r="20" fill="#FE814B" />
      <path d="M44 126L50 118L55 122L60 112" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="208" cy="116" r="18" fill="#FFCE54" />
      <path d="M208 106V118M203 122H213" stroke="#161616" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}

/** Calm meditation silhouette illustration inspired by Figma Onboarding & Community */
export function CalmMeditationIllustration({ className = 'w-44 h-44' }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 200" fill="none" className={className} aria-hidden="true">
      <ellipse cx="110" cy="108" rx="88" ry="76" fill="#3B4A22" opacity="0.7" />
      <path d="M36 168C58 118 82 96 110 96C138 96 162 118 184 168H36Z" fill="#9BB068" />
      <circle cx="110" cy="68" r="24" fill="#C5D49B" />
      <path d="M84 62C84 40 136 38 138 66C130 56 102 52 84 62Z" fill="#0B0B0B" />
      <path d="M100 69C102 72 106 72 108 69" stroke="#0B0B0B" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M113 69C115 72 119 72 121 69" stroke="#0B0B0B" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M104 79C107 82 113 82 116 79" stroke="#0B0B0B" strokeWidth="2.2" strokeLinecap="round" />
      {/* Clasped hands */}
      <ellipse cx="110" cy="118" rx="14" ry="18" fill="#DCE7B9" />
      {/* Organic swirls */}
      <path d="M46 66C56 54 64 70 72 60" stroke="#C5D49B" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
      <path d="M150 58C158 46 166 64 176 54" stroke="#C5D49B" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

/** Hands holding heart illustration matching Figma Community / Support screens */
export function SupportHeartIllustration({ className = 'w-44 h-40' }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 180" fill="none" className={className} aria-hidden="true">
      <circle cx="110" cy="88" r="76" fill="#42339A" opacity="0.45" />
      <path
        d="M110 132C110 132 58 98 58 64C58 46 72 34 88 34C98 34 106 40 110 48C114 40 122 34 132 34C148 34 162 46 162 64C162 98 110 132 110 132Z"
        fill="#BDB2F7"
      />
      <path d="M60 156L72 104C74 96 84 96 86 105L88 128L96 156H60Z" fill="#E5E5E5" opacity="0.9" />
      <path d="M160 156L148 104C146 96 136 96 134 105L132 128L124 156H160Z" fill="#9E9E9E" opacity="0.9" />
      <circle cx="48" cy="64" r="6" fill="#FFCE54" opacity="0.8" />
      <circle cx="176" cy="52" r="5" fill="#9BB068" opacity="0.9" />
    </svg>
  );
}

/** Expressive circular flat mood faces matching the exact Figma mood slider */
export function MoodFace({
  mood,
  size = 44,
  selected = false,
  className = '',
}: {
  mood: MoodKey;
  size?: number;
  selected?: boolean;
  className?: string;
}) {
  const palette: Record<MoodKey, { fill: string; ink: string }> = {
    depressed: { fill: '#9E8FF2', ink: '#1B1252' },
    sad: { fill: '#FE814B', ink: '#3F1504' },
    neutral: { fill: '#9E9E9E', ink: '#161616' },
    happy: { fill: '#FFCE54', ink: '#3D2B03' },
    overjoyed: { fill: '#9BB068', ink: '#232C12' },
  };
  const { fill, ink } = palette[mood];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle
        cx="32"
        cy="32"
        r="28"
        fill={fill}
        stroke={selected ? '#FFFFFF' : 'transparent'}
        strokeWidth={selected ? 3 : 0}
      />
      {mood === 'depressed' && (
        <>
          <path d="M19 22L26 29M26 22L19 29" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M38 22L45 29M45 22L38 29" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M21 46C25 38 39 38 43 46" stroke={ink} strokeWidth="3.4" strokeLinecap="round" />
        </>
      )}
      {mood === 'sad' && (
        <>
          <circle cx="22" cy="26" r="3.4" fill={ink} />
          <circle cx="42" cy="26" r="3.4" fill={ink} />
          <path d="M21 45C25 37 39 37 43 45" stroke={ink} strokeWidth="3.6" strokeLinecap="round" />
        </>
      )}
      {mood === 'neutral' && (
        <>
          <rect x="20" y="22" width="5" height="9" rx="2.5" fill={ink} />
          <rect x="39" y="22" width="5" height="9" rx="2.5" fill={ink} />
          <line x1="21" y1="42" x2="43" y2="42" stroke={ink} strokeWidth="3.6" strokeLinecap="round" />
        </>
      )}
      {mood === 'happy' && (
        <>
          <rect x="20" y="20" width="5" height="10" rx="2.5" fill={ink} />
          <rect x="39" y="20" width="5" height="10" rx="2.5" fill={ink} />
          <path d="M20 38C24 47 40 47 44 38" stroke={ink} strokeWidth="3.6" strokeLinecap="round" />
        </>
      )}
      {mood === 'overjoyed' && (
        <>
          <path d="M18 27C20 22 25 22 27 27" stroke={ink} strokeWidth="3.4" strokeLinecap="round" />
          <path d="M37 27C39 22 44 22 46 27" stroke={ink} strokeWidth="3.4" strokeLinecap="round" />
          <path d="M19 37C23 48 41 48 45 37" stroke={ink} strokeWidth="3.8" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

/** Organic geometric avatars inspired by Figma Profile Setup & Conversation Icons */
export function GeometricAvatar({
  avatarId,
  size = 44,
}: {
  avatarId: string;
  size?: number;
}) {
  const preset = DEMO_AVATARS.find((a) => a.id === avatarId) || DEMO_AVATARS[0];
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="32" fill={preset.secondary} />
      {preset.shape === 'circle' && (
        <>
          <path d="M32 4A28 28 0 0 1 60 32H32V4Z" fill={preset.primary} />
          <path d="M32 32H4A28 28 0 0 0 32 60V32Z" fill={preset.primary} opacity="0.6" />
          <circle cx="32" cy="32" r="10" fill="#FFFFFF" opacity="0.88" />
        </>
      )}
      {preset.shape === 'arch' && (
        <>
          <path d="M14 58V28C14 18 22 10 32 10C42 10 50 18 50 28V58H14Z" fill={preset.primary} />
          <circle cx="32" cy="28" r="10" fill="#FFFFFF" opacity="0.88" />
        </>
      )}
      {preset.shape === 'diamond' && (
        <>
          <polygon points="32,8 56,32 32,56 8,32" fill={preset.primary} />
          <circle cx="32" cy="32" r="8" fill="#FFFFFF" opacity="0.9" />
        </>
      )}
      {preset.shape === 'petal' && (
        <>
          <circle cx="22" cy="22" r="14" fill={preset.primary} />
          <circle cx="42" cy="42" r="14" fill={preset.primary} opacity="0.7" />
          <circle cx="42" cy="22" r="8" fill="#FFFFFF" opacity="0.85" />
        </>
      )}
      {preset.shape === 'ring' && (
        <>
          <circle cx="32" cy="32" r="20" stroke={preset.primary} strokeWidth="9" />
          <circle cx="32" cy="32" r="7" fill="#FFFFFF" opacity="0.9" />
        </>
      )}
    </svg>
  );
}
