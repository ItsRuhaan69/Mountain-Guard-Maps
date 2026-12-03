import React from 'react';
import { AlertTriangle, Radio, X } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';

export function AlertToast() {
  const { alerts, dismissAlert } = useAppState();

  if (alerts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 md:bottom-5 right-4 z-[1000] flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
      role="region"
      aria-label="Simulation alerts"
    >
      {alerts.slice(0, 2).map((alert) => {
        const isDanger = alert.severity === 'danger';
        return (
          <div
            key={alert.id}
            role="alert"
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-2xl border shadow-lg transition-all duration-200 bg-[var(--bg-card)] ${
              isDanger
                ? 'border-[#FF5C67]/45'
                : 'border-[#F4B740]/45'
            }`}
          >
            <div
              className={`mt-0.5 p-2 rounded-xl shrink-0 ${
                isDanger
                  ? 'bg-[#FF5C67]/15 text-[#FF5C67]'
                  : 'bg-[#F4B740]/15 text-[#F4B740]'
              }`}
            >
              {alert.type === 'sensor' ? (
                <Radio className="w-4 h-4" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-4 h-4" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                  {alert.title}
                </p>
                <span className="text-[11px] font-mono-tabular text-[var(--text-secondary)] shrink-0">
                  {alert.timestamp}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                {alert.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => dismissAlert(alert.id)}
              className="p-1 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors shrink-0"
              aria-label="Dismiss alert"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
