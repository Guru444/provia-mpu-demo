import React from 'react';
import { AppProvider, useApp } from './store/AppContext';
import { TopDemoBar } from './components/TopDemoBar';
import { WebDashboard } from './components/web/WebDashboard';
import { MobileApp } from './components/mobile/MobileApp';
import { LawFirmPortal } from './components/lawfirm/LawFirmPortal';

const AppShell: React.FC = () => {
  const { viewMode, lang } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-slate-100/80">
      <TopDemoBar />

      {viewMode === 'web' && (
        <div className="flex-1">
          <WebDashboard />
        </div>
      )}

      {viewMode === 'mobile' && (
        <div className="flex-1 flex flex-col items-center justify-center py-6 px-4 bg-gradient-to-b from-slate-100 to-slate-200/70">
          <MobileApp />
        </div>
      )}

      {viewMode === 'split' && (
        <div className="flex-1 grid grid-cols-1 xl:grid-cols-[1fr_430px] min-h-[calc(100vh-3.5rem)]">
          {/* Left: Full Web Admin Dashboard */}
          <div className="min-w-0 border-r border-slate-200/90 bg-slate-50">
            <WebDashboard compact />
          </div>

          {/* Right: Live Synchronized Mobile Client App */}
          <aside className="bg-slate-200/60 flex flex-col items-center justify-start py-3 px-3 border-t xl:border-t-0 border-slate-200">
            <div className="text-center mb-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                {lang === 'de'
                  ? 'Klienten-App (Live-Synchronisation mit Dashboard)'
                  : 'Müşteri Uygulaması (Panel ile Canlı Senkronize)'}
              </span>
            </div>
            <MobileApp />
          </aside>
        </div>
      )}

      {viewMode === 'lawfirm' && (
        <div className="flex-1 bg-slate-50">
          <LawFirmPortal />
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
