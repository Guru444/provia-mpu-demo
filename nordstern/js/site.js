/* Website (öffentliche Seite) + MPU-Check */
let SKY = '';
function skySvg() {
  if (SKY) return SKY;
  let r = 7, rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  let stars = '';
  for (let i = 0; i < 260; i++) {
    const x = rnd() * 1600, y = rnd() * 560, s = rnd() < .93 ? rnd() * .9 + .3 : rnd() * 1.4 + 1, o = (rnd() * .6 + .3).toFixed(2);
    stars += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s.toFixed(2)}" fill="#fff" opacity="${o}"/>`;
  }
  let milky = '';
  for (let i = 0; i < 160; i++) { const t = rnd(); const x = 820 + t * 520 + (rnd() - .5) * 90, y = 40 + t * 260 + (rnd() - .5) * 70; milky += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(rnd() * .7 + .2).toFixed(2)}" fill="#dfe7ff" opacity="${(rnd() * .5 + .2).toFixed(2)}"/>`; }
  let lights = '';
  const road = 'M420 820 C 560 790, 700 800, 820 770 S 1040 740, 1120 735 S 1260 728, 1330 720';
  for (let i = 0; i < 40; i++) { const x = 120 + rnd() * 1300, y = 760 + rnd() * 60; lights += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(rnd() * 1.2 + .5).toFixed(1)}" fill="#ffd79a" opacity="${(rnd() * .6 + .3).toFixed(2)}"/>`; }
  SKY = `<svg class="sky" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050c18"/><stop offset=".55" stop-color="#0c1d33"/><stop offset=".78" stop-color="#23344a"/><stop offset=".9" stop-color="#7a5a3a"/><stop offset="1" stop-color="#c8894a"/></linearGradient>
    <radialGradient id="glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(1240 140) scale(160)"><stop offset="0" stop-color="#fff6dc" stop-opacity=".95"/><stop offset=".12" stop-color="#ffd98a" stop-opacity=".55"/><stop offset=".5" stop-color="#c6a15b" stop-opacity=".12"/><stop offset="1" stop-color="#c6a15b" stop-opacity="0"/></radialGradient>
    <radialGradient id="dusk" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(1100 820) scale(900 260)"><stop offset="0" stop-color="#e3a35c" stop-opacity=".55"/><stop offset="1" stop-color="#e3a35c" stop-opacity="0"/></radialGradient>
    <linearGradient id="m1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3a52"/><stop offset="1" stop-color="#1a283b"/></linearGradient>
    <linearGradient id="m2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16243a"/><stop offset="1" stop-color="#0e1a2b"/></linearGradient>
    <linearGradient id="m3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1524"/><stop offset="1" stop-color="#060d18"/></linearGradient>
    <linearGradient id="fade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#050c18" stop-opacity=".85"/><stop offset=".55" stop-color="#050c18" stop-opacity=".15"/><stop offset="1" stop-color="#050c18" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#sk)"/>
  <g>${milky}</g><g>${stars}</g>
  <rect width="1600" height="900" fill="url(#dusk)"/>
  <circle cx="1240" cy="140" r="160" fill="url(#glow)"/>
  <g transform="translate(1240 140)" fill="#fff8e6">
    <path d="M0 -62 C2 -10 10 -2 62 0 C10 2 2 10 0 62 C-2 10 -10 2 -62 0 C-10 -2 -2 -10 0 -62Z" opacity=".95"/>
    <path d="M0 -26 C1 -4 4 -1 26 0 C4 1 1 4 0 26 C-1 4 -4 1 -26 0 C-4 -1 -1 -4 0 -26Z" transform="rotate(45)" opacity=".6"/>
    <circle r="5" fill="#fff"/>
  </g>
  <path d="M0 640 L120 600 L230 625 L360 560 L470 600 L590 548 L700 590 L820 540 L930 585 L1060 530 L1180 575 L1300 540 L1420 580 L1530 555 L1600 570 L1600 900 L0 900Z" fill="url(#m1)" opacity=".85"/>
  <path d="M0 700 C 180 660, 300 690, 420 670 S 640 640, 760 668 S 980 700, 1100 672 S 1340 640, 1460 662 L1600 650 L1600 900 L0 900Z" fill="url(#m2)"/>
  <path d="${road}" fill="none" stroke="#ffcf86" stroke-width="1.6" opacity=".45"/>
  <path d="${road}" fill="none" stroke="#fff1d0" stroke-width=".8" opacity=".9" stroke-dasharray="3 9"/>
  <g>${lights}</g>
  <path d="M0 800 C 200 770, 380 790, 560 785 S 820 800, 1000 795 C 1120 790, 1200 770, 1290 740 C 1330 728, 1370 726, 1420 735 L1600 760 L1600 900 L0 900Z" fill="url(#m3)"/>
  <rect width="1600" height="900" fill="url(#fade)"/>
</svg>`;
  return SKY;
}

