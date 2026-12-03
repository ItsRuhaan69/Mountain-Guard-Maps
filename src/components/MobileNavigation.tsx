import React from 'react';
import { useAppState } from '../context/AppStateContext';
import { NAV_ITEMS } from './Sidebar';

export function MobileNavigation() {
  const { activePage, setActivePage } = useAppState();

  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[var(--bg-secondary)]/96 border-t border-[var(--border-subtle)] backdrop-blur-sm"
      aria-label="Mobile navigation"
    >
      <div className="grid grid-cols-6 h-16">
        {NAV_ITEMS.map(({ id, shortLabel, Icon }) => {
          const active = activePage === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActivePage(id)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors min-h-[44px] ${
                active
                  ? 'text-[#55E6B0]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate max-w-full px-1">{shortLabel}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
