/* Steuerung: Ansichten, Aktionen, Live-Sync */
{
const HASH = { site: 'website', admin: 'verwaltung', app: 'app', live: 'live-sync', kanzlei: 'kanzlei' };
const VIEWS = [['live', 'split', 'Live-Sync', 'Canlı senkron'], ['site', 'globe', 'Website', 'Web sitesi'], ['admin', 'monitor', 'Verwaltungsportal', 'Yönetim paneli'], ['app', 'phone', 'Klienten-App', 'Danışan uygulaması'], ['kanzlei', 'scale', 'Kanzlei-Portal', 'Avukat portalı']];

function renderBar() {
  document.getElementById('bar').innerHTML = `<div class="brand">${logo(34, true)}<div><b>MPU <span>NORDSTERN</span></b><small>${T('Digitale Plattform · Demo', 'Dijital platform · Demo')}</small></div></div>
  <span class="livepill"><i></i>${T('Echtzeit-Sync aktiv', 'Gerçek zamanlı senkron')}</span>
  <nav id="tabs">${VIEWS.map(v => `<button class="${S.view === v[0] ? 'on' : ''}" data-act="go" data-v="${v[0]}">${ic(v[1], 'sm')}<span>${T(v[2], v[3])}</span></button>`).join('')}</nav>
  <button class="resetbtn" data-act="reset" title="${T('Demo zurücksetzen', 'Demoyu sıfırla')}">${ic('refresh', 'sm')}<span>${T('Zurücksetzen', 'Sıfırla')}</span></button>
  <div class="langs">${['de', 'tr'].map(l => `<button class="${S.lang === l ? 'on' : ''}" data-act="lang" data-v="${l}">${l.toUpperCase()}</button>`).join('')}</div>`;
}
window.renderAll = function () {
  document.querySelectorAll('#site video, #appside video').forEach(v => v.pause());
  document.body.className = 'v-' + S.view;
  document.documentElement.lang = S.lang;
  renderBar();
  if (S.view === 'site') renderSite();
  if (S.view === 'admin' || S.view === 'live') renderAdmin();
  if (S.view === 'app' || S.view === 'live') renderApp();
  if (S.view === 'kanzlei') renderKanzlei();
  for (const l of S.log) if (l.fresh) setTimeout(() => { l.fresh = false; }, 2500);
  ['leads', 'docs', 'clients', 'posts', 'appts', 'branches'].forEach(k => S[k].forEach(x => { if (x.fresh) setTimeout(() => { x.fresh = false; }, 2500); }));
  S.clients.forEach(c => { if (c.flash) setTimeout(() => { c.flash = false; }, 2500); });
  const am = document.getElementById('amsgs'); if (am) am.scrollTop = am.scrollHeight;
};
const rr = () => renderAll();

/* ---------- Navigation ---------- */
ACT.video = d => {
  const p = vidById(d.id); if (!p) return;
  document.querySelectorAll('video').forEach(v => v.pause());
  modal(`<div class="mhd"><div class="t">${ic('video', 'sm')} ${p.placement === 'app' ? T('Produktfilm', 'Ürün filmi') : T('Erklärvideo', 'Bilgilendirme videosu')}</div><button class="xbtn" data-act="closeModal" aria-label="${T('Schließen', 'Kapat')}">${ic('x')}</button></div><div class="mbd"><h3>${esc(T(p.de, p.tr || p.de))}</h3><p class="note" style="margin:0 0 14px">${esc(p.duration)} · ${T('Deutsch', 'Almanca')} · ${esc(T(p.ex, p.exTr || p.ex))}</p><div class="vframe">${videoPlayer(p, true)}</div></div>`, true);
};
ACT.go = d => { S.view = d.v; if (d.v === 'admin' || d.v === 'live') S.akte = S.akte; history.replaceState(null, '', '#' + HASH[d.v]); rr(); };
ACT.nav = d => { if (S.view !== 'admin' && S.view !== 'live') S.view = 'admin'; S.admin = d.k; S.akte = null; if (d.k === 'inbox') S.unreadAdmin = 0; rr(); };
ACT.lang = d => { S.lang = d.v; rr(); };
ACT.reset = () => { const v = S.view, l = S.lang; S = seed(); S.view = v; S.lang = l; rr(); toast(T('Demo zurückgesetzt', 'Demo sıfırlandı'), T('Alle Beispieldaten sind wieder im Ausgangszustand.', 'Tüm örnek veriler başlangıç durumunda.'), 'refresh'); };
ACT.toast = d => toast(d.t, d.s, 'check');
ACT.roleMenu = () => {
  modal(`<div class="mhd"><div class="t">${ic('users', 'sm')} ${T('Rolle wechseln (Demo)', 'Rol değiştir (demo)')}</div><button class="xbtn" data-act="closeModal">${ic('x')}</button></div><div class="mbd">${S.staff.map(s => `<button class="opt ${S.role === s.role ? 'on' : ''}" data-act="role" data-v="${s.role}"><span class="av g">${s.ini}</span><span style="flex:1">${s.name}<small>${roleName(s.role)} · ${T(s.de, s.tr)} · ${brn(s.br)}</small></span></button>`).join('')}<div class="demo-note">${T('Menü, sichtbare Akten und Rechte passen sich der Rolle an.', 'Menü, görünen dosyalar ve yetkiler role göre değişir.')}</div></div>`);
};
ACT.role = d => { S.role = d.v; S.akte = null; S.branch = 'all'; closeModal(); rr(); toast(T('Angemeldet als ', 'Giriş: ') + me().name, roleName(S.role), 'users'); };

/* ---------- Leads ---------- */
ACT.leadNext = d => { const l = S.leads.find(x => x.id === d.id); l.st = l.st === 'new' ? 'contacted' : 'booked'; l.fresh = true; logAdd(T('Anfrage-Status geändert: ', 'Başvuru durumu değişti: ') + l.name, me().name, 'admin'); rr(); };
ACT.convert = d => {
  const l = S.leads.find(x => x.id === d.id); l.st = 'won';
  const n = S.clients.length + 1;
  const ini = l.name.split(' ').map(x => x[0]).join('').slice(0, 2);
  const id = 'c' + Date.now();
  const staff = S.staff.find(s => s.br === l.br && s.role !== 'office' && s.role !== 'accounting') || S.staff[0];
  S.clients.unshift({ id, name: l.name, ini, no: 'NS-2027-0' + (440 + n), reason: l.reason, detail: T('Neu aus Anfrage', 'Başvurudan yeni'), br: l.br, staff: staff.id, stage: 1, pkg: 'p1', used: 0, total: 6, born: '—', email: l.email || '—', tel: l.tel || '—', auth: { ber: 'labo', muc: 'kvr', cgn: 'koeln' }[l.br] || 'labo', vm: 'open', akteSt: 'none', abst: null, lawyer: false, lang: 'de', since: '11.01.2027', fresh: true });
  (S.docLists[l.reason] || []).forEach((x, i) => S.docs.push({ id: 'd' + Date.now() + i, cid: id, de: x, tr: x, file: '', size: '', date: '', st: 'req', law: false }));
  S.tasks[id] = [{ id: 'k1', de: 'Erstgespräch vorbereiten', tr: 'İlk görüşmeye hazırlan', done: false }, { id: 'k2', de: 'Vollmacht unterschreiben', tr: 'Vekâletnameyi imzala', sig: true, done: false }];
  logAdd(T('Akte angelegt aus Anfrage: ', 'Başvurudan dosya açıldı: ') + l.name, me().name, 'admin');
  toast(T('Akte angelegt', 'Dosya açıldı'), l.name + ' · ' + T('Dokumentliste & App-Einladung versendet', 'Belge listesi ve uygulama daveti gönderildi'), 'users');
  S.admin = 'clients'; S.akte = id; S.akteTab = 'ov';
  if (S.view !== 'live') S.view = 'admin';
  rr();
};

/* ---------- Akten ---------- */
ACT.cf = d => { S.clientFilter = d.v; rr(); };
ACT.openAkte = d => { S.akte = d.id; S.akteTab = 'ov'; rr(); };
ACT.closeAkte = () => { S.akte = null; rr(); };
ACT.akteTab = d => { S.akteTab = d.t; rr(); };
ACT.stageNext = d => {
  const c = cl(d.id); if (c.stage >= S.stages.length - 1) return; c.stage++;
  logAdd(T('Stufe geändert: ', 'Aşama değişti: ') + c.name + ' → ' + stg(c.stage), me().name, 'admin');
  if (S.stages[c.stage].app) pushApp(T('Neuer Schritt im Fahrplan', 'Yol haritasında yeni adım'), stg(c.stage), 'plan');
  toast(T('Stufe aktualisiert', 'Aşama güncellendi'), c.name + ' → ' + stg(c.stage), 'layers');
  rr();
};
ACT.lawToggle = d => { const c = cl(d.id); c.lawyer = !c.lawyer; rr(); toast(c.lawyer ? T('Kanzlei-Zugriff erteilt', 'Avukata erişim verildi') : T('Kanzlei-Zugriff entzogen', 'Avukat erişimi kaldırıldı'), c.name, 'scale'); };
ACT.docLaw = d => { const x = S.docs.find(y => y.id === d.id); x.law = !x.law; rr(); };
function docDecide(id, ok) {
  const x = S.docs.find(y => y.id === id); x.st = ok ? 'ok' : 'bad'; const c = cl(x.cid);
  if (c.abst) { const t = S.abst[c.abst].tests.find(t => t.st === 'review' && t.de.split(' (')[0] === x.de.split(' (')[0]); if (t) t.st = ok ? 'ok' : 'open'; }
  logAdd((ok ? T('Dokument freigegeben: ', 'Belge onaylandı: ') : T('Dokument abgelehnt: ', 'Belge reddedildi: ')) + T(x.de, x.tr), me().name, 'admin');
  if (c.id === S.appClient) pushApp(ok ? T('Dokument freigegeben', 'Belge onaylandı') : T('Dokument bitte erneut hochladen', 'Lütfen belgeyi tekrar yükle'), T(x.de, x.tr), 'dateien');
  toast(ok ? T('Freigegeben', 'Onaylandı') : T('Abgelehnt', 'Reddedildi'), T(x.de, x.tr) + ' · ' + c.name + (c.id === S.appClient ? ' · Push ' + T('gesendet', 'gönderildi') : ''), ok ? 'check' : 'x');
  rr();
}
ACT.docOk = d => docDecide(d.id, true);
ACT.docBad = d => docDecide(d.id, false);
ACT.reqDoc = d => {
  const c = cl(d.id), list = S.docLists[c.reason] || [];
  modal(`<div class="mhd"><div class="t">${ic('file', 'sm')} ${T('Dokument anfordern', 'Belge iste')}</div><button class="xbtn" data-act="closeModal">${ic('x')}</button></div><div class="mbd">${list.map(x => `<button class="opt" data-act="reqDocPick" data-id="${c.id}" data-v="${esc(x)}"><span class="rd"></span>${esc(x)}</button>`).join('')}<div class="demo-note">${T('Liste aus Einstellungen › Dokumentlisten (', 'Liste: Ayarlar › Belge listeleri (')}${rs(c.reason)}). ${T('Der Klient bekommt eine Push-Nachricht.', 'Danışana bildirim gider.')}</div></div>`);
};
ACT.reqDocPick = d => { S.docs.push({ id: 'd' + Date.now(), cid: d.id, de: d.v, tr: d.v, file: '', size: '', date: '', st: 'req', law: false, fresh: true }); closeModal(); if (d.id === S.appClient) pushApp(T('Neues Dokument angefordert', 'Yeni belge istendi'), d.v, 'dateien'); toast(T('Angefordert', 'İstendi'), d.v, 'file'); rr(); };
ACT.seeAnswer = d => {
  const a = S.answers[+d.i]; a.seen = true; const q = S.qs[a.q];
  modal(`<div class="mhd"><div class="t">${ic('plan', 'sm')} ${esc(T(q.de, q.tr))}</div><button class="xbtn" data-act="closeModal">${ic('x')}</button></div><div class="mbd"><p class="note" style="margin-top:0">${esc(cl(a.cid).name)} · ${a.t}</p>${q.items.filter(it => a.ans[it.id] != null).map(it => `<div style="border-top:1px solid var(--line2);padding:12px 0"><div class="note">${esc(T(it.de, it.tr))}</div><b>${esc(Array.isArray(a.ans[it.id]) ? a.ans[it.id].join(', ') : a.ans[it.id])}</b></div>`).join('')}</div>`);
  rr();
};
ACT.cert = d => {
  const c = cl(d.id), ses = sessionsOf(c), h = ses.reduce((s, x) => s + x[3], 0);
  let r = 3, qr = ''; for (let i = 0; i < 81; i++) { r = (r * 9301 + 49297) % 233280; const corner = (i % 9 < 3 && i < 27) || (i % 9 > 5 && i < 27) || (i % 9 < 3 && i > 53); qr += `<i class="${corner || r / 233280 > .5 ? '' : 'o'}"></i>`; }
  modal(`<div class="mhd"><div class="t">${ic('award', 'sm')} ${T('Vorschau', 'Önizleme')}</div><button class="xbtn" data-act="closeModal">${ic('x')}</button></div><div class="mbd"><div class="cert">
  <div style="display:flex;justify-content:space-between;align-items:center">${logo(56)}<div style="text-align:right;font-size:12px;color:var(--mute)">MPU Nordstern · ${brn(c.br)}<br>${(S.branches.find(b => b.id === c.br) || {}).addr || ''}</div></div>
  <h2>${T('Teilnahmebescheinigung', 'Katılım belgesi')}</h2><div class="sub">${T('über die verkehrspsychologische Vorbereitung', 'trafik psikolojisi hazırlığına katılım')}</div>
  <p>${T('Hiermit bestätigen wir, dass', 'İşbu belge ile')} <b>${esc(c.name)}</b>, ${T('geb.', 'doğ.')} ${c.born}, ${T('im Zeitraum vom', 'tarihleri arasında')} ${ses[0][0]} ${T('bis', '–')} ${ses[ses.length - 1][0]} ${T('an folgenden Sitzungen teilgenommen hat:', 'aşağıdaki seanslara katıldığını onaylarız:')}</p>
  <table><thead><tr><th>${T('Datum', 'Tarih')}</th><th>${T('Inhalt', 'İçerik')}</th><th>${T('Dauer', 'Süre')}</th></tr></thead><tbody>${ses.map(s => `<tr><td>${s[0]}</td><td>${s[1]}</td><td>${s[3]} min</td></tr>`).join('')}<tr><td></td><td><b>${T('Gesamt', 'Toplam')}</b></td><td><b>${(h / 60).toFixed(1).replace('.', ',')} h</b></td></tr></tbody></table>
  <div class="sig"><div>${st(c.staff).name}<br>${T(st(c.staff).de, st(c.staff).tr)}</div><div style="display:flex;gap:10px;align-items:flex-end;border:0;min-width:0"><div class="qr">${qr}</div><span style="font-size:11px;color:var(--mute)">${T('Prüfcode', 'Doğrulama kodu')}<br><b style="font-family:ui-monospace,Menlo,monospace;color:var(--navy)">NS-${c.no.slice(-4)}-7Q4K</b></span></div></div>
  </div><div class="mft"><span class="note">${T('Wird als PDF in der Akte und in der App abgelegt.', 'PDF olarak dosyaya ve uygulamaya eklenir.')}</span><button class="btn gold" data-act="certSend" data-id="${c.id}">${ic('send', 'sm')} ${T('An Klient senden', 'Danışana gönder')}</button></div></div>`, true);
};
ACT.certSend = d => { const c = cl(d.id); closeModal(); S.docs.push({ id: 'd' + Date.now(), cid: c.id, de: 'Teilnahmebescheinigung', tr: 'Katılım belgesi', file: 'Teilnahmebescheinigung_' + c.no + '.pdf', size: '0,2 MB', date: '11.01.2027', st: 'ok', law: true, fresh: true }); if (c.id === S.appClient) pushApp(T('Neue Bescheinigung', 'Yeni belge'), T('Deine Teilnahmebescheinigung ist da.', 'Katılım belgen hazır.'), 'dateien'); toast(T('Bescheinigung versendet', 'Belge gönderildi'), c.name, 'award'); logAdd(T('Teilnahmebescheinigung erstellt', 'Katılım belgesi oluşturuldu') + ': ' + c.name, me().name, 'admin'); rr(); };

/* ---------- Termine ---------- */
ACT.apptOk = d => { const a = S.appts.find(x => x.id === d.id); a.st = 'ok'; a.fresh = true; const c = cl(a.cid[0]); logAdd(T('Terminanfrage bestätigt: ', 'Randevu talebi onaylandı: ') + c.name, me().name, 'admin'); if (c.id === S.appClient) pushApp(T('Termin bestätigt', 'Randevu onaylandı'), dfmt(a.d, true) + ' · ' + a.t, 'termine'); toast(T('Termin bestätigt', 'Randevu onaylandı'), c.name + ' · ' + dfmt(a.d) + ' ' + a.t, 'cal'); rr(); };
ACT.apptInfo = d => { const a = S.appts.find(x => x.id === d.id); modal(`<div class="mhd"><div class="t">${ic('cal', 'sm')} ${T('Termin', 'Randevu')}</div><button class="xbtn" data-act="closeModal">${ic('x')}</button></div><div class="mbd"><h3>${esc(T(a.de, a.tr))}</h3><dl class="kv" style="margin-top:14px"><dt>${T('Datum', 'Tarih')}</dt><dd>${dfmt(a.d, true)} · ${a.t}</dd><dt>${T('Teilnehmer', 'Katılımcılar')}</dt><dd>${a.cid.map(x => cl(x).name).join(', ')}${a.seats ? ' · ' + a.seats + ' ' + T('Plätze', 'yer') : ''}</dd><dt>${T('Berater/in', 'Danışman')}</dt><dd>${st(a.staff).name}</dd><dt>${T('Ort', 'Yer')}</dt><dd>${a.mode === 'online' ? `${ic('video', 'sm')} meet.mpu-nordstern.example/${a.id}` : brn(st(a.staff).br)}</dd></dl>${a.st === 'req' ? `<div class="mft"><span></span><button class="btn gold" data-act="apptOk" data-id="${a.id}">${T('Bestätigen', 'Onayla')}</button></div>` : `<div class="mft"><button class="btn line" data-act="attend" data-id="${a.id}">${ic('check', 'sm')} ${T('Als teilgenommen markieren', 'Katıldı olarak işaretle')}</button></div>`}</div>`); };
ACT.attend = d => { const a = S.appts.find(x => x.id === d.id); a.cid.forEach(x => { const c = cl(x); if (c.used < c.total) c.used++; }); closeModal(); toast(T('Teilnahme dokumentiert', 'Katılım kaydedildi'), T('Sitzung vom Paket abgezogen', 'Seans paketten düşüldü'), 'check'); rr(); };
ACT.newAppt = d => {
  const L = visClients();
  modal(`<div class="mhd"><div class="t">${ic('cal', 'sm')} ${T('Neuer Termin', 'Yeni randevu')}</div><button class="xbtn" data-act="closeModal">${ic('x')}</button></div><div class="mbd">
  <label class="l" for="na-c">${T('Klient', 'Danışan')}</label><select class="f" id="na-c">${L.map(c => `<option value="${c.id}" ${d.cid === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
  <div class="frow"><div><label class="l" for="na-k">${T('Art', 'Tür')}</label><select class="f" id="na-k"><option value="einzel">${T('Einzelberatung', 'Bireysel görüşme')}</option><option value="sim">${T('MPU-Simulation', 'MPU simülasyonu')}</option><option value="erst">${T('Erstgespräch', 'İlk görüşme')}</option></select></div><div><label class="l" for="na-m">${T('Ort', 'Yer')}</label><select class="f" id="na-m"><option value="online">${T('Online (Video)', 'Online (video)')}</option><option value="vorort">${T('Vor Ort', 'Yüz yüze')}</option></select></div></div>
  <div class="frow"><div><label class="l" for="na-d">${T('Tag', 'Gün')}</label><select class="f" id="na-d">${['2027-01-12', '2027-01-13', '2027-01-14', '2027-01-15'].map(x => `<option value="${x}">${dfmt(x, true)}</option>`).join('')}</select></div><div><label class="l" for="na-t">${T('Uhrzeit', 'Saat')}</label><select class="f" id="na-t">${['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'].map(x => `<option>${x}</option>`).join('')}</select></div></div>
  <div class="demo-note">${T('Konflikte mit anderen Terminen werden geprüft, der Videolink entsteht automatisch, der Klient bekommt Push + E-Mail.', 'Çakışmalar kontrol edilir, video linki otomatik oluşur, danışana bildirim ve e-posta gider.')}</div>
  <div class="mft"><button class="btn line" data-act="closeModal">${T('Abbrechen', 'Vazgeç')}</button><button class="btn gold" data-act="newApptSave">${T('Termin anlegen', 'Randevu oluştur')}</button></div></div>`);
};
ACT.newApptSave = () => {
  const v = id => document.getElementById(id).value;
  const c = cl(v('na-c')), k = v('na-k'), dd = v('na-d'), tt = v('na-t');
  const clash = S.appts.find(a => a.staff === c.staff && a.d === dd && a.t === tt);
  if (clash) { toast(T('Konflikt erkannt', 'Çakışma tespit edildi'), st(c.staff).name + ' ' + T('hat um', 'saat') + ' ' + tt + ' ' + T('bereits einen Termin.', 'dolu.'), 'alert'); return; }
  const nm = { einzel: ['Einzelberatung', 'Bireysel görüşme'], sim: ['MPU-Simulation', 'MPU simülasyonu'], erst: ['Erstgespräch', 'İlk görüşme'] }[k];
  S.appts.push({ id: 'e' + Date.now(), cid: [c.id], staff: c.staff, d: dd, t: tt, dur: 1, k, mode: v('na-m'), st: 'ok', de: nm[0], tr: nm[1], fresh: true });
  closeModal(); logAdd(T('Termin angelegt: ', 'Randevu oluşturuldu: ') + c.name, me().name, 'admin');
  if (c.id === S.appClient) pushApp(T('Neuer Termin', 'Yeni randevu'), nm[S.lang === 'tr' ? 1 : 0] + ' · ' + dfmt(dd, true) + ' ' + tt, 'termine');
  toast(T('Termin angelegt', 'Randevu oluşturuldu'), c.name + ' · ' + dfmt(dd) + ' ' + tt, 'cal'); rr();
};

/* ---------- Postfach ---------- */
ACT.chatSel = d => { S.chatSel = d.id; rr(); };
ACT.chatWith = d => { S.chatSel = d.id; S.admin = 'inbox'; S.akte = null; rr(); };
ACT.sendAdmin = () => {
  const i = document.getElementById('adm-msg'); const x = i.value.trim(); if (!x) return;
  (S.msgs[S.chatSel] = S.msgs[S.chatSel] || []).push({ f: 's', w: me().id, x, t: nowT() });
  S.unreadApp = 1;
  if (S.chatSel === S.appClient) pushApp(me().name, x, 'chat');
  logAdd(T('Nachricht an ', 'Mesaj: ') + cl(S.chatSel).name, me().name, 'admin');
  rr(); const n = document.getElementById('adm-msg'); if (n) n.focus();
};

/* ---------- Abstinenz & Behörden ---------- */
ACT.callUrine = d => {
  const a = S.abst[d.id], t = a.tests[+d.i]; t.st = 'called'; t.date = '11.01.2027'; const c = cl(a.cid);
  logAdd(T('Urinscreening einbestellt: ', 'İdrar testine çağrıldı: ') + c.name, me().name, 'admin');
  if (c.id === S.appClient) pushApp(T('Einbestellung Urinscreening', 'İdrar testi çağrısı'), T('Bitte heute bis 18:00 im Labor erscheinen.', 'Lütfen bugün 18:00\'e kadar laboratuvara git.'), 'start');
  toast(T('Einbestellt', 'Çağrıldı'), c.name + ' · Push + SMS', 'bell'); rr();
};
ACT.vmRemind = d => { const c = cl(d.id); if (c.id === S.appClient) pushApp(T('Erinnerung', 'Hatırlatma'), T('Bitte unterschreibe deine Vollmacht in der App.', 'Lütfen vekâletnameni uygulamada imzala.'), 'start'); toast(T('Erinnerung gesendet', 'Hatırlatma gönderildi'), c.name, 'bell'); rr(); };
ACT.akteReq = d => {
  const c = cl(d.id), a = S.auths[c.auth], b = S.branches.find(x => x.id === c.br);
  const vars = { KUNDE_NAME: c.name, KUNDE_VORNAME: c.name.split(' ')[0], KUNDE_GEBURTSDATUM: c.born, AKTENZEICHEN: c.no, BEHOERDE: a.name, BERATER_NAME: st(c.staff).name, STANDORT_ADRESSE: 'MPU Nordstern · ' + b.addr, STANDORT_EMAIL: b.id + '@mpu-nordstern.example' };
  const body = esc(S.tpls.t1.body).replace(/\{([A-Z_]+)\}/g, (m, k) => vars[k] ? `<mark>${esc(vars[k])}</mark>` : m);
  modal(`<div class="mhd"><div class="t">${ic('send', 'sm')} ${T('Akteneinsicht anfordern', 'Dosya talebi')}</div><button class="xbtn" data-act="closeModal">${ic('x')}</button></div><div class="mbd"><p class="note" style="margin-top:0">${T('Vorlage „Akteneinsicht“ · automatisch ausgefüllt · Anlage: Vollmacht (signiert)', '“Dosya talebi” şablonu · otomatik dolduruldu · ek: vekâletname (imzalı)')}</p><div class="letter" style="max-height:340px;overflow:auto">${body}</div><div class="mft"><span class="note">${T('Versand per', 'Gönderim:')} ${a.ch} · ${a.mail}</span><button class="btn gold" data-act="akteSend" data-id="${c.id}">${ic('send', 'sm')} ${T('Senden', 'Gönder')}</button></div></div>`, true);
};
ACT.akteSend = d => { const c = cl(d.id); c.akteSt = 'req'; c.flash = true; S.akteReq[c.id] = '11.01.2027'; closeModal(); logAdd(T('Akteneinsicht angefordert: ', 'Dosya istendi: ') + c.name, me().name, 'admin'); toast(T('Anforderung gesendet', 'Talep gönderildi'), S.auths[c.auth].name, 'send'); rr(); };
ACT.akteIn = d => { const c = cl(d.id); c.akteSt = 'in'; c.flash = true; S.docs.push({ id: 'd' + Date.now(), cid: c.id, de: 'Fahrerlaubnisakte', tr: 'Ehliyet dosyası', file: 'Akte_' + c.name.split(' ')[1] + '.pdf', size: '5,2 MB', date: '11.01.2027', st: 'ok', law: c.lawyer, fresh: true }); toast(T('Akte eingegangen', 'Dosya geldi'), c.name + ' · ' + T('in Dokumenten abgelegt', 'belgelere eklendi'), 'download'); rr(); };

/* ---------- Rechnungen ---------- */
ACT.invPaid = d => { const i = S.invoices.find(x => x.no === d.no); i.st = 'paid'; toast(T('Zahlung verbucht', 'Ödeme kaydedildi'), i.no + ' · ' + eur(i.amt), 'euro'); rr(); };
ACT.datev = () => {
  const rows = S.invoices.map(i => [i.amt.toFixed(2).replace('.', ','), 'S', '8400', '1' + cl(i.cid).no.slice(-4), i.date.slice(0, 5).replace('.', ''), i.no, i.de].join(';'));
  const csv = 'Umsatz;Soll/Haben;Konto;Gegenkonto;Belegdatum;Belegfeld 1;Buchungstext\n' + rows.join('\n');
  modal(`<div class="mhd"><div class="t">${ic('download', 'sm')} DATEV-Export · ${T('Januar 2027', 'Ocak 2027')}</div><button class="xbtn" data-act="closeModal">${ic('x')}</button></div><div class="mbd"><p class="note" style="margin-top:0">${T('Buchungsstapel im DATEV-Format (EXTF) für den Steuerberater, SKR03. Beispielkonten.', 'Mali müşavir için DATEV formatında (EXTF) kayıt seti, SKR03. Örnek hesaplar.')}</p><pre style="background:var(--navy);color:#e3c98f;border-radius:10px;padding:16px;font-size:12px;overflow:auto;max-height:260px" id="datevcsv">${esc(csv)}</pre><div class="mft"><span class="note">${S.invoices.length} ${T('Buchungen', 'kayıt')}</span><button class="btn gold" data-act="copyCsv">${ic('copy', 'sm')} ${T('Kopieren', 'Kopyala')}</button></div></div>`, true);
};
ACT.copyCsv = () => { const t = document.getElementById('datevcsv').textContent; Promise.resolve().then(() => navigator.clipboard.writeText(t)).then(() => toast(T('Kopiert', 'Kopyalandı'), 'DATEV CSV', 'copy'), () => toast(T('Kopieren nicht erlaubt', 'Kopyalamaya izin yok'), T('Bitte Text markieren', 'Lütfen metni seçin'), 'alert')); };

/* ---------- CMS / Social ---------- */
ACT.pubToggle = d => { const p = S.posts.find(x => x.id === d.id); p.pub = !p.pub; toast(p.pub ? T('Veröffentlicht', 'Yayınlandı') : T('Offline genommen', 'Yayından kaldırıldı'), T(p.de, p.tr || p.de) + ' · ' + T('Website aktualisiert', 'Site güncellendi'), 'globe'); rr(); };
ACT.newPost = () => {
  modal(`<div class="mhd"><div class="t">${ic('edit', 'sm')} ${T('Neuer Beitrag', 'Yeni içerik')}</div><button class="xbtn" data-act="closeModal">${ic('x')}</button></div><div class="mbd">
  <div class="seg" style="margin-bottom:14px"><button class="on" id="np-blog" data-act="npType" data-v="blog">${ic('file', 'sm')} Blog</button><button id="np-video" data-act="npType" data-v="video">${ic('video', 'sm')} Video</button></div>
  <label class="l" for="np-t">${T('Titel', 'Başlık')}</label><input class="f" id="np-t" data-in="npT" value="${T('MPU nach negativem Gutachten: So geht es weiter', 'Olumsuz rapordan sonra MPU: Nasıl devam edilir')}">
  <div class="frow"><div><label class="l" for="np-c">${T('Kategorie', 'Kategori')}</label><select class="f" id="np-c"><option>Ablauf</option><option>Alkohol</option><option>Cannabis</option><option>Abstinenz</option></select></div><div><label class="l">${T('Sprachen', 'Diller')}</label><div style="display:flex;gap:6px;flex-wrap:wrap;padding-top:6px">${['DE', 'TR', 'EN', 'PL', 'RU'].map((l, i) => `<label class="chip ${i < 2 ? 'gold' : ''}" style="cursor:pointer"><input type="checkbox" id="np-l-${l}" ${i < 2 ? 'checked' : ''} style="display:none" data-in="npL">${l}</label>`).join('')}</div></div></div>
  <label class="l" for="np-e" style="margin-top:12px">${T('Kurzbeschreibung', 'Kısa açıklama')}</label><textarea class="f" id="np-e" data-in="npT" style="min-height:70px">${T('Ein negatives Gutachten ist kein Endpunkt. Welche Schritte jetzt sinnvoll sind und wie du dich neu vorbereitest.', 'Olumsuz rapor son değildir. Şimdi hangi adımlar mantıklı ve nasıl yeniden hazırlanırsın.')}</textarea>
  <div style="margin-top:14px"><label class="l">${T('Google-Vorschau', 'Google önizlemesi')}</label><div style="border:1px solid var(--line);border-radius:10px;padding:12px 14px;font-family:Arial,sans-serif"><div style="font-size:12px;color:#202124">mpu-nordstern.de › ratgeber</div><div style="color:#1a0dab;font-size:18px;margin:2px 0" id="np-gt">${T('MPU nach negativem Gutachten: So geht es weiter', 'Olumsuz rapordan sonra MPU: Nasıl devam edilir')}</div><div style="font-size:13px;color:#4d5156" id="np-ge">${T('Ein negatives Gutachten ist kein Endpunkt. Welche Schritte jetzt sinnvoll sind und wie du dich neu vorbereitest.', 'Olumsuz rapor son değildir. Şimdi hangi adımlar mantıklı ve nasıl yeniden hazırlanırsın.')}</div></div><div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><span class="chip ok">${ic('check', 'sm')} ${T('Titel-Länge ok', 'Başlık uzunluğu uygun')}</span><span class="chip ok">${ic('check', 'sm')} Schema „Article“</span><span class="chip ok">${ic('check', 'sm')} hreflang</span><span class="chip warn">${T('Interne Links: 1 → empfohlen 3', 'İç link: 1 → önerilen 3')}</span></div></div>
  <div class="mft"><button class="btn line" data-act="closeModal">${T('Als Entwurf', 'Taslak')}</button><button class="btn gold" data-act="npSave">${ic('globe', 'sm')} ${T('Veröffentlichen', 'Yayınla')}</button></div></div>`, true);
  S.np = { ty: 'blog' };
};
ACT.npType = d => { S.np.ty = d.v; document.getElementById('np-blog').classList.toggle('on', d.v === 'blog'); document.getElementById('np-video').classList.toggle('on', d.v === 'video'); };
ACT.npSave = () => {
  const t = document.getElementById('np-t').value.trim() || 'Neuer Beitrag', e = document.getElementById('np-e').value.trim(), c = document.getElementById('np-c').value;
  const langs = ['DE', 'TR', 'EN', 'PL', 'RU'].filter(l => document.getElementById('np-l-' + l).checked);
  S.posts.unshift({ id: 'b' + Date.now(), ty: S.np.ty, cat: c, de: t, tr: t, ex: e, exTr: e, pub: true, langs: langs.length ? langs : ['DE'], seo: 89, views: 0, read: 4, c1: S.np.ty === 'video' ? '#0c1c2e' : '#a8803a', c2: S.np.ty === 'video' ? '#1c3753' : '#13283f', fresh: true });
  closeModal(); logAdd(T('Beitrag veröffentlicht: ', 'İçerik yayınlandı: ') + t, me().name, 'admin');
  toast(T('Live auf der Website', 'Web sitesinde yayında'), t, 'globe'); rr();
  setTimeout(() => { modal(`<div class="mbd" style="text-align:center;padding:34px"><div style="width:56px;height:56px;border-radius:50%;background:var(--oksoft);color:var(--ok);display:grid;place-items:center;margin:0 auto 14px">${ic('check', 'lg')}</div><h3>${T('Beitrag ist online', 'İçerik yayında')}</h3><p class="muted">${T('Sitemap aktualisiert, Google und Bing benachrichtigt.', 'Site haritası güncellendi, Google ve Bing bilgilendirildi.')}</p><div style="display:flex;gap:10px;justify-content:center;margin-top:18px;flex-wrap:wrap"><button class="btn line" data-act="closeModal">${T('Schließen', 'Kapat')}</button><button class="btn navy" data-act="seePost">${ic('eye', 'sm')} ${T('Auf der Website ansehen', 'Sitede gör')}</button></div></div>`); }, 200);
};
ACT.seePost = () => { closeModal(); S.view = 'site'; history.replaceState(null, '', '#website'); rr(); setTimeout(() => ACT.scrollTo({ id: 'w-blog' }), 60); };
ACT.socialFromBlog = () => { const p = S.posts.find(x => x.pub); S.social.push({ d: 3, ch: 'li', de: 'Blog: ' + T(p.de, p.tr || p.de), st: 'review' }); S.social.push({ d: 4, ch: 'fb', de: 'Blog: ' + T(p.de, p.tr || p.de), st: 'review' }); toast(T('2 Posts erstellt', '2 gönderi oluşturuldu'), T('LinkedIn & Facebook · warten auf Freigabe', 'LinkedIn ve Facebook · onay bekliyor'), 'mega'); rr(); };
ACT.socialOk = d => { S.social[+d.i].st = 'plan'; toast(T('Freigegeben', 'Onaylandı'), T('Post wird automatisch veröffentlicht', 'Gönderi otomatik yayınlanacak'), 'check'); rr(); };

/* ---------- Einstellungen ---------- */
ACT.setGo = d => { if (S.view !== 'live') S.view = 'admin'; S.admin = 'settings'; S.setTab = d.t; S.akte = null; rr(); };
ACT.stageMove = d => { const i = +d.i, j = i + +d.d; if (j < 0 || j >= S.stages.length) return; [S.stages[i], S.stages[j]] = [S.stages[j], S.stages[i]]; rr(); };
ACT.stageApp = d => { const s = S.stages[+d.i]; s.app = !s.app; rr(); };
ACT.stageAdd = () => { S.stages.splice(S.stages.length - 1, 0, { id: 's' + Date.now(), de: 'Neue Stufe', tr: 'Yeni aşama', app: true }); rr(); };
ACT.qsel = d => { S.qsel = d.k; rr(); };
ACT.qReq = d => { const it = S.qs[S.qsel].items[+d.i]; it.req = !it.req; rr(); };
ACT.qMove = d => { const L = S.qs[S.qsel].items, i = +d.i, j = i + +d.d; if (j < 0 || j >= L.length) return; [L[i], L[j]] = [L[j], L[i]]; rr(); };
ACT.qDel = d => { S.qs[S.qsel].items.splice(+d.i, 1); rr(); };
ACT.qFor = d => { const f = S.qs[S.qsel].for, i = f.indexOf(d.k); i < 0 ? f.push(d.k) : f.splice(i, 1); rr(); };
ACT.qAdd = d => {
  const lbl = { text: ['Neue Frage (Kurztext)', 'Yeni soru (kısa metin)'], long: ['Neue Frage (Freitext)', 'Yeni soru (uzun metin)'], single: ['Neue Auswahlfrage', 'Yeni seçim sorusu'], multi: ['Neue Mehrfachauswahl', 'Yeni çoklu seçim'], yesno: ['Neue Ja/Nein-Frage', 'Yeni evet/hayır sorusu'], scale: ['Wie bewerten Sie … (1–10)?', '… nasıl değerlendirirsiniz (1–10)?'], date: ['Datum angeben', 'Tarih girin'], file: ['Nachweis hochladen', 'Kanıt yükleyin'], video: ['Antwort als Video', 'Video ile cevap'] }[d.ty];
  const it = { id: 'n' + Date.now(), ty: d.ty, req: false, de: lbl[0], tr: lbl[1] };
  if (d.ty === 'single' || d.ty === 'multi') it.opts = ['Option A', 'Option B', 'Option C'];
  S.qs[S.qsel].items.push(it); rr();
  setTimeout(() => { const e = document.getElementById(`qt-${S.qsel}-${it.id}`); if (e) { e.focus(); e.select(); } }, 30);
};
ACT.qPreview = () => { S.view = 'live'; S.appClient = 'c1'; S.appSheet = { type: 'q', q: S.qsel, k: null, ans: {}, preview: true }; history.replaceState(null, '', '#live-sync'); rr(); };
ACT.docListDel = d => { S.docLists[d.k].splice(+d.i, 1); rr(); };
ACT.docListAdd = d => { const e = document.getElementById('dl-' + d.k); const v = e.value.trim(); if (!v) return; S.docLists[d.k].push(v); rr(); };
ACT.tplSel = d => { S.tpl = d.k; rr(); };
ACT.tplVar = d => { const ta = document.getElementById('tpl-body'); const p = ta.selectionStart || ta.value.length; ta.value = ta.value.slice(0, p) + '{' + d.k + '}' + ta.value.slice(p); S.tpls[S.tpl].body = ta.value; rr(); };
ACT.branchAdd = () => { if (S.branches.find(b => b.id === 'ham')) return; S.branches.push({ id: 'ham', name: 'Hamburg', addr: 'Mönckebergstraße 7, 20095 Hamburg', tel: '+49 40 555 0007', head: 'tr', fresh: true }); toast(T('Standort angelegt', 'Şube eklendi'), T('Hamburg ist jetzt auf Website, im MPU-Check und im Filter.', 'Hamburg artık web sitesinde, MPU-Check\'te ve filtrede.'), 'building'); rr(); };

/* ---------- Kanzlei ---------- */
ACT.lawSel = d => { S.lawSel = d.id; rr(); };

/* ---------- App ---------- */
ACT.appClient = d => { S.appClient = d.id; S.appSheet = null; S.appTab = 'start'; S.unreadApp = 1; rr(); };
ACT.appTab = d => { S.appTab = d.t; S.appSheet = null; rr(); };
ACT.taskTab = d => { S.taskTab = d.t; rr(); };
ACT.pushTap = () => { const t = S.push.tab; S.push = null; S.appTab = t || 'start'; rr(); };
ACT.toastApp = d => { S.push = { title: d.t, text: '', id: Date.now() }; const id = S.push.id; setTimeout(() => { if (S.push && S.push.id === id) { S.push = null; renderApp(); } }, 2600); renderApp(); };
ACT.sheet = d => { S.appSheet = { type: d.t, k: d.k || null }; if (d.t === 'q') { const tk = appTasks(cl(S.appClient)).find(x => x.id === d.k); S.appSheet.q = tk.q; S.appSheet.ans = {}; } renderApp(); };
ACT.sheetClose = () => { S.appSheet = null; renderApp(); };
ACT.sheetBg = (d, el, e) => { if (e.target === el) { S.appSheet = null; renderApp(); } };
ACT.taskDone = d => { const t = appTasks(cl(S.appClient)).find(x => x.id === d.k); t.done = true; logAdd(T('Aufgabe erledigt: ', 'Görev tamamlandı: ') + T(t.de, t.tr), cl(S.appClient).name, 'app'); rr(); };
ACT.qa = d => { S.appSheet.ans[d.id] = d.v; renderApp(); };
ACT.qaM = d => { const a = S.appSheet.ans[d.id] = S.appSheet.ans[d.id] || []; const i = a.indexOf(d.v); i < 0 ? a.push(d.v) : a.splice(i, 1); renderApp(); };
ACT.qSubmit = () => {
  const sh = S.appSheet, c = cl(S.appClient), q = S.qs[sh.q];
  if (sh.k) { const t = appTasks(c).find(x => x.id === sh.k); if (t) t.done = true; }
  S.answers.push({ cid: c.id, q: sh.q, k: sh.k, ans: JSON.parse(JSON.stringify(sh.ans)), t: T('heute', 'bugün') + ' ' + nowT() });
  S.appSheet = null;
  logAdd(T('Fragebogen ausgefüllt: ', 'Anket dolduruldu: ') + T(q.de, q.tr), c.name, 'app');
  toast(T('Fragebogen eingegangen', 'Anket geldi'), c.name + ' · ' + T(q.de, q.tr), 'plan');
  S.push = { title: T('Gesendet', 'Gönderildi'), text: T('Danke! Dein Beratungsteam sieht deine Antworten jetzt.', 'Teşekkürler! Danışman ekibin cevaplarını şimdi görüyor.'), id: Date.now() };
  const id = S.push.id; setTimeout(() => { if (S.push && S.push.id === id) { S.push = null; renderApp(); } }, 3000);
  rr();
};
ACT.sigClear = () => { const cv = document.getElementById('sigpad'); cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); document.getElementById('sigok').disabled = true; };
ACT.sigOk = () => {
  const c = cl(S.appClient); c.vm = 'signed'; c.flash = true;
  const t = appTasks(c).find(x => x.sig); if (t) t.done = true;
  S.appSheet = null; logAdd(T('Vollmacht digital unterschrieben', 'Vekâletname dijital imzalandı'), c.name, 'app');
  toast(T('Vollmacht unterschrieben', 'Vekâletname imzalandı'), c.name + ' · ' + T('Akteneinsicht kann angefordert werden', 'Dosya talep edilebilir'), 'pen');
  S.push = { title: T('Vollmacht gespeichert', 'Vekâletname kaydedildi'), text: T('Wir fordern jetzt deine Akte an.', 'Şimdi dosyanı talep ediyoruz.'), id: Date.now() };
  const id = S.push.id; setTimeout(() => { if (S.push && S.push.id === id) { S.push = null; renderApp(); } }, 3000);
  rr();
};
function uploadDoc(name, size) {
  const c = cl(S.appClient), sh = S.appSheet;
  let d = sh && sh.k && S.docs.find(x => x.id === sh.k);
  if (d) { d.file = name; d.size = size; d.date = '11.01.2027'; d.st = 'review'; d.src = 'app'; d.fresh = true; }
  else { d = { id: 'd' + Date.now(), cid: c.id, de: T('Neues Dokument', 'Yeni belge'), tr: 'Yeni belge', file: name, size, date: '11.01.2027', st: 'review', law: false, src: 'app', fresh: true }; S.docs.push(d); }
  S.appSheet = null; S.unreadAdmin++;
  logAdd(T('Dokument über die App hochgeladen: ', 'Uygulamadan belge yüklendi: ') + name, c.name, 'app');
  toast(T('Neues Dokument zur Prüfung', 'İncelenecek yeni belge'), c.name + ' · ' + name, 'upload');
  rr();
}
ACT.upDemo = () => { const sh = S.appSheet, d = sh.k && S.docs.find(x => x.id === sh.k); uploadDoc(d ? (d.de.split(' ')[0] + '_' + cl(S.appClient).name.split(' ')[1] + '.pdf').replace(/[^\wÄÖÜäöüß_.-]/g, '') : 'Foto_' + nowT().replace(':', '') + '.jpg', d ? '0,9 MB' : '2,3 MB'); };
ACT.slot = d => { S.appSheet.slot = +d.i; renderApp(); };
ACT.slotMode = d => { S.appSheet.mode = d.v; renderApp(); };
ACT.apptReq = () => {
  const slots = [['2027-01-19', '10:00'], ['2027-01-19', '14:00'], ['2027-01-20', '09:00'], ['2027-01-21', '11:00'], ['2027-01-21', '16:00'], ['2027-01-22', '10:00']];
  const s = slots[S.appSheet.slot], c = cl(S.appClient);
  S.appts.push({ id: 'e' + Date.now(), cid: [c.id], staff: c.staff, d: s[0], t: s[1], dur: 1, k: 'einzel', mode: S.appSheet.mode || 'online', st: 'req', de: 'Einzelberatung (Anfrage)', tr: 'Bireysel görüşme (talep)', fresh: true });
  S.appSheet = null; logAdd(T('Terminanfrage über die App', 'Uygulamadan randevu talebi'), c.name, 'app');
  toast(T('Neue Terminanfrage', 'Yeni randevu talebi'), c.name + ' · ' + dfmt(s[0], true) + ' ' + s[1], 'cal'); rr();
};
ACT.apptCancel = d => {
  const a = S.appts.find(x => x.id === d.k), c = cl(S.appClient);
  S.appts = S.appts.filter(x => x !== a);
  const late = a.d <= '2027-01-12';
  if (late) S.invoices.unshift({ no: 'RE-2027-00' + (20 + S.invoices.length), cid: c.id, de: 'Stornogebühr ' + dfmt(a.d), amt: S.cancel.fee, date: '11.01.2027', due: '25.01.2027', st: 'open' });
  S.appSheet = null; logAdd(T('Termin über die App abgesagt', 'Randevu uygulamadan iptal edildi') + (late ? ' · ' + T('Gebühr berechnet', 'ücret hesaplandı') : ''), c.name, 'app');
  toast(T('Termin abgesagt', 'Randevu iptal edildi'), c.name + ' · ' + (late ? eur(S.cancel.fee) + ' ' + T('Gebühr', 'ücret') : T('kostenfrei', 'ücretsiz')), 'cal'); rr();
};
ACT.sendApp = () => {
  const i = document.getElementById('app-msg'); const x = i.value.trim(); if (!x) return; const c = cl(S.appClient);
  (S.msgs[c.id] = S.msgs[c.id] || []).push({ f: 'c', x, t: nowT() }); S.unreadAdmin++;
  logAdd(T('Neue Nachricht über die App', 'Uygulamadan yeni mesaj'), c.name, 'app');
  toast(T('Neue Nachricht', 'Yeni mesaj'), c.name + ': ' + x, 'chat'); S.chatSel = c.id; rr();
  const n = document.getElementById('app-msg'); if (n) n.focus();
};

/* ---------- Eingaben ---------- */
IN.branch = e => { S.branch = e.value; rr(); };
IN.q = e => { S.q = e.value; renderAdmin(); const n = document.getElementById('csearch'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); };
IN.stageName = e => { const s = S.stages[+e.dataset.i]; s[S.lang] = e.value; };
IN.qText = e => { const it = S.qs[S.qsel].items[+e.dataset.i]; it[S.lang] = e.value; };
IN.qaT = e => { S.appSheet.ans[e.dataset.id] = e.value; const req = S.qs[S.appSheet.q].items.filter(it => it.req && (!it.cond || S.appSheet.ans[it.cond.q] === it.cond.v)); const ok = req.every(it => S.appSheet.ans[it.id] && (!Array.isArray(S.appSheet.ans[it.id]) || S.appSheet.ans[it.id].length)); const b = document.querySelector('[data-act="qSubmit"]'); if (b) { b.disabled = !ok; b.style.opacity = ok ? '' : '.45'; } };
IN.pkgPrice = e => { S.pkgs[+e.dataset.i].price = +e.value || 0; };
IN.pkgS = e => { S.pkgs[+e.dataset.i].s = +e.value || 0; };
IN.pkgI = e => { S.pkgs[+e.dataset.i].inst = Math.max(1, +e.value || 1); };
IN.cancelH = e => { S.cancel.h = +e.value || 0; };
IN.cancelF = e => { S.cancel.fee = +e.value || 0; };
IN.tplBody = e => { S.tpls[S.tpl].body = e.value; const c = cl('c1'); const p = document.getElementById('tpl-prev'); if (p) { const tmp = document.createElement('div'); tmp.innerHTML = SET.tpl(); p.innerHTML = tmp.querySelector('#tpl-prev').innerHTML; } };
IN.npT = () => { const t = document.getElementById('np-t'), e = document.getElementById('np-e'); document.getElementById('np-gt').textContent = t.value; document.getElementById('np-ge').textContent = e.value; };
IN.npL = e => { e.parentElement.classList.toggle('gold', e.checked); };
IN.upFile = e => { const f = e.files && e.files[0]; if (!f) return; uploadDoc(f.name, (f.size / 1048576).toFixed(1).replace('.', ',') + ' MB'); };

/* ---------- Ereignisse ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || el.tagName === 'FORM') return;
  if (el.dataset.act === 'sheetBg' && e.target.closest('[data-stop]')) return;
  const f = ACT[el.dataset.act];
  if (f) { e.preventDefault(); f(el.dataset, el, e); }
});
document.addEventListener('submit', e => { const f = ACT[e.target.dataset.act]; if (f) { e.preventDefault(); f(e.target.dataset, e.target, e); } });
document.addEventListener('input', e => { const f = IN[e.target.dataset.in]; if (f && e.target.type !== 'file' && e.target.tagName !== 'SELECT') f(e.target); });
document.addEventListener('change', e => { const f = IN[e.target.dataset.in]; if (f && (e.target.type === 'file' || e.target.tagName === 'SELECT' || e.target.type === 'checkbox')) f(e.target); });
document.getElementById('modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (document.getElementById('modal').classList.contains('on')) closeModal(); else if (S.appSheet) { S.appSheet = null; renderApp(); } } });

function fromHash() { const h = location.hash.slice(1); const v = Object.keys(HASH).find(k => HASH[k] === h); return v || 'live'; }
window.addEventListener('hashchange', () => { S.view = fromHash(); rr(); });
S = seed();
S.view = fromHash();
rr();
}
