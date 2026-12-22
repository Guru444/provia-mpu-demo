import React, { useState } from 'react';
import { Scale, ShieldCheck, FileText, Download, Lock, Building2 } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { getT } from '../../i18n/translations';
import { StatusBadge } from '../BrandMark';

export const LawFirmPortal: React.FC = () => {
  const { lang, clients } = useApp();
  const t = getT(lang);

  const authorizedCases = clients.filter((c) => c.lawFirmAccess.enabled);
  const [selectedId, setSelectedId] = useState<string>(authorizedCases[0]?.id ?? '');
  const activeCase = authorizedCases.find((c) => c.id === selectedId) ?? authorizedCases[0];

  return (
    <div className="max-w-6xl mx-auto p-4 lg:p-8 space-y-6">
      {/* Top Security Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-slate-800">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 flex items-center justify-center shrink-0">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-white">{t.lawfirm.banner}</h1>
              <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Read-Only
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1">{t.lawfirm.subtitle}</p>
          </div>
        </div>
        <div className="text-left md:text-right shrink-0 text-xs">
          <p className="text-slate-400 text-[10px] uppercase tracking-wider">{t.lawfirm.loggedInAs}</p>
          <p className="font-semibold text-white">Kanzlei Dr. Weber & Partner</p>
          <p className="text-[11px] text-slate-400">RA Dr. Stefan Weber</p>
        </div>
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Authorized Cases List */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              {t.lawfirm.authorizedCases}
            </h2>
            <span className="text-xs font-bold text-[#0F4C81]">{authorizedCases.length}</span>
          </div>
          <div className="divide-y divide-slate-100">
            {authorizedCases.map((c) => {
              const active = activeCase?.id === c.id;
              const sharedCount = c.documents.filter((d) => d.sharedWithLawFirm).length;
              return (
                <button
                  key={c.id}
                  onClick={() => setSelectedId(c.id)}
                  className={`w-full text-left p-4 transition-colors cursor-pointer ${
                    active ? 'bg-sky-50/80 border-l-2 border-l-[#0F4C81]' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900">
                      {c.firstName} {c.lastName}
                    </p>
                    <span className="text-[10px] font-mono text-slate-400">{c.caseNumber}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {lang === 'de' ? c.lawFirmAccess.reasonDe : c.lawFirmAccess.reasonTr}
                  </p>
                  <p className="text-[10px] font-semibold text-[#0F4C81] mt-1.5">
                    {sharedCount} {t.lawfirm.sharedDocsOnly}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scoped Case Detail */}
        <div className="lg:col-span-2 space-y-4">
          {activeCase ? (
            <>
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-bold text-slate-900">
                        {activeCase.firstName} {activeCase.lastName}
                      </h2>
                      <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                        {activeCase.caseNumber}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {lang === 'de' ? activeCase.reasonDetailDe : activeCase.reasonDetailTr}
                    </p>
                  </div>
                  <button
                    onClick={() => {}}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0F4C81] text-white text-xs font-semibold cursor-pointer self-start"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {t.lawfirm.downloadDossier}
                  </button>
                </div>

                {/* Authority Request Status */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <Building2 className="w-4 h-4 text-[#0F4C81]" />
                    <div>
                      <p className="text-[11px] text-slate-500">{t.lawfirm.authorityStatus}</p>
                      <p className="text-xs font-semibold text-slate-900">
                        {activeCase.aktenanforderung.authorityName}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={activeCase.aktenanforderung.status} lang={lang} />
                </div>

                {/* Only Shared Documents */}
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2.5">
                    {t.lawfirm.sharedDocsOnly}
                  </h3>
                  {activeCase.documents.filter((d) => d.sharedWithLawFirm).length === 0 ? (
                    <p className="text-xs text-slate-500 py-4 text-center border border-dashed border-slate-200 rounded-xl">
                      {t.lawfirm.noSharedDocs}
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {activeCase.documents
                        .filter((d) => d.sharedWithLawFirm)
                        .map((doc) => (
                          <div
                            key={doc.id}
                            className="p-3 rounded-xl border border-slate-200/80 flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <FileText className="w-4 h-4 text-[#0F4C81] shrink-0" />
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-slate-900 truncate">
                                  {lang === 'de' ? doc.titleDe : doc.titleTr}
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  {doc.fileName} • {doc.fileSize} • {doc.uploadedAt}
                                </p>
                              </div>
                            </div>
                            <StatusBadge status={doc.status} lang={lang} size="xs" />
                          </div>
                        ))}
                    </div>
                  )}
                </div>

                {/* Privacy Guarantee */}
                <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-500">
                  <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{t.lawfirm.privacyNotice}</span>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-xs text-slate-500">
              <ShieldCheck className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              {lang === 'de'
                ? 'Aktuell sind keine Mandate für diese Kanzlei freigegeben.'
                : 'Bu avukatlık bürosu için şu an yetkilendirilmiş dosya yok.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
