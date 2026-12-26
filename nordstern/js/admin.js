/* Verwaltungsportal (Admin-Panel) + Kanzlei-Portal */
var IN = {};
const NAV = [
  { g: ['Fallarbeit', 'Dosya yönetimi'], items: [
    ['dash', 'home', 'Übersicht', 'Genel bakış'], ['leads', 'inbox', 'Anfragen', 'Başvurular'], ['clients', 'users', 'Klientenakten', 'Danışan dosyaları'],
    ['cal', 'cal', 'Termine & Pakete', 'Randevular ve paketler'], ['inbox', 'chat', 'Postfach', 'Mesajlar'], ['abst', 'flask', 'Abstinenz & Nachweise', 'Abstinans ve kanıtlar'], ['auth', 'bank', 'Vollmachten & Behörden', 'Vekâlet ve resmi daireler']] },
  { g: ['Finanzen', 'Finans'], items: [['inv', 'receipt', 'Rechnungen & DATEV', 'Faturalar ve DATEV']] },
  { g: ['Marketing', 'Pazarlama'], items: [['cms', 'globe', 'Website & Inhalte', 'Web sitesi ve içerik'], ['seo', 'chart', 'SEO & Sichtbarkeit', 'SEO ve görünürlük'], ['social', 'mega', 'Social Media', 'Sosyal medya']] },
  { g: ['System', 'Sistem'], items: [['settings', 'sliders', 'Einstellungen', 'Ayarlar']] }
];
const PERM = {
  admin: null,
  branch: ['dash', 'leads', 'clients', 'cal', 'inbox', 'abst', 'auth', 'inv', 'social'],
  counselor: ['dash', 'clients', 'cal', 'inbox', 'abst', 'auth'],
  office: ['dash', 'leads', 'clients', 'cal', 'inbox', 'auth'],
  accounting: ['dash', 'inv']
};
const allowed = k => !PERM[S.role] || PERM[S.role].includes(k);

function counts() {
  const vc = visClients().map(c => c.id);
  return {
    leads: S.leads.filter(l => l.st === 'new').length,
    review: S.docs.filter(d => d.st === 'review' && vc.includes(d.cid)).length + S.answers.filter(a => !a.seen && vc.includes(a.cid)).length,
    inbox: S.unreadAdmin > 0 ? Object.keys(S.msgs).filter(k => vc.includes(k) && S.msgs[k].length && S.msgs[k][S.msgs[k].length - 1].f === 'c').length : 0,
    auth: S.clients.filter(c => vc.includes(c.id) && (c.vm === 'open' || c.akteSt === 'req')).length,
    req: S.appts.filter(a => a.st === 'req').length
  };
}

