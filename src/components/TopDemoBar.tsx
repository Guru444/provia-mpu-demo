import React from 'react';
import {
  Monitor,
  Smartphone,
  Columns2,
  Scale,
  RefreshCw,
  X,
  Globe,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { getT } from '../i18n/translations';
import { BrandMark } from './BrandMark';
import { ViewMode } from '../types';

export const TopDemoBar: React.FC = () => {
  const {
    lang,
    setLang,
    viewMode,
    setViewMode,
    toasts,
    dismissToast,
  } = useApp();
  const t = getT(lang);

  const modes: { id: ViewMode; label: string; icon: React.ReactNode }[] = [
    { id: 'split', label: t.switcher.split, icon: <Columns2 className="w-3.5 h-3.5" /> },
    { id: 'web', label: t.switcher.web, icon: <Monitor className="w-3.5 h-3.5" /> },
    { id: 'mobile', label: t.switcher.mobile, icon: <Smartphone className="w-3.5 h-3.5" /> },
    { id: 'lawfirm', label: t.switcher.lawfirm, icon: <Scale className="w-3.5 h-3.5" /> },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-slate-950 text-white border-b border-slate-800 px-4 lg:px-6 h-14 flex items-center justify-between gap-3">
        {/* Left: Brand */}
        <div className="flex items-center gap-2.5 shrink-0">
          <BrandMark size="sm" dark />
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-sm tracking-tight text-white">
                {t.brand.name}
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                <RefreshCw className="w-2.5 h-2.5" />
                {t.switcher.syncBadge}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden md:block">{t.brand.subtitle}</p>
          </div>
        </div>

        {/* Center: View Mode Switcher */}
        <nav className="flex items-center bg-slate-900 p-1 rounded-lg border border-slate-800 overflow-x-auto">
          {modes.map((m) => {
            const active = viewMode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setViewMode(m.id)}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#0F4C81] text-white shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                }`}
              >
                {m.icon}
                <span className="hidden sm:inline">{m.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: DE/TR Language Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            className="flex items-center bg-slate-900 border border-slate-700/80 rounded-lg p-0.5"
            aria-label="Language Switcher"
          >
            <Globe className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-1 hidden sm:block" />
            <button
              onClick={() => setLang('de')}
              className={`px-2 py-1 rounded text-xs font-semibold transition-colors cursor-pointer ${
                lang === 'de' ? 'bg-white text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              DE
            </button>
            <button
              onClick={() => setLang('tr')}
              className={`px-2 py-1 rounded text-xs font-semibold transition-colors cursor-pointer ${
                lang === 'tr' ? 'bg-white text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              TR
            </button>
          </div>
        </div>
      </header>

      {/* Live Sync Toast Stack */}
      {toasts.length > 0 && (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="pointer-events-auto bg-slate-900/95 backdrop-blur text-white border border-slate-700/90 rounded-xl p-3.5 shadow-xl flex items-start gap-3 animate-[fadeIn_0.2s_ease-out]"
            >
              <div
                className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                  toast.source === 'mobile'
                    ? 'bg-emerald-400'
                    : toast.source === 'lawfirm'
                    ? 'bg-amber-400'
                    : 'bg-sky-400'
                }`}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-white truncate">{toast.title}</p>
                  <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/10 text-slate-300 shrink-0">
                    {toast.source === 'mobile'
                      ? 'Mobil → Web'
                      : toast.source === 'lawfirm'
                      ? 'Kanzlei'
                      : 'Web → Mobil'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">{toast.description}</p>
              </div>
              <button
                onClick={() => dismissToast(toast.id)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
};
