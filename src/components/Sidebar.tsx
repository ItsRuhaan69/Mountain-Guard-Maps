import React from 'react';
import {
  LayoutDashboard,
  Map,
  CarFront,
  Radio,
  Wind,
  Settings,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { AppPage } from '../types';
import { BrandLogo } from './BrandLogo';

export const NAV_ITEMS: { id: AppPage; label: string; shortLabel: string; Icon: React.ElementType }[] = [
  { id: 'overview', label: 'Overview', shortLabel: 'Home', Icon: LayoutDashboard },
  { id: 'map', label: 'Live Map', shortLabel: 'Map', Icon: Map },
  { id: 'vehicles', label: 'Vehicles', shortLabel: 'Cars', Icon: CarFront },
  { id: 'sensors', label: 'Mountain Guard', shortLabel: 'Guard', Icon: Radio },
  { id: 'aqi', label: 'Air Quality', shortLabel: 'AQI', Icon: Wind },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', Icon: Settings },
];

export function Sidebar() {
  const { activePage, setActivePage, settings, simulation } = useAppState();
  const isDemo = settings.operatingMode === 'demo';

  return (
    <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-[var(--bg-secondary)] border-r border-[var(--border-subtle)] z-30">
      {/* Brand Block */}
      <div className="px-5 pt-5 pb-4 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-3">
          <BrandLogo className="w-10 h-10 shrink-0" />
          <div className="min-w-0">
            <span className="block text-sm font-display font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap">
              Mountain Guard Maps
            </span>
            <span className="block text-[11px] text-[var(--text-secondary)] truncate">
              Navigate smarter. Stay alert.
            </span>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main navigation">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const active = activePage === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActivePage(id)}
              aria-current={active ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[var(--bg-card)] text-[#55E6B0] border border-[var(--border-subtle)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]/50 border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Sidebar Mode & Clock Footer */}
      <div className="p-4 border-t border-[var(--border-subtle)] space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[var(--text-secondary)]">Operating Mode</span>
          <span
            className={`font-semibold ${
              isDemo ? 'text-[#55E6B0]' : 'text-[#F4B740]'
            }`}
          >
            {isDemo ? 'Demo Mode' : 'Connected'}
          </span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-[var(--text-secondary)]">Simulated Time</span>
          <span className="font-mono-tabular font-medium text-[var(--text-primary)]">
            {isDemo ? simulation.simulatedClock : '--:--:--'}
          </span>
        </div>
      </div>
    </aside>
  );
}
