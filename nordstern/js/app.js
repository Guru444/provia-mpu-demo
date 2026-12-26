/* Klienten-App (iOS / Android, Flutter) – Vorschau im Handyrahmen */
function appTasks(c) { return S.tasks[c.id] || []; }
function nextAppt(c) { return S.appts.filter(a => a.cid.includes(c.id) && a.d >= TODAY).sort((a, b) => (a.d + a.t).localeCompare(b.d + b.t))[0]; }
function calledTest(c) { if (!c.abst) return null; return S.abst[c.abst].tests.find(t => t.st === 'called'); }

function renderApp() {
  const side = document.getElementById('appside');
  const scrOld = side.querySelector('.acont');
  const top = scrOld ? scrOld.scrollTop : 0;
  const keepTop = side.dataset.tab === S.appTab + S.appClient;
  const c = cl(S.appClient);
  const tabs = [['start', 'home', T('Start', 'Ana')], ['plan', 'plan', T('Plan', 'Plan')], ['termine', 'clock', T('Termine', 'Randevu')], ['dateien', 'files', T('Dateien', 'Dosyalar')], ['chat', 'chat', T('Chat', 'Sohbet')]];
  const reqDocs = S.docs.filter(d => d.cid === c.id && d.st === 'req').length;
  const M = S.msgs[c.id] || [];
  const unread = S.unreadApp && M.length && M[M.length - 1].f === 's' ? 1 : 0;
  const badge = { dateien: reqDocs, chat: unread };
  side.innerHTML = `
  <div class="appinfo">
    <div class="eyebrow">${T('Persönlich. Strukturiert. Digital.', 'Kişisel. Düzenli. Dijital.')}</div>
    <h2>${T('Die MPU', 'MPU')}<em>${T('Nordstern App.', 'Nordstern App.')}</em></h2>
    <p>${T('Native App für iPhone und Android, gebaut mit Flutter. Alles, was der Klient tut, erscheint sofort im Verwaltungsportal – und umgekehrt.', 'Flutter ile geliştirilmiş, iPhone ve Android için yerel uygulama. Danışanın yaptığı her şey anında yönetim paneline düşer, tersi de geçerli.')}</p>
    <ul class="ticks">${[['Fahrplan & Aufgaben mit Fragebögen', 'Yol haritası ve anketli görevler'], ['Termine anfragen, absagen, Videoraum', 'Randevu talebi, iptal, video odası'], ['Unterlagen per Foto oder PDF hochladen', 'Belgeleri fotoğraf veya PDF olarak yükleme'], ['Vollmacht digital unterschreiben', 'Vekâleti dijital imzalama'], ['Push bei Freigabe, Termin & Einbestellung', 'Onay, randevu ve çağrıda bildirim'], ['Anmeldung mit Face ID / Fingerabdruck', 'Face ID / parmak iziyle giriş']].map(x => `<li>${ic('check', 'sm')}<span>${T(x[0], x[1])}</span></li>`).join('')}</ul>
    ${vids().filter(p => p.placement === 'app').map(p => videoThumb(p, 'side')).join('')}
    <div class="who-sel"><label>${T('Angemeldeter Klient (Demo)', 'Giriş yapan danışan (demo)')}</label><div class="seg">${['c1', 'c2'].map(id => `<button class="${S.appClient === id ? 'on' : ''}" data-act="appClient" data-id="${id}">${cl(id).name}</button>`).join('')}</div></div>
    <div class="stores"><span class="store">${ic('phone')}<span><small>${T('Laden im', 'İndir')}</small><b>App Store</b></span></span><span class="store">${ic('play')}<span><small>${T('Jetzt bei', 'Şimdi')}</small><b>Google Play</b></span></span></div>
  </div>
  <div class="phone"><div class="island"></div><div class="scr">
    <div class="sbar"><span>9:41</span><span class="r">${ic('signal', 'sm')}${ic('wifi', 'sm')}${ic('battery', 'sm')}</span></div>
    ${S.push ? `<button class="push" data-act="pushTap"><span class="pi">${logo(26, true)}</span><span style="flex:1;text-align:left"><b>MPU Nordstern <small>${T('jetzt', 'şimdi')}</small></b><span style="font-weight:600">${esc(S.push.title)}</span><span>${esc(S.push.text)}</span></span></button>` : ''}
    <div class="ahd"><div class="lg">${logo(30)}<div><b>MPU <span>NORDSTERN</span></b><small>${T('MPU-Institut für Verhaltenskompetenz', 'Davranış yetkinliği MPU enstitüsü')}</small></div></div><div style="display:flex;gap:4px;align-items:center"><button class="bell" data-act="appTab" data-t="chat" aria-label="${T('Mitteilungen', 'Bildirimler')}">${ic('bell')}${S.bellApp ? '<i></i>' : ''}</button><span class="av g" style="width:32px;height:32px">${c.name[0]}</span></div></div>
    <div class="acont">${APP[S.appTab](c)}</div>
    ${S.appTab === 'chat' ? `<form class="acompose" data-act="sendApp"><input id="app-msg" placeholder="${T('Nachricht schreiben …', 'Mesaj yaz …')}" autocomplete="off"><button type="submit" aria-label="${T('Senden', 'Gönder')}">${ic('send', 'sm')}</button></form>` : ''}
    <nav class="tabbar">${tabs.map(t => `<button class="${S.appTab === t[0] ? 'on' : ''}" data-act="appTab" data-t="${t[0]}">${ic(t[1])}${t[2]}${badge[t[0]] ? `<span class="ct">${badge[t[0]]}</span>` : ''}</button>`).join('')}</nav>
    ${S.appSheet ? sheet(c) : ''}
  </div></div>`;
  const ac = side.querySelector('.acont');
  if (S.appTab === 'chat') ac.scrollTop = ac.scrollHeight; else if (keepTop) ac.scrollTop = top;
  side.dataset.tab = S.appTab + S.appClient;
  if (S.appSheet && S.appSheet.type === 'sig') bindPad();
}