function phoneMini(kind) {
  const c = cl('c1');
  const head = `<div style="height:26px;background:#fff;display:flex;justify-content:space-between;align-items:center;padding:4px 16px 0;font-size:10px;font-weight:600"><span>9:41</span><span>●●●</span></div>
  <div style="display:flex;align-items:center;justify-content:space-between;padding:4px 12px 8px;background:#fff;border-bottom:1px solid #efeae1"><div style="display:flex;align-items:center;gap:5px">${logo(20)}<b style="font-size:9.5px;letter-spacing:.04em;color:#0c1c2e">MPU <span style="color:#a8803a">NORDSTERN</span></b></div><span class="av g" style="width:20px;height:20px;font-size:9px">M</span></div>`;
  if (kind === 1) return head + `<div style="padding:12px;font-size:10px">
    <b style="font-size:15px;color:#0c1c2e">${T('Hallo, Markus!', 'Merhaba Markus!')}</b><div style="color:#6b7482;margin-bottom:8px">${T('Dein persönlicher MPU-Bereich', 'Kişisel MPU alanın')}</div>
    <div style="background:#0c1c2e;color:#fff;border-radius:10px;padding:10px"><div style="font-size:7px;color:#e3c98f;letter-spacing:.12em;font-weight:700">${T('DEIN MPU-FAHRPLAN', 'MPU YOL HARİTAN')}</div><div style="font-family:var(--serif);font-size:16px;margin:4px 0 8px;line-height:1.1">${T('Schritt für Schritt zum Neustart.', 'Adım adım yeni başlangıca.')}</div><div class="bar" style="height:4px;background:rgba(255,255,255,.15)"><i style="width:38%"></i></div><div style="display:flex;justify-content:space-between;font-size:8px;margin-top:5px;color:#c7d1dc"><span>3 / 8</span><b style="color:#e3c98f">38 %</b></div></div>
    <div style="font-weight:700;margin:10px 0 6px;color:#0c1c2e">${T('Dein nächster Schritt', 'Sıradaki adımın')}</div>
    ${[[T('Konsumgeschichte', 'Tüketim geçmişi'), T('Aufgabe · offen', 'Görev · açık')], [T('Beratungsgespräch', 'Danışmanlık görüşmesi'), T('14. Januar · 10:00', '14 Ocak · 10:00')]].map(a => `<div style="border:1px solid #e8e2d7;border-radius:8px;padding:7px 8px;margin-bottom:5px;background:#fff"><b style="font-size:10px">${a[0]}</b><div style="color:#6b7482;font-size:8.5px">${a[1]}</div></div>`).join('')}
  </div>`;
  return head + `<div style="padding:12px;font-size:10px"><b style="font-size:15px;color:#0c1c2e">${T('Mein Fahrplan', 'Yol haritam')}</b><div style="color:#6b7482;margin-bottom:8px">${T('Deine Vorbereitung im Überblick', 'Hazırlığına genel bakış')}</div>
    ${S.stages.filter(s => s.app).slice(0, 6).map((s, i) => `<div style="display:flex;gap:8px;align-items:center;margin-bottom:7px;${i === 3 ? 'background:#f4ecdc;border-radius:7px;padding:5px' : 'padding:0 5px'}"><span style="width:16px;height:16px;border-radius:50%;flex:none;${i < 3 ? 'background:#f4ecdc;border:1.5px solid #e3c98f' : i === 3 ? 'background:#a8803a' : 'border:1.5px solid #e8e2d7'}"></span><div><b style="font-size:10px">${T(s.de, s.tr)}</b><div style="color:#6b7482;font-size:8px">${i < 3 ? T('Abgeschlossen', 'Tamamlandı') : i === 3 ? T('Aktueller Schritt', 'Mevcut adım') : T('Geplant', 'Planlandı')}</div></div></div>`).join('')}</div>`;
}

