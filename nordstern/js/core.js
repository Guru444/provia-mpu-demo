/* MPU Nordstern – Demo: gemeinsamer Zustand, Icons, Hilfsfunktionen */
var S, ACT = {};
const MEDIA = window.MEDIA_BASE || 'media/';
const T = (de, tr) => (S && S.lang === 'tr' ? tr : de);
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const IC = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  plan: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8 12 3 3 5-6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
  files: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h8M8 15h8"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
  inbox: '<path d="M3 13h5l1.5 3h5L16 13h5"/><path d="M5 5h14l2 8v6H3v-6z"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  flask: '<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7 15h10"/>',
  bank: '<path d="M3 21h18M5 21V10M19 21V10M9.5 21V10M14.5 21V10M2 10l10-6 10 6z"/>',
  receipt: '<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  chart: '<path d="M4 20V4M4 20h16"/><path d="m7 15 4-5 3 3 5-6"/>',
  mega: '<path d="M3 10v4h3l8 5V5L6 10z"/><path d="M18 8a5 5 0 0 1 0 8"/>',
  sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  building: '<path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M2 21h20"/><path d="M8 7h4M8 11h4M8 15h4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  upload: '<path d="M12 15V4M7 9l5-5 5 5"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  chev: '<path d="m9 6 6 6-6 6"/>',
  chevl: '<path d="m15 6-6 6 6 6"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
  video: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m16 10 6-3v10l-6-3"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5"/><path d="M4 19h16"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  send: '<path d="M21 3 10 14"/><path d="M21 3 14 21l-4-7-7-4z"/>',
  pin: '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
  tel: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  monitor: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
  scale: '<path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/>',
  split: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13M9 7V4h6v3"/>',
  award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 8"/>',
  play: '<path d="M7 4v16l13-8z" fill="currentColor"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',
  euro: '<path d="M18 6a7 7 0 1 0 0 12"/><path d="M4 10h9M4 14h9"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.9-3M4 13a8 8 0 0 0 14.9 3"/><path d="M4 4v4h4M20 20v-4h-4"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  type: '<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',
  radio: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5" fill="currentColor"/>',
  checks: '<path d="m3 8 2 2 4-4M3 17l2 2 4-4M13 8h8M13 17h8"/>',
  hash: '<path d="M5 9h14M5 15h14M10 3 8 21M16 3l-2 18"/>',
  yesno: '<rect x="2" y="7" width="20" height="10" rx="5"/><circle cx="16" cy="12" r="3"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  sparkle: '<path d="M12 2C12.8 8 16 11.2 22 12 16 12.8 12.8 16 12 22 11.2 16 8 12.8 2 12 8 11.2 11.2 8 12 2z" fill="currentColor" stroke="none"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  wifi: '<path d="M2 9a15 15 0 0 1 20 0M5.5 12.5a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0M12 19.5h.01"/>',
  battery: '<rect x="2" y="7" width="18" height="10" rx="2.5"/><path d="M22 11v2" /><rect x="4" y="9" width="12" height="6" rx="1" fill="currentColor"/>',
  signal: '<path d="M4 18v-2M9 18v-5M14 18v-8M19 18V6"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>'
};
const ic = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;