const APP = {};
APP.start = c => {
  const tk = appTasks(c), done = tk.filter(t => t.done).length, p = tk.length ? Math.round(done / tk.length * 100) : 0;
  const nt = tk.find(t => !t.done && t.q), na = nextAppt(c), ct = calledTest(c);
  const ab = c.abst && S.abst[c.abst];
  const nextHair = ab && ab.tests.find(t => t.st === 'plan');
  return `<h1>${T('Hallo', 'Merhaba')}, ${c.name.split(' ')[0]}!</h1><p class="s">${T('Dein persönlicher MPU-Bereich', 'Kişisel MPU alanın')}</p>
  <button class="fcard" data-act="appTab" data-t="plan" style="width:100%;text-align:left">${ic('sparkle', 'st')}<small>${T('Dein MPU-Fahrplan', 'MPU yol haritan')}</small><h2>${T('Schritt für Schritt zum Neustart.', 'Adım adım yeni başlangıca.')}</h2><div class="bar"><i style="width:${p}%"></i></div><div class="pp"><span>${done} ${T('von', '/')} ${tk.length} ${T('Aufgaben erledigt', 'görev tamamlandı')}</span><b>${p} %</b></div></button>
  ${ct ? `<button class="acard warn" style="margin-top:12px;background:var(--badsoft);border-color:#efc9c3" data-act="toastApp" data-t="${T('Labor-Adresse geöffnet', 'Laboratuvar adresi açıldı')}"><span class="ai" style="background:var(--bad)">${ic('flask', 'sm')}</span><span class="tx"><b>${T('Urinscreening: heute bis 18:00', 'İdrar testi: bugün 18:00\'e kadar')}</b><small>${ab.lab} · ${T('bitte Ausweis mitbringen', 'kimliğini getir')}</small></span>${ic('chev', 'sm')}</button>` : ''}
  ${c.vm !== 'signed' ? `<button class="acard warn" style="margin-top:12px" data-act="sheet" data-t="sig"><span class="ai">${ic('pen', 'sm')}</span><span class="tx"><b>${T('Vollmacht jetzt digital unterschreiben', 'Vekâleti şimdi dijital imzala')}</b><small>${T('Erforderlich für die Akteneinsicht', 'Dosya talebi için gerekli')}</small></span>${ic('chev', 'sm')}</button>` : ''}
  <h3>${T('Dein nächster Schritt', 'Sıradaki adımın')}</h3>
  ${nt ? `<button class="acard" data-act="sheet" data-t="q" data-k="${nt.id}"><span class="ai">${ic('plan', 'sm')}</span><span class="tx"><b>${T(nt.de, nt.tr)}</b><small>${T('Aufgabe · offen', 'Görev · açık')} · ${S.qs[nt.q].items.length} ${T('Fragen', 'soru')}</small></span>${ic('chev', 'sm')}</button>` : ''}
  ${na ? `<button class="acard" data-act="appTab" data-t="termine"><span class="ai">${ic('clock', 'sm')}</span><span class="tx"><b>${T(na.de, na.tr)}</b><small>${dfmt(na.d, true)} · ${na.t} ${T('Uhr', '')}${na.st === 'req' ? ' · ' + T('angefragt', 'talep edildi') : ''}</small></span>${ic('chev', 'sm')}</button>` : ''}
  ${ab ? `<h3>${T('Abstinenz', 'Abstinans')}</h3><div class="acard" style="display:block"><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:8px"><b>${T(ab.de, ab.tr)}</b><b style="color:var(--gold2)">${ab.done}/${ab.months}</b></div><div class="bar"><i style="width:${ab.done / ab.months * 100}%"></i></div><small class="muted" style="display:block;margin-top:8px;font-size:12px">${nextHair ? T('Nächste Haaranalyse', 'Sonraki saç analizi') + ': ' + nextHair.date + ' · ' + T('Erinnerung 7 Tage vorher', '7 gün önce hatırlatma') : T('Urinscreenings werden unangekündigt einbestellt.', 'İdrar testleri habersiz çağrılır.')}</small></div>${S.posts.filter(p => p.pub && p.media && p.placement === 'abst').map(p => `<button class="acard" data-act="video" data-id="${esc(p.id)}"><span class="ai">${ic('play', 'sm')}</span><span class="tx"><b>${esc(T(p.de, p.tr || p.de))}</b><small>${T('Erklärvideo', 'Bilgilendirme videosu')} · ${esc(p.duration)}</small></span>${ic('chev', 'sm')}</button>`).join('')}` : ''}
  ${vids(c).length ? `<h3>${T('Videos für dich', 'Senin için videolar')}</h3><div class="vstrip">${vids(c).map(p => videoThumb(p, 'mini')).join('')}</div>` : ''}
  <h3>${T('Mein Bereich', 'Alanım')}</h3>
  <div class="agrid"><button data-act="appTab" data-t="dateien">${ic('files')}${T('Dokumente', 'Belgeler')}${S.docs.filter(d => d.cid === c.id && d.st === 'req').length ? `<span class="ct">${S.docs.filter(d => d.cid === c.id && d.st === 'req').length}</span>` : ''}</button><button data-act="appTab" data-t="chat">${ic('chat')}${T('Nachrichten', 'Mesajlar')}</button><button data-act="appTab" data-t="termine">${ic('cal')}${T('Termine', 'Randevular')}</button><button data-act="sheet" data-t="pkg">${ic('receipt')}${T('Paket & Zahlungen', 'Paket ve ödemeler')}</button></div>`;
};
APP.plan = c => {
  const tk = appTasks(c), done = tk.filter(t => t.done).length;
  const vis = S.stages.map((s, i) => ({ s, i })).filter(x => x.s.app);
  const curI = (vis.find(x => x.i >= c.stage) || vis[vis.length - 1]).i;
  const L = tk.filter(t => S.taskTab === 'open' ? !t.done : t.done);
  return `<h1>${T('Mein Fahrplan', 'Yol haritam')}</h1><p class="s">${T('Deine Vorbereitung im Überblick', 'Hazırlığına genel bakış')}</p>
  <div class="pbox"><div class="top"><span>${T('Vorbereitung', 'Hazırlık')}</span><b>${done} / ${tk.length}</b></div><div class="bar"><i style="width:${tk.length ? done / tk.length * 100 : 0}%"></i></div><small class="muted" style="font-size:11.5px">${T('Aufgabenfortschritt', 'Görev ilerlemesi')}</small></div>
  <ul class="tl" style="margin-top:14px">${vis.map(x => `<li class="${x.i < curI ? 'done' : x.i === curI ? 'cur' : ''}"><span class="c">${x.i < curI ? ic('check', 'sm') : x.i === curI ? '●' : '○'}</span><div class="tx" ${x.i === curI ? 'style="background:var(--goldsoft);border-radius:9px;padding:6px 10px;margin:-6px 0 0 -4px;flex:1"' : ''}><b>${T(x.s.de, x.s.tr)}</b><small>${x.i < curI ? T('Abgeschlossen', 'Tamamlandı') : x.i === curI ? T('Aktueller Schritt', 'Mevcut adım') : T('Geplant', 'Planlandı')}</small></div></li>`).join('')}</ul>
  <h3>${T('Meine Aufgaben', 'Görevlerim')}</h3>
  <div class="seg" style="margin-bottom:10px"><button class="${S.taskTab === 'open' ? 'on' : ''}" data-act="taskTab" data-t="open">${T('Offen', 'Açık')} (${tk.length - done})</button><button class="${S.taskTab === 'done' ? 'on' : ''}" data-act="taskTab" data-t="done">${T('Erledigt', 'Tamamlandı')} (${done})</button></div>
  ${L.map(t => `<button class="acard ${t.done ? 'done' : ''}" ${t.done ? '' : t.q ? `data-act="sheet" data-t="q" data-k="${t.id}"` : t.sig ? 'data-act="sheet" data-t="sig"' : `data-act="taskDone" data-k="${t.id}"`}><span class="ai">${ic(t.done ? 'check' : t.q ? 'plan' : t.sig ? 'pen' : 'clock', 'sm')}</span><span class="tx"><b>${T(t.de, t.tr)}</b><small>${t.done ? T('Erledigt', 'Tamamlandı') : t.q ? T('Fragebogen', 'Anket') + ' · ' + S.qs[t.q].items.length + ' ' + T('Fragen', 'soru') : t.sig ? T('Digitale Unterschrift', 'Dijital imza') : T('Tippen zum Abhaken', 'İşaretlemek için dokun')}</small></span>${t.done ? '' : ic('chev', 'sm')}</button>`).join('') || `<p class="s">${T('Keine Aufgaben.', 'Görev yok.')}</p>`}`;
};
APP.termine = c => {
  const A = S.appts.filter(a => a.cid.includes(c.id)).sort((a, b) => (a.d + a.t).localeCompare(b.d + b.t));
  const na = nextAppt(c), days = A.map(a => +a.d.slice(8));
  const sel = na ? +na.d.slice(8) : 0;
  const cells = []; for (let i = 0; i < 4; i++) cells.push(`<span class="o">${28 + i}</span>`);
  for (let d = 1; d <= 31; d++) cells.push(`<span class="${d === sel ? 'sel' : ''} ${days.includes(d) ? 'has' : ''} ${d === 11 ? 'td' : ''}">${d}</span>`);
  return `<h1>${T('Meine Termine', 'Randevularım')}</h1><p class="s">${T('Januar 2027', 'Ocak 2027')}</p>
  <div class="mcal"><div class="mh"><span>${T('Januar', 'Ocak')} 2027</span><span class="muted">${ic('chevl', 'sm')} ${ic('chev', 'sm')}</span></div><div class="g">${WD().map(w => `<span class="wd">${w}</span>`).join('')}${cells.join('')}</div></div>
  <h3>${T('Nächster Termin', 'Sıradaki randevu')}</h3>
  ${na ? `<div class="ntermin"><div class="dt"><b>${+na.d.slice(8)}</b><small>${MON()[+na.d.slice(5, 7) - 1].toUpperCase()}</small></div><div class="tx" style="flex:1"><b>${T(na.de, na.tr)}</b><small>${dfmt(na.d, true)} · ${na.t} ${T('Uhr', '')}</small><span class="chip ${na.st === 'req' ? 'warn' : 'ok'}" style="margin-top:6px">${na.st === 'req' ? T('Angefragt', 'Talep edildi') : na.mode === 'online' ? T('Online-Termin', 'Online randevu') : T('Vor Ort', 'Yüz yüze')}</span></div></div>
  ${na.mode === 'online' && na.st !== 'req' ? `<button class="abtn navy" data-act="toastApp" data-t="${T('Videoraum öffnet 15 Min. vor Beginn', 'Video odası başlamadan 15 dk önce açılır')}">${ic('video', 'sm')} ${T('Videoraum öffnen', 'Video odasını aç')}</button>` : ''}
  <button class="abtn out" data-act="sheet" data-t="cancel" data-k="${na.id}">${T('Termin absagen', 'Randevuyu iptal et')}</button>` : `<p class="s">—</p>`}
  <h3>${T('Weitere Termine', 'Diğer randevular')}</h3>
  ${A.filter(a => a !== na).map(a => `<div class="acard"><span class="ai">${ic('clock', 'sm')}</span><span class="tx"><b>${T(a.de, a.tr)}</b><small>${dfmt(a.d, true)} · ${a.t}${a.d < TODAY ? ' · ' + T('vergangen', 'geçti') : ''}</small></span></div>`).join('')}
  <button class="abtn" data-act="sheet" data-t="appt">${ic('plus', 'sm')} ${T('Termin anfragen', 'Randevu talep et')}</button>`;
};
APP.dateien = c => {
  const R = S.docs.filter(d => d.cid === c.id && d.st === 'req'), U = S.docs.filter(d => d.cid === c.id && d.st !== 'req');
  return `<h1>${T('Meine Dokumente', 'Belgelerim')}</h1><p class="s">${T('Unterlagen zentral im Überblick', 'Belgeler tek yerde')}</p>
  <button class="adrop" data-act="sheet" data-t="upload">${ic('plus')}<b>${T('Dokument hinzufügen', 'Belge ekle')}</b><small>${T('Datei oder Foto · PDF, JPG, PNG, HEIC', 'Dosya veya fotoğraf · PDF, JPG, PNG, HEIC')}</small></button>
  ${R.length ? `<h3>${T('Angeforderte Unterlagen', 'İstenen belgeler')}</h3>${R.map(d => `<button class="acard" data-act="sheet" data-t="upload" data-k="${d.id}"><span class="ai">${ic('file', 'sm')}</span><span class="tx"><b>${T(d.de, d.tr)}</b><small>${T('Noch offen · tippen zum Hochladen', 'Açık · yüklemek için dokun')}</small></span><span class="chip warn">${T('Offen', 'Açık')}</span></button>`).join('')}` : ''}
  <h3>${T('Meine Dateien', 'Dosyalarım')}</h3>
  ${U.map(d => { const s = docSt(d.st); return `<div class="acard ${d.fresh ? 'fl' : ''}"><span class="ai">${ic('file', 'sm')}</span><span class="tx"><b>${esc(d.file || T(d.de, d.tr))}</b><small>${T(d.de, d.tr)} · ${d.size}</small></span><span class="chip ${s[0]}">${s[1]}</span></div>`; }).join('')}
  <h3>${T('Von deinem Beratungsteam', 'Danışman ekibinden')}</h3>
  ${[['MPU-Fahrplan.pdf', '2 Seiten'], ['Checkliste_Gespraech.pdf', '1 Seite']].map(f => `<div class="acard"><span class="ai">${ic('download', 'sm')}</span><span class="tx"><b>${f[0]}</b><small>${f[1]} · ${T('Beispiel', 'Örnek')}</small></span><span class="chip ok">${T('Freigegeben', 'Paylaşıldı')}</span></div>`).join('')}`;
};
APP.chat = c => {
  const M = S.msgs[c.id] || [];
  S.unreadApp = 0; S.bellApp = 0;
  const s = st(c.staff);
  return `<h1>${T('Nachrichten', 'Mesajlar')}</h1><p class="s">${T('Dein MPU Nordstern Beratungsteam', 'MPU Nordstern danışman ekibin')}</p>
  <div class="acard"><span class="ai" style="background:var(--navy);color:var(--gold3)">${ic('sparkle', 'sm')}</span><span class="tx"><b>${s.name}</b><small>${T(s.de, s.tr)} · ${T('antwortet meist in 2 Std.', 'genelde 2 saatte cevaplar')}</small></span></div>
  <div class="btime" style="text-align:center;margin:10px 0">${T('Heute', 'Bugün')}</div>
  ${M.map(m => `<div class="bub ${m.f === 'c' ? 'me' : ''}">${esc(m.x)}</div><div class="btime ${m.f === 'c' ? 'me' : ''}">${m.t}</div>`).join('')}`;
};

/* ---------- Sheets ---------- */
function sheet(c) {
  const sh = S.appSheet;
  const wrap = h => `<div class="sheet" data-act="sheetBg"><div class="sb" data-stop="1"><div class="grab"></div>${h}</div></div>`;
  if (sh.type === 'sig') return wrap(`<h2>${T('Vollmacht zur Akteneinsicht', 'Dosya inceleme vekâletnamesi')}</h2><p class="s" style="font-size:12.5px;color:var(--mute);line-height:1.5">${T('Ich bevollmächtige MPU Nordstern, bei der', 'MPU Nordstern\'i')} ${S.auths[c.auth].name} ${T('Einsicht in meine Fahrerlaubnisakte zu nehmen und Kopien anzufordern.', 'nezdindeki ehliyet dosyamı incelemek ve kopya talep etmek üzere yetkilendiriyorum.')}</p>
    <div style="font-size:12px;background:var(--paper);border-radius:10px;padding:10px;margin:10px 0;line-height:1.6">${esc(c.name)} · ${T('geb.', 'doğ.')} ${c.born}<br>${T('Aktenzeichen', 'Dosya no')}: ${c.no}</div>
    <label class="l">${T('Hier mit dem Finger unterschreiben', 'Parmağınla buraya imzala')}</label><canvas class="sigpad" id="sigpad" width="640" height="300"></canvas>
    <div style="display:flex;gap:8px;margin-top:4px"><button class="abtn out" style="flex:1" data-act="sigClear">${T('Löschen', 'Temizle')}</button><button class="abtn" style="flex:2" id="sigok" data-act="sigOk" disabled>${ic('check', 'sm')} ${T('Unterschreiben', 'İmzala')}</button></div>
    <p style="font-size:11px;color:var(--mute);margin:10px 0 0">${T('Einfache elektronische Signatur mit Zeitstempel und Geräte-ID.', 'Zaman damgası ve cihaz kimliğiyle basit elektronik imza.')}</p>`);
  if (sh.type === 'q') {
    const q = S.qs[sh.q], A = sh.ans;
    const vis = q.items.filter(it => !it.cond || A[it.cond.q] === it.cond.v);
    const field = it => {
      const v = A[it.id];
      const lab = `<span class="ql">${esc(T(it.de, it.tr))} ${it.req ? '<i>*</i>' : ''}</span>`;
      if (it.ty === 'single' || it.ty === 'yesno') { const o = it.ty === 'yesno' ? ['Ja', 'Nein'] : it.opts; return lab + o.map(x => `<button class="opt ${v === x ? 'on' : ''}" style="margin-top:6px;min-height:44px;padding:10px 12px;font-size:13.5px" data-act="qa" data-id="${it.id}" data-v="${esc(x)}"><span class="rd"></span>${it.ty === 'yesno' ? (x === 'Ja' ? T('Ja', 'Evet') : T('Nein', 'Hayır')) : esc(x)}</button>`).join(''); }
      if (it.ty === 'multi') return lab + `<div style="display:flex;flex-wrap:wrap;gap:6px">${it.opts.map(x => `<button class="chip ${(v || []).includes(x) ? 'gold' : ''}" style="min-height:34px;padding:6px 12px;font-size:13px" data-act="qaM" data-id="${it.id}" data-v="${esc(x)}">${(v || []).includes(x) ? ic('check', 'sm') : ''}${esc(x)}</button>`).join('')}</div>`;
      if (it.ty === 'scale') return lab + `<div class="scale">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<button class="${v === String(n) ? 'on' : ''}" data-act="qa" data-id="${it.id}" data-v="${n}">${n}</button>`).join('')}</div>`;
      if (it.ty === 'long') return lab + `<textarea class="f" id="qa-${it.id}" data-in="qaT" data-id="${it.id}" style="min-height:80px">${esc(v || '')}</textarea>`;
      if (it.ty === 'text') return lab + `<input class="f" id="qa-${it.id}" data-in="qaT" data-id="${it.id}" value="${esc(v || '')}">`;
      if (it.ty === 'date') return lab + `<input class="f" type="date" id="qa-${it.id}" data-in="qaT" data-id="${it.id}" value="${esc(v || '')}">`;
      if (it.ty === 'video') return lab + `<button class="vid ${v ? 'ok' : ''}" style="width:100%" data-act="qa" data-id="${it.id}" data-v="video_0412.mp4 (0:42)">${ic(v ? 'check' : 'video')} ${v ? esc(v) : T('Video aufnehmen oder auswählen (max. 3 Min.)', 'Video çek veya seç (en fazla 3 dk)')}</button>`;
      if (it.ty === 'file') return lab + `<button class="vid ${v ? 'ok' : ''}" style="width:100%" data-act="qa" data-id="${it.id}" data-v="Bescheinigung_SHG.pdf">${ic(v ? 'check' : 'upload')} ${v ? esc(v) : T('Datei oder Foto hinzufügen', 'Dosya veya fotoğraf ekle')}</button>`;
      return '';
    };
    const req = vis.filter(it => it.req), ok = req.every(it => A[it.id] && (!Array.isArray(A[it.id]) || A[it.id].length));
    return wrap(`<div style="display:flex;justify-content:space-between;align-items:center"><h2>${esc(T(q.de, q.tr))}</h2><button class="xbtn" data-act="sheetClose" aria-label="x">${ic('x', 'sm')}</button></div><p class="s" style="font-size:12.5px;color:var(--mute);margin:0 0 14px">${vis.length} ${T('Fragen', 'soru')} · ${T('Antworten gehen direkt an dein Beratungsteam', 'Cevaplar doğrudan danışman ekibine gider')}${sh.preview ? ' · ' + T('Vorschau', 'Önizleme') : ''}</p>
    ${vis.map(it => `<div class="qa">${field(it)}</div>`).join('')}
    <button class="abtn" data-act="qSubmit" ${ok ? '' : 'disabled style="opacity:.45"'}>${ic('send', 'sm')} ${T('Antworten senden', 'Cevapları gönder')}</button>`);
  }
  if (sh.type === 'upload') {
    const d = sh.k && S.docs.find(x => x.id === sh.k);
    return wrap(`<h2>${d ? T(d.de, d.tr) : T('Dokument hinzufügen', 'Belge ekle')}</h2><p class="s" style="font-size:12.5px;color:var(--mute)">${T('Das Dokument geht verschlüsselt an dein Beratungsteam und wird geprüft.', 'Belge şifreli olarak danışman ekibine gider ve incelenir.')}</p>
    <label class="acard" style="cursor:pointer"><span class="ai">${ic('image', 'sm')}</span><span class="tx"><b>${T('Foto oder Datei auswählen', 'Fotoğraf veya dosya seç')}</b><small>${T('Vom Gerät', 'Cihazdan')}</small></span><input type="file" id="upfile" data-in="upFile" accept=".pdf,.jpg,.jpeg,.png,.heic" style="display:none"></label>
    <button class="acard" data-act="upDemo"><span class="ai">${ic('zap', 'sm')}</span><span class="tx"><b>${T('Beispieldatei verwenden', 'Örnek dosya kullan')}</b><small>${T('Für die Präsentation', 'Sunum için')}</small></span></button>
    <button class="abtn out" data-act="sheetClose">${T('Abbrechen', 'Vazgeç')}</button>`);
  }
  if (sh.type === 'appt') {
    const slots = [['2027-01-19', '10:00'], ['2027-01-19', '14:00'], ['2027-01-20', '09:00'], ['2027-01-21', '11:00'], ['2027-01-21', '16:00'], ['2027-01-22', '10:00']];
    return wrap(`<h2>${T('Termin anfragen', 'Randevu talep et')}</h2><p class="s" style="font-size:12.5px;color:var(--mute)">${T('Freie Zeiten bei', 'Müsait saatler:')} ${st(c.staff).name}</p>
    <div class="seg" style="margin:6px 0 12px"><button class="${sh.mode !== 'vorort' ? 'on' : ''}" data-act="slotMode" data-v="online">${T('Online', 'Online')}</button><button class="${sh.mode === 'vorort' ? 'on' : ''}" data-act="slotMode" data-v="vorort">${T('Vor Ort', 'Yüz yüze')} · ${brn(c.br)}</button></div>
    <div class="slots">${slots.map((s, i) => `<button class="slot ${sh.slot === i ? 'on' : ''}" data-act="slot" data-i="${i}">${dfmt(s[0], true).split(',')[0]} ${dfmt(s[0])}<br>${s[1]}</button>`).join('')}</div>
    <button class="abtn" data-act="apptReq" ${sh.slot == null ? 'disabled style="opacity:.45"' : ''}>${T('Anfrage senden', 'Talebi gönder')}</button>`);
  }
  if (sh.type === 'cancel') {
    const a = S.appts.find(x => x.id === sh.k);
    const late = a && a.d <= '2027-01-12';
    return wrap(`<h2>${T('Termin absagen?', 'Randevu iptal edilsin mi?')}</h2><p style="font-size:13.5px">${a ? `<b>${T(a.de, a.tr)}</b><br>${dfmt(a.d, true)} · ${a.t}` : ''}</p><div class="pbox" style="font-size:13px">${late ? T(`Weniger als ${S.cancel.h} Std. vorher: Stornogebühr ${eur(S.cancel.fee)}.`, `${S.cancel.h} saatten az kaldı: iptal ücreti ${eur(S.cancel.fee)}.`) : T(`Mehr als ${S.cancel.h} Std. vorher: kostenfrei, die Sitzung bleibt in deinem Paket.`, `${S.cancel.h} saatten fazla var: ücretsiz, seans paketinde kalır.`)}</div>
    <button class="abtn" style="background:var(--bad)" data-act="apptCancel" data-k="${sh.k}">${T('Verbindlich absagen', 'Kesin olarak iptal et')}</button><button class="abtn out" data-act="sheetClose">${T('Behalten', 'Vazgeç')}</button>`);
  }
  if (sh.type === 'pkg') {
    const p = pk(c), inv = S.invoices.filter(i => i.cid === c.id);
    return wrap(`<h2>${T('Paket', 'Paket')} ${T(p.de, p.tr)}</h2><p class="s" style="font-size:12.5px;color:var(--mute)">${c.used} ${T('von', '/')} ${c.total} ${T('Sitzungen genutzt', 'seans kullanıldı')}</p><div class="bar" style="margin-bottom:14px"><i style="width:${c.used / c.total * 100}%"></i></div>
    ${inv.map(i => `<div class="acard"><span class="ai">${ic('receipt', 'sm')}</span><span class="tx"><b>${i.de}</b><small>${i.no} · ${eur(i.amt)}</small></span><span class="chip ${i.st === 'paid' ? 'ok' : i.st === 'over' ? 'bad' : 'info'}">${i.st === 'paid' ? T('Bezahlt', 'Ödendi') : T('Offen', 'Açık')}</span></div>`).join('')}
    <p style="font-size:11.5px;color:var(--mute)">${T('Zahlung per Überweisung oder SEPA-Lastschrift. Rechnungen als PDF.', 'Ödeme havale veya SEPA ile. Faturalar PDF.')}</p><button class="abtn out" data-act="sheetClose">${T('Schließen', 'Kapat')}</button>`);
  }
  return '';
}
function bindPad() {
  const cv = document.getElementById('sigpad'); if (!cv) return;
  const ctx = cv.getContext('2d'); ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.strokeStyle = '#0c1c2e';
  let draw = false, n = 0;
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
  cv.onpointerdown = e => { draw = true; cv.setPointerCapture(e.pointerId); const [x, y] = pos(e); ctx.beginPath(); ctx.moveTo(x, y); };
  cv.onpointermove = e => { if (!draw) return; const [x, y] = pos(e); ctx.lineTo(x, y); ctx.stroke(); n++; if (n > 12) { const b = document.getElementById('sigok'); if (b) b.disabled = false; } };
  cv.onpointerup = () => { draw = false; };
}
