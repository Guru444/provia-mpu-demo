import React, { useState } from 'react';
import {
  Home,
  FolderClosed,
  Calendar,
  MessageCircle,
  Video,
  CheckCircle2,
  Upload,
  FileSignature,
  Bell,
  BellOff,
  Send,
  Sparkles,
  Download,
  Plus,
  AlertTriangle,
  Wifi,
  Battery,
  Signal,
  Smartphone,
  X,
  CreditCard,
  Award,
  ClipboardList,
} from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { getT } from '../../i18n/translations';
import { BrandMark, StatusBadge } from '../BrandMark';
import { SignaturePadModal } from './SignaturePadModal';
import { Appointment } from '../../types';

type MobileTab = 'home' | 'file' | 'appointments' | 'chat';

export const MobileApp: React.FC = () => {
  const {
    lang,
    clients,
    staff,
    appointments,
    messages,
    aiMessages,
    activeMobileClientId,
    setActiveMobileClientId,
    signVollmacht,
    uploadClientDocument,
    toggleTaskComplete,
    sendChatMessage,
    askAiAssistant,
    bookAppointment,
    cancelAppointment,
    hasSlotConflict,
    updateQuestionnaireAnswer,
  } = useApp();
  const t = getT(lang);

  const client = clients.find((c) => c.id === activeMobileClientId) ?? clients[0];
  const clientAppointments = appointments.filter((a) => a.clientIds.includes(client.id));
  const nextAppointment = clientAppointments.find((a) => a.status === 'bestaetigt');
  const clientMessages = messages.filter((m) => m.clientId === client.id);
  const clientAiMessages = aiMessages.filter((m) => m.clientId === client.id);

  const [tab, setTab] = useState<MobileTab>('home');
  const [showPwaBanner, setShowPwaBanner] = useState(true);
  const [showSignModal, setShowSignModal] = useState(false);
  const [showBookModal, setShowBookModal] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const [chatMode, setChatMode] = useState<'team' | 'ai'>('team');
  const [chatInput, setChatInput] = useState('');
  const [aiInput, setAiInput] = useState('');
  const [editingQuestionnaire, setEditingQuestionnaire] = useState(false);

  // Mobile quick booking form state
  const [bookDate, setBookDate] = useState('2026-12-27');
  const [bookTime, setBookTime] = useState('10:00');
  const [bookFormat, setBookFormat] = useState<'video' | 'vor_ort'>('video');
  const [bookError, setBookError] = useState<string | null>(null);

  const remainingUnits = client.packageInfo.totalSessions - client.packageInfo.usedSessions;
  const openTasksCount = client.tasks.filter((tk) => !tk.completed).length;

  const handleSimulatedUpload = () => {
    uploadClientDocument(
      client.id,
      'Abstinenznachweis Labor (Neu hochgeladen)',
      'Abstinans Laboratuvar Raporu (Yeni Yüklendi)',
      t.mobile.uploadSimulatedTitle,
      'abstinenz'
    );
  };

  const handleMobileBook = (e: React.FormEvent) => {
    e.preventDefault();
    const res = bookAppointment({
      clientId: client.id,
      staffId: client.assignedStaffId,
      type: 'einzelsitzung',
      format: bookFormat,
      date: bookDate,
      startTime: bookTime,
      source: 'mobile',
    });
    if (!res.ok) {
      setBookError(res.error ?? 'Konflikt');
    } else {
      setBookError(null);
      setShowBookModal(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-start py-4 px-3">
      {/* Compact Client Switcher above phone for easy presenter demoing */}
      <div className="mb-3 flex items-center gap-2 text-xs bg-white border border-slate-200 rounded-full px-3 py-1 shadow-xs">
        <Smartphone className="w-3.5 h-3.5 text-[#0F4C81]" />
        <span className="text-slate-500 font-medium">{t.switcher.activeMobileClient}</span>
        <select
          value={activeMobileClientId}
          onChange={(e) => setActiveMobileClientId(e.target.value)}
          className="bg-transparent font-semibold text-slate-900 focus:outline-none cursor-pointer"
        >
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.firstName} {c.lastName}
            </option>
          ))}
        </select>
      </div>

      {/* Realistic iPhone / Mobile PWA Frame */}
      <div className="relative w-full max-w-[390px] h-[760px] bg-slate-950 rounded-[44px] p-[10px] shadow-2xl shadow-slate-900/25 border border-slate-800">
        {/* Inner Screen */}
        <div className="relative w-full h-full bg-slate-50 rounded-[35px] overflow-hidden flex flex-col">
          {/* iOS Status Bar */}
          <div className="bg-[#0F4C81] text-white px-6 pt-2.5 pb-2 flex items-center justify-between text-[11px] font-semibold shrink-0">
            <span>09:41</span>
            <div className="w-20 h-4 bg-slate-950 rounded-full" />
            <div className="flex items-center gap-1.5">
              <Signal className="w-3 h-3" />
              <Wifi className="w-3 h-3" />
              <Battery className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* App Header */}
          <div className="bg-[#0F4C81] text-white px-4 pb-3.5 pt-1 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <BrandMark size="sm" dark />
              <div className="leading-tight">
                <p className="font-display font-bold text-sm">{t.brand.name}</p>
                <p className="text-[10px] text-sky-200">{client.caseNumber}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-semibold">
                {client.firstName} {client.lastName}
              </p>
              <p className="text-[10px] text-sky-200">{client.city}</p>
            </div>
          </div>

          {/* PWA Install Banner */}
          {showPwaBanner && (
            <div className="bg-sky-50 border-b border-sky-200/80 px-3.5 py-2 flex items-center justify-between gap-2 shrink-0">
              <p className="text-[10px] text-[#0F4C81] font-medium leading-tight">
                {t.mobile.pwaBanner}
              </p>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => setShowPwaBanner(false)}
                  className="px-2 py-0.5 rounded bg-[#0F4C81] text-white text-[10px] font-semibold cursor-pointer"
                >
                  {t.mobile.install}
                </button>
                <button
                  onClick={() => setShowPwaBanner(false)}
                  className="text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto mobile-scroll p-3.5 space-y-3.5">
            {/* TAB 1: START / HOME */}
            {tab === 'home' && (
              <>
                {/* Readiness Progress Card */}
                <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] text-slate-500">
                        {t.mobile.greeting}, {client.firstName}
                      </p>
                      <h2 className="text-sm font-bold text-slate-900 mt-0.5">
                        {t.mobile.readinessTitle}
                      </h2>
                      <div className="mt-1.5">
                        <StatusBadge status={client.status} lang={lang} size="xs" />
                      </div>
                    </div>
                    {/* Progress Ring */}
                    <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
                      <svg className="w-14 h-14 -rotate-90" viewBox="0 0 36 36">
                        <circle
                          cx="18"
                          cy="18"
                          r="15.5"
                          fill="none"
                          stroke="#E2E8F0"
                          strokeWidth="3"
                        />
                        <circle
                          cx="18"
                          cy="18"
                          r="15.5"
                          fill="none"
                          stroke="#0F4C81"
                          strokeWidth="3"
                          strokeDasharray={`${client.progress}, 100`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="absolute text-xs font-bold text-[#0F4C81] tabular-nums">
                        {client.progress}%
                      </span>
                    </div>
                  </div>

                  {/* Package Credits Mini Bar */}
                  <div className="mt-3.5 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">{t.mobile.packageCredits}</span>
                    <span className="font-bold text-slate-900 tabular-nums">
                      {remainingUnits} {t.mobile.remainingOf} {client.packageInfo.totalSessions}{' '}
                      {t.mobile.sessionsLeft}
                    </span>
                  </div>
                </div>

                {/* Urgent Digital Signature CTA if pending */}
                {client.vollmacht.status === 'ausstehend' && (
                  <button
                    onClick={() => setShowSignModal(true)}
                    className="w-full text-left bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex items-center justify-between gap-3 hover:bg-amber-100/70 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                        <FileSignature className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-amber-950">
                          {t.mobile.signVollmachtBtn}
                        </p>
                        <p className="text-[10px] text-amber-800 mt-0.5">
                          {lang === 'de'
                            ? 'Erforderlich für Fahrerlaubnisakte'
                            : 'Resmî dosya talebi için gerekli'}
                        </p>
                      </div>
                    </div>
                  </button>
                )}

                {/* Next Appointment Card */}
                {nextAppointment && (
                  <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 shadow-xs space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#0F4C81]">
                        {t.mobile.nextAppointment}
                      </span>
                      <StatusBadge status={nextAppointment.status} lang={lang} size="xs" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {lang === 'de' ? nextAppointment.titleDe : nextAppointment.titleTr}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {nextAppointment.date} • {nextAppointment.startTime}–{nextAppointment.endTime}
                      </p>
                    </div>
                    {nextAppointment.videoLink && (
                      <a
                        href="#video"
                        onClick={(e) => {
                          e.preventDefault();
                        }}
                        className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#0F4C81] text-white text-xs font-semibold"
                      >
                        <Video className="w-3.5 h-3.5" />
                        {t.calendar.joinVideo}
                      </a>
                    )}
                  </div>
                )}

                {/* Open Tasks */}
                <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 shadow-xs">
                  <div className="flex items-center justify-between mb-2.5">
                    <h3 className="text-xs font-bold text-slate-900">{t.mobile.openTasks}</h3>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {openTasksCount}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {client.tasks.map((task) => (
                      <label
                        key={task.id}
                        className="flex items-start gap-2.5 p-2 rounded-xl bg-slate-50/80 border border-slate-100 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => toggleTaskComplete(client.id, task.id, 'mobile')}
                          className="mt-0.5 rounded border-slate-300 text-[#0F4C81]"
                        />
                        <div className="min-w-0">
                          <p
                            className={`text-[11px] font-medium leading-snug ${
                              task.completed ? 'line-through text-slate-400' : 'text-slate-800'
                            }`}
                          >
                            {lang === 'de' ? task.titleDe : task.titleTr}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-0.5">{task.dueDate}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Multilingual Footer Hint */}
                <p className="text-[10px] text-center text-slate-400 pb-1">
                  {t.mobile.multiLangHint}
                </p>
              </>
            )}

            {/* TAB 2: MY FILE (Documents, Signature, Abstinence, Questionnaires, Invoices) */}
            {tab === 'file' && (
              <>
                {/* Digital Vollmacht Card */}
                <div className="bg-white border border-slate-200 rounded-2xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <FileSignature className="w-3.5 h-3.5 text-[#0F4C81]" />
                      {t.clients.vollmachtStatus}
                    </span>
                    <StatusBadge status={client.vollmacht.status} lang={lang} size="xs" />
                  </div>
                  {client.vollmacht.status === 'ausstehend' ? (
                    <button
                      onClick={() => setShowSignModal(true)}
                      className="w-full py-2 rounded-xl bg-[#0F4C81] hover:bg-[#0c3d68] text-white text-xs font-semibold cursor-pointer"
                    >
                      {t.mobile.signVollmachtBtn}
                    </button>
                  ) : (
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-800 flex items-center justify-between">
                      <span className="flex items-center gap-1.5 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {t.mobile.vollmachtSignedBadge}
                      </span>
                      <span className="text-[10px] font-mono">PDF</span>
                    </div>
                  )}
                </div>

                {/* Upload Document CTA + List */}
                <div className="bg-white border border-slate-200 rounded-2xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-900">
                      {lang === 'de' ? 'Meine Dokumente' : 'Belgelerim'}
                    </h3>
                    <button
                      onClick={handleSimulatedUpload}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0F4C81] text-white text-[10px] font-semibold cursor-pointer"
                    >
                      <Upload className="w-3 h-3" />
                      {t.mobile.uploadDocBtn}
                    </button>
                  </div>
                  <div className="space-y-2">
                    {client.documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-slate-800 truncate">
                            {lang === 'de' ? doc.titleDe : doc.titleTr}
                          </p>
                          <p className="text-[10px] text-slate-400 truncate">
                            {doc.fileName} • {doc.uploadedAt}
                          </p>
                        </div>
                        <StatusBadge status={doc.status} lang={lang} size="xs" />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Abstinence Timeline */}
                {client.abstinenz.required && (
                  <div className="bg-white border border-slate-200 rounded-2xl p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold text-slate-900">
                        {lang === 'de' ? 'Abstinenznachweise' : 'Abstinans Süreci'}
                      </h3>
                      <span className="text-[10px] font-bold text-[#0F4C81]">
                        {client.abstinenz.monthsCompleted}/{client.abstinenz.monthsTotal}{' '}
                        {t.abstinence.months}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {client.abstinenz.tests.map((test) => (
                        <div
                          key={test.id}
                          className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-[11px] font-semibold text-slate-800">
                              {lang === 'de' ? test.titleDe : test.titleTr}
                            </p>
                            <StatusBadge status={test.status} lang={lang} size="xs" />
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px]">
                            {test.type === 'haaranalyse' ? (
                              <span className="inline-flex items-center gap-1 text-sky-700 font-medium">
                                <Bell className="w-3 h-3" /> {t.abstinence.hairReminderBadge}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
                                <BellOff className="w-3 h-3" /> {t.abstinence.urineNoNoticeBadge}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Questionnaire */}
                {client.questionnaires.length > 0 && (
                  <div className="bg-white border border-slate-200 rounded-2xl p-3.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <ClipboardList className="w-3.5 h-3.5 text-[#0F4C81]" />
                        {lang === 'de'
                          ? client.questionnaires[0].titleDe
                          : client.questionnaires[0].titleTr}
                      </span>
                      <button
                        onClick={() => setEditingQuestionnaire(!editingQuestionnaire)}
                        className="text-[10px] font-semibold text-[#0F4C81] cursor-pointer"
                      >
                        {editingQuestionnaire
                          ? lang === 'de'
                            ? 'Fertig'
                            : 'Tamam'
                          : t.mobile.questionnaireBtn}
                      </button>
                    </div>
                    {editingQuestionnaire &&
                      client.questionnaires[0].questions.map((qq) => (
                        <div key={qq.id} className="space-y-1 pt-1">
                          <label className="block text-[10px] font-medium text-slate-600">
                            {lang === 'de' ? qq.labelDe : qq.labelTr}
                          </label>
                          <textarea
                            rows={2}
                            value={qq.answer}
                            onChange={(e) =>
                              updateQuestionnaireAnswer(
                                client.id,
                                client.questionnaires[0].id,
                                qq.id,
                                e.target.value
                              )
                            }
                            className="w-full rounded-lg border border-slate-200 p-2 text-[11px] focus:outline-none focus:border-[#0F4C81]"
                          />
                        </div>
                      ))}
                  </div>
                )}

                {/* Invoices & Attendance Certificates */}
                <div className="bg-white border border-slate-200 rounded-2xl p-3.5 space-y-2.5">
                  <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-[#0F4C81]" />
                    {t.mobile.invoicesTitle}
                  </h3>
                  {client.invoices.map((inv) => (
                    <div
                      key={inv.id}
                      className="flex items-center justify-between text-[11px] py-1.5 border-b border-slate-100 last:border-0"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="font-medium text-slate-800 truncate">
                          {lang === 'de' ? inv.titleDe : inv.titleTr}
                        </p>
                        <p className="text-[10px] text-slate-400">{inv.date}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-bold text-slate-900 tabular-nums">{inv.amountEur} €</p>
                        <StatusBadge status={inv.status} lang={lang} size="xs" />
                      </div>
                    </div>
                  ))}
                  <button
                    onClick={() => {}}
                    className="w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-800 text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Award className="w-3.5 h-3.5 text-[#0F4C81]" />
                    {t.mobile.downloadCert}
                    <Download className="w-3 h-3" />
                  </button>
                </div>
              </>
            )}

            {/* TAB 3: APPOINTMENTS */}
            {tab === 'appointments' && (
              <>
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-900">
                    {lang === 'de' ? 'Meine Termine' : 'Randevularım'}
                  </h3>
                  <button
                    onClick={() => setShowBookModal(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#0F4C81] text-white text-[11px] font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {t.mobile.bookNewBtn}
                  </button>
                </div>

                <div className="space-y-2.5">
                  {clientAppointments.map((apt) => {
                    const consultant = staff.find((s) => s.id === apt.staffId);
                    return (
                      <div
                        key={apt.id}
                        className="bg-white border border-slate-200 rounded-2xl p-3.5 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-bold text-slate-900 leading-snug">
                            {lang === 'de' ? apt.titleDe : apt.titleTr}
                          </p>
                          <StatusBadge status={apt.status} lang={lang} size="xs" />
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {apt.date} • {apt.startTime}–{apt.endTime} • {consultant?.name}
                        </p>
                        {apt.cancelFeeCharged ? (
                          <p className="text-[10px] font-semibold text-rose-700 bg-rose-50 px-2 py-1 rounded-lg">
                            {apt.cancelFeeCharged},00 € {lang === 'de' ? 'Stornogebühr berechnet' : 'iptal ücreti yansıtıldı'}
                          </p>
                        ) : null}
                        {apt.status !== 'storniert' && apt.status !== 'teilgenommen' && (
                          <div className="flex items-center gap-2 pt-1">
                            {apt.videoLink && apt.status === 'bestaetigt' && (
                              <button className="flex-1 py-1.5 rounded-xl bg-[#0F4C81] text-white text-[11px] font-semibold flex items-center justify-center gap-1 cursor-pointer">
                                <Video className="w-3 h-3" /> {t.calendar.joinVideo}
                              </button>
                            )}
                            <button
                              onClick={() => setCancelTarget(apt)}
                              className="px-3 py-1.5 rounded-xl border border-slate-200 text-[11px] font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              {t.mobile.cancelBtn}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {/* TAB 4: CHAT & DEDICATED AI ASSISTANT */}
            {tab === 'chat' && (
              <div className="flex flex-col h-full">
                {/* Explicit Segmented Switch: Team vs AI */}
                <div className="grid grid-cols-2 bg-slate-200/80 p-1 rounded-xl mb-3 shrink-0">
                  <button
                    onClick={() => setChatMode('team')}
                    className={`py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                      chatMode === 'team' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    {t.mobile.teamChatTab}
                  </button>
                  <button
                    onClick={() => setChatMode('ai')}
                    className={`py-1.5 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                      chatMode === 'ai' ? 'bg-[#0F4C81] text-white shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    <Sparkles className="w-3 h-3" />
                    {t.mobile.aiAssistantTab}
                  </button>
                </div>

                {chatMode === 'team' ? (
                  <div className="flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-2.5">
                      {clientMessages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${
                            msg.sender === 'client' ? 'items-end' : 'items-start'
                          }`}
                        >
                          <span className="text-[9px] text-slate-400 mb-0.5">
                            {msg.senderName} • {msg.timestamp}
                          </span>
                          <div
                            className={`max-w-[85%] px-3 py-2 rounded-2xl text-[11px] leading-relaxed ${
                              msg.sender === 'client'
                                ? 'bg-[#0F4C81] text-white rounded-br-sm'
                                : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm'
                            }`}
                          >
                            {msg.text}
                          </div>
                        </div>
                      ))}
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!chatInput.trim()) return;
                        sendChatMessage(client.id, 'client', chatInput);
                        setChatInput('');
                      }}
                      className="flex gap-1.5 pt-2"
                    >
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder={t.mobile.teamPlaceholder}
                        className="flex-1 rounded-xl bg-white border border-slate-200 px-3 py-2 text-[11px] focus:outline-none focus:border-[#0F4C81]"
                      />
                      <button
                        type="submit"
                        className="p-2 rounded-xl bg-[#0F4C81] text-white cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-2.5">
                      {/* Explicit AI Disclosure Banner */}
                      <div className="p-2.5 rounded-xl bg-indigo-50 border border-indigo-200/80 text-[10px] text-indigo-900 flex items-start gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                        <span>{t.mobile.aiDisclaimer}</span>
                      </div>

                      {clientAiMessages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${
                            msg.sender === 'client' ? 'items-end' : 'items-start'
                          }`}
                        >
                          <div
                            className={`max-w-[88%] px-3 py-2 rounded-2xl text-[11px] leading-relaxed ${
                              msg.sender === 'client'
                                ? 'bg-slate-900 text-white rounded-br-sm'
                                : 'bg-white border border-indigo-200/70 text-slate-800 rounded-bl-sm'
                            }`}
                          >
                            {msg.text}
                          </div>
                        </div>
                      ))}
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!aiInput.trim()) return;
                        askAiAssistant(client.id, aiInput);
                        setAiInput('');
                      }}
                      className="flex gap-1.5 pt-2"
                    >
                      <input
                        type="text"
                        value={aiInput}
                        onChange={(e) => setAiInput(e.target.value)}
                        placeholder={t.mobile.aiPlaceholder}
                        className="flex-1 rounded-xl bg-white border border-indigo-200 px-3 py-2 text-[11px] focus:outline-none focus:border-indigo-500"
                      />
                      <button
                        type="submit"
                        className="p-2 rounded-xl bg-indigo-600 text-white cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Bottom Tab Bar */}
          <nav className="bg-white border-t border-slate-200 px-2 py-2 grid grid-cols-4 shrink-0">
            {(
              [
                { id: 'home', label: t.mobile.tabs.home, icon: <Home className="w-4 h-4" /> },
                { id: 'file', label: t.mobile.tabs.file, icon: <FolderClosed className="w-4 h-4" /> },
                { id: 'appointments', label: t.mobile.tabs.appointments, icon: <Calendar className="w-4 h-4" /> },
                { id: 'chat', label: t.mobile.tabs.chat, icon: <MessageCircle className="w-4 h-4" /> },
              ] as const
            ).map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`flex flex-col items-center gap-0.5 py-1 rounded-xl transition-colors cursor-pointer ${
                    active ? 'text-[#0F4C81] font-semibold' : 'text-slate-400 hover:text-slate-700'
                  }`}
                >
                  {item.icon}
                  <span className="text-[10px]">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Digital Signature Pad Overlay */}
          {showSignModal && (
            <SignaturePadModal
              lang={lang}
              clientName={`${client.firstName} ${client.lastName}`}
              onClose={() => setShowSignModal(false)}
              onSign={(dataUrl) => signVollmacht(client.id, dataUrl)}
            />
          )}

          {/* Cancellation Policy Confirmation Modal */}
          {cancelTarget && (
            <div className="absolute inset-0 z-30 bg-slate-950/60 backdrop-blur-[2px] flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl p-4 w-full max-w-[320px] shadow-2xl space-y-3">
                <h3 className="text-sm font-bold text-slate-900">{t.mobile.cancelModalTitle}</h3>
                <p className="text-xs text-slate-600">
                  {lang === 'de' ? cancelTarget.titleDe : cancelTarget.titleTr} ({cancelTarget.date},{' '}
                  {cancelTarget.startTime})
                </p>
                {cancelTarget.hoursUntilStart >= 24 ? (
                  <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-800">
                    {t.mobile.refundNotice}
                  </div>
                ) : (
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-[11px] text-rose-800 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{t.mobile.feeNotice}</span>
                  </div>
                )}
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    onClick={() => setCancelTarget(null)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600 cursor-pointer"
                  >
                    {lang === 'de' ? 'Zurück' : 'Vazgeç'}
                  </button>
                  <button
                    onClick={() => {
                      cancelAppointment(cancelTarget.id, 'mobile');
                      setCancelTarget(null);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    {t.mobile.confirmCancel}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Mobile Book Appointment Modal */}
          {showBookModal && (
            <div className="absolute inset-0 z-30 bg-slate-950/60 backdrop-blur-[2px] flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl p-4 w-full max-w-[320px] shadow-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-900">{t.mobile.bookNewBtn}</h3>
                  <button onClick={() => setShowBookModal(false)} className="text-slate-400 cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <form onSubmit={handleMobileBook} className="space-y-2.5">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-600 mb-1">
                      {t.calendar.date}
                    </label>
                    <input
                      type="date"
                      value={bookDate}
                      onChange={(e) => setBookDate(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-600 mb-1">
                        {t.calendar.time}
                      </label>
                      <select
                        value={bookTime}
                        onChange={(e) => setBookTime(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
                      >
                        <option value="09:00">09:00</option>
                        <option value="10:00">10:00</option>
                        <option value="11:00">11:00</option>
                        <option value="14:00">14:00</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-600 mb-1">
                        {t.calendar.selectFormat}
                      </label>
                      <select
                        value={bookFormat}
                        onChange={(e) => setBookFormat(e.target.value as 'video' | 'vor_ort')}
                        className="w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
                      >
                        <option value="video">{t.calendar.videoFormat}</option>
                        <option value="vor_ort">{t.calendar.onsiteFormat}</option>
                      </select>
                    </div>
                  </div>
                  {hasSlotConflict(client.assignedStaffId, bookDate, bookTime) && (
                    <p className="text-[10px] text-rose-600 font-medium">
                      {t.calendar.conflictWarning}
                    </p>
                  )}
                  {bookError && <p className="text-[10px] text-rose-600">{bookError}</p>}
                  <button
                    type="submit"
                    disabled={hasSlotConflict(client.assignedStaffId, bookDate, bookTime)}
                    className="w-full py-2 rounded-xl bg-[#0F4C81] disabled:bg-slate-300 text-white text-xs font-semibold cursor-pointer"
                  >
                    {t.calendar.createBooking}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
