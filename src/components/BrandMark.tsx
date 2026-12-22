import React from 'react';
import { getT } from '../i18n/translations';
import { Language } from '../types';

export const BrandMark: React.FC<{ size?: 'sm' | 'md'; dark?: boolean }> = ({
  size = 'md',
  dark = false,
}) => {
  const dim = size === 'sm' ? 'w-7 h-7' : 'w-9 h-9';
  return (
    <div
      className={`${dim} rounded-lg flex items-center justify-center shrink-0 ${
        dark
          ? 'bg-white/10 border border-white/15 text-white'
          : 'bg-[#0F4C81] text-white shadow-sm shadow-[#0F4C81]/20'
      }`}
    >
      <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5" stroke="currentColor" strokeWidth="2">
        <path
          d="M12 3L4.5 6.5V12C4.5 16.5 7.7 20.3 12 21.5C16.3 20.3 19.5 16.5 19.5 12V6.5L12 3Z"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M9 12.2L11 14.2L15.5 9.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

export const StatusBadge: React.FC<{
  status: string;
  lang: Language;
  size?: 'xs' | 'sm';
}> = ({ status, lang, size = 'sm' }) => {
  const t = getT(lang);
  const label = (t.status as Record<string, string>)[status] ?? status;

  const styles: Record<string, string> = {
    neu: 'bg-sky-50 text-sky-700 border-sky-200',
    in_vorbereitung: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    abstinenz_aktiv: 'bg-amber-50 text-amber-800 border-amber-200',
    mpu_bereit: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    abgeschlossen: 'bg-slate-100 text-slate-700 border-slate-200',
    in_pruefung: 'bg-amber-50 text-amber-800 border-amber-200',
    genehmigt: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    nachforderung: 'bg-rose-50 text-rose-700 border-rose-200',
    angefragt: 'bg-amber-50 text-amber-800 border-amber-200',
    bestaetigt: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    verschoben: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    storniert: 'bg-rose-50 text-rose-700 border-rose-200',
    teilgenommen: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    ausstehend: 'bg-slate-100 text-slate-600 border-slate-200',
    signiert: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    nicht_gesendet: 'bg-slate-100 text-slate-600 border-slate-200',
    bereit: 'bg-sky-50 text-sky-700 border-sky-200',
    gesendet: 'bg-amber-50 text-amber-800 border-amber-200',
    eingegangen: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    geplant: 'bg-sky-50 text-sky-700 border-sky-200',
    eingereicht: 'bg-amber-50 text-amber-800 border-amber-200',
    geprueft: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    offen: 'bg-amber-50 text-amber-800 border-amber-200',
    ausgefuellt: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    bezahlt: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    angebot: 'bg-sky-50 text-sky-700 border-sky-200',
  };

  const cls = styles[status] ?? 'bg-slate-100 text-slate-700 border-slate-200';
  const pad = size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs';

  return (
    <span className={`inline-flex items-center font-medium rounded-full border whitespace-nowrap ${pad} ${cls}`}>
      {label}
    </span>
  );
};