function renderAdmin() {
  const el = document.getElementById('admin');
  const mainOld = el.querySelector('.main');
  const top = mainOld ? mainOld.scrollTop : 0;
  if (!allowed(S.admin)) S.admin = 'dash';
  const n = counts(), m = me();
  const ct = { leads: n.leads, review: 0, inbox: n.inbox, auth: n.auth, cal: n.req };
  el.innerHTML = `<aside class="side">
    <div class="org">
      <div style="display:flex;align-items:center;gap:10px">${logo(36)}<div><b style="font-size:13px;letter-spacing:.04em">MPU <span style="color:var(--gold2)">NORDSTERN</span></b><div class="note" style="font-size:11.5px">${T('Verwaltungsportal', 'Yönetim paneli')}</div></div></div>
      <div style="margin-top:12px"><label class="l" for="brsel" style="font-size:11px">${T('Standort', 'Şube')}</label><select class="sel" id="brsel" data-in="branch">${[['all', T('Alle Standorte', 'Tüm şubeler')], ...S.branches.map(b => [b.id, b.name])].map(o => `<option value="${o[0]}" ${S.branch === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></div>
      <button class="who" data-act="roleMenu"><span class="av g">${m.ini}</span><span style="flex:1"><b>${m.name}</b><small>${roleName(S.role)} · ${T('Rolle wechseln', 'Rol değiştir')}</small></span>${ic('down', 'sm')}</button>
    </div>
    <nav>${NAV.map(g => {
      const its = g.items.filter(i => allowed(i[0]));
      if (!its.length) return '';
      return `<div class="grp">${T(g.g[0], g.g[1])}</div>` + its.map(i => `<button class="${S.admin === i[0] ? 'on' : ''}" data-act="nav" data-k="${i[0]}" title="${T(i[2], i[3])}">${ic(i[1])}<span>${T(i[2], i[3])}</span>${ct[i[0]] ? `<em class="ct ${i[0] === 'leads' ? 'new' : ''}" style="font-style:normal">${ct[i[0]]}</em>` : ''}</button>`).join('');
    }).join('')}</nav>
  </aside>
  <main class="main">${livehint()}${PAGES[S.admin]()}</main>`;
  el.querySelector('.main').scrollTop = top;
}
function livehint() {
  return `<div class="livehint">${ic('split')} <span><b>Live-Sync:</b> ${T('Links das Verwaltungsportal, rechts die App von', 'Solda yönetim paneli, sağda')} ${esc(cl(S.appClient).name)}${T('.', ' kişisinin uygulaması.')} ${T('Probieren: in der App eine Nachricht senden oder ein Dokument hochladen – hier freigeben – Push erscheint im Handy.', 'Deneyin: uygulamadan mesaj gönderin veya belge yükleyin, burada onaylayın, telefonda bildirim görünür.')}</span></div>`;
}
const pg = (t, s, acts = '') => `<div class="ph"><div><h1>${t}</h1>${s ? `<p>${s}</p>` : ''}</div><div class="acts">${acts}</div></div>`;
const personRow = c => `<div class="who2"><span class="av" style="background:${S.reasons[c.reason].c}">${c.ini}</span><div><b>${esc(c.name)}</b><small>${c.no} · ${brn(c.br)}</small></div></div>`;
const stChip = c => { const i = c.stage; return `<span class="chip ${i >= 8 ? 'ok' : i >= 5 ? 'gold' : i >= 2 ? 'info' : ''}">${stg(i)}</span>`; };

/* ---------------- pages ---------------- */
const PAGES = {};
PAGES.dash = () => {
  const m = me(), vc = visClients(), vids = vc.map(c => c.id);
  const rev = S.docs.filter(d => d.st === 'review' && vids.includes(d.cid));
  const ans = S.answers.filter(a => !a.seen && vids.includes(a.cid));
  const today = S.appts.filter(a => a.d === TODAY && a.cid.some(x => vids.includes(x)));
  const wk = S.appts.filter(a => a.d >= '2027-01-11' && a.d <= '2027-01-17' && a.cid.some(x => vids.includes(x)));
  const paid = S.invoices.filter(i => i.st === 'paid' && i.date.endsWith('.01.2027')).reduce((s, i) => s + i.amt, 0);
  const counts = S.stages.map((s, i) => vc.filter(c => c.stage === i).length);
  const max = Math.max(1, ...counts);
  if (S.role === 'accounting') return pg(T('Guten Morgen, ', 'Günaydın, ') + m.name.split(' ')[0], dfmt(TODAY, true)) + `<div class="kpis">${kpi(T('Offene Rechnungen', 'Açık faturalar'), S.invoices.filter(i => i.st !== 'paid').length)}${kpi(T('Überfällig', 'Gecikmiş'), S.invoices.filter(i => i.st === 'over').length)}${kpi(T('Eingang Januar', 'Ocak tahsilatı'), eur(paid), 1)}</div>` + PAGES.inv(true);
  return pg(T('Guten Morgen, ', 'Günaydın, ') + m.name.replace('Dr. ', '').split(' ')[0], `${dfmt(TODAY, true)} · ${S.branch === 'all' ? T('Alle Standorte', 'Tüm şubeler') : brn(S.branch)} · ${roleName(S.role)}`, `<button class="btn line s" data-act="go" data-v="site">${ic('globe', 'sm')} ${T('Website', 'Web sitesi')}</button><button class="btn navy s" data-act="newAppt">${ic('plus', 'sm')} ${T('Termin', 'Randevu')}</button>`) + `
  <div class="kpis">
    ${kpi(T('Aktive Klientenakten', 'Aktif dosyalar'), vc.length)}
    ${kpi(T('Neue Anfragen', 'Yeni başvurular'), S.leads.filter(l => l.st === 'new').length, 0, 'leads')}
    ${kpi(T('Zur Prüfung', 'İncelenecek'), rev.length + ans.length)}
    ${kpi(T('Termine diese Woche', 'Bu haftaki randevular'), wk.length, 0, 'cal')}
    ${S.role === 'admin' || S.role === 'branch' ? kpi(T('Zahlungseingang Januar', 'Ocak tahsilatı'), eur(paid), 1) : ''}
  </div>
  <div class="cols">
    <div>
      <div class="pn"><div class="hd"><h2>${ic('file')} ${T('Offene Prüfungen', 'Bekleyen incelemeler')}</h2><span class="chip warn">${rev.length + ans.length}</span></div><div class="bd np">
        ${rev.map(d => docRow(d, true)).join('')}
        ${ans.map(a => `<div class="row new"><span class="av g">${ic('plan', 'sm')}</span><div class="tx"><b>${T('Fragebogen ausgefüllt', 'Anket dolduruldu')}: ${esc(T(S.qs[a.q].de, S.qs[a.q].tr))}</b><small>${esc(cl(a.cid).name)} · ${T('über die App', 'uygulamadan')} · ${a.t}</small></div><button class="btn line xs" data-act="seeAnswer" data-i="${S.answers.indexOf(a)}">${ic('eye', 'sm')} ${T('Ansehen', 'Gör')}</button></div>`).join('')}
        ${!rev.length && !ans.length ? `<div class="empty">${ic('check')} ${T('Alles geprüft.', 'Her şey incelendi.')}</div>` : ''}
      </div></div>
      <div class="pn"><div class="hd"><h2>${ic('clock')} ${T('Heute', 'Bugün')} · ${dfmt(TODAY)}</h2><button class="btn line xs" data-act="nav" data-k="cal">${T('Kalender', 'Takvim')}</button></div><div class="bd np">
        ${today.length ? today.map(a => apptRow(a)).join('') : `<div class="empty">${T('Keine Termine heute.', 'Bugün randevu yok.')}</div>`}
      </div></div>
      <div class="pn"><div class="hd"><h2>${ic('zap')} ${T('Aktivitätsprotokoll (Website, App, Verwaltung)', 'Etkinlik kaydı (web, uygulama, panel)')}</h2></div><div class="bd np">
        ${S.log.slice(0, 7).map(l => `<div class="row ${l.fresh ? 'new' : ''}"><div class="tx"><b>${esc(l.x)}</b><small>${esc(l.w)} · ${l.t}</small></div><span class="chip ${l.src === 'app' ? 'gold' : l.src === 'web' ? 'info' : ''}">${l.src === 'app' ? 'App' : l.src === 'web' ? 'Website' : T('Verwaltung', 'Panel')}</span></div>`).join('')}
      </div></div>
    </div>
    <div>
      <div class="pn"><div class="hd"><h2>${ic('layers')} ${T('Fälle nach Stufe', 'Aşamalara göre dosyalar')}</h2><button class="btn line xs" data-act="setGo" data-t="stages">${ic('sliders', 'sm')} ${T('Stufen', 'Aşamalar')}</button></div><div class="bd"><div class="pipe">
        ${S.stages.map((s, i) => `<div class="r"><span>${T(s.de, s.tr)}</span><div class="b"><i style="width:${counts[i] / max * 100}%"></i></div><b>${counts[i]}</b></div>`).join('')}
      </div></div></div>
      <div class="pn"><div class="hd"><h2>${ic('inbox')} ${T('Neue Anfragen', 'Yeni başvurular')}</h2><button class="btn line xs" data-act="nav" data-k="leads">${T('Alle', 'Tümü')}</button></div><div class="bd np">
        ${S.leads.filter(l => l.st === 'new').slice(0, 4).map(l => `<div class="row ${l.fresh ? 'new' : ''}"><span class="av" style="background:${S.reasons[l.reason].c}">${l.name.split(' ').map(x => x[0]).join('')}</span><div class="tx"><b>${esc(l.name)}</b><small>${rs(l.reason)} · ${brn(l.br)} · ${esc(l.src)}</small></div><button class="btn gold xs" data-act="convert" data-id="${l.id}">${T('Akte anlegen', 'Dosya aç')}</button></div>`).join('') || `<div class="empty">${T('Keine neuen Anfragen.', 'Yeni başvuru yok.')}</div>`}
      </div></div>
    </div>
  </div>`;
};
function kpi(l, v, hl, link) { return `<div class="kpi ${hl ? 'hl' : ''}" ${link ? `data-act="nav" data-k="${link}" style="cursor:pointer"` : ''}><small>${l}</small><b>${v}</b></div>`; }
function docRow(d, withClient) {
  const c = cl(d.cid), s = docSt(d.st);
  return `<div class="row ${d.fresh ? 'new' : ''}"><span class="av" style="background:var(--goldsoft);color:var(--gold2)">${ic('file', 'sm')}</span><div class="tx"><b>${esc(T(d.de, d.tr))}</b><small>${withClient ? esc(c.name) + ' · ' : ''}${d.file ? esc(d.file) + ' · ' + d.size : T('Noch nicht hochgeladen', 'Henüz yüklenmedi')}${d.src === 'app' ? ' · ' + T('über App', 'uygulamadan') : ''}</small></div>
  ${d.st === 'review' ? `<button class="btn ok xs" data-act="docOk" data-id="${d.id}">${ic('check', 'sm')} ${T('Freigeben', 'Onayla')}</button><button class="btn line xs" data-act="docBad" data-id="${d.id}" aria-label="${T('Ablehnen', 'Reddet')}">${ic('x', 'sm')}</button>` : `<span class="chip ${s[0]}">${s[1]}</span>`}</div>`;
}
function apptRow(a) {
  const names = a.cid.map(x => cl(x)).filter(Boolean).map(c => c.name).join(', ');
  const k = { einzel: T('Einzel', 'Bireysel'), gruppe: T('Gruppe', 'Grup'), sim: T('Simulation', 'Simülasyon'), erst: T('Erstgespräch', 'İlk görüşme') }[a.k];
  return `<div class="row ${a.fresh ? 'new' : ''}"><div style="width:54px;text-align:center"><b style="font-size:15px;color:var(--navy)">${a.t}</b><div class="note">${dfmt(a.d)}</div></div><div class="tx"><b>${esc(T(a.de, a.tr))}</b><small>${esc(names)} · ${st(a.staff).name} · ${a.mode === 'online' ? T('Video', 'Video') : T('Vor Ort', 'Yüz yüze')}</small></div><span class="chip ${a.st === 'req' ? 'warn' : 'ok'}">${a.st === 'req' ? T('Angefragt', 'Talep') : k}</span>${a.st === 'req' ? `<button class="btn gold xs" data-act="apptOk" data-id="${a.id}">${T('Bestätigen', 'Onayla')}</button>` : ''}</div>`;
}

/* ---- Anfragen (Leads) ---- */
PAGES.leads = () => {
  const cols = [['new', T('Neu', 'Yeni')], ['contacted', T('Kontaktiert', 'İletişime geçildi')], ['booked', T('Erstgespräch geplant', 'İlk görüşme planlandı')], ['won', T('Akte angelegt', 'Dosya açıldı')]];
  const L = S.leads.filter(l => S.branch === 'all' || l.br === S.branch);
  return pg(T('Anfragen', 'Başvurular'), T('Alle Kontakte aus Website, MPU-Check, Telefon und Social Media an einem Ort.', 'Web sitesi, MPU-Check, telefon ve sosyal medyadan gelen tüm başvurular tek yerde.'), `<button class="btn line s" data-act="go" data-v="site">${ic('globe', 'sm')} ${T('MPU-Check testen', 'MPU-Check\'i dene')}</button>`) + `
  <div class="kpis">${kpi(T('Anfragen Januar', 'Ocak başvuruları'), 41 + S.leads.length - 3)}${kpi(T('Davon über Website', 'Web sitesinden'), '68 %')}${kpi(T('Ø Reaktionszeit', 'Ort. yanıt süresi'), '2,4 h')}${kpi(T('Umwandlung in Akte', 'Dosyaya dönüşüm'), '37 %', 1)}</div>
  <div class="scroll"><div style="display:grid;grid-template-columns:repeat(4,minmax(230px,1fr));gap:14px">${cols.map(c => `<div style="background:var(--line2);border-radius:12px;padding:10px"><div style="display:flex;justify-content:space-between;font-weight:700;font-size:13px;padding:4px 6px 10px">${c[1]}<span class="chip">${L.filter(l => l.st === c[0]).length}</span></div>
    ${L.filter(l => l.st === c[0]).map(l => `<div class="pn" style="margin-bottom:10px;${l.fresh ? 'animation:flash 2.2s;' : ''}"><div class="bd" style="padding:13px">
      <div style="display:flex;justify-content:space-between;gap:8px"><b>${esc(l.name)}</b>${l.fresh ? `<span class="chip gold">${T('Neu', 'Yeni')}</span>` : ''}</div>
      <div class="note" style="margin:4px 0 8px">${rs(l.reason)} · ${l.online ? 'Online' : brn(l.br)}</div>
      <div class="lead-src">${ic(l.src.includes('Website') ? 'globe' : l.src.includes('Insta') ? 'mega' : 'search', 'sm')} ${esc(l.src)} · ${l.when}</div>
      ${l.note ? `<div style="font-size:12.5px;background:var(--paper);border-radius:7px;padding:7px 9px;margin-top:8px;color:var(--ink2)">„${esc(l.note)}“</div>` : ''}
      <div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap">${c[0] === 'won' ? `<span class="chip ok">${ic('check', 'sm')} ${T('In Klientenakten', 'Dosyalarda')}</span>` : `${c[0] !== 'booked' ? `<button class="btn line xs" data-act="leadNext" data-id="${l.id}">${c[0] === 'new' ? ic('tel', 'sm') + ' ' + T('Kontaktiert', 'Arandı') : ic('cal', 'sm') + ' ' + T('Termin', 'Randevu')}</button>` : ''}<button class="btn gold xs" data-act="convert" data-id="${l.id}">${T('Akte anlegen', 'Dosya aç')}</button>`}</div>
    </div></div>`).join('')}</div>`).join('')}</div></div>`;
};

/* ---- Klientenakten ---- */
PAGES.clients = () => {
  if (S.akte) return akte();
  let L = visClients();
  if (S.clientFilter !== 'all') L = L.filter(c => c.reason === S.clientFilter);
  if (S.q) L = L.filter(c => (c.name + c.no).toLowerCase().includes(S.q.toLowerCase()));
  return pg(T('Klientenakten', 'Danışan dosyaları'), T('Suchen, filtern, zuweisen – jede Akte mit Stufe, Dokumenten, Terminen und Rechnungen.', 'Ara, filtrele, ata – her dosyada aşama, belgeler, randevular ve faturalar.'), `<button class="btn line s" data-act="toast" data-t="${T('CSV-Import', 'CSV içe aktarma')}" data-s="${T('Bestehende Kundendaten werden einmalig übernommen.', 'Mevcut müşteri verileri bir kez aktarılır.')}">${ic('upload', 'sm')} CSV-Import</button><button class="btn navy s" data-act="nav" data-k="leads">${ic('plus', 'sm')} ${T('Neue Akte', 'Yeni dosya')}</button>`) + `
  <div class="pn"><div class="hd" style="flex-wrap:wrap"><div class="filters"><div class="seg">${[['all', T('Alle Anlässe', 'Tüm nedenler')], ...Object.keys(S.reasons).map(k => [k, rs(k)])].map(o => `<button class="${S.clientFilter === o[0] ? 'on' : ''}" data-act="cf" data-v="${o[0]}">${o[1]}</button>`).join('')}</div></div>
  <label class="search">${ic('search', 'sm')}<input id="csearch" data-in="q" placeholder="${T('Name oder Aktenzeichen', 'Ad veya dosya no')}" value="${esc(S.q)}"></label></div>
  <div class="bd np scroll"><table class="tbl"><thead><tr><th>${T('Klient', 'Danışan')}</th><th>${T('Anlass', 'Neden')}</th><th>${T('Stufe', 'Aşama')}</th><th>${T('Zuständig', 'Sorumlu')}</th><th>${T('Paket', 'Paket')}</th><th>${T('Fortschritt', 'İlerleme')}</th></tr></thead><tbody>
  ${L.map(c => `<tr class="click ${c.fresh ? 'fl' : ''}" data-act="openAkte" data-id="${c.id}"><td>${personRow(c)}</td><td><span class="dot" style="background:${S.reasons[c.reason].c}"></span> ${rs(c.reason)}<div class="note">${esc(c.detail)}</div></td><td>${stChip(c)}</td><td>${st(c.staff).name}</td><td>${T(pk(c).de, pk(c).tr)} <span class="note">${c.used}/${c.total}</span></td><td style="min-width:130px"><div style="display:flex;gap:8px;align-items:center"><div class="bar" style="flex:1"><i style="width:${pct(c)}%"></i></div><b style="font-size:12.5px">${pct(c)}%</b></div></td></tr>`).join('') || `<tr><td colspan="6"><div class="empty">${T('Keine Treffer.', 'Sonuç yok.')}</div></td></tr>`}
  </tbody></table></div></div>`;
};
const pk = c => S.pkgs.find(p => p.id === c.pkg) || S.pkgs[0];

function akte() {
  const c = cl(S.akte), t = S.akteTab;
  const tabs = [['ov', T('Überblick', 'Genel')], ['docs', T('Dokumente', 'Belgeler')], ['appts', T('Termine', 'Randevular')], ['qs', T('Fragebögen', 'Anketler')], ['abst', T('Abstinenz', 'Abstinans')], ['inv', T('Rechnungen', 'Faturalar')], ['cert', T('Bescheinigungen', 'Belgeler (katılım)')], ['notes', T('Interne Notizen', 'İç notlar')]];
  return `<button class="backlink" data-act="closeAkte">${ic('chevl', 'sm')} ${T('Alle Klientenakten', 'Tüm dosyalar')}</button>
  <div class="hdr-card"><span class="av g" style="width:54px;height:54px;font-size:17px">${c.ini}</span><div><h1>${esc(c.name)}</h1><div class="m"><span>${c.no}</span><span>${rs(c.reason)} · ${esc(c.detail)}</span><span>${ic('pin', 'sm')} ${brn(c.br)}</span><span>${ic('users', 'sm')} ${st(c.staff).name}</span></div></div>
  <div class="rt"><div class="ring" style="--p:${pct(c)}"><b>${pct(c)}%</b></div><button class="btn ghost s" data-act="chatWith" data-id="${c.id}">${ic('chat', 'sm')} ${T('Nachricht', 'Mesaj')}</button><button class="btn gold s" data-act="stageNext" data-id="${c.id}" ${c.stage >= S.stages.length - 1 ? 'disabled' : ''}>${T('Nächste Stufe', 'Sonraki aşama')} ${ic('arrow', 'sm')}</button></div></div>
  <div class="tabs2">${tabs.map(x => `<button class="${t === x[0] ? 'on' : ''}" data-act="akteTab" data-t="${x[0]}">${x[1]}</button>`).join('')}</div>
  ${AKTE[t](c)}`;
}
const AKTE = {};
AKTE.ov = c => {
  const a = S.auths[c.auth];
  return `<div class="cols"><div>
    <div class="pn"><div class="hd"><h2>${ic('layers')} ${T('Fahrplan / Stufen', 'Yol haritası / aşamalar')}</h2><span class="note">${T('Stufen sind in den Einstellungen frei definierbar', 'Aşamalar ayarlardan serbestçe tanımlanır')}</span></div><div class="bd"><ul class="tl">
    ${S.stages.map((s, i) => `<li class="${i < c.stage ? 'done' : i === c.stage ? 'cur' : ''}"><span class="c">${i < c.stage ? ic('check', 'sm') : i + 1}</span><div class="tx"><b>${T(s.de, s.tr)}</b><small>${i < c.stage ? T('Abgeschlossen', 'Tamamlandı') : i === c.stage ? T('Aktuelle Stufe', 'Mevcut aşama') : T('Geplant', 'Planlandı')}${s.app ? '' : ' · ' + T('nur intern', 'sadece iç')}</small></div></li>`).join('')}
    </ul></div></div></div>
    <div>
    <div class="pn"><div class="hd"><h2>${ic('users')} ${T('Stammdaten', 'Kişisel bilgiler')}</h2></div><div class="bd"><dl class="kv">
      <dt>${T('Geburtsdatum', 'Doğum tarihi')}</dt><dd>${c.born}</dd><dt>E-Mail</dt><dd>${c.email}</dd><dt>${T('Telefon', 'Telefon')}</dt><dd>${c.tel}</dd>
      <dt>${T('Sprache', 'Dil')}</dt><dd>${c.lang === 'tr' ? 'Türkçe' : 'Deutsch'}</dd><dt>${T('Klient seit', 'Kayıt tarihi')}</dt><dd>${c.since}</dd>
      <dt>${T('Paket', 'Paket')}</dt><dd>${T(pk(c).de, pk(c).tr)} · ${c.used} / ${c.total} ${T('Sitzungen', 'seans')}<div class="bar" style="margin-top:6px"><i style="width:${c.used / c.total * 100}%"></i></div></dd>
    </dl></div></div>
    <div class="pn"><div class="hd"><h2>${ic('bank')} ${T('Behörde & Vollmacht', 'Resmi daire ve vekâlet')}</h2></div><div class="bd"><dl class="kv">
      <dt>${T('Führerscheinstelle', 'Ehliyet dairesi')}</dt><dd>${a.name}</dd>
      <dt>${T('Vollmacht', 'Vekâlet')}</dt><dd>${c.vm === 'signed' ? `<span class="chip ok">${T('Digital unterschrieben', 'Dijital imzalandı')}</span>` : `<span class="chip warn">${T('Wartet auf Unterschrift', 'İmza bekleniyor')}</span>`}</dd>
      <dt>${T('Akte', 'Dosya')}</dt><dd>${akteChip(c)}</dd>
      <dt>${T('Kanzlei-Zugriff', 'Avukat erişimi')}</dt><dd><button class="toggle ${c.lawyer ? 'on' : ''}" data-act="lawToggle" data-id="${c.id}" aria-label="Kanzlei"></button> <span class="note">${c.lawyer ? 'Kanzlei Dr. Weber & Partner' : T('Keine Kanzlei', 'Avukat yok')}</span></dd>
    </dl></div></div></div></div>`;
};
AKTE.docs = c => {
  const D = S.docs.filter(d => d.cid === c.id);
  return `<div class="pn"><div class="hd"><h2>${ic('file')} ${T('Dokumente', 'Belgeler')}</h2><div style="display:flex;gap:8px"><button class="btn line s" data-act="reqDoc" data-id="${c.id}">${ic('plus', 'sm')} ${T('Dokument anfordern', 'Belge iste')}</button></div></div><div class="bd np scroll"><table class="tbl"><thead><tr><th>${T('Dokument', 'Belge')}</th><th>${T('Datei', 'Dosya')}</th><th>Status</th><th>${T('Für Kanzlei sichtbar', 'Avukata görünür')}</th><th></th></tr></thead><tbody>
  ${D.map(d => { const s = docSt(d.st); return `<tr class="${d.fresh ? 'fl' : ''}"><td><b>${esc(T(d.de, d.tr))}</b></td><td class="note">${d.file ? esc(d.file) + ' · ' + d.size + ' · ' + d.date : '—'}</td><td><span class="chip ${s[0]}">${s[1]}</span></td><td>${d.st === 'ok' ? `<button class="toggle ${d.law ? 'on' : ''}" data-act="docLaw" data-id="${d.id}" aria-label="Kanzlei"></button>` : '<span class="note">—</span>'}</td><td style="white-space:nowrap">${d.st === 'review' ? `<button class="btn ok xs" data-act="docOk" data-id="${d.id}">${T('Freigeben', 'Onayla')}</button> <button class="btn line xs" data-act="docBad" data-id="${d.id}">${T('Ablehnen', 'Reddet')}</button>` : ''}</td></tr>`; }).join('')}
  </tbody></table></div></div><p class="note">${T('Erlaubte Formate: PDF, JPG, PNG, HEIC · max. 20 MB · verschlüsselt gespeichert in Deutschland.', 'İzin verilen formatlar: PDF, JPG, PNG, HEIC · en fazla 20 MB · Almanya\'da şifreli saklanır.')}</p>`;
};
AKTE.appts = c => { const A = S.appts.filter(a => a.cid.includes(c.id)); return `<div class="pn"><div class="hd"><h2>${ic('cal')} ${T('Termine', 'Randevular')}</h2><button class="btn navy s" data-act="newAppt" data-cid="${c.id}">${ic('plus', 'sm')} ${T('Termin anlegen', 'Randevu ekle')}</button></div><div class="bd np">${A.map(apptRow).join('') || `<div class="empty">—</div>`}</div></div>`; };
AKTE.qs = c => {
  const A = S.answers.filter(a => a.cid === c.id);
  const tk = S.tasks[c.id] || [];
  return `<div class="pn"><div class="hd"><h2>${ic('plan')} ${T('Aufgaben & Fragebögen', 'Görevler ve anketler')}</h2><span class="note">${tk.filter(x => x.done).length} / ${tk.length} ${T('erledigt', 'tamamlandı')}</span></div><div class="bd np">
  ${tk.map(x => `<div class="row"><span class="av" style="background:${x.done ? 'var(--oksoft)' : 'var(--goldsoft)'};color:${x.done ? 'var(--ok)' : 'var(--gold2)'}">${ic(x.done ? 'check' : x.q ? 'plan' : x.sig ? 'pen' : 'clock', 'sm')}</span><div class="tx"><b>${esc(T(x.de, x.tr))}</b><small>${x.q ? T('Fragebogen', 'Anket') + ' · ' + (S.qs[x.q].items.length) + ' ' + T('Fragen', 'soru') : x.sig ? T('Digitale Unterschrift', 'Dijital imza') : T('Aufgabe', 'Görev')}</small></div><span class="chip ${x.done ? 'ok' : ''}">${x.done ? T('Erledigt', 'Tamam') : T('Offen', 'Açık')}</span>${A.find(a => a.k === x.id) ? `<button class="btn line xs" data-act="seeAnswer" data-i="${S.answers.indexOf(A.find(a => a.k === x.id))}">${T('Antworten', 'Cevaplar')}</button>` : ''}</div>`).join('') || `<div class="empty">—</div>`}
  </div></div>`;
};
AKTE.abst = c => c.abst ? abstCard(c.abst) : `<div class="pn"><div class="bd empty">${T('Kein Abstinenzprogramm für diesen Fall.', 'Bu dosya için abstinans programı yok.')}<br><br><button class="btn line s" data-act="toast" data-t="${T('Programm angelegt', 'Program oluşturuldu')}" data-s="${T('Vorlage: EtG-Haaranalyse 6 Monate', 'Şablon: EtG saç analizi 6 ay')}">${ic('plus', 'sm')} ${T('Programm anlegen', 'Program oluştur')}</button></div></div>`;
AKTE.inv = c => `<div class="pn"><div class="hd"><h2>${ic('receipt')} ${T('Rechnungen', 'Faturalar')}</h2><span class="note">${T(pk(c).de, pk(c).tr)} · ${eur(pk(c).price)} · ${pk(c).inst} ${T('Raten', 'taksit')}</span></div><div class="bd np">${invTable(S.invoices.filter(i => i.cid === c.id))}</div></div>`;
AKTE.cert = c => {
  const ses = sessionsOf(c);
  return `<div class="cols"><div class="pn"><div class="hd"><h2>${ic('award')} ${T('Teilnahmebescheinigung', 'Katılım belgesi')}</h2><button class="btn gold s" data-act="cert" data-id="${c.id}">${ic('award', 'sm')} ${T('Erstellen', 'Oluştur')}</button></div><div class="bd np">${ses.map(s => `<div class="row"><span class="av" style="background:var(--oksoft);color:var(--ok)">${ic('check', 'sm')}</span><div class="tx"><b>${s[1]}</b><small>${s[0]} · ${s[2]} · ${s[3]} min</small></div></div>`).join('')}</div></div>
  <div class="pn"><div class="hd"><h2>${ic('info')} ${T('So funktioniert es', 'Nasıl çalışır')}</h2></div><div class="bd" style="font-size:14px;color:var(--ink2);line-height:1.7">${T('Jede besuchte Sitzung wird automatisch erfasst. Die Bescheinigung enthält Zeitraum, Inhalte, Stunden und einen Prüfcode, mit dem die Begutachtungsstelle die Echtheit online bestätigen kann. Das Layout wird einmal als Vorlage hinterlegt.', 'Katılınan her seans otomatik kaydedilir. Belge; dönem, içerik, saat ve değerlendirme merkezinin gerçekliği online doğrulayabileceği bir kod içerir. Tasarım bir kez şablon olarak tanımlanır.')}</div></div></div>`;
};
AKTE.notes = c => `<div class="pn"><div class="hd"><h2>${ic('lock')} ${T('Interne Notizen', 'İç notlar')}</h2><span class="chip bad">${T('Nie sichtbar für Klient oder Kanzlei', 'Danışan veya avukat asla göremez')}</span></div><div class="bd">
  <div class="row" style="padding:10px 0"><span class="av">CB</span><div class="tx"><b>${T('Sitzung #4: Rückfallrisiko bei Familienfeiern besprochen. Risikoplan als Aufgabe vergeben.', 'Seans #4: Aile kutlamalarındaki nüks riski konuşuldu. Risk planı görev olarak verildi.')}</b><small>Dr. Claudia Becker · 08.01.2027</small></div></div>
  <div class="row" style="padding:10px 0"><span class="av">JK</span><div class="tx"><b>${T('Ratenplan 6× bestätigt, SEPA-Mandat liegt vor.', '6 taksitli plan onaylandı, SEPA talimatı mevcut.')}</b><small>Jonas Keller · 02.11.2026</small></div></div>
  <textarea class="f" id="note-new" placeholder="${T('Neue Notiz …', 'Yeni not …')}" style="margin-top:10px"></textarea></div></div>`;
function sessionsOf(c) {
  const base = [['04.11.2026', T('Erstgespräch & Anamnese', 'İlk görüşme ve anamnez'), st(c.staff).name, 60], ['18.11.2026', T('Einzelsitzung #1 – Vorgeschichte', 'Bireysel seans #1 – Geçmiş'), st(c.staff).name, 50], ['02.12.2026', T('Einzelsitzung #2 – Auslöser & Muster', 'Bireysel seans #2 – Tetikleyiciler'), st(c.staff).name, 50], ['16.12.2026', T('Gruppenseminar Alkohol & Verkehr', 'Grup semineri alkol ve trafik'), 'Dr. Claudia Becker', 90], ['08.01.2027', T('Einzelsitzung #4 – Risikosituationen', 'Bireysel seans #4 – Risk durumları'), st(c.staff).name, 50]];
  return base.slice(0, Math.max(2, Math.min(5, c.used + 1)));
}
function akteChip(c) {
  return { none: `<span class="chip">${T('Noch nicht angefordert', 'Henüz istenmedi')}</span>`, req: `<span class="chip info">${T('Angefordert', 'İstendi')} ${S.akteReq[c.id] || ''}</span>`, in: `<span class="chip ok">${T('Akte eingegangen', 'Dosya geldi')}</span>` }[c.akteSt];
}

/* ---- Kalender ---- */
PAGES.cal = () => {
  const days = ['2027-01-11', '2027-01-12', '2027-01-13', '2027-01-14', '2027-01-15'];
  const hours = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
  const vids = visClients().map(c => c.id);
  const A = S.appts.filter(a => days.includes(a.d) && a.cid.some(x => vids.includes(x)));
  const reqs = S.appts.filter(a => a.st === 'req');
  const cell = (d, h) => A.filter(a => a.d === d && +a.t.slice(0, 2) === h).map(a => { const names = a.cid.map(x => cl(x).name.split(' ')[1] || cl(x).name).join(', '); return `<div class="ev ${a.st === 'req' ? 'req' : a.k}" style="height:${a.dur * 56 - 6}px" data-act="apptInfo" data-id="${a.id}"><b>${a.t} ${esc(T(a.de, a.tr))}</b>${esc(names)} · ${a.mode === 'online' ? T('Video', 'Video') : T('vor Ort', 'yüz yüze')}</div>`; }).join('');
  return pg(T('Termine & Pakete', 'Randevular ve paketler'), T('KW 2 · 11.–15. Januar 2027 · Konfliktprüfung, Videolinks und Stornoregeln automatisch', '2. hafta · 11–15 Ocak 2027 · çakışma kontrolü, video linkleri ve iptal kuralları otomatik'), `<button class="btn navy s" data-act="newAppt">${ic('plus', 'sm')} ${T('Neuer Termin', 'Yeni randevu')}</button>`) + `
  ${reqs.length ? `<div class="pn"><div class="hd"><h2>${ic('bell')} ${T('Terminanfragen aus der App', 'Uygulamadan randevu talepleri')}</h2><span class="chip warn">${reqs.length}</span></div><div class="bd np">${reqs.map(apptRow).join('')}</div></div>` : ''}
  <div class="pn"><div class="hd"><h2>${ic('cal')} ${T('Wochenkalender', 'Haftalık takvim')}</h2><div style="display:flex;gap:10px;font-size:12px;flex-wrap:wrap">${[['einzel', T('Einzel', 'Bireysel')], ['gruppe', T('Gruppe', 'Grup')], ['sim', T('Simulation', 'Simülasyon')], ['erst', T('Erstgespräch', 'İlk görüşme')]].map(k => `<span style="display:flex;gap:5px;align-items:center"><i class="ev ${k[0]}" style="position:static;width:12px;height:12px;padding:0;border-radius:3px;display:inline-block"></i>${k[1]}</span>`).join('')}</div></div>
  <div class="bd np scroll"><div class="cal" style="min-width:720px"><div class="hdc"></div>${days.map(d => `<div class="hdc ${d === TODAY ? 'today' : ''}">${dfmt(d, true).split(',')[0]}<small>${+d.slice(8)}</small></div>`).join('')}
  ${hours.map(h => `<div class="tm">${h}:00</div>${days.map(d => `<div class="cell">${cell(d, h)}</div>`).join('')}`).join('')}</div></div></div>
  <div class="cols eq">
    <div class="pn"><div class="hd"><h2>${ic('layers')} ${T('Pakete', 'Paketler')}</h2><button class="btn line xs" data-act="setGo" data-t="pkgs">${T('Bearbeiten', 'Düzenle')}</button></div><div class="bd np">${S.pkgs.map(p => `<div class="row"><div class="tx"><b>${T(p.de, p.tr)}</b><small>${p.s} ${T('Sitzungen', 'seans')} · ${T('bis', 'en fazla')} ${p.inst} ${T('Raten', 'taksit')}</small></div><b style="color:var(--navy)">${eur(p.price)}</b></div>`).join('')}<div class="row note">${T('Beispielpreise', 'Örnek fiyatlar')}</div></div></div>
    <div class="pn"><div class="hd"><h2>${ic('users')} ${T('Team & Verfügbarkeit', 'Ekip ve müsaitlik')}</h2></div><div class="bd np">${S.staff.filter(s => s.role !== 'accounting').map(s => `<div class="row"><span class="av">${s.ini}</span><div class="tx"><b>${s.name}</b><small>${T(s.de, s.tr)} · ${s.hours}</small></div><span class="chip">${A.filter(a => a.staff === s.id).length} ${T('Termine', 'randevu')}</span></div>`).join('')}
    <div class="row" style="background:var(--warnsoft)"><div class="tx"><b>${T('Stornoregel', 'İptal kuralı')}</b><small>${T(`Absage bis ${S.cancel.h} Std. vorher kostenfrei, danach ${eur(S.cancel.fee)} – wird automatisch berechnet.`, `${S.cancel.h} saat öncesine kadar ücretsiz, sonrasında ${eur(S.cancel.fee)} – otomatik hesaplanır.`)}</small></div></div></div></div>
  </div>`;
};

/* ---- Postfach ---- */
PAGES.inbox = () => {
  const vids = visClients().map(c => c.id);
  const ids = Object.keys(S.msgs).filter(k => vids.includes(k));
  if (!ids.includes(S.chatSel)) S.chatSel = ids[0];
  const M = S.msgs[S.chatSel] || [];
  const c = cl(S.chatSel);
  return pg(T('Postfach', 'Mesajlar'), T('Gemeinsames Team-Postfach – jede Nachricht landet in der Akte und in der App des Klienten.', 'Ortak ekip kutusu – her mesaj dosyaya ve danışanın uygulamasına düşer.')) + `
  <div class="pn"><div class="chat"><div class="list">${ids.map(k => { const L = S.msgs[k], last = L[L.length - 1]; const un = last && last.f === 'c'; return `<button class="${S.chatSel === k ? 'on' : ''}" data-act="chatSel" data-id="${k}"><span class="av" style="background:${S.reasons[cl(k).reason].c}">${cl(k).ini}</span><span style="flex:1"><b>${esc(cl(k).name)} ${un ? '<span class="dot" style="background:var(--gold2)"></span>' : ''}</b><small>${last ? esc(last.x) : ''}</small></span></button>`; }).join('')}</div>
  <div class="conv">${c ? `<div class="hd" style="display:flex;justify-content:space-between;align-items:center;padding:12px 18px;border-bottom:1px solid var(--line2)"><b>${esc(c.name)}</b><span class="note">${c.no} · ${c.lang === 'tr' ? 'Türkçe' : 'Deutsch'}</span></div>
  <div class="msgs" id="amsgs">${M.map(m => `<div class="msg ${m.f === 's' ? 'me' : ''}">${esc(m.x)}<small>${m.f === 's' ? st(m.w).name : esc(c.name)} · ${m.t}</small></div>`).join('')}</div>
  <form class="compose" data-act="sendAdmin"><input class="f" id="adm-msg" placeholder="${T('Antwort schreiben …', 'Cevap yaz …')}" autocomplete="off"><button class="btn navy" type="submit">${ic('send', 'sm')}</button></form>` : ''}</div></div></div>`;
};

/* ---- Abstinenz ---- */
function abstCard(id) {
  const a = S.abst[id], c = cl(a.cid);
  const stc = s => ({ ok: ['ok', T('Geprüft & anerkannt', 'İncelendi ve kabul')], review: ['warn', T('Eingereicht', 'Gönderildi')], plan: ['', T('Geplant', 'Planlandı')], open: ['', T('Ausstehend', 'Bekliyor')], called: ['bad', T('Einbestellt – heute', 'Çağrıldı – bugün')] }[s]);
  return `<div class="pn"><div class="hd"><h2>${ic('flask')} ${esc(c.name)} · ${T(a.de, a.tr)}</h2><span class="chip gold">${a.done} / ${a.months} ${T('Monate', 'ay')}</span></div><div class="bd">
    <div class="bar" style="height:8px;margin-bottom:16px"><i style="width:${a.done / a.months * 100}%"></i></div>
    ${a.tests.map((t, i) => { const s = stc(t.st); return `<div class="row" style="padding:10px 0"><span class="av" style="background:${t.kind === 'hair' ? 'var(--goldsoft)' : 'var(--infosoft)'};color:${t.kind === 'hair' ? 'var(--gold2)' : 'var(--info)'}">${ic('flask', 'sm')}</span><div class="tx"><b>${T(t.de, t.tr)}</b><small>${t.date || T('Termin wird nicht angekündigt', 'Tarih önceden bildirilmez')} · ${a.lab} · ${t.kind === 'hair' ? T('Erinnerung 7 Tage vorher', '7 gün önce hatırlatma') : T('Keine Vorab-Info an Klient', 'Danışana önceden bilgi yok')}</small></div><span class="chip ${s[0]}">${s[1]}</span>${t.kind === 'urine' && t.st === 'open' && a.tests.findIndex(x => x.st === 'open') === i ? `<button class="btn navy xs" data-act="callUrine" data-id="${id}" data-i="${i}">${ic('bell', 'sm')} ${T('Jetzt einbestellen', 'Şimdi çağır')}</button>` : ''}</div>`; }).join('')}
  </div></div>`;
}
PAGES.abst = () => {
  const vids = visClients().map(c => c.id);
  const ids = Object.keys(S.abst).filter(k => vids.includes(S.abst[k].cid));
  return pg(T('Abstinenz & Nachweise', 'Abstinans ve kanıtlar'), T('Haaranalysen mit Erinnerung, Urinscreenings unangekündigt – Befunde kommen über die App und werden hier geprüft.', 'Saç analizleri hatırlatmalı, idrar testleri habersiz – sonuçlar uygulamadan gelir ve burada incelenir.')) + `
  <div class="cols"><div>${ids.map(abstCard).join('') || `<div class="pn"><div class="empty">—</div></div>`}</div>
  <div><div class="pn"><div class="hd"><h2>${ic('sliders')} ${T('Programmvorlagen', 'Program şablonları')}</h2></div><div class="bd np">${[['EtG-Haaranalyse', 'EtG saç analizi', '6 / 12 Monate · alle 3 Monate · 3 cm'], ['Urinscreening Alkohol (EtG)', 'İdrar testi alkol (EtG)', '6 / 12 Monate · 4–6 Tests · unangekündigt'], ['Urinscreening Polytox', 'İdrar testi Polytox', '6 / 12 Monate · 4–6 Tests · unangekündigt'], ['Haaranalyse Drogen', 'Saç analizi uyuşturucu', '6 / 12 Monate · alle 3 Monate · 6 cm']].map(p => `<div class="row"><div class="tx"><b>${T(p[0], p[1])}</b><small>${p[2]}</small></div></div>`).join('')}</div></div>
  <div class="pn"><div class="hd"><h2>${ic('alert')} ${T('Regel bei auffälligem Befund', 'Pozitif sonuçta kural')}</h2></div><div class="bd" style="font-size:14px;line-height:1.7;color:var(--ink2)">${T('Kein automatischer Neustart des Programms. Die zuständige Beraterin bekommt eine Aufgabe und entscheidet über das weitere Vorgehen.', 'Program otomatik olarak yeniden başlamaz. Sorumlu danışmana görev düşer ve sonraki adıma o karar verir.')}</div></div></div></div>`;
};

/* ---- Vollmachten & Behörden ---- */
PAGES.auth = () => {
  const L = visClients();
  return pg(T('Vollmachten & Behörden', 'Vekâlet ve resmi daireler'), T('Vollmacht digital unterschreiben lassen, Akteneinsicht mit einer Vorlage anfordern, Eingang dokumentieren.', 'Vekâleti dijital imzalatın, dosya talebini şablonla gönderin, gelişini kaydedin.')) + `
  <div class="pn"><div class="bd np scroll"><table class="tbl"><thead><tr><th>${T('Klient', 'Danışan')}</th><th>${T('Führerscheinstelle', 'Ehliyet dairesi')}</th><th>${T('Vollmacht', 'Vekâlet')}</th><th>${T('Akte', 'Dosya')}</th><th></th></tr></thead><tbody>
  ${L.map(c => { const a = S.auths[c.auth]; return `<tr class="${c.flash ? 'fl' : ''}"><td>${personRow(c)}</td><td>${a.name}<div class="note">${a.ch} · ${T('Ø Antwort', 'Ort. yanıt')} ${a.days} ${T('Tage', 'gün')}</div></td><td>${c.vm === 'signed' ? `<span class="chip ok">${ic('check', 'sm')} ${T('Signiert', 'İmzalı')}</span>` : `<span class="chip warn">${T('Wartet auf Unterschrift', 'İmza bekleniyor')}</span>`}</td><td>${akteChip(c)}</td><td style="white-space:nowrap">${c.vm !== 'signed' ? `<button class="btn line xs" data-act="vmRemind" data-id="${c.id}">${ic('bell', 'sm')} ${T('Erinnern', 'Hatırlat')}</button>` : c.akteSt === 'none' ? `<button class="btn gold xs" data-act="akteReq" data-id="${c.id}">${ic('send', 'sm')} ${T('Akte anfordern', 'Dosya iste')}</button>` : c.akteSt === 'req' ? `<button class="btn line xs" data-act="akteIn" data-id="${c.id}">${ic('download', 'sm')} ${T('Eingang erfassen', 'Gelişi kaydet')}</button>` : ''}</td></tr>`; }).join('')}
  </tbody></table></div></div>
  <div class="cols three">${Object.values(S.auths).map(a => `<div class="pn"><div class="bd"><div style="display:flex;gap:10px;align-items:center;margin-bottom:8px">${ic('bank')}<b>${a.name}</b></div><div class="note">${a.ch}: ${a.mail}<br>${T('Ø Bearbeitungszeit', 'Ort. işlem süresi')}: ${a.days} ${T('Tage', 'gün')}</div></div></div>`).join('')}</div>
  <p class="note">${T('Vollmacht: einfache elektronische Signatur in der App; Original auf Papier bei Bedarf. Kontaktdaten der Behörden sind Beispiele.', 'Vekâlet: uygulamada basit elektronik imza; gerekirse ıslak imzalı asıl. Daire iletişim bilgileri örnektir.')}</p>`;
};

/* ---- Rechnungen ---- */
function invTable(L) {
  const sc = s => ({ paid: ['ok', T('Bezahlt', 'Ödendi')], open: ['info', T('Offen', 'Açık')], over: ['bad', T('Überfällig', 'Gecikmiş')] }[s]);
  return `<div class="scroll"><table class="tbl"><thead><tr><th>${T('Nr.', 'No')}</th><th>${T('Klient', 'Danışan')}</th><th>${T('Leistung', 'Hizmet')}</th><th>${T('Betrag', 'Tutar')}</th><th>${T('Fällig', 'Vade')}</th><th>Status</th><th></th></tr></thead><tbody>
  ${L.map(i => { const s = sc(i.st); return `<tr><td><b>${i.no}</b></td><td>${esc(cl(i.cid).name)}</td><td>${esc(i.de)}</td><td><b>${eur(i.amt)}</b></td><td>${i.due}</td><td><span class="chip ${s[0]}">${s[1]}</span></td><td style="white-space:nowrap">${i.st !== 'paid' ? `<button class="btn line xs" data-act="invPaid" data-no="${i.no}">${T('Bezahlt', 'Ödendi')}</button>` : ''}${i.st === 'over' ? ` <button class="btn line xs" data-act="toast" data-t="${T('Zahlungserinnerung gesendet', 'Ödeme hatırlatması gönderildi')}" data-s="${esc(cl(i.cid).name)} · E-Mail + App">${T('Erinnern', 'Hatırlat')}</button>` : ''}</td></tr>`; }).join('')}
  </tbody></table></div>`;
}
PAGES.inv = sub => {
  const L = S.invoices.filter(i => S.branch === 'all' || cl(i.cid).br === S.branch);
  const sum = s => eur(L.filter(i => i.st === s).reduce((a, i) => a + i.amt, 0));
  return (sub === true ? '' : pg(T('Rechnungen & DATEV', 'Faturalar ve DATEV'), T('Raten aus Paketen werden automatisch erzeugt. Export für den Steuerberater mit einem Klick.', 'Paket taksitleri otomatik oluşur. Mali müşavir için tek tıkla dışa aktarım.'), `<button class="btn navy s" data-act="datev">${ic('download', 'sm')} DATEV-Export</button>`) +
    `<div class="kpis">${kpi(T('Offen', 'Açık'), sum('open'))}${kpi(T('Überfällig', 'Gecikmiş'), sum('over'))}${kpi(T('Bezahlt (Jan.)', 'Ödenen (Ocak)'), sum('paid'), 1)}</div>`) +
    `<div class="pn"><div class="hd"><h2>${ic('receipt')} ${T('Rechnungen', 'Faturalar')}</h2>${sub === true ? `<button class="btn navy s" data-act="datev">${ic('download', 'sm')} DATEV-Export</button>` : ''}</div><div class="bd np">${invTable(L)}</div></div>
    <p class="note">${T('Rechnungen als PDF mit E-Rechnungs-Daten (ZUGFeRD), Beispielbeträge.', 'Faturalar e-fatura verili PDF (ZUGFeRD), örnek tutarlar.')}</p>`;
};

/* ---- Website & Inhalte (CMS) ---- */
PAGES.cms = () => pg(T('Website & Inhalte', 'Web sitesi ve içerik'), T('Blog, Videos, Bilder und Seiten ohne Entwickler pflegen – Änderungen sind sofort online.', 'Blog, video, görsel ve sayfaları geliştirici olmadan yönetin – değişiklikler anında yayında.'), `<button class="btn line s" data-act="go" data-v="site">${ic('eye', 'sm')} ${T('Website ansehen', 'Siteyi gör')}</button><button class="btn gold s" data-act="newPost">${ic('plus', 'sm')} ${T('Neuer Beitrag', 'Yeni içerik')}</button>`) + `
  <div class="kpis">${kpi(T('Veröffentlicht', 'Yayında'), S.posts.filter(p => p.pub).length)}${kpi(T('Entwürfe', 'Taslaklar'), S.posts.filter(p => !p.pub).length)}${kpi(T('Aufrufe (28 Tage)', 'Görüntülenme (28 gün)'), '10.345')}${kpi(T('Sprachen', 'Diller'), 'DE · TR · EN · PL · RU', 1)}</div>
  <div class="pn"><div class="hd"><h2>${ic('file')} ${T('Beiträge & Videos', 'Yazılar ve videolar')}</h2></div><div class="bd np scroll"><table class="tbl"><thead><tr><th>${T('Titel', 'Başlık')}</th><th>${T('Typ', 'Tür')}</th><th>${T('Sprachen', 'Diller')}</th><th>SEO</th><th>${T('Aufrufe', 'Görüntülenme')}</th><th>${T('Online', 'Yayında')}</th></tr></thead><tbody>
  ${S.posts.map(p => `<tr class="${p.fresh ? 'fl' : ''}"><td><div class="who2">${p.media ? `<button class="cmsthumb" data-act="video" data-id="${esc(p.id)}" aria-label="${T('Abspielen', 'Oynat')}"><img src="${esc(p.poster)}" alt="">${ic('play', 'sm')}</button>` : `<span style="width:60px;height:34px;border-radius:6px;background:linear-gradient(135deg,${p.c1},${p.c2});flex:none;display:grid;place-items:center;color:#fff">${p.ty === 'video' ? ic('play', 'sm') : ''}</span>`}<div><b>${esc(T(p.de, p.tr || p.de))}</b><small>${esc(p.cat)}${p.media ? ' · ' + esc(p.duration) + ' · MP4' : ''}</small></div></div></td><td>${p.ty === 'video' ? 'Video' : 'Blog'}</td><td>${p.langs.map(l => `<span class="chip" style="margin:1px">${l}</span>`).join('')}</td><td><b style="color:${p.seo >= 85 ? 'var(--ok)' : 'var(--warn)'}">${p.seo}</b><span class="note">/100</span></td><td>${p.views.toLocaleString('de-DE')}</td><td><button class="toggle ${p.pub ? 'on' : ''}" data-act="pubToggle" data-id="${p.id}" aria-label="Online"></button></td></tr>`).join('')}
  </tbody></table></div></div>
  <div class="cols eq"><div class="pn"><div class="hd"><h2>${ic('image')} ${T('Medienbibliothek', 'Medya kütüphanesi')}</h2><span class="note">${T('automatisch als WebP komprimiert', 'otomatik WebP sıkıştırma')}</span></div><div class="bd"><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">${['#13283f,#a8803a', '#1c3753,#0c1c2e', '#7a5a22,#c6a15b', '#2d6aa8,#13283f', '#0c1c2e,#c6a15b', '#a8803a,#f4ecdc', '#1c3753,#2d6aa8', '#13283f,#6b4fa0'].map(g => `<div style="aspect-ratio:1;border-radius:8px;background:linear-gradient(135deg,${g})"></div>`).join('')}</div></div></div>
  <div class="pn"><div class="hd"><h2>${ic('layers')} ${T('Seiten', 'Sayfalar')}</h2></div><div class="bd np">${[['Startseite', 'Ana sayfa'], ['MPU Alkohol', 'Alkol MPU'], ['MPU Drogen & Cannabis', 'Uyuşturucu MPU'], ['Standort Berlin-Mitte', 'Berlin şubesi'], ['FAQ', 'SSS']].map(p => `<div class="row"><div class="tx"><b>${T(p[0], p[1])}</b><small>${T('Zuletzt geändert', 'Son değişiklik')} 08.01.2027</small></div><span class="chip ok">${T('Online', 'Yayında')}</span></div>`).join('')}</div></div></div>`;

/* ---- SEO ---- */
PAGES.seo = () => {
  const wk = [1820, 2010, 2180, 2390, 2460, 2710, 2880, 3150, 3482];
  const mx = Math.max(...wk);
  const gauge = (v, max, good, lab, unit) => { const p = Math.min(1, v / max); const a = Math.PI * (1 - p); const x = 50 + 40 * Math.cos(a), y = 52 - 40 * Math.sin(a); return `<div><svg viewBox="0 0 100 60"><path d="M10 52 A40 40 0 0 1 90 52" stroke="#efeae1" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M10 52 A40 40 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}" stroke="${good ? '#2e8b57' : '#b7730f'}" stroke-width="9" fill="none" stroke-linecap="round"/></svg><b>${v}${unit}</b><small>${lab} · <span style="color:var(--ok);font-weight:600">${T('gut', 'iyi')}</span></small></div>`; };
  const kw = [['mpu vorbereitung berlin', 3, 5], ['mpu alkohol', 6, 3], ['abstinenznachweis haaranalyse', 4, 7], ['mpu beratung köln', 2, 4], ['mpu cannabis', 8, 6], ['mpu hazırlık almanya', 1, 2], ['mpu münchen', 5, 9]];
  return pg(T('SEO & Sichtbarkeit', 'SEO ve görünürlük'), T('Google, Bing und KI-Suche im Blick – Beispieldaten, im Betrieb live aus Search Console & Co.', 'Google, Bing ve yapay zekâ aramaları takipte – örnek veriler, canlıda Search Console vb. kaynaklardan.'), `<button class="btn line s" data-act="toast" data-t="${T('Monatsbericht erstellt', 'Aylık rapor oluşturuldu')}" data-s="${T('PDF an Geschäftsführung gesendet', 'PDF yönetime gönderildi')}">${ic('download', 'sm')} ${T('Monatsbericht', 'Aylık rapor')}</button>`) + `
  <div class="kpis">${kpi(T('Organische Klicks (28 T.)', 'Organik tıklama (28 g.)'), '3.482')}${kpi(T('Impressionen', 'Gösterim'), '96.400')}${kpi(T('Ø Position', 'Ort. sıra'), '7,4')}${kpi(T('Seiten mit Fehlern', 'Hatalı sayfa'), '0', 1)}</div>
  <div class="cols"><div>
    <div class="pn"><div class="hd"><h2>${ic('chart')} ${T('Organische Klicks pro Woche', 'Haftalık organik tıklama')}</h2><span class="up">+91 % ${T('seit Start', 'başlangıçtan beri')}</span></div><div class="bd"><div class="vbars">${wk.map((v, i) => `<div><i style="height:${v / mx * 100}%"></i><small>KW${44 + i > 52 ? 44 + i - 52 : 44 + i}</small></div>`).join('')}</div></div></div>
    <div class="pn"><div class="hd"><h2>${ic('search')} ${T('Keyword-Rankings', 'Anahtar kelime sıralaması')}</h2></div><div class="bd np"><table class="tbl"><thead><tr><th>Keyword</th><th>${T('Position', 'Sıra')}</th><th>${T('Veränderung', 'Değişim')}</th></tr></thead><tbody>${kw.map(k => `<tr><td>${k[0]}</td><td class="pos">${k[1]}</td><td class="up">▲ ${k[2]}</td></tr>`).join('')}</tbody></table></div></div>
  </div><div>
    <div class="pn"><div class="hd"><h2>${ic('zap')} Core Web Vitals</h2><span class="chip ok">${T('Bestanden', 'Geçti')}</span></div><div class="bd"><div class="gauge">${gauge(1.6, 4, 1, 'LCP', ' s')}${gauge(92, 500, 1, 'INP', ' ms')}${gauge(0.02, 0.25, 1, 'CLS', '')}</div></div></div>
    <div class="pn"><div class="hd"><h2>${ic('shield')} ${T('Technische Prüfung', 'Teknik kontrol')}</h2></div><div class="bd np">${[[T('Defekte Links', 'Kırık linkler'), '0'], [T('Alte URLs per 301 weitergeleitet', 'Eski URL\'ler 301 ile yönlendirildi'), '312 / 312'], ['hreflang (DE, TR, EN, PL, RU)', T('korrekt', 'doğru')], ['Schema.org (LocalBusiness, FAQ, Article)', T('gültig', 'geçerli')], [T('Google-Unternehmensprofile', 'Google işletme profilleri'), S.branches.length + ' / ' + S.branches.length], [T('Erwähnungen in KI-Antworten', 'Yapay zekâ cevaplarında anılma'), '14 / 40 ' + T('Fragen', 'soru')]].map(r => `<div class="row"><span style="color:var(--ok)">${ic('check', 'sm')}</span><div class="tx"><b style="font-weight:500">${r[0]}</b></div><b>${r[1]}</b></div>`).join('')}</div></div>
  </div></div>`;
};