/* Pusula logosu (Kompassrose) */
function logo(size = 44, dark = false) {
  const ring = dark ? '#c6a15b' : '#0c1c2e', g = '#c6a15b', g2 = '#a8803a', n = dark ? '#e7d3a5' : '#0c1c2e';
  const pts = [0, 90, 180, 270].map(a => `<g transform="rotate(${a} 50 50)"><path d="M50 8 L56 44 L50 50Z" fill="${g}"/><path d="M50 8 L44 44 L50 50Z" fill="${g2}"/></g>`).join('');
  const dia = [45, 135, 225, 315].map(a => `<g transform="rotate(${a} 50 50)"><path d="M50 22 L53.5 46 L50 50Z" fill="${n}"/><path d="M50 22 L46.5 46 L50 50Z" fill="${n}" opacity=".7"/></g>`).join('');
  const lt = (t, x, y) => `<text x="${x}" y="${y}" font-size="8" font-family="Georgia,serif" text-anchor="middle" fill="${n}" font-weight="700">${t}</text>`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-label="MPU Nordstern"><circle cx="50" cy="50" r="33" fill="none" stroke="${ring}" stroke-width="2"/><circle cx="50" cy="50" r="28" fill="none" stroke="${g}" stroke-width=".8"/>${dia}${pts}<circle cx="50" cy="50" r="3.2" fill="${dark ? '#0c1c2e' : '#fff'}" stroke="${g2}" stroke-width="1.2"/>${lt('N', 50, 6.5)}${lt('S', 50, 99)}${lt('W', 3.5, 53)}${lt('O', 96.5, 53)}</svg>`;
}

/* ---------------- Demo-Daten (alle Beispieldaten) ---------------- */
const TODAY = '2027-01-11';
function seed() {
  return {
    lang: 'de', view: 'site', admin: 'dash', branch: 'all', role: 'admin', akte: null, akteTab: 'ov',
    appClient: 'c1', appTab: 'start', appSheet: null, push: null, taskTab: 'open', chatSel: 'c1',
    check: null, cms: null, tpl: 't1', qsel: 'q1', setTab: 'stages', calSel: null, lawSel: 'c1',
    clientFilter: 'all', q: '', unreadAdmin: 1, unreadApp: 1, bellApp: 2,
    branches: [
      { id: 'ber', name: 'Berlin-Mitte', addr: 'Friedrichstraße 120, 10117 Berlin', tel: '+49 30 555 0120', head: 'cb' },
      { id: 'muc', name: 'München', addr: 'Sonnenstraße 22, 80331 München', tel: '+49 89 555 0022', head: 'sd' },
      { id: 'cgn', name: 'Köln', addr: 'Hohenzollernring 54, 50672 Köln', tel: '+49 221 555 0054', head: 'tr' }
    ],
    staff: [
      { id: 'cb', name: 'Dr. Claudia Becker', ini: 'CB', role: 'admin', br: 'ber', de: 'Geschäftsführung · Verkehrspsychologin', tr: 'Yönetim · Trafik psikoloğu', hours: 'Mo–Fr 08:30–17:30' },
      { id: 'tr', name: 'Thomas Richter', ini: 'TR', role: 'branch', br: 'cgn', de: 'Standortleitung Köln', tr: 'Köln şube müdürü', hours: 'Mo–Fr 09:00–18:00' },
      { id: 'sd', name: 'Selin Demir', ini: 'SD', role: 'counselor', br: 'muc', de: 'MPU-Beraterin (DE/TR)', tr: 'MPU danışmanı (DE/TR)', hours: 'Mo–Do 09:00–17:00' },
      { id: 'jk', name: 'Jonas Keller', ini: 'JK', role: 'office', br: 'ber', de: 'Büro & Terminplanung', tr: 'Ofis ve randevu', hours: 'Mo–Fr 08:00–16:00' },
      { id: 'ml', name: 'Miriam Lang', ini: 'ML', role: 'accounting', br: 'ber', de: 'Buchhaltung', tr: 'Muhasebe', hours: 'Mo–Mi 09:00–15:00' }
    ],
    stages: [
      { id: 's1', de: 'Anfrage', tr: 'Başvuru', app: false },
      { id: 's2', de: 'Erstgespräch', tr: 'İlk görüşme', app: true },
      { id: 's3', de: 'Vertrag & Vollmacht', tr: 'Sözleşme ve vekâlet', app: true },
      { id: 's4', de: 'Akteneinsicht', tr: 'Dosya inceleme', app: false },
      { id: 's5', de: 'Unterlagen klären', tr: 'Belgeleri netleştirme', app: true },
      { id: 's6', de: 'Verhalten aufarbeiten', tr: 'Davranışı ele alma', app: true },
      { id: 's7', de: 'Gespräch trainieren', tr: 'Görüşme provası', app: true },
      { id: 's8', de: 'MPU-Simulation', tr: 'MPU simülasyonu', app: true },
      { id: 's9', de: 'MPU-Termin vorbereiten', tr: 'MPU randevusuna hazırlık', app: true },
      { id: 's10', de: 'Abschluss', tr: 'Kapanış', app: false }
    ],
    reasons: {
      alk: { de: 'Alkohol', tr: 'Alkol', c: '#a8803a' }, drg: { de: 'Drogen / Cannabis', tr: 'Uyuşturucu / Kenevir', c: '#2d6aa8' },
      pkt: { de: 'Punkte / Verkehr', tr: 'Puan / Trafik', c: '#6b4fa0' }, son: { de: 'Besondere Fragestellung', tr: 'Özel durum', c: '#2e8b57' }
    },
    clients: [
      { id: 'c1', name: 'Markus Hoffmann', ini: 'MH', no: 'NS-2027-0418', reason: 'alk', detail: '1,68 ‰ · Ersttäter', br: 'ber', staff: 'cb', stage: 5, pkg: 'p2', used: 4, total: 12, born: '14.03.1986', email: 'm.hoffmann@example.de', tel: '+49 30 555 0418', auth: 'labo', vm: 'open', akteSt: 'none', abst: 'a1', lawyer: true, lang: 'de', since: '02.11.2026' },
      { id: 'c2', name: 'Ayşe Yılmaz', ini: 'AY', no: 'NS-2027-0429', reason: 'drg', detail: 'THC · Fahrt unter Einfluss', br: 'muc', staff: 'sd', stage: 4, pkg: 'p3', used: 6, total: 20, born: '02.09.1993', email: 'a.yilmaz@example.de', tel: '+49 89 555 0429', auth: 'kvr', vm: 'signed', akteSt: 'req', abst: 'a2', lawyer: false, lang: 'tr', since: '18.10.2026' },
      { id: 'c3', name: 'Stefan Krause', ini: 'SK', no: 'NS-2026-0391', reason: 'pkt', detail: '9 Punkte (FAER)', br: 'cgn', staff: 'tr', stage: 7, pkg: 'p1', used: 6, total: 6, born: '21.06.1979', email: 's.krause@example.de', tel: '+49 221 555 0391', auth: 'koeln', vm: 'signed', akteSt: 'in', abst: null, lawyer: true, lang: 'de', since: '05.09.2026' },
      { id: 'c4', name: 'Lena Vogt', ini: 'LV', no: 'NS-2027-0433', reason: 'alk', detail: '1,1 ‰ · Wiederholung', br: 'ber', staff: 'cb', stage: 1, pkg: 'p1', used: 1, total: 6, born: '30.01.1991', email: 'l.vogt@example.de', tel: '+49 30 555 0433', auth: 'labo', vm: 'open', akteSt: 'none', abst: null, lawyer: false, lang: 'de', since: '07.01.2027' },
      { id: 'c5', name: 'Kemal Arslan', ini: 'KA', no: 'NS-2027-0436', reason: 'drg', detail: 'Amphetamin', br: 'cgn', staff: 'tr', stage: 2, pkg: 'p2', used: 2, total: 12, born: '11.11.1995', email: 'k.arslan@example.de', tel: '+49 221 555 0436', auth: 'koeln', vm: 'signed', akteSt: 'none', abst: null, lawyer: false, lang: 'tr', since: '21.12.2026' },
      { id: 'c6', name: 'Julia Brandt', ini: 'JB', no: 'NS-2026-0377', reason: 'son', detail: 'Medikamente · ärztl. Gutachten', br: 'muc', staff: 'sd', stage: 8, pkg: 'p2', used: 11, total: 12, born: '08.05.1984', email: 'j.brandt@example.de', tel: '+49 89 555 0377', auth: 'kvr', vm: 'signed', akteSt: 'in', abst: null, lawyer: false, lang: 'de', since: '29.07.2026' }
    ],
    leads: [
      { id: 'l1', name: 'Tobias Schneider', reason: 'alk', br: 'ber', src: 'MPU-Check (Website)', when: '11.01.2027 · 09:12', st: 'new', note: 'Führerschein seit 4 Monaten entzogen, Gutachten noch nicht angeordnet', email: 't.schneider@example.de', tel: '+49 30 555 0912', timing: '1–3' },
      { id: 'l2', name: 'Elif Kaya', reason: 'drg', br: 'cgn', src: 'Instagram', when: '10.01.2027 · 18:40', st: 'contacted', note: '', email: 'e.kaya@example.de', tel: '+49 221 555 0840', timing: 'asap' },
      { id: 'l3', name: 'Peter Lorenz', reason: 'pkt', br: 'muc', src: 'Google (organisch)', when: '08.01.2027 · 11:05', st: 'booked', note: '', email: 'p.lorenz@example.de', tel: '+49 89 555 0105', timing: '3+' }
    ],
    docs: [
      { id: 'd1', cid: 'c1', de: 'Personalausweis', tr: 'Kimlik kartı', file: 'Ausweis_Hoffmann.pdf', size: '1,4 MB', date: '12.11.2026', st: 'ok', law: true },
      { id: 'd2', cid: 'c1', de: 'Strafbefehl Amtsgericht', tr: 'Ceza kararnamesi', file: 'Strafbefehl_AG_Berlin.pdf', size: '2,1 MB', date: '03.12.2026', st: 'ok', law: true },
      { id: 'd3', cid: 'c1', de: 'Haaranalyse EtG #1', tr: 'Saç analizi EtG #1', file: 'Synlab_EtG_Aug2026.pdf', size: '0,6 MB', date: '10.08.2026', st: 'ok', law: false },
      { id: 'd4', cid: 'c1', de: 'Haaranalyse EtG #2', tr: 'Saç analizi EtG #2', file: 'Synlab_EtG_Nov2026.pdf', size: '0,7 MB', date: '10.01.2027', st: 'review', law: false, src: 'app' },
      { id: 'd5', cid: 'c1', de: 'Schreiben der Führerscheinstelle', tr: 'Ehliyet dairesi yazısı', file: '', size: '', date: '', st: 'req', law: false },
      { id: 'd6', cid: 'c1', de: 'Lebenslauf / persönliche Angaben', tr: 'Özgeçmiş / kişisel bilgiler', file: '', size: '', date: '', st: 'req', law: false },
      { id: 'd7', cid: 'c2', de: 'Urinscreening #2 (MVZ)', tr: 'İdrar testi #2 (MVZ)', file: 'MVZ_Urin_Dez2026.pdf', size: '0,4 MB', date: '09.01.2027', st: 'review', law: false, src: 'app' },
      { id: 'd8', cid: 'c2', de: 'Personalausweis', tr: 'Kimlik kartı', file: 'Kimlik_Yilmaz.pdf', size: '1,1 MB', date: '20.10.2026', st: 'ok', law: false },
      { id: 'd9', cid: 'c3', de: 'Fahrerlaubnisakte (Stadt Köln)', tr: 'Ehliyet dosyası (Köln)', file: 'Akte_Krause_Koeln.pdf', size: '6,8 MB', date: '25.10.2026', st: 'ok', law: true },
      { id: 'd10', cid: 'c3', de: 'Auszug Fahreignungsregister', tr: 'Ehliyet sicil dökümü', file: 'FAER_Krause.pdf', size: '0,3 MB', date: '07.09.2026', st: 'ok', law: true }
    ],
    auths: {
      labo: { name: 'LABO Berlin – Fahrerlaubnisbehörde', ch: 'E-Mail', mail: 'fahrerlaubnis@labo.example', days: 21 },
      kvr: { name: 'KVR München – Führerscheinstelle', ch: 'Fax', mail: 'fs@kvr.example', days: 28 },
      koeln: { name: 'Stadt Köln – Führerscheinstelle', ch: 'E-Mail', mail: 'fuehrerschein@stadt-koeln.example', days: 21 }
    },
    akteReq: { c2: '15.12.2026', c3: '04.10.2026' },
    abst: {
      a1: { cid: 'c1', de: 'EtG-Haaranalyse · 12 Monate', tr: 'EtG saç analizi · 12 ay', done: 7, months: 12, lab: 'Synlab Forensik Berlin', tests: [
        { de: 'Haaranalyse EtG #1 (3 cm)', tr: 'Saç analizi EtG #1 (3 cm)', date: '04.08.2026', st: 'ok', kind: 'hair' },
        { de: 'Haaranalyse EtG #2 (3 cm)', tr: 'Saç analizi EtG #2 (3 cm)', date: '05.11.2026', st: 'review', kind: 'hair' },
        { de: 'Haaranalyse EtG #3 (3 cm)', tr: 'Saç analizi EtG #3 (3 cm)', date: '04.02.2027', st: 'plan', kind: 'hair' },
        { de: 'Haaranalyse EtG #4 (3 cm)', tr: 'Saç analizi EtG #4 (3 cm)', date: '06.05.2027', st: 'plan', kind: 'hair' }
      ] },
      a2: { cid: 'c2', de: 'Urinscreening Polytox · 6 Monate', tr: 'Polytox idrar testi · 6 ay', done: 3, months: 6, lab: 'MVZ Labor München', tests: [
        { de: 'Urinscreening #1 (unangekündigt)', tr: 'İdrar testi #1 (habersiz)', date: '28.10.2026', st: 'ok', kind: 'urine' },
        { de: 'Urinscreening #2 (unangekündigt)', tr: 'İdrar testi #2 (habersiz)', date: '09.01.2027', st: 'review', kind: 'urine' },
        { de: 'Urinscreening #3 (unangekündigt)', tr: 'İdrar testi #3 (habersiz)', date: '', st: 'open', kind: 'urine' },
        { de: 'Urinscreening #4 (unangekündigt)', tr: 'İdrar testi #4 (habersiz)', date: '', st: 'open', kind: 'urine' }
      ] }
    },
    appts: [
      { id: 'e1', cid: ['c1'], staff: 'cb', d: '2027-01-14', t: '10:00', dur: 1, k: 'einzel', mode: 'online', st: 'ok', de: 'Einzelberatung #5 – Rückfallprävention', tr: 'Bireysel görüşme #5 – Nüks önleme' },
      { id: 'e2', cid: ['c1', 'c3', 'c4'], staff: 'cb', d: '2027-01-13', t: '17:00', dur: 2, k: 'gruppe', mode: 'online', st: 'ok', de: 'Gruppenseminar Alkohol & Verkehr', tr: 'Grup semineri Alkol ve trafik', seats: '3 / 8' },
      { id: 'e3', cid: ['c2'], staff: 'sd', d: '2027-01-12', t: '11:00', dur: 1, k: 'einzel', mode: 'online', st: 'ok', de: 'Aktenauswertung & Strategie', tr: 'Dosya değerlendirme ve strateji' },
      { id: 'e4', cid: ['c3'], staff: 'tr', d: '2027-01-15', t: '15:00', dur: 2, k: 'sim', mode: 'vorort', st: 'ok', de: 'MPU-Simulation (Prüfungsgespräch)', tr: 'MPU simülasyonu (sınav görüşmesi)' },
      { id: 'e5', cid: ['c4'], staff: 'cb', d: '2027-01-11', t: '09:00', dur: 1, k: 'erst', mode: 'vorort', st: 'ok', de: 'Erstgespräch', tr: 'İlk görüşme' },
      { id: 'e6', cid: ['c5'], staff: 'tr', d: '2027-01-12', t: '14:00', dur: 1, k: 'einzel', mode: 'vorort', st: 'ok', de: 'Vertragsgespräch & Paketwahl', tr: 'Sözleşme ve paket seçimi' },
      { id: 'e7', cid: ['c6'], staff: 'sd', d: '2027-01-14', t: '13:00', dur: 1, k: 'einzel', mode: 'online', st: 'ok', de: 'Abschlussgespräch vor MPU', tr: 'MPU öncesi son görüşme' },
      { id: 'e8', cid: ['c1'], staff: 'cb', d: '2027-01-28', t: '10:00', dur: 1, k: 'einzel', mode: 'online', st: 'ok', de: 'Folgegespräch #6', tr: 'Takip görüşmesi #6' }
    ],
    msgs: {
      c1: [
        { f: 'c', x: 'Guten Tag, ich habe gerade meine zweite Haaranalyse hochgeladen. Ist damit alles vollständig?', t: 'So, 10.01. · 16:14' },
        { f: 's', w: 'cb', x: 'Danke, Herr Hoffmann! Wir prüfen den Befund heute. Bitte unterschreiben Sie noch die Vollmacht in der App, dann fordern wir Ihre Führerscheinakte an.', t: '09:10' }
      ],
      c2: [
        { f: 's', w: 'sd', x: 'Merhaba Ayşe Hanım, KVR München\'e dosya talebinizi 15.12. tarihinde gönderdik.', t: 'Fr, 08.01. · 10:02' },
        { f: 'c', x: 'Merhaba Selin Hanım, 2. idrar testim geldi ve uygulamaya yükledim. KVR\'den bir dönüş oldu mu?', t: '11:25' }
      ],
      c3: [{ f: 's', w: 'tr', x: 'Hallo Herr Krause, die Simulation am Freitag findet vor Ort in Köln statt. Bitte Personalausweis mitbringen.', t: 'Fr, 08.01. · 14:30' }]
    },
    tasks: {
      c1: [
        { id: 'k1', de: 'Erstgespräch vorbereiten', tr: 'İlk görüşmeye hazırlan', sub: 'Erledigt', done: true },
        { id: 'k2', de: 'Unterlagen hochladen', tr: 'Belgeleri yükle', done: true },
        { id: 'k3', de: 'Trinkverhalten notieren', tr: 'İçme alışkanlığını not et', done: true },
        { id: 'k4', de: 'Konsumgeschichte', tr: 'Tüketim geçmişi', q: 'q1', done: false },
        { id: 'k5', de: 'Veränderungen im Alltag', tr: 'Günlük hayattaki değişiklikler', q: 'q2', done: false },
        { id: 'k6', de: 'Mein Risikoplan', tr: 'Risk planım', q: 'q3', done: false },
        { id: 'k7', de: 'Vollmacht unterschreiben', tr: 'Vekâletnameyi imzala', sig: true, done: false },
        { id: 'k8', de: 'Gesprächssimulation vorbereiten', tr: 'Simülasyona hazırlan', done: false }
      ],
      c2: [
        { id: 'k1', de: 'İlk görüşme', tr: 'İlk görüşme', done: true },
        { id: 'k2', de: 'Tüketim geçmişi', tr: 'Tüketim geçmişi', q: 'q1', done: true },
        { id: 'k3', de: 'Veränderungen im Alltag', tr: 'Günlük hayattaki değişiklikler', q: 'q2', done: false },
        { id: 'k4', de: 'Mein Risikoplan', tr: 'Risk planım', q: 'q3', done: false }
      ]
    },
    answers: [],
    qs: {
      q1: { de: 'Konsumgeschichte', tr: 'Tüketim geçmişi', for: ['alk', 'drg'], items: [
        { id: 'a', ty: 'single', req: true, de: 'Wie oft haben Sie vor dem Vorfall Alkohol getrunken?', tr: 'Olaydan önce ne sıklıkla alkol içiyordunuz?', opts: ['Täglich', 'Mehrmals pro Woche', 'Am Wochenende', 'Selten'] },
        { id: 'b', ty: 'multi', req: false, de: 'In welchen Situationen haben Sie getrunken?', tr: 'Hangi durumlarda içiyordunuz?', opts: ['Feiern', 'Stress', 'Allein', 'Nach der Arbeit', 'Gewohnheit'] },
        { id: 'c', ty: 'yesno', req: true, de: 'Haben Sie schon einmal versucht, weniger zu trinken?', tr: 'Daha az içmeyi denediniz mi?' },
        { id: 'd', ty: 'long', req: false, de: 'Was hat dabei geholfen, was nicht?', tr: 'Ne yardımcı oldu, ne olmadı?', cond: { q: 'c', v: 'Ja' } },
        { id: 'e', ty: 'scale', req: true, de: 'Wie sicher fühlen Sie sich heute in Risikosituationen? (1–10)', tr: 'Bugün riskli durumlarda kendinizi ne kadar güvende hissediyorsunuz? (1–10)' },
        { id: 'f', ty: 'video', req: false, de: 'Optional: Erzählen Sie Ihre Geschichte in einem kurzen Video', tr: 'İsteğe bağlı: Hikâyenizi kısa bir videoyla anlatın' }
      ] },
      q2: { de: 'Veränderungen im Alltag', tr: 'Günlük hayattaki değişiklikler', for: ['alk', 'drg', 'pkt'], items: [
        { id: 'a', ty: 'long', req: true, de: 'Was hat sich seit dem Vorfall in Ihrem Alltag verändert?', tr: 'Olaydan bu yana günlük hayatınızda ne değişti?' },
        { id: 'b', ty: 'multi', req: false, de: 'Wer unterstützt Sie dabei?', tr: 'Bu süreçte size kim destek oluyor?', opts: ['Familie', 'Freunde', 'Arbeitgeber', 'Selbsthilfegruppe'] },
        { id: 'c', ty: 'date', req: false, de: 'Seit wann leben Sie abstinent?', tr: 'Ne zamandan beri bırakmış durumdasınız?' }
      ] },
      q3: { de: 'Mein Risikoplan', tr: 'Risk planım', for: ['alk', 'drg', 'pkt', 'son'], items: [
        { id: 'a', ty: 'text', req: true, de: 'Meine größte Risikosituation', tr: 'En büyük risk durumum' },
        { id: 'b', ty: 'long', req: true, de: 'So reagiere ich, wenn sie eintritt', tr: 'Bu durum olursa nasıl tepki veririm' },
        { id: 'c', ty: 'file', req: false, de: 'Nachweise (z. B. Bescheinigung Selbsthilfegruppe)', tr: 'Belgeler (ör. destek grubu belgesi)' }
      ] }
    },
    docLists: {
      alk: ['Personalausweis', 'Schreiben der Führerscheinstelle', 'Strafbefehl / Urteil', 'Frühere Gutachten', 'Abstinenznachweise (EtG)', 'Leberwerte (optional)'],
      drg: ['Personalausweis', 'Schreiben der Führerscheinstelle', 'Strafbefehl / Bußgeldbescheid', 'Urin- oder Haaranalysen', 'Frühere Gutachten'],
      pkt: ['Personalausweis', 'Schreiben der Führerscheinstelle', 'Auszug Fahreignungsregister', 'Bußgeldbescheide'],
      son: ['Personalausweis', 'Schreiben der Führerscheinstelle', 'Ärztliche Befunde', 'Medikationsplan']
    },
    pkgs: [
      { id: 'p1', de: 'Kompakt', tr: 'Kompakt', s: 6, price: 890, inst: 3, inc: ['Erstgespräch', '5 Einzelsitzungen', 'App-Zugang'] },
      { id: 'p2', de: 'Intensiv', tr: 'Yoğun', s: 12, price: 1490, inst: 6, inc: ['Erstgespräch', '10 Einzelsitzungen', 'MPU-Simulation', 'Gruppenseminar', 'App-Zugang'] },
      { id: 'p3', de: 'Abstinenz-Begleitung', tr: 'Abstinans takibi', s: 20, price: 2390, inst: 12, inc: ['12 Monate Begleitung', '18 Einzelsitzungen', 'Abstinenz-Koordination', '2 Simulationen', 'App-Zugang'] }
    ],
    cancel: { h: 24, fee: 45 },
    invoices: [
      { no: 'RE-2027-0014', cid: 'c1', de: 'Intensiv · Rate 3/6', amt: 248.33, date: '02.01.2027', due: '16.01.2027', st: 'paid' },
      { no: 'RE-2027-0015', cid: 'c2', de: 'Abstinenz-Begleitung · Rate 4/12', amt: 199.17, date: '02.01.2027', due: '16.01.2027', st: 'open' },
      { no: 'RE-2027-0016', cid: 'c5', de: 'Intensiv · Rate 1/6', amt: 248.33, date: '05.01.2027', due: '19.01.2027', st: 'open' },
      { no: 'RE-2026-0311', cid: 'c3', de: 'Kompakt · Rate 3/3', amt: 296.67, date: '01.12.2026', due: '15.12.2026', st: 'over' },
      { no: 'RE-2027-0013', cid: 'c6', de: 'Stornogebühr 07.01.', amt: 45, date: '07.01.2027', due: '21.01.2027', st: 'paid' },
      { no: 'RE-2027-0012', cid: 'c4', de: 'Kompakt · Rate 1/3', amt: 296.67, date: '07.01.2027', due: '21.01.2027', st: 'paid' }
    ],
    tpls: {
      t1: { de: 'Akteneinsicht bei der Führerscheinstelle', tr: 'Ehliyet dairesinden dosya talebi', body: '{STANDORT_ADRESSE}\n\nAn: {BEHOERDE}\n\nAkteneinsicht – Fahrerlaubnisangelegenheit {KUNDE_NAME}, geb. {KUNDE_GEBURTSDATUM}\n\nSehr geehrte Damen und Herren,\n\nin der oben genannten Angelegenheit beantragen wir im Auftrag unseres Klienten Einsicht in die Fahrerlaubnisakte. Die unterzeichnete Vollmacht liegt bei.\n\nWir bitten um Übersendung einer Kopie an {STANDORT_EMAIL} unter dem Aktenzeichen {AKTENZEICHEN}.\n\nMit freundlichen Grüßen\n{BERATER_NAME}\nMPU Nordstern' },
      t2: { de: 'Terminbestätigung', tr: 'Randevu onayı', body: 'Hallo {KUNDE_VORNAME},\n\nIhr Termin „{TERMIN_TITEL}" ist bestätigt: {TERMIN_DATUM} um {TERMIN_ZEIT} Uhr.\n\nDen Videolink finden Sie 15 Minuten vorher in der MPU Nordstern App.\n\nBis bald\n{BERATER_NAME}' },
      t3: { de: 'Erinnerung Haaranalyse (7 Tage vorher)', tr: 'Saç analizi hatırlatması (7 gün önce)', body: 'Hallo {KUNDE_VORNAME},\n\nin 7 Tagen steht Ihre nächste Haaranalyse an. Bitte vereinbaren Sie den Termin direkt beim Labor und laden Sie den Befund anschließend in der App hoch.\n\nIhr Team von MPU Nordstern' }
    },
    posts: [
      { id: 'b1', ty: 'blog', video: 'balk', cat: 'Alkohol', de: 'MPU wegen Alkohol: Was die Begutachtungsstelle wirklich wissen will', tr: 'Alkol nedeniyle MPU: Değerlendirme merkezi gerçekte neyi bilmek ister', ex: 'Warum Promillewerte allein nichts erklären – und worauf es im Gespräch ankommt.', exTr: 'Promil değeri tek başına neden yeterli değil, görüşmede asıl ne önemli.', pub: true, langs: ['DE', 'TR', 'EN'], seo: 94, views: 4120, read: 7, c1: '#13283f', c2: '#a8803a' },
      { id: 'b2', ty: 'video', cat: 'Ablauf', de: 'So läuft eine MPU ab', tr: 'MPU nasıl işler?', ex: 'Vom Schreiben der Führerscheinstelle bis zum Gespräch bei der Begutachtung: der Weg zur MPU in 80 Sekunden.', exTr: 'Ehliyet dairesinin yazısından değerlendirme görüşmesine kadar: MPU süreci 80 saniyede.', pub: true, langs: ['DE'], seo: 88, views: 2870, read: 2, duration: '1:20', media: MEDIA + 'mpu-ablauf.mp4', poster: MEDIA + 'mpu-ablauf-poster.jpg', c1: '#1c3753', c2: '#0c1c2e' },
      { id: 'balk', ty: 'video', cat: 'Alkohol', placement: 'anlass', reason: 'alk', nolang: true, de: 'MPU wegen Alkohol: Der Weg zurück zum Führerschein', tr: 'Alkol nedeniyle MPU: Ehliyete dönüş yolu', ex: 'Vom Schreiben der Behörde über ehrliche Aufarbeitung, Abstinenznachweise und neue Gewohnheiten bis zum Neustart – ein Weg in 80 Sekunden.', exTr: 'Resmi yazıdan dürüst yüzleşmeye, abstinans kanıtlarına ve yeni alışkanlıklara, yeni başlangıca kadar: 80 saniyede bir yol.', pub: true, langs: ['DE'], seo: 90, views: 0, read: 2, duration: '1:20', media: MEDIA + 'mpu-alkohol.mp4', poster: MEDIA + 'mpu-alkohol-poster.jpg', c1: '#7a5a22', c2: '#0c1c2e' },
      { id: 'babst', ty: 'video', cat: 'Abstinenz', placement: 'abst', de: 'Haaranalyse oder Urinscreening? Abstinenznachweise erklärt', tr: 'Saç analizi mi idrar testi mi? Abstinans kanıtları', ex: 'Wann ein Abstinenznachweis nötig ist, was Haaranalyse und Urinscreening unterscheidet und warum frühe Planung Zeit spart.', exTr: 'Abstinans kanıtı ne zaman gerekir, saç analizi ile idrar testi arasındaki fark ve erken planlamanın neden zaman kazandırdığı.', pub: true, langs: ['DE'], seo: 92, views: 0, read: 2, duration: '1:20', media: MEDIA + 'mpu-abstinenz-nordstern.mp4', poster: MEDIA + 'mpu-abstinenz-nordstern-poster.jpg', c1: '#7a5a22', c2: '#c6a15b' },
      { id: 'bpkt', ty: 'video', cat: 'Punkte', placement: 'card', reason: 'pkt', de: 'MPU wegen Punkten: Ehrlichkeit statt Standardantworten', tr: 'Puan nedeniyle MPU: Ezber cevaplar yerine dürüstlük', ex: 'Was im psychologischen Gespräch zählt: die eigene Vorgeschichte, Verantwortung übernehmen und konkrete Veränderungen.', exTr: 'Psikolojik görüşmede önemli olan: kendi geçmişin, sorumluluk almak ve somut değişiklikler.', pub: true, langs: ['DE'], seo: 90, views: 0, read: 2, duration: '1:12', media: MEDIA + 'mpu-punkte-nordstern.mp4', poster: MEDIA + 'mpu-punkte-nordstern-poster.jpg', c1: '#3e2a66', c2: '#13283f' },
      { id: 'bdrg', ty: 'video', cat: 'Drogen', placement: 'card', reason: 'drg', de: 'MPU wegen Drogen & Cannabis: Worauf es ankommt', tr: 'Uyuşturucu ve esrar nedeniyle MPU: Neler önemli', ex: 'Konsumgeschichte verstehen, Abstinenznachweise planen und Rückfällen vorbeugen.', exTr: 'Kullanım geçmişini anlamak, abstinans kanıtlarını planlamak ve nüksü önlemek.', pub: true, langs: ['DE'], seo: 90, views: 0, read: 2, duration: '1:20', media: MEDIA + 'mpu-drogen-nordstern.mp4', poster: MEDIA + 'mpu-drogen-nordstern-poster.jpg', c1: '#2f5d50', c2: '#13283f' },
      { id: 'bson', ty: 'video', cat: 'Besondere Fragestellungen', placement: 'card', reason: 'son', de: 'MPU bei besonderen Fragestellungen', tr: 'Özel durumlarda MPU', ex: 'Behördenschreiben verstehen, ärztliche Unterlagen einordnen und Schritt für Schritt vorgehen.', exTr: 'Resmi yazıyı anlamak, tıbbi belgeleri değerlendirmek ve adım adım ilerlemek.', pub: true, langs: ['DE'], seo: 90, views: 0, read: 2, duration: '1:20', media: MEDIA + 'mpu-besondere-nordstern.mp4', poster: MEDIA + 'mpu-besondere-nordstern-poster.jpg', c1: '#3a4f6b', c2: '#13283f' },
      { id: 'bapp', ty: 'video', cat: 'App', placement: 'app', de: 'Die App als digitaler MPU-Begleiter', tr: 'Dijital MPU yol arkadaşı uygulama', ex: 'Fahrplan, Termine, Dokumente, Chat und Aufgaben: die geplante Klienten-App in 64 Sekunden.', exTr: 'Yol haritası, randevular, belgeler, sohbet ve görevler: planlanan danışan uygulaması 64 saniyede.', pub: true, langs: ['DE'], seo: 89, views: 0, read: 1, duration: '1:04', media: MEDIA + 'dein-mpu-app.mp4', poster: MEDIA + 'mpu-app-poster.jpg', c1: '#1c3753', c2: '#0c1c2e' },
      { id: 'b3', ty: 'blog', video: 'babst', cat: 'Abstinenz', de: 'Haaranalyse oder Urinscreening? Der richtige Abstinenznachweis', tr: 'Saç analizi mi idrar testi mi? Doğru abstinans kanıtı', ex: 'Welche Nachweisform zu welcher Fragestellung passt und welche Fristen gelten.', exTr: 'Hangi kanıt hangi soru için uygun, hangi süreler geçerli.', pub: true, langs: ['DE', 'TR', 'EN', 'PL'], seo: 91, views: 3355, read: 6, c1: '#7a5a22', c2: '#c6a15b' },
      { id: 'b5', ty: 'blog', video: 'bpkt', cat: 'Punkte', de: 'MPU wegen Punkten: Worauf es im Gespräch ankommt', tr: 'Puan nedeniyle MPU: Görüşmede ne önemli', ex: 'Warum einzelne Verstöße zusammen betrachtet werden und wie du deine Veränderung nachvollziehbar erklärst.', exTr: 'İhlaller neden birlikte değerlendirilir ve değişimini nasıl anlaşılır anlatırsın.', pub: true, langs: ['DE', 'TR'], seo: 86, views: 1980, read: 5, c1: '#3e2a66', c2: '#13283f' },
      { id: 'b4', ty: 'blog', cat: 'Cannabis', de: 'Cannabis und Führerschein: Was seit der Legalisierung gilt', tr: 'Kenevir ve ehliyet: Yasallaşmadan sonra ne değişti', ex: 'Grenzwert, MPU-Anordnung und typische Missverständnisse – verständlich erklärt.', exTr: 'Sınır değer, MPU kararı ve sık yapılan hatalar.', pub: false, langs: ['DE'], seo: 72, views: 0, read: 5, c1: '#2d6aa8', c2: '#13283f' }
    ],
    social: [
      { d: 0, ch: 'ig', de: 'Karussell: 5 Mythen über die MPU', st: 'pub' },
      { d: 0, ch: 'li', de: 'Neuer Standort München – Team stellt sich vor', st: 'pub' },
      { d: 1, ch: 'tt', de: 'Kurzvideo: Was passiert beim Leistungstest?', st: 'plan' },
      { d: 2, ch: 'fb', de: 'Blog: Haaranalyse oder Urinscreening?', st: 'plan' },
      { d: 3, ch: 'ig', de: 'Reel: Ein Tag in der Beratung', st: 'review' },
      { d: 3, ch: 'yt', de: 'Video: So läuft eine MPU ab', st: 'plan' },
      { d: 4, ch: 'ig', de: 'Story: Fragen & Antworten mit Selin (TR)', st: 'draft' },
      { d: 5, ch: 'fb', de: 'Erfahrungsbericht (anonymisiert, mit Freigabe)', st: 'draft' }
    ],
    log: [
      { x: 'Haaranalyse EtG #2 über die App hochgeladen', w: 'Markus Hoffmann', t: '10.01. · 16:12', src: 'app' },
      { x: 'Neue Anfrage über MPU-Check (Website)', w: 'Tobias Schneider', t: '11.01. · 09:12', src: 'web' },
      { x: 'Einzelsitzung #4 dokumentiert, Teilnahmebescheinigung erstellt', w: 'Dr. Claudia Becker', t: '08.01. · 14:22', src: 'admin' },
      { x: 'Akteneinsicht bei KVR München angefordert', w: 'Selin Demir', t: '15.12. · 10:15', src: 'admin' }
    ],
    cmsNew: 0
  };
}

/* ---------- helpers ---------- */
const cl = id => S.clients.find(c => c.id === id);
const st = id => S.staff.find(s => s.id === id);
const brn = id => (S.branches.find(b => b.id === id) || {}).name || '';
const rs = k => S.reasons[k] ? T(S.reasons[k].de, S.reasons[k].tr) : '';
const stg = i => S.stages[i] ? T(S.stages[i].de, S.stages[i].tr) : '';
const pct = c => Math.round((c.stage / (S.stages.length - 1)) * 100);
const eur = n => n.toLocaleString(S.lang === 'tr' ? 'tr-TR' : 'de-DE', { style: 'currency', currency: 'EUR' });
const nowT = () => { const d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const WD = () => S.lang === 'tr' ? ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'] : ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
const MON = () => S.lang === 'tr' ? ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'] : ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
function dfmt(iso, long) { const [y, m, d] = iso.split('-').map(Number); const dt = new Date(y, m - 1, d); const w = WD()[(dt.getDay() + 6) % 7]; return long ? `${w}, ${String(d).padStart(2, '0')}.${String(m).padStart(2, '0')}.${y}` : `${String(d).padStart(2, '0')}.${String(m).padStart(2, '0')}.`; }
const docSt = s => ({ ok: ['ok', T('Freigegeben', 'Onaylandı')], review: ['warn', T('In Prüfung', 'İncelemede')], req: ['info', T('Angefordert', 'İstendi')], bad: ['bad', T('Abgelehnt', 'Reddedildi')] }[s]);
const roleName = r => ({ admin: T('Super-Admin', 'Süper yönetici'), branch: T('Standortleitung', 'Şube yöneticisi'), counselor: T('Berater/in', 'Danışman'), office: T('Büro', 'Ofis'), accounting: T('Buchhaltung', 'Muhasebe'), lawyer: T('Anwalt / Kanzlei', 'Avukat'), client: T('Klient/in', 'Danışan') }[r]);
function me() { return S.staff.find(s => s.role === S.role) || S.staff[0]; }
function visClients() {
  let L = S.clients;
  const m = me();
  if (S.role === 'counselor') L = L.filter(c => c.staff === m.id);
  else if (S.role === 'branch') L = L.filter(c => c.br === m.br);
  if (S.branch !== 'all') L = L.filter(c => c.br === S.branch);
  return L;
}
function logAdd(x, w, src) { S.log.unshift({ x, w, t: T('Gerade eben', 'Şimdi') + ' · ' + nowT(), src, fresh: true }); }
function toast(title, sub, icon = 'bell') {
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<div class="ti">${ic(icon)}</div><div><b>${esc(title)}</b><span>${esc(sub || '')}</span></div>`;
  document.getElementById('toasts').appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); }, 4200);
}
function pushApp(title, text, tab) {
  S.push = { title, text, tab, id: Date.now() };
  S.bellApp++;
  const id = S.push.id;
  setTimeout(() => { if (S.push && S.push.id === id) { S.push = null; renderApp(); } }, 5200);
}
function modal(html, wide) {
  const m = document.getElementById('modal');
  m.innerHTML = `<div class="mbox ${wide ? 'wide' : ''}" role="dialog" aria-modal="true">${html}</div>`;
  m.classList.add('on');
}
function closeModal() { const m = document.getElementById('modal'); m.classList.remove('on'); m.innerHTML = ''; S.check = null; }
ACT.closeModal = closeModal;