function renderSite() {
  const el = document.getElementById('site');
  const top = el.scrollTop;
  const posts = S.posts.filter(p => p.pub);
  const reasonsCards = [
    { k: 'alk', i: 'target', de: 'MPU wegen Alkohol', tr: 'Alkol nedeniyle MPU', p: ['Nach einer Alkoholfahrt muss nachvollziehbar werden, wie es zu dem Vorfall kam und wie sich Risiken künftig vermeiden lassen.', 'Alkollü araç kullanımından sonra olayın nasıl yaşandığı ve risklerin nasıl önleneceği anlaşılır olmalı.'], l: [['Trinkverhalten und Hintergründe reflektieren', 'Geeignete Veränderungsstrategie klären', 'Mögliche Abstinenznachweise früh einordnen'], ['İçme alışkanlığını ve arka planı düşünmek', 'Uygun değişim stratejisini belirlemek', 'Olası abstinans kanıtlarını erken planlamak']] },
    { k: 'drg', i: 'sparkle', de: 'MPU wegen Drogen & Cannabis', tr: 'Uyuşturucu ve kenevir nedeniyle MPU', p: ['Betrachtet werden Konsumgeschichte, persönliche Risikosituationen und die Stabilität der erreichten Veränderung.', 'Tüketim geçmişi, kişisel risk durumları ve elde edilen değişimin kalıcılığı değerlendirilir.'], l: [['Vorgeschichte und Konsummuster verstehen', 'Anforderungen an Nachweise individuell prüfen', 'Rückfallvermeidung erarbeiten'], ['Geçmişi ve tüketim örüntüsünü anlamak', 'Kanıt gerekliliklerini kişiye göre incelemek', 'Nüks önleme üzerine çalışmak']] },
    { k: 'pkt', i: 'layers', de: 'MPU wegen Punkten & Verstößen', tr: 'Puan ve trafik ihlalleri nedeniyle MPU', p: ['Wiederholte Verstöße oder riskantes Fahren werfen Fragen zur Fahreignung auf. Im Mittelpunkt steht die persönliche Entwicklung.', 'Tekrarlanan ihlaller veya riskli sürüş, sürüş yeterliliğini sorgulatır. Odak kişisel gelişimdir.'], l: [['Zusammenhänge zwischen Verstößen erkennen', 'Eigene Einstellungen hinterfragen', 'Konkrete Alternativen entwickeln'], ['İhlaller arasındaki bağlantıyı görmek', 'Kendi tutumlarını sorgulamak', 'Somut alternatifler geliştirmek']] },
    { k: 'son', i: 'info', de: 'MPU bei besonderen Fragestellungen', tr: 'Özel durumlarda MPU', p: ['Auch Medikamente, gesundheitliche Themen oder andere Auffälligkeiten können eine Abklärung auslösen.', 'İlaçlar, sağlık konuları veya başka durumlar da değerlendirme gerektirebilir.'], l: [['Schreiben der Behörde verstehen', 'Ärztliche Unterlagen einordnen', 'Passende fachliche Unterstützung finden'], ['Resmi yazıyı anlamak', 'Tıbbi belgeleri değerlendirmek', 'Uygun uzman desteğini bulmak']] }
  ];
  const faqs = [
    ['Was ist eine MPU?', 'MPU nedir?', 'Die medizinisch-psychologische Untersuchung beurteilt die Fahreignung. Sie wird von der Fahrerlaubnisbehörde angeordnet, wenn Zweifel bestehen.', 'Tıbbi-psikolojik muayene sürüş yeterliliğini değerlendirir. Şüphe olduğunda ehliyet dairesi tarafından istenir.'],
    ['Wann sollte ich mit der Vorbereitung beginnen?', 'Hazırlığa ne zaman başlamalıyım?', 'So früh wie möglich – besonders, wenn Abstinenznachweise nötig sein könnten. Diese brauchen oft 6 bis 12 Monate.', 'Mümkün olduğunca erken; özellikle abstinans kanıtı gerekebilecekse. Bunlar çoğu zaman 6–12 ay sürer.'],
    ['Wie lange dauert die Vorbereitung?', 'Hazırlık ne kadar sürer?', 'Das hängt vom Anlass ab. Im Erstgespräch erhalten Sie einen persönlichen Zeitplan.', 'Nedene bağlıdır. İlk görüşmede size özel bir zaman planı çıkarılır.'],
    ['Benötige ich immer Abstinenznachweise?', 'Her zaman abstinans kanıtı gerekir mi?', 'Nein. Ob und welche Nachweise nötig sind, klären wir individuell.', 'Hayır. Gerekip gerekmediğini ve hangisinin uygun olduğunu birlikte belirleriz.'],
    ['Kann ich mich online vorbereiten?', 'Online hazırlanabilir miyim?', 'Ja. Einzelgespräche finden vor Ort oder per Video statt; Aufgaben und Unterlagen laufen über die App.', 'Evet. Görüşmeler yüz yüze veya video ile yapılır; görevler ve belgeler uygulama üzerinden yürür.'],
    ['Kann MPU Nordstern das Bestehen garantieren?', 'MPU Nordstern geçmeyi garanti eder mi?', 'Nein. Über die Fahreignung entscheidet unabhängig die Begutachtungsstelle. Wir begleiten ehrlich und strukturiert.', 'Hayır. Karar bağımsız değerlendirme merkezine aittir. Biz dürüst ve düzenli bir şekilde eşlik ederiz.']
  ];
  el.innerHTML = `
  <header class="wnav"><div class="in">
    <div class="wlogo">${logo(50)}<div class="wm"><b>MPU <span>NORDSTERN</span></b><small>${T('MPU-Institut für Verhaltenskompetenz', 'Davranış yetkinliği MPU enstitüsü')}</small></div></div>
    <nav>
      <a data-act="scrollTo" data-id="w-anl">${T('MPU-Anlässe', 'MPU nedenleri')}</a>
      <a data-act="scrollTo" data-id="w-ablauf">${T('Vorbereitung', 'Hazırlık')}</a>
      <a data-act="scrollTo" data-id="w-app" class="on">${T('Nordstern App', 'Nordstern App')}</a>
      <a data-act="scrollTo" data-id="w-blog">${T('Ratgeber', 'Rehber')}</a>
      <a data-act="scrollTo" data-id="w-loc">${T('Standorte', 'Şubeler')}</a>
      <a data-act="scrollTo" data-id="w-faq">FAQ</a>
    </nav>
    <div class="act">
      <span class="wlang" title="DE · TR · EN · PL · RU">${ic('globe', 'sm')} <b>${S.lang === 'tr' ? 'TR' : 'DE'}</b></span>
      <button class="btn line s" data-act="go" data-v="app">${T('Kunden-Login', 'Müşteri girişi')}</button>
      <button class="btn gold s" data-act="checkOpen">${T('Erstgespräch anfragen', 'İlk görüşme talep et')}</button>
    </div>
  </div></header>

  <section class="hero">${skySvg()}
    <div class="in">
      <div class="eyebrow">${T('Persönliche MPU-Vorbereitung', 'Kişisel MPU hazırlığı')}</div>
      <h1>${T('Finde zurück', 'Rotanı yeniden')}<em>${T('auf deinen Kurs.', 'bul.')}</em></h1>
      <p class="lead">${T('Der Führerschein ist weg und du weißt nicht, wie es weitergeht? Mit persönlicher Beratung, einem strukturierten Vorbereitungsplan und digitaler Begleitung findest du Orientierung für deinen Neustart.', 'Ehliyetin alındı ve nasıl devam edeceğini bilmiyor musun? Kişisel danışmanlık, düzenli bir hazırlık planı ve dijital destekle yeni başlangıcın için yön bul.')}</p>
      <div class="ctas"><button class="btn gold" data-act="checkOpen">${T('MPU-Check starten', 'MPU-Check başlat')}</button><button class="btn ghost" data-act="scrollTo" data-id="w-app">${T('Nordstern App entdecken', 'Nordstern App\'i keşfet')}</button></div>
      <div class="checks"><span>${ic('check', 'sm')} ${T('Unverbindlicher Einstieg', 'Bağlayıcı olmayan başlangıç')}</span><span>${ic('check', 'sm')} ${T('Online & persönlich', 'Online ve yüz yüze')}</span><span>${ic('check', 'sm')} ${T('3 Standorte · 5 Sprachen', '3 şube · 5 dil')}</span></div>
    </div>
  </section>
  <div class="trust"><div class="in">
    <div>${ic('target')}<div><b>${T('Individuelle Vorbereitung', 'Kişiye özel hazırlık')}</b><small>${T('Auf deine Situation abgestimmt', 'Durumuna göre planlanır')}</small></div></div>
    <div>${ic('clock')}<div><b>${T('Flexible Gespräche', 'Esnek görüşmeler')}</b><small>${T('Auch online möglich', 'Online da mümkün')}</small></div></div>
    <div>${ic('phone')}<div><b>MPU Nordstern App</b><small>${T('Dein digitaler MPU-Begleiter', 'Dijital MPU yol arkadaşın')}</small></div></div>
  </div></div>

  <section class="ws"><div class="in two">
    <div>
      <div class="eyebrow dk">${T('Orientierung statt Unsicherheit', 'Belirsizlik yerine yön')}</div>
      <h2>${T('Dein Führerschein. Dein Alltag. Deine Chance auf Veränderung.', 'Ehliyetin. Günlük hayatın. Değişim fırsatın.')}</h2>
      <p class="sub">${T('Eine MPU stellt vieles infrage: den Weg zur Arbeit, die Mobilität im Familienalltag, das Vertrauen in die eigenen Entscheidungen. Unser Konzept verbindet die Aufarbeitung deiner Vorgeschichte mit einem verständlichen Fahrplan – ohne auswendig gelernte Antworten.', 'MPU birçok şeyi sorgulatır: işe gidişi, aile hayatındaki hareketliliği, kendi kararlarına güveni. Yaklaşımımız geçmişini ele almayı anlaşılır bir yol haritasıyla birleştirir; ezber cevaplar olmadan.')}</p>
      <button class="btn gold" data-act="checkOpen" style="margin-top:12px">${T('Meinen Ausgangspunkt klären', 'Başlangıç noktamı netleştir')}</button>
    </div>
    <div class="qbox">${ic('sparkle', 'lg')}<h3>${T('Was du zuerst klären solltest', 'Önce netleştirmen gerekenler')}</h3>
      <ul class="ticks">${[['Warum wurde die MPU verlangt?', 'MPU neden istendi?'], ['Welche Fragestellung soll das Gutachten beantworten?', 'Rapor hangi soruyu cevaplamalı?'], ['Welche Unterlagen und Nachweise fehlen?', 'Hangi belgeler ve kanıtlar eksik?'], ['Wie viel Zeit brauchst du für eine fundierte Vorbereitung?', 'Sağlam bir hazırlık için ne kadar zamana ihtiyacın var?']].map(x => `<li>${ic('check', 'sm')}<span>${T(x[0], x[1])}</span></li>`).join('')}</ul>
    </div>
  </div></section>

  <section class="ws cream" id="w-anl"><div class="in">
    <div class="eyebrow dk">${T('MPU-Anlässe im Überblick', 'MPU nedenlerine genel bakış')}</div>
    <h2>${T('Jeder Anlass hat seine eigene Fragestellung.', 'Her nedenin kendi sorusu vardır.')}</h2>
    <div class="grid4">${reasonsCards.map(r => `<div class="card"><div class="ic">${ic(r.i)}</div><h3>${T(r.de, r.tr)}</h3><p>${T(r.p[0], r.p[1])}</p><ul>${(S.lang === 'tr' ? r.l[1] : r.l[0]).map(x => `<li>${x}</li>`).join('')}</ul><span class="ulink" data-act="checkOpen" data-r="${r.k}">${T('MPU-Check', 'MPU-Check')} ${ic('arrow', 'sm')}</span>${posts.filter(p => p.reason === r.k && p.media).map(p => `<span class="ulink" data-act="video" data-id="${esc(p.id)}" style="margin-left:22px">${ic('play', 'sm')} ${T('Video', 'Video')} · ${esc(p.duration)}</span>`).join('')}</div>`).join('')}</div>
  </div></section>

  <section class="ws dark" id="w-app"><div class="in appband">
    <div>
      <div class="eyebrow">${T('Persönlich. Strukturiert. Digital.', 'Kişisel. Düzenli. Dijital.')}</div>
      <h2>${T('Die MPU Nordstern App.', 'MPU Nordstern App.')}</h2>
      <p class="sub">${T('Dein Beratungsteam, dein MPU-Fahrplan, Termine, Aufgaben und Dokumente – an einem Ort, auf iPhone und Android.', 'Danışman ekibin, MPU yol haritan, randevular, görevler ve belgeler tek yerde; iPhone ve Android\'de.')}</p>
      <ul class="ticks" style="margin:22px 0 28px">${[['Deinen nächsten Schritt kennen', 'Sıradaki adımını bil'], ['Fortschritt und Abstinenz-Fristen im Blick', 'İlerlemeyi ve abstinans tarihlerini takip et'], ['Unterlagen per Foto hochladen', 'Belgeleri fotoğrafla yükle'], ['Direkt mit deinem Beratungsteam schreiben', 'Danışman ekibine doğrudan yaz']].map(x => `<li>${ic('check', 'sm')}<span>${T(x[0], x[1])}</span></li>`).join('')}</ul>
      <div class="ctas" style="display:flex;gap:12px;flex-wrap:wrap"><button class="btn gold" data-act="go" data-v="app">${T('App interaktiv entdecken', 'Uygulamayı etkileşimli keşfet')}</button><button class="btn ghost" data-act="go" data-v="app">${T('Kunden-Login', 'Müşteri girişi')}</button></div>
    </div>
    <div class="phones"><div class="mini"><div class="scr">${phoneMini(1)}</div></div><div class="mini"><div class="scr">${phoneMini(2)}</div></div></div>
  </div>
  ${posts.filter(p => p.placement === 'app' && p.media).map(p => `<div class="in vrow">${videoFeature(p, 'dark', true)}</div>`).join('')}
  </section>

  <section class="ws cream" id="w-ablauf"><div class="in" style="text-align:center">
    <div class="eyebrow dk" style="justify-content:center">${T('Dein Vorbereitungsplan', 'Hazırlık planın')}</div>
    <h2>${T('Schritt für Schritt auf Kurs.', 'Adım adım rotada.')}</h2>
    <p class="sub" style="margin:0 auto">${T('Von der ersten Orientierung bis zum Vorbereitungsgespräch.', 'İlk yönlendirmeden hazırlık görüşmesine kadar.')}</p>
    <div class="steps" style="text-align:left">${[['Erstgespräch', 'İlk görüşme', 'Wir klären den Anlass, deinen Stand und deine offenen Fragen.', 'Nedeni, mevcut durumunu ve sorularını netleştiririz.'], ['Fahrplan entwickeln', 'Yol haritası', 'Unterlagen und mögliche Nachweise werden eingeordnet. Daraus entsteht dein Zeitplan.', 'Belgeler ve olası kanıtlar değerlendirilir, zaman planın oluşur.'], ['Verhalten aufarbeiten', 'Davranışı ele alma', 'In Gesprächen und Aufgaben beschäftigst du dich mit Ursachen und Veränderungen.', 'Görüşmeler ve görevlerle nedenler ve değişimler üzerinde çalışırsın.'], ['Gespräch vorbereiten', 'Görüşmeye hazırlık', 'Eine Gesprächssimulation hilft dir, deine Entwicklung verständlich zu erklären.', 'Görüşme simülasyonu gelişimini anlaşılır şekilde anlatmana yardım eder.']].map((s, i) => `<div><div class="n">${i + 1}</div><h3>${T(s[0], s[1])}</h3><p>${T(s[2], s[3])}</p></div>`).join('')}</div>
    <div class="bbs" style="text-align:left">${[['target', 'Persönliche Einzelberatung', 'Bireysel danışmanlık', 'Raum für deine Geschichte, ohne vorgefertigte Standardantworten.', 'Hazır cevaplar olmadan, senin hikâyen için alan.'], ['files', 'Unterlagen & Gutachten', 'Belgeler ve raporlar', 'Dokumente, behördliche Anforderungen und frühere Gutachten gemeinsam einordnen.', 'Belgeleri, resmi talepleri ve eski raporları birlikte değerlendirmek.'], ['clock', 'MPU-Gesprächssimulation', 'MPU görüşme simülasyonu', 'Ein Übungsgespräch zeigt, was schon klar ist und wo noch Fragen offen sind.', 'Bir prova görüşmesi neyin net olduğunu ve neyin eksik kaldığını gösterir.']].map(b => `<div class="card"><div class="ic">${ic(b[0])}</div><h3>${T(b[1], b[2])}</h3><p style="margin:0">${T(b[3], b[4])}</p></div>`).join('')}</div>
    <div class="disclaimer" style="text-align:left"><div><b>${T('Keine Tricks. Keine Bestehensgarantie.', 'Hile yok. Geçme garantisi yok.')}</b><p>${T('Die Vorbereitung hilft dir, echte Veränderungen zu verstehen und zu festigen. Über die Fahreignung entscheidet unabhängig die Begutachtungsstelle.', 'Hazırlık gerçek değişimleri anlamana ve pekiştirmene yardım eder. Sürüş yeterliliğine bağımsız değerlendirme merkezi karar verir.')}</p></div><button class="btn line" data-act="checkOpen">${T('Vorbereitung besprechen', 'Hazırlığı konuşalım')}</button></div>
  </div></section>

  <section class="ws" id="w-blog"><div class="in">
    <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap">
      <div><div class="eyebrow dk">${T('Verstehen, was auf dich zukommt', 'Seni neyin beklediğini anla')}</div><h2 style="margin-bottom:0">${T('Ratgeber & Videos', 'Rehber ve videolar')}</h2></div>
      <span class="note">${ic('refresh', 'sm')} ${T('Inhalte werden im Verwaltungsportal gepflegt', 'İçerikler yönetim panelinden güncellenir')}</span>
    </div>
    ${posts.filter(p => p.media && !p.placement).map(p => `<div class="vrow">${videoFeature(p, 'light')}</div>`).join('')}
    <div class="blog">${posts.filter(p => !p.media).slice(0, 6).map(p => `<article class="post ${cardVid(p) ? 'haspl' : ''}">${cardVid(p) ? `<div class="cov vcov">${videoPlayer(cardVid(p))}<span class="tag">${esc(p.cat)}</span></div>` : ''}<div class="cov" style="background:linear-gradient(135deg,${p.c1},${p.c2})" ${false ? `data-act="video" data-id="${esc(cardVid(p).id)}" title="${T('Video abspielen', 'Videoyu oynat')}"` : ''}><span class="tag">${esc(p.cat)}</span>${p.ty === 'video' ? `<span class="play">${ic('play')}</span>` : `<span style="opacity:.25">${logo(90, true)}</span>`}${p.fresh ? `<span class="new-badge">${T('NEU', 'YENİ')}</span>` : ''}</div><div class="bd"><h3>${esc(T(p.de, p.tr || p.de))}</h3><p>${esc(T(p.ex, p.exTr || p.ex))}</p><div class="meta" ${cardVid(p) ? 'hidden' : ''}><span>${p.ty === 'video' ? ic('video', 'sm') + ' ' + T('Video', 'Video') : ic('file', 'sm') + ' ' + p.read + ' ' + T('Min. Lesezeit', 'dk okuma')}</span><span>${p.langs.join(' · ')}</span></div></div></article>`).join('')}</div>
    ${(() => { const used = new Set(posts.map(p => p.video).filter(Boolean)); const extra = posts.filter(p => p.placement === 'card' && p.media && !used.has(p.id)); return extra.length ? `<div class="blog blog2">${extra.map(v => `<article class="post haspl"><div class="cov vcov">${videoPlayer(v)}<span class="tag">${esc(v.cat)}</span></div><div class="bd"><h3>${esc(T(v.de, v.tr || v.de))}</h3><p>${esc(T(v.ex, v.exTr || v.ex))}</p></div></article>`).join('')}</div>` : ''; })()}
  </div></section>

  <section class="ws cream" id="w-loc"><div class="in">
    <div class="eyebrow dk">${T('Standorte', 'Şubeler')}</div>
    <h2>${T('Vor Ort und online für dich da.', 'Yüz yüze ve online yanındayız.')}</h2>
    <div class="locs">${S.branches.map((b, i) => `<div class="loc"><div class="map"><svg viewBox="0 0 300 120" width="100%" height="120" preserveAspectRatio="xMidYMid slice"><rect width="300" height="120" fill="#ebe5d9"/><path d="M0 ${40 + i * 12} C 80 ${30 + i * 8}, 160 ${70 - i * 6}, 300 ${50 + i * 5}" stroke="#fff" stroke-width="10" fill="none"/><path d="M${90 + i * 30} 0 L${120 + i * 20} 120" stroke="#fff" stroke-width="7"/><path d="M0 95 L300 ${80 - i * 10}" stroke="#fff" stroke-width="5"/><rect x="${30 + i * 40}" y="12" width="40" height="22" rx="3" fill="#dcd4c3"/><rect x="200" y="${60 + i * 6}" width="60" height="30" rx="3" fill="#d4e1cf"/></svg><span style="position:absolute;left:50%;top:50%;transform:translate(-50%,-80%);color:var(--gold2)">${ic('pin', 'lg')}</span></div><div class="bd"><h3>${b.name}</h3><p>${ic('pin', 'sm')} ${b.addr}</p><p>${ic('tel', 'sm')} ${b.tel}</p><p>${ic('clock', 'sm')} ${T('Mo–Fr 9–18 Uhr · Sa nach Vereinbarung', 'Pzt–Cum 9–18 · Cmt randevulu')}</p></div></div>`).join('')}</div>
    <p class="note" style="margin-top:14px">${T('Beispieladressen für die Demo', 'Demo için örnek adresler')}</p>
  </div></section>

  <section class="ws" id="w-faq"><div class="in faq">
    <div><div class="eyebrow dk">${T('Häufige Fragen', 'Sık sorulan sorular')}</div><h2>${T('Gut zu wissen.', 'Bilmekte fayda var.')}</h2><p class="sub">${T('Du hast noch Fragen? Beginne mit einem unverbindlichen Gespräch.', 'Başka sorun mu var? Bağlayıcı olmayan bir görüşmeyle başla.')}</p><button class="btn line" data-act="checkOpen" style="margin-top:10px">${T('Kontakt aufnehmen', 'İletişime geç')}</button></div>
    <div>${faqs.map((f, i) => `<details ${i === 1 ? 'open' : ''}><summary>${T(f[0], f[1])}</summary><p>${T(f[2], f[3])}</p></details>`).join('')}</div>
  </div></section>

  <section class="cta"><div class="in"><div><h2>${T('Dein Neustart beginnt jetzt.', 'Yeni başlangıcın şimdi başlıyor.')}</h2><p>${T('Lass uns gemeinsam herausfinden, welcher Weg zu dir passt.', 'Sana uygun yolu birlikte bulalım.')}</p></div><button class="btn gold" data-act="checkOpen">${T('MPU-Check starten', 'MPU-Check başlat')}</button></div></section>
  <footer class="foot"><div class="in">
    <div><div class="wlogo" style="margin-bottom:14px">${logo(44, true)}<div class="wm" style="border-color:rgba(198,161,91,.35)"><b style="color:#fff">MPU <span>NORDSTERN</span></b><small style="color:#9fb0c3;border-color:rgba(198,161,91,.35)">${T('MPU-Institut für Verhaltenskompetenz', 'Davranış yetkinliği MPU enstitüsü')}</small></div></div><p style="max-width:320px;line-height:1.7">${T('Persönliche MPU-Vorbereitung in Berlin, München und Köln – vor Ort und online.', 'Berlin, Münih ve Köln\'de kişisel MPU hazırlığı; yüz yüze ve online.')}</p></div>
    <div><h4>${T('Vorbereitung', 'Hazırlık')}</h4><a>${T('MPU Alkohol', 'Alkol MPU')}</a><a>${T('MPU Drogen', 'Uyuşturucu MPU')}</a><a>${T('MPU Punkte', 'Puan MPU')}</a><a>${T('Abstinenznachweise', 'Abstinans kanıtları')}</a></div>
    <div><h4>${T('Service', 'Hizmet')}</h4><a data-act="checkOpen">MPU-Check</a><a data-act="go" data-v="app">Nordstern App</a><a data-act="go" data-v="kanzlei">${T('Kanzlei-Zugang', 'Avukat girişi')}</a><a data-act="scrollTo" data-id="w-blog">${T('Ratgeber & Videos', 'Rehber ve videolar')}</a></div>
    <div><h4>${T('Rechtliches', 'Yasal')}</h4><a>Impressum</a><a>${T('Datenschutz (DSGVO)', 'Gizlilik (DSGVO)')}</a><a>${T('Cookie-Einstellungen', 'Çerez ayarları')}</a><a>AGB</a></div>
    <div class="legal"><span>© 2027 MPU Nordstern · ${T('Designvorschau mit Beispieldaten', 'Örnek verilerle tasarım önizlemesi')}</span><span>${T('Gehostet in Deutschland · SSL · DSGVO-konform', 'Almanya\'da barındırılır · SSL · DSGVO uyumlu')}</span></div>
  </div></footer>`;
  el.scrollTop = top;
}

