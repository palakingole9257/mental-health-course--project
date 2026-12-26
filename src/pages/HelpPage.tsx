import { useState } from 'react';
import { Phone, MessageSquare, Globe, ChevronDown, ChevronUp, MapPin, HeartHandshake } from 'lucide-react';
import type { PageId } from '../types/wellness';
import { FAQ_ITEMS } from '../data/demoData';
import { CircularBackButton, CurvedHeroHeader, WarmCard } from '../components/UiPrimitives';

const GROUNDING_STEPS = [
  { count: 5, label: 'Things you can see', prompt: 'Look around slowly and notice five calm shapes or colors.' },
  { count: 4, label: 'Things you can feel', prompt: 'Notice your feet on the floor, your chair, or the fabric of your sleeve.' },
  { count: 3, label: 'Things you can hear', prompt: 'Listen for distant footsteps, wind, or a gentle hum.' },
  { count: 2, label: 'Things you can smell', prompt: 'Notice fresh air, tea, soap, or paper nearby.' },
  { count: 1, label: 'Thing you can taste', prompt: 'Take one slow sip of water and breathe out softly.' },
];

export function HelpPage({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [groundStep, setGroundStep] = useState<number>(0);

  return (
    <div className="space-y-6">
      <CurvedHeroHeader tone="orange">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <CircularBackButton onClick={() => onNavigate('dashboard')} label="Back to dashboard" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#FFFFFF]">
                Get Help &amp; Support Center
              </h1>
              <p className="text-sm text-[#FFF0E8]">
                Free, confidential 24/7 crisis support and gentle grounding tools whenever things feel heavy.
              </p>
            </div>
          </div>
          <HeartHandshake className="hidden sm:block h-14 w-14 text-[#FFFFFF]/90" />
        </div>
      </CurvedHeroHeader>

      {/* Immediate Crisis Hotlines */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <WarmCard className="bg-[#5E2108]/80 border-[#FE814B]/40 flex flex-col justify-between gap-4">
          <div>
            <Phone className="h-7 w-7 text-[#FFA57D]" />
            <h2 className="mt-3 text-lg font-extrabold text-[#FFFFFF]">988 Suicide &amp; Crisis Lifeline</h2>
            <p className="mt-1 text-sm text-[#FFD9C8]">
              Call or text <strong>988</strong> anytime (US &amp; Canada). Free, confidential, 24/7 human support.
            </p>
          </div>
          <a
            href="tel:988"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#FE814B] px-4 py-2 text-sm font-bold text-[#0B0B0B] hover:bg-[#FF9466]"
          >
            Call 988
          </a>
        </WarmCard>

        <WarmCard className="bg-[#2B1F74]/75 border-[#9E8FF2]/35 flex flex-col justify-between gap-4">
          <div>
            <MessageSquare className="h-7 w-7 text-[#BDB2F7]" />
            <h2 className="mt-3 text-lg font-extrabold text-[#FFFFFF]">Crisis Text Line</h2>
            <p className="mt-1 text-sm text-[#E5E0FF]">
              Prefer typing? Text <strong>HOME to 741741</strong> to connect with a trained volunteer responder.
            </p>
          </div>
          <a
            href="sms:741741"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#9E8FF2] px-4 py-2 text-sm font-bold text-[#0B0B0B] hover:bg-[#B2A5F6]"
          >
            Text 741741
          </a>
        </WarmCard>

        <WarmCard className="bg-[#37431F]/80 border-[#9BB068]/35 flex flex-col justify-between gap-4">
          <div>
            <Globe className="h-7 w-7 text-[#C5D49B]" />
            <h2 className="mt-3 text-lg font-extrabold text-[#FFFFFF]">Campus &amp; Global Care</h2>
            <p className="mt-1 text-sm text-[#DCE7B9]">
              Find local walk-in student counselling or international helplines near your university.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('centres')}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#9BB068] px-4 py-2 text-sm font-bold text-[#0B0B0B] hover:bg-[#ACC07A] cursor-pointer"
          >
            <MapPin className="h-4 w-4" />
            Find Local Centres
          </button>
        </WarmCard>
      </div>

      {/* Interactive 5-4-3-2-1 Grounding Exercise */}
      <WarmCard>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#FFFFFF]">5-4-3-2-1 Calm Grounding Exercise</h2>
            <p className="text-sm text-[#B8B8B8]">Tap each step as you bring your focus back to the room.</p>
          </div>
          <span className="text-xs font-bold text-[#C5D49B] tabular-nums">
            Step {groundStep + 1} of {GROUNDING_STEPS.length}
          </span>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-5">
          {GROUNDING_STEPS.map((s, idx) => {
            const active = idx === groundStep;
            const done = idx < groundStep;
            return (
              <button
                key={s.count}
                type="button"
                onClick={() => setGroundStep(idx)}
                className={`rounded-[22px] p-4 text-left transition cursor-pointer ${
                  active
                    ? 'bg-[#9BB068] text-[#0B0B0B]'
                    : done
                      ? 'bg-[#37431F] text-[#DCE7B9]'
                      : 'bg-[#0B0B0B] text-[#B8B8B8] hover:bg-[#1D1D1D]'
                }`}
              >
                <p className="text-3xl font-extrabold tabular-nums">{s.count}</p>
                <p className="mt-1 text-xs font-bold leading-snug">{s.label}</p>
              </button>
            );
          })}
        </div>
        <p className="mt-4 rounded-2xl bg-[#0B0B0B] p-4 text-sm text-[#FFFFFF]">
          {GROUNDING_STEPS[groundStep].prompt}
        </p>
      </WarmCard>

      {/* Figma FAQ Accordion */}
      <WarmCard>
        <h2 className="text-xl font-bold text-[#FFFFFF] mb-4">Frequently Asked Questions</h2>
        <div className="space-y-2.5">
          {FAQ_ITEMS.map((item, idx) => {
            const expanded = openFaq === idx;
            return (
              <div
                key={item.q}
                className={`rounded-[22px] border transition ${
                  expanded
                    ? 'bg-[#222222] border-[#2E2E2E]/45'
                    : 'bg-[#0B0B0B] border-[#FFFFFF]/[0.06]'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenFaq(expanded ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm sm:text-base font-bold text-[#FFFFFF] cursor-pointer"
                >
                  <span>{item.q}</span>
                  {expanded ? (
                    <ChevronUp className="h-5 w-5 shrink-0 text-[#C5D49B]" />
                  ) : (
                    <ChevronDown className="h-5 w-5 shrink-0 text-[#8E8E8E]" />
                  )}
                </button>
                {expanded && (
                  <p className="px-5 pb-4 text-sm leading-relaxed text-[#E5E5E5]">{item.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </WarmCard>
    </div>
  );
}