/* ---- Social Media ---- */
PAGES.social = () => {
  const chn = { ig: ['#c13584', 'IG', 'Instagram'], fb: ['#1877f2', 'f', 'Facebook'], li: ['#0a66c2', 'in', 'LinkedIn'], tt: ['#111', 'TT', 'TikTok'], yt: ['#e62117', '▶', 'YouTube'] };
  const stc = s => ({ pub: ['ok', T('Veröffentlicht', 'Yayınlandı')], plan: ['info', T('Geplant', 'Planlandı')], review: ['warn', T('Zur Freigabe', 'Onayda')], draft: ['', T('Entwurf', 'Taslak')] }[s]);
  const days = WD();
  return pg(T('Social Media', 'Sosyal medya'), T('Redaktionsplan für alle Kanäle – mit Freigabe durch die Geschäftsführung.', 'Tüm kanallar için içerik planı – yönetim onaylı.'), `<button class="btn line s" data-act="socialFromBlog">${ic('refresh', 'sm')} ${T('Aus Blogbeitrag erstellen', 'Blog yazısından oluştur')}</button>`) + `
  <div class="kpis">${kpi(T('Reichweite (28 T.)', 'Erişim (28 g.)'), '48.200')}${kpi(T('Neue Follower', 'Yeni takipçi'), '+612')}${kpi(T('Anfragen über Social', 'Sosyal medyadan başvuru'), '23')}${kpi(T('Geplante Posts', 'Planlı gönderi'), S.social.filter(p => p.st === 'plan').length, 1)}</div>
  <div class="pn"><div class="hd"><h2>${ic('cal')} ${T('Woche 11.–17. Januar', '11–17 Ocak haftası')}</h2><div style="display:flex;gap:6px;flex-wrap:wrap">${Object.values(chn).map(c => `<span class="chn" style="background:${c[0]}" title="${c[2]}">${c[1]}</span>`).join('')}</div></div><div class="bd scroll"><div class="week">${days.map((d, i) => `<div class="day"><b>${d} ${11 + i}.01.</b>${S.social.filter(p => p.d === i).map(p => { const c = chn[p.ch], s = stc(p.st); return `<div class="sp"><div class="ch"><span class="chn" style="background:${c[0]}">${c[1]}</span>${c[2]}</div><div class="thumb" style="background:linear-gradient(135deg,${i % 2 ? '#13283f,#a8803a' : '#a8803a,#0c1c2e'})"></div>${esc(p.de)}<div style="margin-top:6px;display:flex;gap:5px;flex-wrap:wrap"><span class="chip ${s[0]}">${s[1]}</span>${p.st === 'review' && (S.role === 'admin') ? `<button class="btn gold xs" data-act="socialOk" data-i="${S.social.indexOf(p)}">${T('Freigeben', 'Onayla')}</button>` : ''}</div></div>`; }).join('')}</div>`).join('')}</div></div></div>`;
};

