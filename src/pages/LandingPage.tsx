import { ArrowRight, ShieldCheck, Sparkles, BookOpen, MapPin, BarChart3, MessageCircleHeart } from 'lucide-react';
import type { PageId } from '../types/wellness';
import {
  CalmMeditationIllustration,
  MindfulBrandMark,
  RobotCompanionIllustration,
  SupportHeartIllustration,
} from '../components/Illustrations';

export function LandingPage({
  onNavigate,
  onEnterDemo,
}: {
  onNavigate: (page: PageId) => void;
  onEnterDemo: () => void;
}) {
  const pillars = [
    {
      step: 'Step 1',
      title: 'Personalize Your Wellness Baseline',
      accent: 'text-[#C5D49B]',
      cardBg: 'bg-[#37431F]',
      desc: 'Quick weekly PHQ-4 check-ins and gentle onboarding adapt to your semester rhythm.',
      illustration: <CalmMeditationIllustration className="h-36 w-40" />,
      target: 'onboarding' as PageId,
    },
    {
      step: 'Step 2',
      title: 'Mood Tracking & Score Insights',
      accent: 'text-[#FFA57D]',
      cardBg: 'bg-[#6F2A0C]',
      desc: 'Understand what drives stress, sleep dips, and bright days with clear charts.',
      illustration: <BarChart3 className="h-20 w-20 text-[#FFA57D]" strokeWidth={1.6} />,
      target: 'analytics' as PageId,
    },
    {
      step: 'Step 3',
      title: 'Mindful Habits & Private Journal',
      accent: 'text-[#FFE082]',
      cardBg: 'bg-[#5E4706]',
      desc: 'Build sustainable study breaks, breathing timers, and an encrypted reflection space.',
      illustration: <BookOpen className="h-20 w-20 text-[#FFE082]" strokeWidth={1.6} />,
      target: 'journal' as PageId,
    },
    {
      step: 'Step 4',
      title: 'Campus Care & Real Support',
      accent: 'text-[#BDB2F7]',
      cardBg: 'bg-[#2B1F74]',
      desc: 'Locate campus counselling centres, 24/7 crisis lines, and peer circles in one tap.',
      illustration: <SupportHeartIllustration className="h-36 w-40" />,
      target: 'centres' as PageId,
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F5F5F5]">
      {/* Clean 3-Zone Top Bar */}
      <header className="mx-auto flex max-w-[1280px] items-center justify-between gap-6 px-5 py-5 sm:px-8">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <MindfulBrandMark className="h-7 w-7" />
          <span className="text-xl font-bold tracking-tight text-[#FFFFFF]">Mindful Student</span>
        </button>

        <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#B8B8B8]">
          <a href="#features" className="hover:text-[#FFFFFF] transition whitespace-nowrap">Features</a>
          <button
            type="button"
            onClick={() => onNavigate('consent')}
            className="hover:text-[#FFFFFF] transition whitespace-nowrap cursor-pointer"
          >
            Privacy
          </button>
          <button
            type="button"
            onClick={() => onNavigate('centres')}
            className="hover:text-[#FFFFFF] transition whitespace-nowrap cursor-pointer"
          >
            Care Centres
          </button>
          <button
            type="button"
            onClick={() => onNavigate('help')}
            className="hover:text-[#FFA57D] transition whitespace-nowrap cursor-pointer"
          >
            Get Help
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('auth')}
            className="rounded-full bg-[#2E2E2E] px-5 py-2.5 text-sm font-bold text-[#FFFFFF] hover:bg-[#3F3F3F] transition cursor-pointer whitespace-nowrap"
          >
            Sign In
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-[1280px] px-5 pt-6 pb-16 sm:px-8 lg:pt-12 lg:pb-24">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <h1 className="text-[clamp(2.4rem,5vw,4.1rem)] font-extrabold leading-[1.06] tracking-tight text-[#FFFFFF] [text-wrap:balance]">
              Welcome to your calmer{' '}
              <span className="text-[#C5D49B]">Mindful Student</span> companion.
            </h1>
            <p className="max-w-xl text-base sm:text-lg leading-relaxed text-[#B8B8B8]">
              A warm, private space built for student life. Check in with weekly PHQ-4 assessments,
              track your mood and sleep, reflect privately, and find campus mental-health support
              whenever you need it.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('onboarding')}
                className="inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[#9BB068] px-7 py-3.5 text-base font-bold text-[#0B0B0B] shadow-[0_12px_28px_-6px_rgba(155,176,104,0.45)] hover:bg-[#ADC17A] transition cursor-pointer"
              >
                Get Started
                <ArrowRight className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={onEnterDemo}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#161616] border border-[#FFFFFF]/15 px-6 py-3.5 text-base font-semibold text-[#FFFFFF] hover:bg-[#222222] transition cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-[#FFCE54]" />
                Explore Demo Mode
              </button>
            </div>
            <p className="text-sm text-[#8E8E8E]">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => onNavigate('auth')}
                className="font-semibold text-[#FE814B] hover:underline cursor-pointer"
              >
                Sign in here
              </button>
              <span className="mx-2 text-[#333333]" aria-hidden="true">·</span>
              Need urgent support?{' '}
              <button
                type="button"
                onClick={() => onNavigate('help')}
                className="font-semibold text-[#C5D49B] hover:underline cursor-pointer"
              >
                Visit Get Help
              </button>
            </p>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-[440px] rounded-[36px] bg-gradient-to-b from-[#161616] to-[#0E0E0E] p-8 shadow-[0_24px_56px_-18px_rgba(0, 0, 0,0.75)] border border-[#FFFFFF]/[0.07] flex flex-col items-center text-center">
              <RobotCompanionIllustration className="h-60 w-60 sm:h-64 sm:w-64" />
              <div className="mt-4 space-y-1">
                <p className="text-lg font-bold text-[#FFFFFF]">Gentle Daily Guidance</p>
                <p className="text-sm text-[#B8B8B8]">
                  Mood check-ins, breathing resets &amp; private reflection in one warm hub.
                </p>
              </div>
              <div className="mt-6 grid w-full grid-cols-3 gap-3 border-t border-[#FFFFFF]/[0.08] pt-5 text-center">
                <div>
                  <p className="text-xl font-extrabold text-[#C5D49B] tabular-nums">14</p>
                  <p className="text-xs text-[#8E8E8E]">Core pages</p>
                </div>
                <div>
                  <p className="text-xl font-extrabold text-[#FFA57D] tabular-nums">PHQ-4</p>
                  <p className="text-xs text-[#8E8E8E]">Weekly check</p>
                </div>
                <div>
                  <p className="text-xl font-extrabold text-[#BDB2F7] tabular-nums">24/7</p>
                  <p className="text-xs text-[#8E8E8E]">Crisis links</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Four Figma Welcome Pillar Cards */}
      <section id="features" className="mx-auto max-w-[1280px] px-5 pb-16 sm:px-8 lg:pb-24">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#FFFFFF]">
              Designed for how students actually feel
            </h2>
            <p className="mt-1 text-sm sm:text-base text-[#B8B8B8]">
              Explore every tool right away in Demo Mode using synthetic student records.
            </p>
          </div>
          <button
            type="button"
            onClick={onEnterDemo}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C5D49B] hover:underline cursor-pointer whitespace-nowrap"
          >
            Open Student Dashboard
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((item) => (
            <button
              key={item.step}
              type="button"
              onClick={() => onNavigate(item.target)}
              className="group flex flex-col overflow-hidden rounded-[28px] bg-[#161616] text-left shadow-[0_14px_34px_-14px_rgba(0, 0, 0,0.65)] border border-[#FFFFFF]/[0.06] transition hover:-translate-y-1 cursor-pointer"
            >
              <div className={`${item.cardBg} flex h-44 w-full items-center justify-center hero-curve-bottom`}>
                {item.illustration}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className={`text-xs font-bold ${item.accent}`}>{item.step}</p>
                <h3 className="mt-1.5 text-lg font-bold text-[#FFFFFF] leading-snug">
                  {item.title}
                </h3>
                <p className="mt-2 flex-1 text-sm text-[#B8B8B8] leading-relaxed">{item.desc}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#FFFFFF] group-hover:text-[#C5D49B] transition">
                  Open
                  <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Quick Trust & Navigation Band */}
      <section className="mx-auto max-w-[1280px] px-5 pb-16 sm:px-8">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-[26px] bg-[#161616] p-6 border border-[#FFFFFF]/[0.06]">
            <ShieldCheck className="h-7 w-7 text-[#9BB068]" />
            <h3 className="mt-3 text-lg font-bold text-[#FFFFFF]">Privacy-First Consent</h3>
            <p className="mt-1.5 text-sm text-[#B8B8B8]">
              Clear consent controls before tracking anything, local Demo Mode isolation, and JSON data export.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('consent')}
              className="mt-4 text-sm font-semibold text-[#C5D49B] hover:underline cursor-pointer"
            >
              Review Consent &amp; Privacy
            </button>
          </div>
          <div className="rounded-[26px] bg-[#161616] p-6 border border-[#FFFFFF]/[0.06]">
            <MessageCircleHeart className="h-7 w-7 text-[#FE814B]" />
            <h3 className="mt-3 text-lg font-bold text-[#FFFFFF]">Safety-Aware AI Companion</h3>
            <p className="mt-1.5 text-sm text-[#B8B8B8]">
              Gentle reflective prompts with automatic crisis-language detection linking straight to 24/7 human care.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('chat')}
              className="mt-4 text-sm font-semibold text-[#FFA57D] hover:underline cursor-pointer"
            >
              Open AI Companion
            </button>
          </div>
          <div className="rounded-[26px] bg-[#161616] p-6 border border-[#FFFFFF]/[0.06]">
            <MapPin className="h-7 w-7 text-[#9E8FF2]" />
            <h3 className="mt-3 text-lg font-bold text-[#FFFFFF]">Campus Centre Locator</h3>
            <p className="mt-1.5 text-sm text-[#B8B8B8]">
              Search walk-in counselling hubs, peer groups, telehealth clinics, and student-free care options.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('centres')}
              className="mt-4 text-sm font-semibold text-[#BDB2F7] hover:underline cursor-pointer"
            >
              Find Care Centres
            </button>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#FFFFFF]/[0.08] py-8">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-4 px-5 text-sm text-[#8E8E8E] sm:flex-row sm:px-8">
          <div className="flex items-center gap-2">
            <MindfulBrandMark className="h-5 w-5" color="#2E2E2E" />
            <span>Mindful Student · Not a medical diagnosis tool</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button type="button" onClick={() => onNavigate('consent')} className="hover:text-[#FFFFFF] cursor-pointer">
              Privacy
            </button>
            <button type="button" onClick={() => onNavigate('help')} className="hover:text-[#FFFFFF] cursor-pointer">
              Crisis Resources
            </button>
            <button type="button" onClick={() => onNavigate('auth')} className="hover:text-[#FFFFFF] cursor-pointer">
              Sign In
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