/* ---------- Videos ---------- */
const vids = c => S.posts.filter(p => p.pub && p.media && (!c || ((!p.reason || p.reason === c.reason) && p.placement !== 'abst')));
document.addEventListener('play', e => document.querySelectorAll('video').forEach(v => { if (v !== e.target) v.pause(); }), true);
const cardVid = p => p.video && S.posts.find(x => x.id === p.video && x.pub && x.media);
const vlang = p => p.nolang ? '' : ' · ' + T('Deutsch', 'Almanca');
const vidById = id => S.posts.find(p => p.id === id && p.media);
function videoPlayer(p, auto) {
  return `<video class="vplayer" controls playsinline preload="metadata" ${auto ? 'autoplay' : ''} poster="${esc(p.poster)}" aria-label="${esc(T(p.de, p.tr || p.de))}"><source src="${esc(p.media)}" type="video/mp4">${T('Dein Browser unterstützt keine MP4-Videos.', 'Tarayıcın MP4 videolarını desteklemiyor.')}</video>`;
}
function videoFeature(p, tone, flip) {
  const app = p.placement === 'app';
  return `<article class="vfeature ${tone || ''} ${flip ? 'flip' : ''}">
    <div class="vframe">${videoPlayer(p)}</div>
    <div class="vcopy">
      <span class="vmeta">${ic('video', 'sm')} ${app ? T('Produktfilm', 'Ürün filmi') : T('Erklärvideo', 'Bilgilendirme videosu')} · ${esc(p.duration)}${vlang(p)}</span>
      <h3>${esc(T(p.de, p.tr || p.de))}</h3>
      <p>${esc(T(p.ex, p.exTr || p.ex))}</p>
      ${app ? `<button class="btn gold s" data-act="go" data-v="app">${ic('phone', 'sm')} ${T('App interaktiv testen', 'Uygulamayı etkileşimli dene')}</button>` : `<button class="btn ${tone === 'dark' ? 'gold' : 'navy'} s" data-act="checkOpen">${T('Eigenen Fall prüfen', 'Kendi durumunu kontrol et')} ${ic('arrow', 'sm')}</button>`}
      <span class="note">${app ? T('Produktvorschau · App für iPhone und Android in Planung.', 'Ürün önizlemesi · iPhone ve Android uygulaması planlanıyor.') : (p.reason === 'alk' ? T('Beispielhafter Weg bei einer MPU wegen Alkohol, ersetzt keine Beratung.', 'Alkol nedeniyle MPU için örnek bir yol, danışmanlığın yerini tutmaz.') : T('Beispielhafter Ablauf, ersetzt keine Beratung.', 'Örnek süreçtir, danışmanlığın yerini tutmaz.'))}</span>
    </div>
  </article>`;
}
function videoThumb(p, cls) {
  return `<button class="vthumb ${cls || ''}" data-act="video" data-id="${esc(p.id)}"><span class="vimg"><img src="${esc(p.poster)}" alt="" loading="lazy"><span class="vplay">${ic('play', 'sm')}</span><span class="vdur">${esc(p.duration)}</span></span><span class="vtx"><b>${esc(T(p.de, p.tr || p.de))}</b><small>${p.placement === 'app' ? T('Produktfilm', 'Ürün filmi') : T('Erklärvideo', 'Bilgilendirme videosu')}${vlang(p)}</small></span></button>`;
}