/* ---- Einstellungen ---- */
PAGES.settings = () => {
  const tabs = [['stages', T('Stufen', 'Aşamalar')], ['qs', T('Fragebögen', 'Anketler')], ['docs', T('Dokumentlisten', 'Belge listeleri')], ['pkgs', T('Pakete & Storno', 'Paketler ve iptal')], ['tpl', T('Vorlagen', 'Şablonlar')], ['roles', T('Rollen & Rechte', 'Roller ve yetkiler')], ['br', T('Standorte', 'Şubeler')]];
  return pg(T('Einstellungen', 'Ayarlar'), T('Alles, was sich ändern kann, pflegt die Verwaltung selbst – ohne Programmierung.', 'Değişebilecek her şeyi yönetim kendisi düzenler – yazılım gerekmeden.')) + `<div class="tabs2">${tabs.map(t => `<button class="${S.setTab === t[0] ? 'on' : ''}" data-act="setGo" data-t="${t[0]}">${t[1]}</button>`).join('')}</div>${SET[S.setTab]()}`;
};
const SET = {};
SET.stages = () => `<div class="cols"><div class="pn"><div class="hd"><h2>${ic('layers')} ${T('Stufen des Fahrplans', 'Yol haritası aşamaları')}</h2><button class="btn line s" data-act="stageAdd">${ic('plus', 'sm')} ${T('Stufe', 'Aşama')}</button></div><div class="bd builder">
  ${S.stages.map((s, i) => `<div class="q"><span class="no">${i + 1}</span><div style="flex:1"><input class="qt" id="stg-${s.id}" data-in="stageName" data-i="${i}" value="${esc(T(s.de, s.tr))}"><div class="note" style="display:flex;gap:8px;align-items:center;margin-top:6px"><button class="toggle ${s.app ? 'on' : ''}" data-act="stageApp" data-i="${i}" aria-label="App"></button> ${T('In der Klienten-App sichtbar', 'Danışan uygulamasında görünür')}</div></div><div class="mv"><button data-act="stageMove" data-i="${i}" data-d="-1" aria-label="${T('Nach oben', 'Yukarı')}">${ic('up', 'sm')}</button><button data-act="stageMove" data-i="${i}" data-d="1" aria-label="${T('Nach unten', 'Aşağı')}">${ic('down', 'sm')}</button></div></div>`).join('')}
  </div></div><div class="pn"><div class="hd"><h2>${ic('info')} ${T('Wirkung', 'Etkisi')}</h2></div><div class="bd" style="font-size:14px;line-height:1.7;color:var(--ink2)">${T('Änderungen gelten sofort für alle Akten, die Übersicht „Fälle nach Stufe“ und den Fahrplan in der App. Interne Stufen (z. B. Akteneinsicht) sieht der Klient nicht.', 'Değişiklikler anında tüm dosyalara, “Aşamalara göre dosyalar” görünümüne ve uygulamadaki yol haritasına yansır. İç aşamaları (ör. dosya inceleme) danışan görmez.')}<button class="btn navy s" style="margin-top:14px" data-act="go" data-v="live">${ic('split', 'sm')} ${T('Live in der App prüfen', 'Uygulamada canlı kontrol et')}</button></div></div></div>`;
