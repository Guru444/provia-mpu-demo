import React, { useState } from 'react';
import {
  LayoutDashboard,
  FolderOpen,
  Calendar,
  MessageSquare,
  FlaskConical,
  Building2,
  Search,
  Check,
  X,
  Send,
  Bell,
  BellOff,
  ChevronRight,
  Clock,
  FileCheck2,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { getT } from '../../i18n/translations';
import { BrandMark, StatusBadge } from '../BrandMark';
import { ClientFileDetail } from './ClientFileDetail';
import { CalendarView } from './CalendarView';

type WebSection = 'overview' | 'clients' | 'calendar' | 'inbox' | 'abstinence' | 'authorities';

export const WebDashboard: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const {
    lang,
    clients,
    staff,
    appointments,
    messages,
    selectedWebClientId,
    setSelectedWebClientId,
    updateDocumentStatus,
    sendChatMessage,
    sendAuthorityRequest,
  } = useApp();
  const t = getT(lang);

  const [section, setSection] = useState<WebSection>('overview');
  const [search, setSearch] = useState('');
  const [reasonFilter, setReasonFilter] = useState<string>('all');
  const [staffFilter, setStaffFilter] = useState<string>('all');
  const [activeInboxClientId, setActiveInboxClientId] = useState<string>(clients[0]?.id ?? '');
  const [chatDraft, setChatDraft] = useState('');

  const pendingDocs = clients.flatMap((c) =>
    c.documents
      .filter((d) => d.status === 'in_pruefung')
      .map((d) => ({ client: c, doc: d }))
  );
  const unreadMessagesCount = messages.filter((m) => m.sender === 'client' && !m.read).length;
  const openAuthorityCount = clients.filter(
    (c) => c.aktenanforderung.status !== 'eingegangen'
  ).length;

  const selectedClient = clients.find((c) => c.id === selectedWebClientId) ?? null;

  const filteredClients = clients.filter((c) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      `${c.firstName} ${c.lastName}`.toLowerCase().includes(q) ||
      c.caseNumber.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q);
    const matchesReason = reasonFilter === 'all' || c.reason === reasonFilter;
    const matchesStaff = staffFilter === 'all' || c.assignedStaffId === staffFilter;
    return matchesSearch && matchesReason && matchesStaff;
  });

  const navItems: { id: WebSection; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: t.nav.overview, icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'clients',
      label: t.nav.clients,
      icon: <FolderOpen className="w-4 h-4" />,
      badge: clients.length,
    },
    { id: 'calendar', label: t.nav.calendar, icon: <Calendar className="w-4 h-4" /> },
    {
      id: 'inbox',
      label: t.nav.inbox,
      icon: <MessageSquare className="w-4 h-4" />,
      badge: unreadMessagesCount || undefined,
    },
    { id: 'abstinence', label: t.nav.abstinence, icon: <FlaskConical className="w-4 h-4" /> },
    {
      id: 'authorities',
      label: t.nav.authorities,
      icon: <Building2 className="w-4 h-4" />,
      badge: openAuthorityCount || undefined,
    },
  ];

  const openClientFile = (clientId: string) => {
    setSelectedWebClientId(clientId);
    setSection('clients');
  };

  return (
    <div className="flex h-full min-h-[calc(100vh-3.5rem)] bg-slate-50">
      {/* Sidebar */}
      <aside
        className={`${
          compact ? 'w-56' : 'w-64'
        } bg-white border-r border-slate-200 flex-col justify-between hidden md:flex shrink-0`}
      >
        <div className="p-4">
          <div className="flex items-center gap-2.5 pb-4 mb-4 border-b border-slate-100">
            <BrandMark size="sm" />
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 truncate">{t.brand.portalName}</p>
              <p className="text-[10px] text-slate-500 truncate">{t.nav.roleBadge}</p>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setSection(item.id);
                    if (item.id !== 'clients') setSelectedWebClientId(null);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0F4C81]/10 text-[#0F4C81] font-semibold'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full tabular-nums ${
                        active ? 'bg-[#0F4C81] text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Logged-in Staff Footer */}
        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0F4C81] text-white text-xs font-bold flex items-center justify-center shrink-0">
              CB
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 truncate">Dr. Claudia Becker</p>
              <p className="text-[10px] text-slate-500 truncate">
                {lang === 'de' ? 'Leitende Psychologin' : 'Baş Trafik Psikoloğu'}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 lg:p-6 overflow-y-auto">
        {/* Mobile/Small Screen Section Pills */}
        <div className="flex md:hidden items-center gap-1.5 overflow-x-auto pb-3 mb-3 border-b border-slate-200">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setSection(item.id);
                if (item.id !== 'clients') setSelectedWebClientId(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
                section === item.id
                  ? 'bg-[#0F4C81] text-white'
                  : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {section === 'overview' && (
          <div className="space-y-5">
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                {t.dashboard.welcome}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">{t.dashboard.subtitle}</p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <p className="text-[11px] font-medium text-slate-500">{t.dashboard.kpiActiveClients}</p>
                <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">{clients.length}</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <p className="text-[11px] font-medium text-slate-500">{t.dashboard.kpiPendingDocs}</p>
                <p className="text-2xl font-bold text-amber-600 mt-1 tabular-nums">
                  {pendingDocs.length}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <p className="text-[11px] font-medium text-slate-500">{t.dashboard.kpiTodayAppts}</p>
                <p className="text-2xl font-bold text-[#0F4C81] mt-1 tabular-nums">
                  {appointments.filter((a) => a.status !== 'storniert').length}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <p className="text-[11px] font-medium text-slate-500">{t.dashboard.kpiAuthorityPending}</p>
                <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                  {openAuthorityCount}
                </p>
              </div>
            </div>

            {/* Pending Document Review Queue + Live Activity */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <div className="flex items-center justify-between mb-3.5">
                  <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <FileCheck2 className="w-4 h-4 text-amber-600" />
                    {t.dashboard.urgentQueue}
                  </h2>
                  <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                    {pendingDocs.length}
                  </span>
                </div>
                {pendingDocs.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center">{t.dashboard.allDone}</p>
                ) : (
                  <div className="space-y-2.5">
                    {pendingDocs.map(({ client, doc }) => (
                      <div
                        key={doc.id}
                        className="p-3 rounded-lg border border-slate-200/80 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 truncate">
                            {lang === 'de' ? doc.titleDe : doc.titleTr}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {client.firstName} {client.lastName} ({client.caseNumber}) • {doc.fileName}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => updateDocumentStatus(client.id, doc.id, 'genehmigt')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-medium cursor-pointer"
                          >
                            <Check className="w-3 h-3" /> {t.dashboard.approve}
                          </button>
                          <button
                            onClick={() => updateDocumentStatus(client.id, doc.id, 'nachforderung')}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 hover:bg-rose-50 hover:text-rose-700 text-slate-600 text-[11px] font-medium cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Live Synchronized Activity Feed */}
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <h2 className="text-sm font-bold text-slate-900 mb-3.5 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#0F4C81]" />
                  {t.dashboard.recentActivity}
                </h2>
                <div className="space-y-2.5">
                  {clients
                    .flatMap((c) => c.auditLog.map((l) => ({ ...l, clientId: c.id })))
                    .slice(0, 6)
                    .map((entry) => (
                      <div
                        key={entry.id}
                        className="flex items-start justify-between gap-3 text-xs pb-2.5 border-b border-slate-100 last:border-0 last:pb-0"
                      >
                        <div className="min-w-0">
                          <p className="text-slate-800 font-medium leading-snug">
                            {lang === 'de' ? entry.actionDe : entry.actionTr}
                          </p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {entry.actor} • {entry.timestamp}
                          </p>
                        </div>
                        <span
                          className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded shrink-0 ${
                            entry.source === 'mobile'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-sky-50 text-[#0F4C81]'
                          }`}
                        >
                          {entry.source}
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            {/* Quick Client Files Preview */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900">{t.clients.title}</h2>
                <button
                  onClick={() => setSection('clients')}
                  className="text-xs font-semibold text-[#0F4C81] hover:underline cursor-pointer"
                >
                  {lang === 'de' ? 'Alle öffnen →' : 'Tümünü aç →'}
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {clients.map((c) => {
                  const assigned = staff.find((s) => s.id === c.assignedStaffId);
                  return (
                    <div
                      key={c.id}
                      onClick={() => openClientFile(c.id)}
                      className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-slate-50 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900">
                            {c.firstName} {c.lastName}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400">{c.caseNumber}</span>
                          <StatusBadge status={c.status} lang={lang} size="xs" />
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                          {(t.reason as Record<string, string>)[c.reason]} • {assigned?.name} •{' '}
                          {c.city}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* CLIENTS LIST OR DETAIL */}
        {section === 'clients' &&
          (selectedClient ? (
            <ClientFileDetail
              client={selectedClient}
              onBack={() => setSelectedWebClientId(null)}
            />
          ) : (
            <div className="space-y-4">
              <div>
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                  {t.clients.title}
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">{t.clients.subtitle}</p>
              </div>

              {/* Search & Filters */}
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={t.clients.searchPlaceholder}
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-slate-200 text-xs focus:outline-none focus:border-[#0F4C81]"
                  />
                </div>
                <select
                  value={reasonFilter}
                  onChange={(e) => setReasonFilter(e.target.value)}
                  className="rounded-lg bg-white border border-slate-200 px-3 py-2 text-xs"
                >
                  <option value="all">{t.clients.allReasons}</option>
                  <option value="alkohol">{t.reason.alkohol}</option>
                  <option value="drogen">{t.reason.drogen}</option>
                  <option value="punkte">{t.reason.punkte}</option>
                </select>
                <select
                  value={staffFilter}
                  onChange={(e) => setStaffFilter(e.target.value)}
                  className="rounded-lg bg-white border border-slate-200 px-3 py-2 text-xs"
                >
                  <option value="all">{t.clients.allStaff}</option>
                  {staff.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Table */}
              <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                      <th className="py-3 px-4">{t.clients.client}</th>
                      <th className="py-3 px-4">{t.clients.reason}</th>
                      <th className="py-3 px-4">{t.clients.status}</th>
                      <th className="py-3 px-4">{t.clients.assignedTo}</th>
                      <th className="py-3 px-4">{t.clients.progress}</th>
                      <th className="py-3 px-4 text-right">{t.clients.actions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {filteredClients.map((c) => {
                      const assigned = staff.find((s) => s.id === c.assignedStaffId);
                      return (
                        <tr
                          key={c.id}
                          onClick={() => setSelectedWebClientId(c.id)}
                          className="hover:bg-slate-50/80 cursor-pointer transition-colors"
                        >
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-slate-900">
                              {c.firstName} {c.lastName}
                            </p>
                            <p className="text-[11px] text-slate-400 font-mono">
                              {c.caseNumber} • {c.city}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 text-slate-700">
                            {(t.reason as Record<string, string>)[c.reason]}
                          </td>
                          <td className="py-3.5 px-4">
                            <StatusBadge status={c.status} lang={lang} size="xs" />
                          </td>
                          <td className="py-3.5 px-4 text-slate-700">{assigned?.name}</td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2">
                              <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-[#0F4C81] rounded-full"
                                  style={{ width: `${c.progress}%` }}
                                />
                              </div>
                              <span className="text-[11px] font-semibold tabular-nums text-slate-600">
                                {c.progress}%
                              </span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-[#0F4C81] hover:text-white text-slate-700 text-[11px] font-semibold transition-colors">
                              {t.dashboard.openCase}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}

        {/* CALENDAR */}
        {section === 'calendar' && <CalendarView />}

        {/* SHARED TEAM INBOX */}
        {section === 'inbox' && (
          <div className="space-y-4">
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">{t.inbox.title}</h1>
              <p className="text-xs text-slate-500 mt-0.5">{t.inbox.subtitle}</p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-3 min-h-[460px]">
              {/* Thread list */}
              <div className="border-r border-slate-100 divide-y divide-slate-100">
                {clients.map((c) => {
                  const clientMsgs = messages.filter((m) => m.clientId === c.id);
                  const last = clientMsgs[clientMsgs.length - 1];
                  const active = activeInboxClientId === c.id;
                  return (
                    <button
                      key={c.id}
                      onClick={() => setActiveInboxClientId(c.id)}
                      className={`w-full text-left p-3.5 transition-colors cursor-pointer ${
                        active ? 'bg-sky-50/70 border-l-2 border-l-[#0F4C81]' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <p className="text-xs font-bold text-slate-900">
                          {c.firstName} {c.lastName}
                        </p>
                        <span className="text-[10px] text-slate-400">{last?.timestamp}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-1">
                        {last?.text ?? '—'}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Conversation */}
              <div className="lg:col-span-2 flex flex-col justify-between">
                <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-100 text-[11px] text-slate-500">
                  {t.inbox.sharedInboxNote}
                </div>
                <div className="p-4 space-y-3 flex-1 overflow-y-auto max-h-[340px]">
                  {messages
                    .filter((m) => m.clientId === activeInboxClientId)
                    .map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${
                          msg.sender === 'team' ? 'items-end' : 'items-start'
                        }`}
                      >
                        <span className="text-[10px] text-slate-400 mb-0.5">
                          {msg.senderName} • {msg.timestamp}
                        </span>
                        <div
                          className={`max-w-[80%] px-3.5 py-2.5 rounded-xl text-xs leading-relaxed ${
                            msg.sender === 'team'
                              ? 'bg-[#0F4C81] text-white rounded-br-sm'
                              : 'bg-slate-100 text-slate-800 rounded-bl-sm'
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
                    if (!chatDraft.trim()) return;
                    sendChatMessage(activeInboxClientId, 'team', chatDraft);
                    setChatDraft('');
                  }}
                  className="p-3 border-t border-slate-100 flex gap-2"
                >
                  <input
                    type="text"
                    value={chatDraft}
                    onChange={(e) => setChatDraft(e.target.value)}
                    placeholder={t.inbox.replyPlaceholder}
                    className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-[#0F4C81]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F4C81] hover:bg-[#0c3d68] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {t.inbox.send}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* ABSTINENCE MONITOR */}
        {section === 'abstinence' && (
          <div className="space-y-4">
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                {t.abstinence.title}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">{t.abstinence.subtitle}</p>
            </div>

            <div className="space-y-4">
              {clients
                .filter((c) => c.abstinenz.required)
                .map((c) => (
                  <div key={c.id} className="bg-white border border-slate-200 rounded-xl p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {c.firstName} {c.lastName}{' '}
                          <span className="font-mono text-xs text-slate-400">({c.caseNumber})</span>
                        </p>
                        <p className="text-xs text-slate-500">
                          {lang === 'de' ? c.abstinenz.programDe : c.abstinenz.programTr}
                        </p>
                      </div>
                      <span className="text-xs font-bold text-[#0F4C81] bg-sky-50 px-2.5 py-1 rounded-full">
                        {c.abstinenz.monthsCompleted} / {c.abstinenz.monthsTotal}{' '}
                        {t.abstinence.months}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {c.abstinenz.tests.map((test) => (
                        <div
                          key={test.id}
                          className="p-3 rounded-lg bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div>
                            <p className="text-xs font-semibold text-slate-800">
                              {lang === 'de' ? test.titleDe : test.titleTr}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {test.date} • {test.labName}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            {test.type === 'haaranalyse' ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                                <Bell className="w-3 h-3" /> {t.abstinence.hairReminderBadge}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                                <BellOff className="w-3 h-3" /> {t.abstinence.urineNoNoticeBadge}
                              </span>
                            )}
                            <StatusBadge status={test.status} lang={lang} size="xs" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* AUTHORITIES & VOLLMACHTEN TRACKER */}
        {section === 'authorities' && (
          <div className="space-y-4">
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                {t.nav.authorities}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                {lang === 'de'
                  ? 'Digitale Vollmachten und 1-Klick-Anforderungen der Fahrerlaubnisakte bei deutschen Führerscheinstellen.'
                  : 'Dijital vekâletnameler ve Almanya sürücü belgesi makamlarına tek tıkla resmî dosya talepleri.'}
              </p>
            </div>

            <div className="space-y-3">
              {clients.map((c) => (
                <div
                  key={c.id}
                  className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-slate-900">
                        {c.firstName} {c.lastName}
                      </p>
                      <StatusBadge status={c.vollmacht.status} lang={lang} size="xs" />
                      <StatusBadge status={c.aktenanforderung.status} lang={lang} size="xs" />
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      {c.aktenanforderung.authorityName} • {c.aktenanforderung.deliveryMethod}
                    </p>
                    {c.aktenanforderung.sentAt && (
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {t.clients.sentOn}: {c.aktenanforderung.sentAt} • {t.clients.expectedReturn}:{' '}
                        {c.aktenanforderung.expectedReturnDate}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {c.vollmacht.status === 'signiert' &&
                    (c.aktenanforderung.status === 'nicht_gesendet' ||
                      c.aktenanforderung.status === 'bereit') ? (
                      <button
                        onClick={() =>
                          sendAuthorityRequest(
                            c.id,
                            c.aktenanforderung.authorityName,
                            c.aktenanforderung.deliveryMethod
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F4C81] hover:bg-[#0c3d68] text-white text-xs font-semibold cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        {t.clients.oneClickSend}
                      </button>
                    ) : c.vollmacht.status !== 'signiert' ? (
                      <span className="inline-flex items-center gap-1 text-[11px] text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg">
                        <AlertCircle className="w-3.5 h-3.5" />
                        {lang === 'de' ? 'Wartet auf Signatur' : 'İmza bekleniyor'}
                      </span>
                    ) : null}
                    <button
                      onClick={() => openClientFile(c.id)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
                    >
                      {t.dashboard.openCase}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
