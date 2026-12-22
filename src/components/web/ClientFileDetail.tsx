import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  Lock,
  Send,
  Scale,
  Clock,
  ShieldAlert,
  Bell,
  BellOff,
  Check,
  X,
  Plus,
  Building2,
  FileSignature,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { getT } from '../../i18n/translations';
import { ClientCase } from '../../types';
import { StatusBadge } from '../BrandMark';

type DetailTab = 'overview' | 'documents' | 'authority' | 'questionnaires' | 'notes' | 'lawfirm' | 'history';

export const ClientFileDetail: React.FC<{
  client: ClientCase;
  onBack: () => void;
}> = ({ client, onBack }) => {
  const {
    lang,
    staff,
    reassignClient,
    updateDocumentStatus,
    sendAuthorityRequest,
    markAuthorityReceived,
    addInternalNote,
    addClientTask,
    toggleTaskComplete,
    toggleLawFirmAccess,
    toggleDocumentLawFirmShare,
    setViewMode,
  } = useApp();
  const t = getT(lang);

  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [noteInput, setNoteInput] = useState('');
  const [noteCategory, setNoteCategory] = useState<'psychologie' | 'verwaltung' | 'behoerde'>('psychologie');
  const [taskInput, setTaskInput] = useState('');
  const [authorityName, setAuthorityName] = useState(client.aktenanforderung.authorityName);
  const [deliveryMethod, setDeliveryMethod] = useState<ClientCase['aktenanforderung']['deliveryMethod']>(
    client.aktenanforderung.deliveryMethod
  );

  const tabs: { id: DetailTab; label: string }[] = [
    { id: 'overview', label: t.clients.tabs.overview },
    { id: 'documents', label: t.clients.tabs.documents },
    { id: 'authority', label: t.clients.tabs.authority },
    { id: 'questionnaires', label: t.clients.tabs.questionnaires },
    { id: 'notes', label: t.clients.tabs.notes },
    { id: 'lawfirm', label: t.clients.tabs.lawfirm },
    { id: 'history', label: t.clients.tabs.history },
  ];

  const remainingUnits = client.packageInfo.totalSessions - client.packageInfo.usedSessions;

  return (
    <div className="space-y-4">
      {/* Top Back + Client Header Card */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        {t.clients.backToList}
      </button>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-[#0F4C81]/10 text-[#0F4C81] font-display font-bold text-base flex items-center justify-center shrink-0">
              {client.firstName[0]}
              {client.lastName[0]}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">
                  {client.firstName} {client.lastName}
                </h2>
                <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                  {client.caseNumber}
                </span>
                <StatusBadge status={client.status} lang={lang} />
              </div>
              <p className="text-xs text-slate-600 mt-1">
                {lang === 'de' ? client.reasonDetailDe : client.reasonDetailTr}
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-[11px] text-slate-500">
                <span>{client.city}</span>
                <span>•</span>
                <span>{client.email}</span>
                <span>•</span>
                <span>{client.phone}</span>
                <span>•</span>
                <span>
                  {lang === 'de' ? 'Ziel-MPU:' : 'Hedef MPU:'}{' '}
                  <strong className="text-slate-700">{client.targetMpuDate}</strong>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Reassign Consultant */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5">
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {t.clients.reassign}
              </label>
              <select
                value={client.assignedStaffId}
                onChange={(e) => reassignClient(client.id, e.target.value)}
                className="bg-transparent text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
              >
                {staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Package Credits */}
            <div className="bg-sky-50 border border-sky-200/80 rounded-lg px-3 py-1.5 text-right">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-sky-700">
                {t.clients.package}
              </div>
              <div className="text-sm font-bold text-[#0F4C81] tabular-nums">
                {remainingUnits} / {client.packageInfo.totalSessions}{' '}
                <span className="text-[11px] font-medium">{t.clients.unitsRemaining}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="flex items-center gap-1 mt-5 pt-3 border-t border-slate-100 overflow-x-auto">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0F4C81] text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: Overview & Tasks */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Progress & Package Summary */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              {lang === 'de' ? 'Fallfortschritt & Paketübersicht' : 'Dosya İlerlemesi & Paket Özeti'}
            </h3>
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-600">
                  {lang === 'de' ? 'Gesamtfortschritt MPU-Vorbereitung' : 'Genel MPU Hazırlık İlerlemesi'}
                </span>
                <span className="font-bold text-[#0F4C81] tabular-nums">{client.progress}%</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#0F4C81] rounded-full transition-all duration-500"
                  style={{ width: `${client.progress}%` }}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                <p className="text-[11px] text-slate-500">{t.clients.vollmachtStatus}</p>
                <div className="mt-1">
                  <StatusBadge status={client.vollmacht.status} lang={lang} />
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                <p className="text-[11px] text-slate-500">{t.lawfirm.authorityStatus}</p>
                <div className="mt-1">
                  <StatusBadge status={client.aktenanforderung.status} lang={lang} />
                </div>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-100 text-xs">
              <p className="font-semibold text-slate-800">
                {lang === 'de' ? client.packageInfo.nameDe : client.packageInfo.nameTr}
              </p>
              <p className="text-slate-500 mt-0.5">
                {lang === 'de'
                  ? `Genutzt: ${client.packageInfo.usedSessions} • Frei: ${remainingUnits} • Stornofrist: ${client.packageInfo.cancellationWindowHours} Std.`
                  : `Kullanılan: ${client.packageInfo.usedSessions} • Kalan: ${remainingUnits} • İptal kuralı: ${client.packageInfo.cancellationWindowHours} saat`}
              </p>
            </div>
          </div>

          {/* Synchronized Tasks */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-3">
                {lang === 'de' ? 'Synchronisierte Aufgaben (Web & App)' : 'Senkronize Görevler (Web & Mobil)'}
              </h3>
              <div className="space-y-2">
                {client.tasks.map((task) => (
                  <label
                    key={task.id}
                    className="flex items-start gap-2.5 p-2.5 rounded-lg border border-slate-100 hover:bg-slate-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleTaskComplete(client.id, task.id, 'web')}
                      className="mt-0.5 rounded border-slate-300 text-[#0F4C81] focus:ring-[#0F4C81]"
                    />
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-xs font-medium ${
                          task.completed ? 'line-through text-slate-400' : 'text-slate-800'
                        }`}
                      >
                        {lang === 'de' ? task.titleDe : task.titleTr}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {lang === 'de' ? 'Fällig:' : 'Son tarih:'} {task.dueDate}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!taskInput.trim()) return;
                addClientTask(client.id, taskInput);
                setTaskInput('');
              }}
              className="flex gap-2 mt-4 pt-3 border-t border-slate-100"
            >
              <input
                type="text"
                value={taskInput}
                onChange={(e) => setTaskInput(e.target.value)}
                placeholder={t.clients.addTaskPlaceholder}
                className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:outline-none focus:border-[#0F4C81]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0F4C81] text-white text-xs font-medium hover:bg-[#0c3d68] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                {t.clients.addTask}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 2: Documents & Abstinence */}
      {activeTab === 'documents' && (
        <div className="space-y-4">
          {/* Documents Table */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                {lang === 'de' ? 'Eingereichte Dokumente & Nachweise' : 'Yüklenen Belgeler & Kanıtlar'}
              </h3>
              <span className="text-xs text-slate-500">{client.documents.length}</span>
            </div>
            <div className="divide-y divide-slate-100">
              {client.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {lang === 'de' ? doc.titleDe : doc.titleTr}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {doc.fileName} • {doc.fileSize} • {doc.uploadedAt}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={doc.status} lang={lang} size="xs" />
                    {doc.status !== 'genehmigt' && (
                      <button
                        onClick={() => updateDocumentStatus(client.id, doc.id, 'genehmigt')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-medium cursor-pointer"
                      >
                        <Check className="w-3 h-3" /> {t.dashboard.approve}
                      </button>
                    )}
                    {doc.status !== 'nachforderung' && (
                      <button
                        onClick={() => updateDocumentStatus(client.id, doc.id, 'nachforderung')}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 hover:border-rose-300 hover:text-rose-700 text-slate-600 text-[11px] font-medium cursor-pointer"
                      >
                        <X className="w-3 h-3" /> {t.dashboard.requestRevision}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Abstinence Program Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {lang === 'de' ? client.abstinenz.programDe : client.abstinenz.programTr}
                </h3>
                {client.abstinenz.required && (
                  <p className="text-xs text-slate-500 mt-0.5">
                    {client.abstinenz.startDate} – {client.abstinenz.endDate} (
                    {client.abstinenz.monthsCompleted}/{client.abstinenz.monthsTotal} {t.abstinence.months})
                  </p>
                )}
              </div>
            </div>
            {client.abstinenz.tests.length > 0 ? (
              <div className="space-y-2.5">
                {client.abstinenz.tests.map((test) => (
                  <div
                    key={test.id}
                    className="p-3 rounded-lg border border-slate-200/80 bg-slate-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-xs font-semibold text-slate-900">
                        {lang === 'de' ? test.titleDe : test.titleTr}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {test.date} {test.labName ? `• ${test.labName}` : ''}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {test.type === 'haaranalyse' ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                          <Bell className="w-3 h-3" />
                          {t.abstinence.hairReminderBadge}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-200/80 text-slate-700 border border-slate-300">
                          <BellOff className="w-3 h-3" />
                          {t.abstinence.urineNoNoticeBadge}
                        </span>
                      )}
                      <StatusBadge status={test.status} lang={lang} size="xs" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                {lang === 'de'
                  ? 'Für diesen Fall ist kein Abstinenzprogramm erforderlich.'
                  : 'Bu dosya için abstinans programı gerekmiyor.'}
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Digital Vollmacht & 1-Click Führerscheinakte Request */}
      {activeTab === 'authority' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Vollmacht Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileSignature className="w-4 h-4 text-[#0F4C81]" />
                <h3 className="text-sm font-bold text-slate-900">{t.clients.vollmachtStatus}</h3>
              </div>
              <StatusBadge status={client.vollmacht.status} lang={lang} />
            </div>

            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 text-xs space-y-1.5">
              <p className="text-slate-600">
                <span className="font-semibold text-slate-800">
                  {lang === 'de' ? 'Vorlage:' : 'Şablon:'}
                </span>{' '}
                {client.vollmacht.templateCode}
              </p>
              {client.vollmacht.status === 'signiert' ? (
                <>
                  <p className="text-emerald-700 font-medium flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    {lang === 'de'
                      ? `Digital signiert am ${client.vollmacht.signedAt}`
                      : `${client.vollmacht.signedAt} tarihinde dijital imzalandı`}
                  </p>
                  {client.vollmacht.signatureDataUrl && (
                    <div className="mt-2 bg-white border border-slate-200 rounded-lg p-2">
                      <img
                        src={client.vollmacht.signatureDataUrl}
                        alt="Digital Signature"
                        className="h-16 object-contain mx-auto"
                      />
                    </div>
                  )}
                </>
              ) : (
                <p className="text-amber-700">
                  {lang === 'de'
                    ? 'Wartet auf digitale Unterschrift des Klienten in der Mobil-App (Live-Test: in der App unter „Meine Akte“ unterschreiben).'
                    : 'Müşterinin mobil uygulamada imzalaması bekleniyor (Canlı test: Mobil uygulamada “Dosyam” sekmesinden imzalayın).'}
                </p>
              )}
            </div>
          </div>

          {/* 1-Click Authority Request Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#0F4C81]" />
                <h3 className="text-sm font-bold text-slate-900">{t.clients.authorityCardTitle}</h3>
              </div>
              <StatusBadge status={client.aktenanforderung.status} lang={lang} />
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  {t.clients.authorityLabel}
                </label>
                <input
                  type="text"
                  value={authorityName}
                  onChange={(e) => setAuthorityName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-[#0F4C81]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  {t.clients.deliveryMethod}
                </label>
                <select
                  value={deliveryMethod}
                  onChange={(e) =>
                    setDeliveryMethod(e.target.value as ClientCase['aktenanforderung']['deliveryMethod'])
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-[#0F4C81]"
                >
                  <option value="beA (Elektronisch)">beA (Elektronisch)</option>
                  <option value="Einschreiben (Post)">Einschreiben (Post)</option>
                  <option value="Verschlüsselte E-Mail">Verschlüsselte E-Mail</option>
                </select>
              </div>

              {client.aktenanforderung.sentAt && (
                <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <div>
                    <span className="text-slate-500 block text-[11px]">{t.clients.sentOn}</span>
                    <span className="font-semibold text-slate-900">{client.aktenanforderung.sentAt}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[11px]">{t.clients.expectedReturn}</span>
                    <span className="font-semibold text-slate-900">
                      {client.aktenanforderung.expectedReturnDate}
                    </span>
                  </div>
                </div>
              )}

              {client.vollmacht.status !== 'signiert' ? (
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                  {t.clients.signatureRequiredFirst}
                </div>
              ) : client.aktenanforderung.status === 'nicht_gesendet' ||
                client.aktenanforderung.status === 'bereit' ? (
                <button
                  onClick={() => sendAuthorityRequest(client.id, authorityName, deliveryMethod)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0F4C81] hover:bg-[#0c3d68] text-white text-xs font-semibold shadow-sm cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  {t.clients.oneClickSend}
                </button>
              ) : client.aktenanforderung.status === 'gesendet' ? (
                <button
                  onClick={() => markAuthorityReceived(client.id)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {t.clients.markReceived}
                </button>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: Questionnaires */}
      {activeTab === 'questionnaires' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          {client.questionnaires.length === 0 ? (
            <p className="text-xs text-slate-500">
              {lang === 'de' ? 'Keine aktiven Fragebögen vorhanden.' : 'Aktif anket bulunmuyor.'}
            </p>
          ) : (
            client.questionnaires.map((q) => (
              <div key={q.id} className="space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    {lang === 'de' ? q.titleDe : q.titleTr}
                  </h3>
                  <StatusBadge status={q.status} lang={lang} size="xs" />
                </div>
                {q.questions.map((qq) => (
                  <div key={qq.id} className="p-3.5 rounded-lg bg-slate-50 border border-slate-100">
                    <p className="text-xs font-semibold text-slate-800">
                      {lang === 'de' ? qq.labelDe : qq.labelTr}
                    </p>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                      {qq.answer || (lang === 'de' ? 'Noch nicht beantwortet.' : 'Henüz yanıtlanmadı.')}
                    </p>
                  </div>
                ))}
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 5: Internal Notes (Strictly Staff Only) */}
      {activeTab === 'notes' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            {t.clients.internalOnlyBadge}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!noteInput.trim()) return;
              addInternalNote(client.id, noteInput, noteCategory);
              setNoteInput('');
            }}
            className="space-y-2.5"
          >
            <textarea
              rows={3}
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              placeholder={t.clients.addNotePlaceholder}
              className="w-full rounded-lg border border-slate-200 p-3 text-xs focus:outline-none focus:border-[#0F4C81]"
            />
            <div className="flex items-center justify-between">
              <select
                value={noteCategory}
                onChange={(e) => setNoteCategory(e.target.value as 'psychologie' | 'verwaltung' | 'behoerde')}
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
              >
                <option value="psychologie">{lang === 'de' ? 'Psychologie' : 'Psikoloji'}</option>
                <option value="verwaltung">{lang === 'de' ? 'Verwaltung' : 'Yönetim'}</option>
                <option value="behoerde">{lang === 'de' ? 'Behörde' : 'Resmî Makam'}</option>
              </select>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-lg bg-[#0F4C81] hover:bg-[#0c3d68] text-white text-xs font-semibold cursor-pointer"
              >
                {t.clients.saveNote}
              </button>
            </div>
          </form>

          <div className="space-y-2.5 pt-2">
            {client.internalNotes.map((note) => {
              const author = staff.find((s) => s.id === note.authorId);
              return (
                <div key={note.id} className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/70">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                    <span className="font-semibold text-slate-800">{author?.name}</span>
                    <span>{note.createdAt}</span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {lang === 'de' ? note.contentDe : note.contentTr}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 6: Granular Law Firm Access */}
      {activeTab === 'lawfirm' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-[#0F4C81]" />
                <h3 className="text-sm font-bold text-slate-900">{t.clients.lawFirmTitle}</h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">{t.clients.lawFirmDesc}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => toggleLawFirmAccess(client.id, !client.lawFirmAccess.enabled)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  client.lawFirmAccess.enabled
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                }`}
              >
                {client.lawFirmAccess.enabled ? t.clients.lawFirmEnabled : t.clients.lawFirmDisabled}
              </button>
              <button
                onClick={() => setViewMode('lawfirm')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                {t.clients.previewLawFirm}
              </button>
            </div>
          </div>

          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 text-xs">
            <p className="font-semibold text-slate-900">{client.lawFirmAccess.firmName}</p>
            <p className="text-slate-600">{client.lawFirmAccess.lawyerName}</p>
            <p className="text-slate-500 mt-1">
              {client.lawFirmAccess.email} •{' '}
              {lang === 'de' ? client.lawFirmAccess.reasonDe : client.lawFirmAccess.reasonTr}
            </p>
          </div>

          <div className="space-y-2">
            {client.documents.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between p-3 rounded-lg border border-slate-200/80"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 truncate">
                    {lang === 'de' ? doc.titleDe : doc.titleTr}
                  </p>
                  <p className="text-[11px] text-slate-500">{doc.fileName}</p>
                </div>
                <button
                  disabled={!client.lawFirmAccess.enabled}
                  onClick={() => toggleDocumentLawFirmShare(client.id, doc.id)}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer disabled:opacity-40 ${
                    doc.sharedWithLawFirm
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-slate-100 text-slate-600 border border-slate-200'
                  }`}
                >
                  {doc.sharedWithLawFirm ? t.clients.sharedWithLawFirm : t.clients.notSharedWithLawFirm}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 7: Audit History */}
      {activeTab === 'history' && (
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="space-y-3">
            {client.auditLog.map((entry) => (
              <div key={entry.id} className="flex items-start gap-3 text-xs">
                <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Clock className="w-3.5 h-3.5" />
                </div>
                <div className="flex-1 pb-3 border-b border-slate-100">
                  <p className="font-medium text-slate-900">
                    {lang === 'de' ? entry.actionDe : entry.actionTr}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {entry.actor} • {entry.timestamp} •{' '}
                    <span className="uppercase font-semibold">{entry.source}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