SET.qs = () => {
  const q = S.qs[S.qsel];
  const tyN = { text: [T('Kurztext', 'Kısa metin'), 'type'], long: [T('Freitext', 'Uzun metin'), 'list'], single: [T('Einfachauswahl', 'Tek seçim'), 'radio'], multi: [T('Mehrfachauswahl', 'Çoklu seçim'), 'checks'], yesno: [T('Ja / Nein', 'Evet / Hayır'), 'yesno'], scale: [T('Skala 1–10', 'Ölçek 1–10'), 'hash'], date: [T('Datum', 'Tarih'), 'cal'], file: [T('Datei-Upload', 'Dosya yükleme'), 'upload'], video: [T('Video-Antwort', 'Video cevap'), 'video'] };
  return `<div class="cols"><div>
  <div class="pn"><div class="hd" style="flex-wrap:wrap"><div class="seg">${Object.keys(S.qs).map(k => `<button class="${S.qsel === k ? 'on' : ''}" data-act="qsel" data-k="${k}">${T(S.qs[k].de, S.qs[k].tr)}</button>`).join('')}</div><button class="btn navy s" data-act="qPreview">${ic('phone', 'sm')} ${T('In der App ansehen', 'Uygulamada gör')}</button></div>
  <div class="bd builder">${q.items.map((it, i) => `<div class="q"><span class="no">${i + 1}</span><div style="flex:1"><input class="qt" id="qt-${S.qsel}-${it.id}" data-in="qText" data-i="${i}" value="${esc(T(it.de, it.tr))}"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:7px"><span class="chip info">${ic(tyN[it.ty][1], 'sm')} ${tyN[it.ty][0]}</span>${it.opts ? `<span class="note">${it.opts.join(' · ')}</span>` : ''}<span class="note" style="display:flex;gap:6px;align-items:center;margin-left:auto"><button class="toggle ${it.req ? 'on' : ''}" data-act="qReq" data-i="${i}" aria-label="${T('Pflicht', 'Zorunlu')}"></button>${T('Pflicht', 'Zorunlu')}</span></div>${it.cond ? `<span class="cond">${ic('link', 'sm')} ${T('Nur anzeigen, wenn Frage', 'Sadece şu durumda göster: soru')} ${q.items.findIndex(x => x.id === it.cond.q) + 1} = „${it.cond.v}“</span>` : ''}</div><div class="mv"><button data-act="qMove" data-i="${i}" data-d="-1" aria-label="up">${ic('up', 'sm')}</button><button data-act="qMove" data-i="${i}" data-d="1" aria-label="down">${ic('down', 'sm')}</button><button data-act="qDel" data-i="${i}" aria-label="${T('Löschen', 'Sil')}">${ic('trash', 'sm')}</button></div></div>`).join('')}
  <div style="margin-top:14px"><b style="font-size:13px">${T('Frage hinzufügen', 'Soru ekle')}</b><div class="types" style="margin-top:8px">${Object.keys(tyN).map(k => `<button data-act="qAdd" data-ty="${k}">${ic(tyN[k][1], 'sm')} ${tyN[k][0]}</button>`).join('')}</div></div></div></div></div>
  <div><div class="pn"><div class="hd"><h2>${ic('sliders')} ${T('Zuordnung', 'Atama')}</h2></div><div class="bd"><label class="l">${T('Automatisch zuweisen bei Anlass', 'Şu nedende otomatik ata')}</label><div style="display:flex;gap:6px;flex-wrap:wrap">${Object.keys(S.reasons).map(k => `<button class="chip ${q.for.includes(k) ? 'gold' : ''}" data-act="qFor" data-k="${k}" style="min-height:30px">${q.for.includes(k) ? ic('check', 'sm') : ''} ${rs(k)}</button>`).join('')}</div>
  <label class="l" style="margin-top:16px">${T('Zeitpunkt', 'Zamanlama')}</label><select class="sel"><option>${T('Ab Stufe „Verhalten aufarbeiten“', '“Davranışı ele alma” aşamasından itibaren')}</option><option>${T('Direkt nach Vertrag', 'Sözleşmeden hemen sonra')}</option></select>
  <div class="demo-note">${T('Fragetypen: Text, Auswahl, Ja/Nein, Skala, Datum, Datei und Video. Bedingte Fragen erscheinen nur, wenn eine vorherige Antwort passt.', 'Soru tipleri: metin, seçim, evet/hayır, ölçek, tarih, dosya ve video. Koşullu sorular yalnızca önceki cevap uyarsa görünür.')}</div></div></div></div></div>`;
};
SET.docs = () => `<div class="cols eq">${Object.keys(S.docLists).map(k => `<div class="pn"><div class="hd"><h2><span class="dot" style="background:${S.reasons[k].c}"></span> ${rs(k)}</h2><span class="note">${S.docLists[k].length} ${T('Dokumente', 'belge')}</span></div><div class="bd np">${S.docLists[k].map((d, i) => `<div class="row"><span style="color:var(--gold2)">${ic('file', 'sm')}</span><div class="tx"><b style="font-weight:500">${esc(d)}</b></div><button class="btn line xs" data-act="docListDel" data-k="${k}" data-i="${i}" aria-label="${T('Entfernen', 'Kaldır')}">${ic('x', 'sm')}</button></div>`).join('')}<form class="compose" data-act="docListAdd" data-k="${k}"><input class="f" id="dl-${k}" placeholder="${T('Dokument hinzufügen …', 'Belge ekle …')}"><button class="btn line" type="submit">${ic('plus', 'sm')}</button></form></div></div>`).join('')}</div><p class="note">${T('Beim Anlegen einer Akte wird die passende Liste automatisch als „angefordert“ in die App des Klienten übernommen.', 'Dosya açılırken uygun liste otomatik olarak danışanın uygulamasına “istendi” olarak eklenir.')}</p>`;
SET.pkgs = () => `<div class="cols three">${S.pkgs.map((p, i) => `<div class="pn"><div class="hd"><h2>${T(p.de, p.tr)}</h2></div><div class="bd"><label class="l" for="pp-${p.id}">${T('Preis (€)', 'Fiyat (€)')}</label><input class="f" id="pp-${p.id}" type="number" data-in="pkgPrice" data-i="${i}" value="${p.price}"><div class="frow"><div><label class="l" for="ps-${p.id}">${T('Sitzungen', 'Seans')}</label><input class="f" id="ps-${p.id}" type="number" data-in="pkgS" data-i="${i}" value="${p.s}"></div><div><label class="l" for="pi-${p.id}">${T('Max. Raten', 'Maks. taksit')}</label><input class="f" id="pi-${p.id}" type="number" data-in="pkgI" data-i="${i}" value="${p.inst}"></div></div><ul class="ticks" style="margin-top:14px;font-size:13.5px">${p.inc.map(x => `<li>${ic('check', 'sm')}<span>${x}</span></li>`).join('')}</ul><div class="note" style="margin-top:10px">${T('Rate ab', 'Taksit')} ${eur(p.price / p.inst)} / ${T('Monat', 'ay')}</div></div></div>`).join('')}</div>
  <div class="pn"><div class="hd"><h2>${ic('alert')} ${T('Stornoregel', 'İptal kuralı')}</h2></div><div class="bd"><div class="frow" style="margin-top:0;max-width:520px"><div><label class="l" for="ch">${T('Kostenfrei bis (Std. vorher)', 'Ücretsiz (saat önce)')}</label><input class="f" id="ch" type="number" data-in="cancelH" value="${S.cancel.h}"></div><div><label class="l" for="cf">${T('Gebühr danach (€)', 'Sonrası ücret (€)')}</label><input class="f" id="cf" type="number" data-in="cancelF" value="${S.cancel.fee}"></div></div><p class="note">${T('Beispielpreise. Gilt automatisch für App-Absagen und erscheint in den AGB.', 'Örnek fiyatlar. Uygulamadan iptallerde otomatik uygulanır.')}</p></div></div>`;
SET.tpl = () => {
  const t = S.tpls[S.tpl], c = cl('c1'), a = S.auths[c.auth], b = S.branches[0];
  const vars = { KUNDE_NAME: c.name, KUNDE_VORNAME: c.name.split(' ')[0], KUNDE_GEBURTSDATUM: c.born, AKTENZEICHEN: c.no, BEHOERDE: a.name, BERATER_NAME: st(c.staff).name, STANDORT_ADRESSE: 'MPU Nordstern · ' + b.addr, STANDORT_EMAIL: 'berlin@mpu-nordstern.example', TERMIN_TITEL: 'Einzelberatung #5', TERMIN_DATUM: '14.01.2027', TERMIN_ZEIT: '10:00' };
  const prev = esc(t.body).replace(/\{([A-Z_]+)\}/g, (m, k) => vars[k] ? `<mark>${esc(vars[k])}</mark>` : m);
  return `<div class="cols eq"><div class="pn"><div class="hd" style="flex-wrap:wrap"><div class="seg">${Object.keys(S.tpls).map(k => `<button class="${S.tpl === k ? 'on' : ''}" data-act="tplSel" data-k="${k}">${T(S.tpls[k].de, S.tpls[k].tr)}</button>`).join('')}</div></div><div class="bd"><label class="l">${T('Platzhalter einfügen', 'Değişken ekle')}</label><div class="vars">${Object.keys(vars).map(k => `<button data-act="tplVar" data-k="${k}">{${k}}</button>`).join('')}</div><textarea class="f" id="tpl-body" data-in="tplBody" style="min-height:340px;margin-top:12px;font-family:ui-monospace,Menlo,monospace;font-size:13px">${esc(t.body)}</textarea></div></div>
  <div><div class="note" style="margin-bottom:8px">${T('Vorschau mit Akte', 'Önizleme dosyası')}: ${c.name}</div><div class="letter" id="tpl-prev">${prev}</div></div></div>`;
};
SET.roles = () => {
  const cols = ['admin', 'branch', 'counselor', 'office', 'accounting', 'lawyer', 'client'];
  const rows = [[T('Alle Standorte sehen', 'Tüm şubeleri görme'), [1, 0, 0, 0, 1, 0, 0]], [T('Akten des eigenen Standorts', 'Kendi şubesinin dosyaları'), [1, 1, 0, 1, 0, 0, 0]], [T('Nur eigene Klienten', 'Sadece kendi danışanları'), [1, 1, 1, 1, 0, 0, 0]], [T('Interne Notizen', 'İç notlar'), [1, 1, 1, 0, 0, 0, 0]], [T('Dokumente freigeben', 'Belge onaylama'), [1, 1, 1, 1, 0, 0, 0]], [T('Rechnungen & DATEV', 'Faturalar ve DATEV'), [1, 1, 0, 0, 1, 0, 0]], [T('Website, SEO & Social', 'Web, SEO ve sosyal medya'), [1, 0, 0, 0, 0, 0, 0]], [T('Einstellungen & Vorlagen', 'Ayarlar ve şablonlar'), [1, 0, 0, 0, 0, 0, 0]], [T('Freigegebene Unterlagen lesen', 'Paylaşılan belgeleri okuma'), [1, 1, 1, 1, 0, 1, 1]], [T('Eigene Aufgaben & Termine', 'Kendi görev ve randevuları'), [0, 0, 0, 0, 0, 0, 1]]];
  return `<div class="pn"><div class="bd np scroll"><table class="tbl rolem"><thead><tr><th>${T('Recht', 'Yetki')}</th>${cols.map(r => `<th>${roleName(r)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><td>${r[0]}</td>${r[1].map(v => `<td>${v ? `<span class="yes">${ic('check', 'sm')}</span>` : '<span class="no">—</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div><div class="mob-hint">${ic('info')}<span>${T('Zum Ausprobieren oben links unter dem Namen die Rolle wechseln – Menü und sichtbare Akten passen sich an. Jeder Zugriff wird protokolliert (DSGVO).', 'Denemek için sol üstte isim altından rol değiştirin – menü ve görünen dosyalar değişir. Her erişim kaydedilir (DSGVO).')}</span></div>`;
};
SET.br = () => `<div class="cols three">${S.branches.map(b => `<div class="pn"><div class="bd"><div style="display:flex;gap:10px;align-items:center">${ic('building')}<b>${b.name}</b>${b.fresh ? `<span class="chip gold">${T('Neu', 'Yeni')}</span>` : ''}</div><div class="note" style="margin-top:8px">${b.addr}<br>${b.tel}<br>${T('Leitung', 'Müdür')}: ${st(b.head).name}<br>${S.clients.filter(c => c.br === b.id).length} ${T('aktive Akten', 'aktif dosya')}</div></div></div>`).join('')}
  <button class="pn" data-act="branchAdd" style="border-style:dashed;display:grid;place-items:center;min-height:150px;color:var(--gold2);font-weight:600">${ic('plus', 'lg')} ${T('Standort hinzufügen', 'Şube ekle')}</button></div><p class="note">${T('Ein neuer Standort erscheint sofort im Standortfilter, auf der Website und im MPU-Check.', 'Yeni şube anında şube filtresinde, web sitesinde ve MPU-Check\'te görünür.')}</p>`;

/* ---------------- Kanzlei-Portal ---------------- */
function renderKanzlei() {
  const L = S.clients.filter(c => c.lawyer);
  if (!L.find(c => c.id === S.lawSel)) S.lawSel = L[0] && L[0].id;
  const c = cl(S.lawSel);
  const D = c ? S.docs.filter(d => d.cid === c.id && d.st === 'ok' && d.law) : [];
  document.getElementById('kanzlei').innerHTML = `<div class="in">
  <div class="hdr-card"><span class="av g" style="width:50px;height:50px">${ic('scale')}</span><div><h1>${T('Kanzlei-Zugang', 'Avukat erişimi')} <span class="chip ok" style="vertical-align:middle">${T('Nur Lesen', 'Salt okunur')}</span></h1><div class="m">${T('Sichtbar sind nur freigegebene Akten und Dokumente. Interne Notizen bleiben verborgen.', 'Sadece paylaşılan dosya ve belgeler görünür. İç notlar gizli kalır.')}</div></div><div class="rt" style="text-align:right;display:block;color:#c7d1dc;font-size:13px">${T('Angemeldet als', 'Giriş yapan')}<br><b style="color:#fff">Kanzlei Dr. Weber & Partner</b><br>RA Dr. Stefan Weber</div></div>
  <div class="cols" style="grid-template-columns:minmax(0,1fr) minmax(0,2fr)">
  <div class="pn"><div class="hd"><h2>${T('Freigegebene Mandate', 'Paylaşılan vekâletler')}</h2><span class="chip">${L.length}</span></div><div class="bd np">${L.map(x => `<button class="row" style="width:100%;text-align:left;${S.lawSel === x.id ? 'background:var(--cream);box-shadow:inset 3px 0 var(--gold2)' : ''}" data-act="lawSel" data-id="${x.id}"><div class="tx"><b>${esc(x.name)}</b><small>${x.no} · ${S.docs.filter(d => d.cid === x.id && d.st === 'ok' && d.law).length} ${T('Dokumente', 'belge')}</small></div>${ic('chev', 'sm')}</button>`).join('') || `<div class="empty">—</div>`}</div></div>
  ${c ? `<div class="pn"><div class="hd"><div><h2>${esc(c.name)} <span class="chip" style="font-family:ui-monospace,Menlo,monospace">${c.no}</span></h2><div class="note" style="margin-top:3px">${rs(c.reason)} · ${esc(c.detail)}</div></div><button class="btn navy s" data-act="toast" data-t="${T('Export erstellt', 'Dışa aktarım hazır')}" data-s="${T('PDF mit Wasserzeichen, Zugriff protokolliert', 'Filigranlı PDF, erişim kaydedildi')}">${ic('download', 'sm')} ${T('Akte als PDF', 'Dosyayı PDF al')}</button></div><div class="bd">
  <div class="row" style="background:var(--paper);border-radius:10px;border:1px solid var(--line2)">${ic('bank')}<div class="tx"><small>${T('Status der Fahrerlaubnisakte', 'Ehliyet dosyası durumu')}</small><b>${S.auths[c.auth].name}</b></div>${akteChip(c)}</div>
  <div class="eyebrow dk" style="margin:20px 0 10px;font-size:11px">${T('Freigegebene Dokumente', 'Paylaşılan belgeler')}</div>
  ${D.map(d => `<div class="row" style="border:1px solid var(--line);border-radius:10px;margin-bottom:8px">${ic('file')}<div class="tx"><b>${esc(T(d.de, d.tr))}</b><small>${esc(d.file)} · ${d.size} · ${d.date}</small></div><span class="chip ok">${T('Freigegeben', 'Onaylı')}</span></div>`).join('') || `<div class="empty">${T('Noch keine Dokumente freigegeben.', 'Henüz paylaşılan belge yok.')}</div>`}
  <div class="note" style="margin-top:14px;display:flex;gap:6px;align-items:center">${ic('lock', 'sm')} ${T('Zugang per Einladung, protokolliert und jederzeit widerrufbar.', 'Davetle erişim, kayıt altında, her zaman geri alınabilir.')}</div></div></div>` : ''}
  </div><div class="mob-hint" style="margin-top:6px">${ic('info')}<span>${T('Tipp: In der Akte unter „Dokumente“ den Schalter „Für Kanzlei sichtbar“ umlegen – das Dokument erscheint hier sofort.', 'İpucu: Dosyada “Belgeler” altında “Avukata görünür” anahtarını açın – belge burada anında görünür.')}</span></div></div>`;
}
