import React from 'react';
import { AppStateProvider, useAppState } from './context/AppStateContext';
import { AppLayout } from './components/AppLayout';
import { OverviewDashboard } from './pages/OverviewDashboard';
import { LiveMapPage } from './pages/LiveMapPage';
import { VehiclesPage } from './pages/VehiclesPage';
import { MountainGuardPage } from './pages/MountainGuardPage';
import { AirQualityPage } from './pages/AirQualityPage';
import { SettingsPage } from './pages/SettingsPage';

function ActivePageView() {
  const { activePage } = useAppState();

  switch (activePage) {
    case 'overview':
      return <OverviewDashboard />;
    case 'map':
      return <LiveMapPage />;
    case 'vehicles':
      return <VehiclesPage />;
    case 'sensors':
      return <MountainGuardPage />;
    case 'aqi':
      return <AirQualityPage />;
    case 'settings':
      return <SettingsPage />;
    default:
      return <OverviewDashboard />;
  }
}

export default function App() {
  return (
    <AppStateProvider>
      <AppLayout>
        <ActivePageView />
      </AppLayout>
    </AppStateProvider>
  );
}
