import { useState, type FormEvent } from 'react';
import { Download, RotateCcw, Server, Trash2, Check, LogOut } from 'lucide-react';
import type { AppDataState, NotificationSettings, PageId, StudentProfile } from '../types/wellness';
import { DEMO_AVATARS } from '../data/demoData';
import { GeometricAvatar } from '../components/Illustrations';
import { CircularBackButton, CurvedHeroHeader, StatusBanner, ToggleSwitch, WarmCard } from '../components/UiPrimitives';
import {
  getConfiguredApiBaseUrl,
  isDemoModeEnabled,
  setConfiguredApiBaseUrl,
  setDemoModeEnabled,
} from '../services/api';

export function SettingsPage({
  data,
  onSaveProfile,
  onSaveNotifications,
  onResetDemoData,
  onToggleDemoMode,
  onNavigate,
}: {
  data: AppDataState;
  onSaveProfile: (profile: StudentProfile) => Promise<void>;
  onSaveNotifications: (notifications: NotificationSettings) => Promise<void>;
  onResetDemoData: () => void;
  onToggleDemoMode: (enabled: boolean) => void;
  onNavigate: (page: PageId) => void;
}) {
  const [profileDraft, setProfileDraft] = useState<StudentProfile>(data.profile);
  const [notifDraft, setNotifDraft] = useState<NotificationSettings>(data.notifications);
  const [demoMode, setDemoMode] = useState<boolean>(isDemoModeEnabled());
  const [apiUrl, setApiUrl] = useState<string>(getConfiguredApiBaseUrl());
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = {
      ...profileDraft,
      preferredName: profileDraft.name.trim().split(' ')[0] || profileDraft.preferredName,
    };
    await onSaveProfile(trimmed);
    setStatusMsg('Profile details saved successfully.');
    setTimeout(() => setStatusMsg(null), 2600);
  };

  const handleNotifToggle = async (key: keyof NotificationSettings, value: boolean) => {
    const next = { ...notifDraft, [key]: value };
    setNotifDraft(next);
    await onSaveNotifications(next);
  };

  const handleBackendSave = () => {
    setConfiguredApiBaseUrl(apiUrl);
    setDemoModeEnabled(demoMode);
    onToggleDemoMode(demoMode);
    setStatusMsg(
      demoMode
        ? 'Demo Mode enabled — using local synthetic data.'
        : `FastAPI backend URL saved (${apiUrl || 'none configured'}).`
    );
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mindful-student-data-export.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <CurvedHeroHeader tone="olive">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <CircularBackButton onClick={() => onNavigate('dashboard')} label="Back to dashboard" />
            <GeometricAvatar avatarId={profileDraft.avatarId} size={62} />
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#FFFFFF]">
                Profile &amp; Privacy Settings
              </h1>
              <p className="text-sm text-[#DCE7B9]">
                {profileDraft.name} · {profileDraft.email}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('auth')}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#0B0B0B]/35 px-4 py-2 text-xs font-bold text-[#FFFFFF] hover:bg-[#0B0B0B]/55 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Switch Account
          </button>
        </div>
      </CurvedHeroHeader>

      {statusMsg && <StatusBanner tone="success" message={statusMsg} />}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Personal Information matching Figma */}
        <WarmCard className="lg:col-span-7">
          <h2 className="text-xl font-bold text-[#FFFFFF]">Personal Information</h2>
          <form onSubmit={handleProfileSave} className="mt-4 space-y-4">
            <div>
              <p className="text-xs font-semibold text-[#B8B8B8] mb-2">Choose Your Avatar</p>
              <div className="flex flex-wrap gap-3">
                {DEMO_AVATARS.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    aria-label={`Use ${av.label} avatar`}
                    onClick={() => setProfileDraft((p) => ({ ...p, avatarId: av.id }))}
                    className={`rounded-full p-1 transition cursor-pointer ${
                      profileDraft.avatarId === av.id
                        ? 'ring-3 ring-[#9BB068] scale-105'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    <GeometricAvatar avatarId={av.id} size={46} />
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="set-name" className="block text-xs font-semibold text-[#B8B8B8] mb-1">
                  Full Name
                </label>
                <input
                  id="set-name"
                  type="text"
                  value={profileDraft.name}
                  onChange={(e) => setProfileDraft((p) => ({ ...p, name: e.target.value }))}
                  className="w-full rounded-full border border-[#333333] bg-[#0B0B0B] px-4 py-2.5 text-sm text-[#FFFFFF] focus:border-[#9BB068] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="set-pronouns" className="block text-xs font-semibold text-[#B8B8B8] mb-1">
                  Pronouns
                </label>
                <input
                  id="set-pronouns"
                  type="text"
                  value={profileDraft.pronouns}
                  onChange={(e) => setProfileDraft((p) => ({ ...p, pronouns: e.target.value }))}
                  className="w-full rounded-full border border-[#333333] bg-[#0B0B0B] px-4 py-2.5 text-sm text-[#FFFFFF] focus:border-[#9BB068] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="set-uni" className="block text-xs font-semibold text-[#B8B8B8] mb-1">
                  University
                </label>
                <input
                  id="set-uni"
                  type="text"
                  value={profileDraft.university}
                  onChange={(e) => setProfileDraft((p) => ({ ...p, university: e.target.value }))}
                  className="w-full rounded-full border border-[#333333] bg-[#0B0B0B] px-4 py-2.5 text-sm text-[#FFFFFF] focus:border-[#9BB068] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="set-year" className="block text-xs font-semibold text-[#B8B8B8] mb-1">
                  Year &amp; Major
                </label>
                <input
                  id="set-year"
                  type="text"
                  value={profileDraft.yearOfStudy}
                  onChange={(e) => setProfileDraft((p) => ({ ...p, yearOfStudy: e.target.value }))}
                  className="w-full rounded-full border border-[#333333] bg-[#0B0B0B] px-4 py-2.5 text-sm text-[#FFFFFF] focus:border-[#9BB068] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="set-em-name" className="block text-xs font-semibold text-[#B8B8B8] mb-1">
                  Emergency Contact Name
                </label>
                <input
                  id="set-em-name"
                  type="text"
                  value={profileDraft.emergencyContactName}
                  onChange={(e) =>
                    setProfileDraft((p) => ({ ...p, emergencyContactName: e.target.value }))
                  }
                  className="w-full rounded-full border border-[#333333] bg-[#0B0B0B] px-4 py-2.5 text-sm text-[#FFFFFF] focus:border-[#9BB068] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="set-em-phone" className="block text-xs font-semibold text-[#B8B8B8] mb-1">
                  Emergency Contact Phone
                </label>
                <input
                  id="set-em-phone"
                  type="tel"
                  value={profileDraft.emergencyContactPhone}
                  onChange={(e) =>
                    setProfileDraft((p) => ({ ...p, emergencyContactPhone: e.target.value }))
                  }
                  className="w-full rounded-full border border-[#333333] bg-[#0B0B0B] px-4 py-2.5 text-sm text-[#FFFFFF] focus:border-[#9BB068] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#2E2E2E] px-7 py-2.5 text-sm font-bold text-[#FFFFFF] hover:bg-[#3F3F3F] transition cursor-pointer"
            >
              <Check className="h-4 w-4" />
              Save Settings
            </button>
          </form>
        </WarmCard>

        {/* Notifications matching Figma */}
        <WarmCard className="lg:col-span-5 divide-y divide-[#FFFFFF]/[0.08]">
          <h2 className="text-xl font-bold text-[#FFFFFF] pb-2">Notifications</h2>
          <ToggleSwitch
            checked={notifDraft.pushEnabled}
            onChange={(v) => handleNotifToggle('pushEnabled', v)}
            label="Push Notifications"
            description="Gentle daily wellness nudges"
          />
          <ToggleSwitch
            checked={notifDraft.weeklyPhq4Reminder}
            onChange={(v) => handleNotifToggle('weeklyPhq4Reminder', v)}
            label="Weekly PHQ-4 Reminder"
            description="Sunday evening check-in prompt"
          />
          <ToggleSwitch
            checked={notifDraft.supportAlerts}
            onChange={(v) => handleNotifToggle('supportAlerts', v)}
            label="Support Alert Escalation"
            description="Highlight campus care when stress spikes"
            accent="orange"
          />
          <ToggleSwitch
            checked={notifDraft.soundEnabled}
            onChange={(v) => handleNotifToggle('soundEnabled', v)}
            label="Breathing Audio Cues"
            description="Soft chime when timers complete"
          />
          <ToggleSwitch
            checked={notifDraft.weeklyDigestEmail}
            onChange={(v) => handleNotifToggle('weeklyDigestEmail', v)}
            label="Weekly Email Summary"
            description="Receive calm progress highlights"
            accent="purple"
          />
        </WarmCard>
      </div>

      {/* FastAPI Connection & Privacy Controls */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <WarmCard className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2.5">
            <Server className="h-5 w-5 text-[#9BB068]" />
            <h2 className="text-xl font-bold text-[#FFFFFF]">Backend &amp; Demo Mode</h2>
          </div>
          <ToggleSwitch
            checked={demoMode}
            onChange={setDemoMode}
            label="Demo Mode (Synthetic Local Data)"
            description="Keep all check-ins, journals, and chats stored locally using placeholder API responses."
          />
          <div>
            <label htmlFor="api-base" className="block text-xs font-semibold text-[#B8B8B8] mb-1">
              Python FastAPI Base URL (Public Config)
            </label>
            <input
              id="api-base"
              type="url"
              value={apiUrl}
              onChange={(e) => setApiUrl(e.target.value)}
              placeholder="http://localhost:8000/api/v1"
              className="w-full rounded-full border border-[#333333] bg-[#0B0B0B] px-4 py-2.5 text-sm text-[#FFFFFF] placeholder-[#686868] focus:border-[#9BB068] focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleBackendSave}
              className="rounded-full bg-[#9BB068] px-5 py-2.5 text-sm font-bold text-[#0B0B0B] hover:bg-[#ACC07A] cursor-pointer"
            >
              Apply Connection Settings
            </button>
            <button
              type="button"
              onClick={() => onNavigate('consent')}
              className="rounded-full bg-[#262626] px-5 py-2.5 text-sm font-bold text-[#FFFFFF] hover:bg-[#333333] cursor-pointer"
            >
              Manage Consent
            </button>
          </div>
        </WarmCard>

        {/* Data Export & Danger Zone matching Figma */}
        <WarmCard className="lg:col-span-5 flex flex-col justify-between gap-5">
          <div>
            <h2 className="text-xl font-bold text-[#FFFFFF]">Data &amp; Danger Zone</h2>
            <p className="mt-1 text-sm text-[#B8B8B8]">
              Download a full copy of your records or reset Demo Mode back to fresh synthetic data.
            </p>
            <button
              type="button"
              onClick={handleExportJson}
              className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[#262626] px-4 py-2.5 text-sm font-bold text-[#FFFFFF] hover:bg-[#333333] cursor-pointer"
            >
              <Download className="h-4 w-4" />
              Export My Data (JSON)
            </button>
          </div>

          <div className="rounded-2xl bg-[#5E2108]/65 p-4 border border-[#FE814B]/40">
            <p className="text-xs font-bold text-[#FFA57D]">Danger Zone</p>
            <p className="mt-1 text-xs text-[#FFD9C8]">
              Resetting clears any edits you made in local storage and restores the demo baseline.
            </p>
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="mt-3 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-[#FE814B] px-4 py-2 text-xs font-bold text-[#0B0B0B] hover:bg-[#FF9466] cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              Reset Local Demo Data
            </button>
          </div>
        </WarmCard>
      </div>

      {confirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-dialog-title"
            className="w-full max-w-[380px] rounded-[32px] bg-[#121212] p-6 text-center shadow-2xl border border-[#FFFFFF]/10"
          >
            <RotateCcw className="mx-auto h-10 w-10 text-[#FE814B]" />
            <h2 id="reset-dialog-title" className="mt-4 text-xl font-extrabold text-[#FFFFFF]">
              Reset all local data?
            </h2>
            <p className="mt-1.5 text-sm text-[#B8B8B8]">
              Your demo journals, check-ins, and chats will return to the default sample state.
            </p>
            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="w-full min-h-[44px] rounded-full bg-[#262626] text-sm font-bold text-[#FFFFFF] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetDemoData();
                  setConfirmReset(false);
                  setStatusMsg('Local demo data restored to baseline.');
                }}
                className="w-full min-h-[44px] rounded-full bg-[#FE814B] text-sm font-bold text-[#0B0B0B] cursor-pointer"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