/* ---------- MPU-Check (4 Schritte → Anfrage im CRM) ---------- */
function renderCheck() {
  const c = S.check; if (!c) return;
  const steps = [
    { t: T('Warum wurde eine MPU angeordnet?', 'MPU neden istendi?'), s: T('Wähle die Situation aus, die am ehesten auf dich zutrifft.', 'Sana en uygun durumu seç.'), k: 'reason', o: Object.keys(S.reasons).map(k => [k, rs(k)]) },
    { t: T('Wie ist dein aktueller Stand?', 'Şu anki durumun ne?'), s: T('Das hilft uns, die Dringlichkeit einzuschätzen.', 'Aciliyeti değerlendirmemize yardım eder.'), k: 'status', o: [['letter', T('Ich habe ein Schreiben der Führerscheinstelle', 'Ehliyet dairesinden yazı aldım')], ['date', T('Mein MPU-Termin steht schon fest', 'MPU randevum belli')], ['neg', T('Ich hatte bereits ein negatives Gutachten', 'Daha önce olumsuz rapor aldım')], ['early', T('Ich möchte mich frühzeitig informieren', 'Erkenden bilgi almak istiyorum')]] },
    { t: T('Wo und wie möchtest du dich vorbereiten?', 'Nerede ve nasıl hazırlanmak istersin?'), s: T('Du kannst jederzeit zwischen vor Ort und online wechseln.', 'Yüz yüze ve online arasında her zaman geçiş yapabilirsin.'), k: 'br', o: [...S.branches.map(b => [b.id, b.name + ' – ' + T('vor Ort', 'yüz yüze')]), ['online', T('Online (deutschlandweit)', 'Online (Almanya geneli)')]] },
    null
  ];
  const i = c.step;
  let body;
  if (i < 3) {
    const s = steps[i];
    body = `<h3>${s.t}</h3><p class="note" style="margin:0">${s.s}</p>${s.o.map(o => `<button class="opt ${c[s.k] === o[0] ? 'on' : ''}" data-act="checkPick" data-k="${s.k}" data-v="${o[0]}"><span class="rd"></span>${o[1]}</button>`).join('')}`;
  } else {
    body = `<h3>${T('Wie erreichen wir dich?', 'Sana nasıl ulaşalım?')}</h3><p class="note" style="margin:0">${T('Wir melden uns innerhalb eines Werktags.', 'Bir iş günü içinde sana dönüş yaparız.')}</p>
    <div class="frow"><div><label class="l" for="ck-n">${T('Vor- und Nachname', 'Ad soyad')}</label><input class="f" id="ck-n" value="${esc(c.name || 'Sophie Wagner')}"></div><div><label class="l" for="ck-t">${T('Telefon', 'Telefon')}</label><input class="f" id="ck-t" value="${esc(c.tel || '+49 30 555 0177')}"></div></div>
    <div style="margin-top:12px"><label class="l" for="ck-e">E-Mail</label><input class="f" id="ck-e" type="email" value="${esc(c.email || 's.wagner@example.de')}"></div>
    <div style="margin-top:12px"><label class="l" for="ck-m">${T('Nachricht (optional)', 'Mesaj (isteğe bağlı)')}</label><textarea class="f" id="ck-m" style="min-height:70px">${esc(c.msg || T('Ich habe das Schreiben vor zwei Wochen bekommen.', 'Yazıyı iki hafta önce aldım.'))}</textarea></div>
    <label class="consent"><input type="checkbox" id="ck-c" checked> <span>${T('Ich stimme der Verarbeitung meiner Daten zur Kontaktaufnahme gemäß Datenschutzerklärung zu.', 'Verilerimin iletişim amacıyla gizlilik politikasına göre işlenmesini kabul ediyorum.')}</span></label>`;
  }
  const can = i === 3 || c[steps[i].k];
  modal(`<div class="mhd"><div class="t">${ic('sparkle')} MPU NORDSTERN</div><button class="xbtn" data-act="closeModal" aria-label="${T('Schließen', 'Kapat')}">${ic('x')}</button></div>
  <div class="mbd"><div class="eyebrow dk" style="font-size:11px">${T('MPU-Check · Schritt', 'MPU-Check · Adım')} ${i + 1} ${T('von', '/')} 4</div>
  <div class="progress4">${[0, 1, 2, 3].map(n => `<i class="${n <= i ? 'on' : ''}"></i>`).join('')}</div>
  ${body}
  <div class="demo-note">${T('Interaktive Vorschau – Angaben werden nur in dieser Demo verarbeitet und landen live im Verwaltungsportal.', 'Etkileşimli önizleme – bilgiler yalnızca bu demoda işlenir ve canlı olarak yönetim paneline düşer.')}</div>
  <div class="mft"><button class="btn line" data-act="${i ? 'checkBack' : 'closeModal'}">${i ? T('Zurück', 'Geri') : T('Abbrechen', 'Vazgeç')}</button><button class="btn gold" data-act="checkNext" ${can ? '' : 'disabled'}>${i === 3 ? T('Anfrage senden', 'Talebi gönder') : T('Weiter', 'İleri')}</button></div></div>`);
}
ACT.checkOpen = d => { S.check = { step: 0, reason: d.r || null }; renderCheck(); };
ACT.checkPick = d => { S.check[d.k] = d.v; renderCheck(); };
ACT.checkBack = () => { S.check.step--; renderCheck(); };
ACT.checkNext = () => {
  const c = S.check;
  if (c.step < 3) { c.step++; renderCheck(); return; }
  const v = id => document.getElementById(id).value.trim();
  const name = v('ck-n') || 'Sophie Wagner';
  const br = c.br === 'online' ? 'ber' : c.br;
  const lead = { id: 'l' + Date.now(), name, reason: c.reason, br, src: 'MPU-Check (Website)', when: '11.01.2027 · ' + nowT(), st: 'new', email: v('ck-e'), tel: v('ck-t'), note: v('ck-m'), fresh: true, online: c.br === 'online', status: c.status };
  S.leads.unshift(lead);
  S.unreadAdmin++;
  logAdd(T('Neue Anfrage über MPU-Check (Website)', 'MPU-Check ile yeni başvuru (web sitesi)'), name, 'web');
  modal(`<div class="mbd" style="text-align:center;padding:40px 30px"><div style="width:64px;height:64px;border-radius:50%;background:var(--goldsoft);color:var(--gold2);display:grid;place-items:center;margin:0 auto 18px">${ic('check', 'lg')}</div><h3>${T('Danke, ', 'Teşekkürler, ')}${esc(name.split(' ')[0])}!</h3><p class="muted" style="max-width:380px;margin:8px auto 22px">${T('Deine Anfrage ist eingegangen. Ein Berater meldet sich innerhalb eines Werktags bei dir.', 'Talebin alındı. Bir danışman bir iş günü içinde sana ulaşacak.')}</p>
  <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn line" data-act="closeModal">${T('Schließen', 'Kapat')}</button><button class="btn navy" data-act="seeLead">${ic('monitor', 'sm')} ${T('Im Verwaltungsportal ansehen', 'Yönetim panelinde gör')}</button></div></div>`);
  S.check = null;
  toast(T('Neue Anfrage im CRM', 'CRM\'de yeni başvuru'), name + ' · ' + rs(lead.reason), 'inbox');
  renderAll();
};
ACT.seeLead = () => { closeModal(); S.view = 'admin'; S.admin = 'leads'; S.akte = null; renderAll(); };
ACT.scrollTo = d => { const t = document.getElementById(d.id); if (t) document.getElementById('site').scrollTo({ top: t.offsetTop - 70, behavior: 'smooth' }); };
