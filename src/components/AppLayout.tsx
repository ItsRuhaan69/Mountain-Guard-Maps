import React from 'react';
import { Settings as SettingsIcon, Volume2, VolumeX } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { BrandLogo } from './BrandLogo';
import { Sidebar, NAV_ITEMS } from './Sidebar';
import { MobileNavigation } from './MobileNavigation';
import { AlertToast } from './AlertToast';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const {
    activePage,
    setActivePage,
    settings,
    updateSettings,
    sensors,
  } = useAppState();

  const currentNav = NAV_ITEMS.find((n) => n.id === activePage);
  const isDemo = settings.operatingMode === 'demo';
  const buzzerRinging = isDemo && settings.soundEnabled && (sensors.roadA.buzzerOn || sensors.roadB.buzzerOn);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] flex flex-col md:flex-row">
      <Sidebar />

      <div className="flex-1 md:pl-64 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 h-16 bg-[var(--bg-primary)]/92 border-b border-[var(--border-subtle)] backdrop-blur-sm px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="md:hidden shrink-0">
              <BrandLogo className="w-8 h-8" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-display font-bold text-[var(--text-primary)] truncate">
                {currentNav?.label ?? 'Overview'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Mode Switch / Indicator Badge */}
            <button
              type="button"
              onClick={() =>
                updateSettings({
                  operatingMode: isDemo ? 'connected' : 'demo',
                })
              }
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                isDemo
                  ? 'bg-[#55E6B0]/14 text-[#55E6B0] border-[#55E6B0]/30 hover:bg-[#55E6B0]/20'
                  : 'bg-[#F4B740]/14 text-[#F4B740] border-[#F4B740]/30 hover:bg-[#F4B740]/20'
              }`}
              title="Toggle between Demo Mode and Connected Mode"
            >
              {isDemo ? 'Demo Mode' : 'Connected Mode'}
            </button>

            {/* User-Controlled Active Buzzer Sound Toggle */}
            <button
              type="button"
              onClick={() =>
                updateSettings({ soundEnabled: !settings.soundEnabled })
              }
              className={`inline-flex items-center gap-1.5 px-3 h-9 rounded-xl border text-xs font-medium transition-colors shrink-0 whitespace-nowrap ${
                buzzerRinging
                  ? 'bg-[#FF5C67]/16 text-[#FF5C67] border-[#FF5C67]/40'
                  : settings.soundEnabled
                    ? 'bg-[var(--bg-card)] border-[#55E6B0]/35 text-[#55E6B0]'
                    : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
              aria-label={settings.soundEnabled ? 'Mute buzzer audio' : 'Enable buzzer audio'}
              title={settings.soundEnabled ? 'Buzzer audio ON (click to mute)' : 'Buzzer audio muted (click to enable)'}
            >
              {settings.soundEnabled ? (
                <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {buzzerRinging ? 'Buzzer Ringing' : settings.soundEnabled ? 'Buzzer ON' : 'Muted'}
              </span>
            </button>

            {/* Quick Settings Access */}
            <button
              type="button"
              onClick={() => setActivePage('settings')}
              className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors shrink-0 ${
                activePage === 'settings'
                  ? 'bg-[#54B8FF]/16 text-[#54B8FF] border-[#54B8FF]/35'
                  : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
              aria-label="Open Settings"
              title="Settings"
            >
              <SettingsIcon className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 pb-24 md:pb-8 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>

      <MobileNavigation />
      <AlertToast />
    </div>
  );
}
