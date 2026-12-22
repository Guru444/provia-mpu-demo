import React, { useState } from 'react';
import {
  Video,
  MapPin,
  Users,
  Plus,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { getT } from '../../i18n/translations';
import { StatusBadge } from '../BrandMark';
import { AppointmentType } from '../../types';

export const CalendarView: React.FC = () => {
  const {
    lang,
    appointments,
    clients,
    staff,
    confirmAppointment,
    cancelAppointment,
    bookAppointment,
    hasSlotConflict,
  } = useApp();
  const t = getT(lang);

  const [showNewModal, setShowNewModal] = useState(false);
  const [clientId, setClientId] = useState(clients[0]?.id ?? '');
  const [staffId, setStaffId] = useState(staff[0]?.id ?? '');
  const [type, setType] = useState<AppointmentType>('einzelsitzung');
  const [format, setFormat] = useState<'video' | 'vor_ort'>('video');
  const [date, setDate] = useState('2026-12-23');
  const [startTime, setStartTime] = useState('10:00');
  const [bookingError, setBookingError] = useState<string | null>(null);

  const conflict = hasSlotConflict(staffId, date, startTime);

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    const res = bookAppointment({
      clientId,
      staffId,
      type,
      format,
      date,
      startTime,
      source: 'web',
    });
    if (!res.ok) {
      setBookingError(res.error ?? 'Conflict');
    } else {
      setBookingError(null);
      setShowNewModal(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">{t.calendar.title}</h1>
          <p className="text-xs text-slate-500 mt-0.5">{t.calendar.subtitle}</p>
        </div>
        <button
          onClick={() => setShowNewModal(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F4C81] hover:bg-[#0c3d68] text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" />
          {t.calendar.newAppointment}
        </button>
      </div>

      {/* Package & Cancellation Policy Banner */}
      <div className="bg-slate-900 text-white rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 mt-0.5">
            <ShieldCheck className="w-4 h-4 text-sky-300" />
          </div>
          <div>
            <p className="text-xs font-semibold text-white">{t.calendar.cancelPolicyTitle}</p>
            <p className="text-xs text-slate-300 mt-0.5">{t.calendar.cancelPolicyDesc}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0 text-[11px]">
          <span className="px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-medium">
            &gt; 24h → 0 € + Refund
          </span>
          <span className="px-2.5 py-1 rounded-md bg-rose-500/20 text-rose-300 border border-rose-500/30 font-medium">
            &lt; 24h → 45,00 €
          </span>
        </div>
      </div>

      {/* Staff Availability Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {staff.map((member) => {
          const count = appointments.filter(
            (a) => a.staffId === member.id && a.status !== 'storniert'
          ).length;
          return (
            <div
              key={member.id}
              className="bg-white border border-slate-200 rounded-xl p-3.5 flex items-center gap-3"
            >
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${member.color}`}
              >
                {member.avatarInitials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-900 truncate">{member.name}</p>
                <p className="text-[11px] text-slate-500 truncate">
                  {lang === 'de' ? member.roleDe : member.roleTr}
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {member.availability}
                </p>
              </div>
              <span className="text-xs font-bold tabular-nums px-2 py-1 rounded-md bg-slate-100 text-slate-700">
                {count}
              </span>
            </div>
          );
        })}
      </div>

      {/* Appointments List */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="divide-y divide-slate-100">
          {appointments.map((apt) => {
            const consultant = staff.find((s) => s.id === apt.staffId);
            const assignedClients = clients.filter((c) => apt.clientIds.includes(c.id));
            return (
              <div
                key={apt.id}
                className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-16 shrink-0 text-center bg-slate-50 border border-slate-200 rounded-lg py-1.5 px-1">
                    <div className="text-[10px] font-semibold uppercase text-slate-400">
                      {apt.date.slice(5)}
                    </div>
                    <div className="text-sm font-bold text-slate-900 tabular-nums">
                      {apt.startTime}
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">
                        {lang === 'de' ? apt.titleDe : apt.titleTr}
                      </p>
                      <StatusBadge status={apt.status} lang={lang} size="xs" />
                      {apt.cancelFeeCharged ? (
                        <span className="text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full">
                          {apt.cancelFeeCharged},00 € {lang === 'de' ? 'Stornogebühr' : 'İptal Ücreti'}
                        </span>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        {apt.format === 'video' ? (
                          <Video className="w-3.5 h-3.5 text-[#0F4C81]" />
                        ) : (
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        )}
                        {apt.format === 'video' ? t.calendar.videoFormat : t.calendar.onsiteFormat}
                      </span>
                      <span>•</span>
                      <span>{consultant?.name}</span>
                      <span>•</span>
                      <span className="font-medium text-slate-700">
                        {assignedClients.map((c) => `${c.firstName} ${c.lastName}`).join(', ')}
                      </span>
                      {apt.isGroup && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                          <Users className="w-3 h-3" />
                          {apt.clientIds.length} / {apt.capacity} {t.calendar.groupCapacity}
                        </span>
                      )}
                    </div>
                    {apt.videoLink && apt.status === 'bestaetigt' && (
                      <div className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] text-[#0F4C81] bg-sky-50 border border-sky-200/80 px-2.5 py-0.5 rounded-md">
                        <ExternalLink className="w-3 h-3" />
                        <span className="font-mono">{apt.videoLink}</span>
                        <span className="text-sky-600/80">({t.calendar.videoAutoLink})</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {apt.status === 'angefragt' && (
                    <button
                      onClick={() => confirmAppointment(apt.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {t.calendar.confirm}
                    </button>
                  )}
                  {apt.status !== 'storniert' && apt.status !== 'teilgenommen' && (
                    <button
                      onClick={() => cancelAppointment(apt.id, 'web')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 text-slate-600 text-xs font-medium cursor-pointer transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      {t.calendar.cancel}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* New Appointment Modal with live Conflict Prevention */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">{t.calendar.newAppointment}</h3>
              <button
                onClick={() => setShowNewModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleBook} className="space-y-3.5 mt-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {t.calendar.selectClient}
                </label>
                <select
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-[#0F4C81]"
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.firstName} {c.lastName} ({c.packageInfo.totalSessions - c.packageInfo.usedSessions}{' '}
                      {t.clients.unitsRemaining})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {t.calendar.selectStaff}
                  </label>
                  <select
                    value={staffId}
                    onChange={(e) => setStaffId(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-[#0F4C81]"
                  >
                    {staff.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {t.calendar.selectType}
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as AppointmentType)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:border-[#0F4C81]"
                  >
                    <option value="einzelsitzung">{t.apptType.einzelsitzung}</option>
                    <option value="erstgespraech">{t.apptType.erstgespraech}</option>
                    <option value="gruppenseminar">{t.apptType.gruppenseminar}</option>
                    <option value="mpu_simulation">{t.apptType.mpu_simulation}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {t.calendar.date}
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {t.calendar.time}
                  </label>
                  <select
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
                  >
                    <option value="09:00">09:00</option>
                    <option value="10:00">10:00</option>
                    <option value="11:00">11:00</option>
                    <option value="14:00">14:00</option>
                    <option value="16:00">16:00</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {t.calendar.selectFormat}
                  </label>
                  <select
                    value={format}
                    onChange={(e) => setFormat(e.target.value as 'video' | 'vor_ort')}
                    className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs"
                  >
                    <option value="video">{t.calendar.videoFormat}</option>
                    <option value="vor_ort">{t.calendar.onsiteFormat}</option>
                  </select>
                </div>
              </div>

              {/* Real-time Conflict Prevention Indicator */}
              {conflict ? (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                  <span>{t.calendar.conflictWarning}</span>
                </div>
              ) : (
                <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>{t.calendar.slotAvailable}</span>
                </div>
              )}

              {bookingError && <p className="text-xs text-rose-600 font-medium">{bookingError}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  {lang === 'de' ? 'Abbrechen' : 'Vazgeç'}
                </button>
                <button
                  type="submit"
                  disabled={conflict}
                  className="px-4 py-2 rounded-lg bg-[#0F4C81] hover:bg-[#0c3d68] disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs font-semibold cursor-pointer"
                >
                  {t.calendar.createBooking}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
