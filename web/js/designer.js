(() => {
  const T = {
    en: {namefee:'for custom name',rules:'Minimum {min} jerseys. Numbers are free; a custom name adds {price} per jersey.',e_min:'The minimum order is 6 jerseys.',sport:'Sport',pattern:'Pattern',cut:'Collar & Cut',collar:'Collar',collarc:'Collar color',main:'Main color',pcolor:'Pattern color',print:'Name & number color',front:'Front sponsor',backs:'Back sponsor',crest:'Team crest',soon:'Logo upload is coming soon.',shorts:'Shorts',socks:'Socks',include:'Include',color:'Color',accent:'Pattern color',s1:'Sport',s2:'Pattern',s3:'Color & Cut',s4:'Player & Number',s5:'Confirm Order',next:'Next',back:'Back',order:'Place order',players:'Players',pname:'Name on jersey',num:'No.',size:'Size',add:'+ Add player',cname:'Your name',phone:'Phone',email:'Email (optional)',team:'Team name (optional)',note:'Order note (optional)',each:'per kit',total:'Total',ok:'Order received. Your order number is',call:'We will contact you to confirm.',saved:'Design saved. Share this link:',offline:'The design service is not reachable. Please try again shortly.',busy:'Too many requests. Try again in a few minutes.',both:'Front + Back',flip:'Front / Back',shortsv:'Shorts details',e_name:'Please enter your name.',e_phone:'Please enter a valid phone number.',e_players:'Check the player list: numbers are up to 3 digits.',e_email:'Please check the email address.',err:'Could not save. Please check your entries.',newd:'New design'},
    tr: {namefee:'isim baskısı',rules:'En az {min} forma. Numara ücretsiz; isim baskısı forma başına {price}.',e_min:'En az 6 forma sipariş edilebilir.',sport:'Spor',pattern:'Desen',cut:'Yaka',collar:'Yaka tipi',collarc:'Yaka rengi',main:'Forma rengi',pcolor:'Desen rengi',print:'İsim & numara rengi',front:'Ön sponsor',backs:'Arka sponsor',crest:'Takım logosu',soon:'Logo yükleme yakında.',shorts:'Şort',socks:'Çorap',include:'Ekle',color:'Renk',accent:'Desen rengi',s1:'Spor',s2:'Desen',s3:'Renk & Yaka',s4:'Oyuncu & Numara',s5:'Siparişi Onayla',next:'Devam et',back:'Geri',order:'Sipariş ver',players:'Oyuncular',pname:'Formadaki isim',num:'No',size:'Beden',add:'+ Oyuncu ekle',cname:'Adınız',phone:'Telefon',email:'E-posta (isteğe bağlı)',team:'Takım adı (isteğe bağlı)',note:'Sipariş notu (isteğe bağlı)',each:'takım başı',total:'Toplam',ok:'Siparişiniz alındı. Sipariş numaranız',call:'Onay için sizi arayacağız.',saved:'Tasarım kaydedildi. Bağlantı:',offline:'Tasarım servisine ulaşılamıyor. Lütfen biraz sonra deneyin.',busy:'Çok fazla istek. Birkaç dakika sonra deneyin.',both:'Ön + Arka',flip:'Ön / Arka',shortsv:'Şort detayı',e_name:'Lütfen adınızı yazın.',e_phone:'Geçerli bir telefon numarası yazın.',e_players:'Oyuncu listesini kontrol edin: numara en fazla 3 hane.',e_email:'E-posta adresini kontrol edin.',err:'Kaydedilemedi. Bilgileri kontrol edin.',newd:'Yeni tasarım'},
    de: {namefee:'für Namensdruck',rules:'Mindestens {min} Trikots. Nummern sind kostenlos; ein Name kostet {price} pro Trikot.',e_min:'Die Mindestbestellung sind 6 Trikots.',sport:'Sportart',pattern:'Muster',cut:'Kragen',collar:'Kragenform',collarc:'Kragenfarbe',main:'Grundfarbe',pcolor:'Musterfarbe',print:'Farbe Name & Nummer',front:'Brustsponsor',backs:'Rückensponsor',crest:'Vereinswappen',soon:'Logo-Upload folgt in Kürze.',shorts:'Hose',socks:'Stutzen',include:'Dazu',color:'Farbe',accent:'Musterfarbe',s1:'Sportart',s2:'Muster',s3:'Farbe & Kragen',s4:'Spieler & Nummer',s5:'Bestellung bestätigen',next:'Weiter',back:'Zurück',order:'Bestellen',players:'Spieler',pname:'Name auf dem Trikot',num:'Nr.',size:'Größe',add:'+ Spieler hinzufügen',cname:'Ihr Name',phone:'Telefon',email:'E-Mail (optional)',team:'Teamname (optional)',note:'Anmerkung (optional)',each:'pro Satz',total:'Gesamt',ok:'Bestellung eingegangen. Ihre Bestellnummer ist',call:'Wir melden uns zur Bestätigung.',saved:'Entwurf gespeichert. Link:',offline:'Der Design-Dienst ist nicht erreichbar. Bitte später erneut versuchen.',busy:'Zu viele Anfragen. Bitte in einigen Minuten erneut versuchen.',both:'Vorne + Hinten',flip:'Vorne / Hinten',shortsv:'Hose ansehen',e_name:'Bitte Namen eingeben.',e_phone:'Bitte gültige Telefonnummer eingeben.',e_players:'Spielerliste prüfen: Nummern haben höchstens 3 Ziffern.',e_email:'Bitte E-Mail-Adresse prüfen.',err:'Speichern fehlgeschlagen. Bitte Eingaben prüfen.',newd:'Neuer Entwurf'}
  };
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const lang = () => T[document.documentElement.lang] ? document.documentElement.lang : 'en';
  const t = k => T[lang()][k];
  const SIZES = ['XS','S','M','L','XL','XXL','3XL'];
  const SAMPLE_NUMBER = '99';

  let cat, step = 1, view = 'both', side = 'front', shown = 0, open = 'pattern', done = null, message = null;
  const WHITE = '#feffff', NAVY = '#03003d';
  // Starts as a plain white kit with no pattern or collar chosen; pattern colours are preset so a pick shows at once.
  const cfg = {sport:'soccer',
    jersey:{pattern:'',color:WHITE,patternColor:NAVY,collar:'',collarColor:WHITE},
    shorts:{on:true,pattern:'',color:WHITE,patternColor:NAVY},
    socks:{on:false,color:WHITE}, printColor:NAVY, frontSponsor:'', backSponsor:''};
  const players = Array.from({length: 6}, () => ({name:'', number:'', size:'L'}));
  const customer = {customerName:'', phone:'', email:'', teamName:'', note:''};

  const get = path => path.split('.').reduce((o, k) => o[k], cfg);
  const set = (path, v) => { const k = path.split('.'); const last = k.pop(); k.reduce((o, x) => o[x], cfg)[last] = v; };
  const collars = () => cat.collars.filter(c => c.sport === cfg.sport);
  const patterns = part => cat.patterns.filter(p => p.sport === cfg.sport && p.part === part);
  const sport = () => cat.sports.find(s => s.code === cfg.sport);
  const unit = () => { const s = sport(); return s.jerseyPrice + (cfg.shorts.on ? s.shortsPrice : 0) + (cfg.socks.on ? s.socksPrice ?? 0 : 0); };
  const named = () => players.filter(p => p.name.trim()).length;
  const total = () => unit() * players.length + sport().namePrice * named();
  const summary = () => `${players.length} × ${money(unit())} ${t('each')}<br>${named()} × ${money(sport().namePrice)} ${t('namefee')}<br><b>${t('total')}: ${money(total())}</b>`;
  const money = n => n.toLocaleString(lang(), {style:'currency', currency:cat.currency});
  const socksSold = () => sport().socksPrice !== null;

  function setSport(code) {
    cfg.sport = code;
    while (players.length < sport().minJerseys) players.push({name:'', number:'', size:'L'});
    const c = collars();
    if (!c.length) { cfg.jersey.collar = null; cfg.jersey.collarColor = null; }
    else {
      if (cfg.jersey.collar !== '' && !c.some(x => x.code === cfg.jersey.collar)) cfg.jersey.collar = '';
      cfg.jersey.collarColor ??= WHITE;
    }
  }
  // What the server stores: an untouched choice means solid fabric and a crew neck.
  const design = () => {
    const c = collars(), collar = cfg.jersey.collar === '' ? (c.find(x => x.code === 'crew') ?? c[0])?.code ?? null : cfg.jersey.collar;
    return {...cfg, jersey:{...cfg.jersey, pattern: cfg.jersey.pattern || 'solid', collar}, shorts:{...cfg.shorts, pattern: cfg.shorts.pattern || 'solid'}};
  };

  const swatches = path => `<div class="swatches">${cat.colors.map(c =>
    `<button type="button" data-set="${path}" data-val="${c.hex}" class="${get(path) === c.hex ? 'on' : ''}" style="background:${c.hex}" title="${esc(c.name)}" aria-label="${esc(c.name)}"></button>`).join('')}</div>`;
  const options = (path, list) => `<div class="opts">${list.map(o =>
    `<button type="button" data-set="${path}" data-val="${o.code}" class="${get(path) === o.code ? 'on' : ''}">${esc(o.name[lang()])}</button>`).join('')}</div>`;
  const acc = (key, icon, title, body, dot, cls = '') =>
    `<details name="acc" data-key="${key}" ${open === key ? 'open' : ''}><summary><span>${icon}</span><span>${title}</span>${dot ? `<b class="sw"><i style="background:${dot}"></i></b>` : ''}</summary><div class="body ${cls}">${body}</div></details>`;
  const field = (path, label) => `<input type="text" maxlength="20" data-bind="${path}" value="${esc(get(path))}" placeholder="${label}" aria-label="${label}">`;
  const toggle = path => `<label class="check"><input type="checkbox" data-check="${path}" ${get(path) ? 'checked' : ''}> ${t('include')}</label>`;

  function designPanel() {
    const thumbs = patterns('jersey').map(p =>
      `<button type="button" data-set="jersey.pattern" data-val="${p.code}" class="${cfg.jersey.pattern === p.code ? 'on' : ''}" title="${esc(p.name[lang()])}" aria-label="${esc(p.name[lang()])}">${Kit.thumb(cfg, p.code)}</button>`).join('');
    let h = acc('pattern', '◎', t('pattern'), thumbs, null, 'pats');
    if (collars().length) h += acc('cut', '⌣', t('cut'), options('jersey.collar', collars()) + `<p class="sub">${t('collarc')}</p>` + swatches('jersey.collarColor'), cfg.jersey.collarColor);
    h += acc('main', '●', t('main'), swatches('jersey.color'), cfg.jersey.color);
    h += acc('pcolor', '◑', t('pcolor'), swatches('jersey.patternColor'), cfg.jersey.patternColor);
    h += acc('print', 'Tᴀ', t('print'), swatches('printColor'), cfg.printColor);
    h += acc('crest', '🛡', t('crest'), t('soon'));
    h += acc('front', '▭', t('front'), field('frontSponsor', t('front')));
    h += acc('backs', '▭', t('backs'), field('backSponsor', t('backs')));
    h += acc('shorts', '🩳', t('shorts'), toggle('shorts.on') + (cfg.shorts.on ? `<p class="sub">${t('pattern')}</p>` + options('shorts.pattern', patterns('shorts')) +
      `<p class="sub">${t('color')}</p>` + swatches('shorts.color') + `<p class="sub">${t('accent')}</p>` + swatches('shorts.patternColor') : ''), cfg.shorts.on ? cfg.shorts.color : null);
    if (socksSold()) h += acc('socks', '🧦', t('socks'), toggle('socks.on') + (cfg.socks.on ? `<p class="sub">${t('color')}</p>` + swatches('socks.color') : ''), cfg.socks.on ? cfg.socks.color : null);
    return h;
  }
  function playersPanel() {
    return `<h2>${t('players')} (${players.length})</h2><div>${t('rules').replace('{min}', sport().minJerseys).replace('{price}', money(sport().namePrice))}</div><div class="roster">${players.map((p, i) =>
      `<input type="text" maxlength="16" data-player="${i}" data-field="name" value="${esc(p.name)}" placeholder="${t('pname')}" aria-label="${t('pname')}">
       <input type="text" inputmode="numeric" maxlength="3" data-player="${i}" data-field="number" value="${esc(p.number)}" placeholder="${SAMPLE_NUMBER}" aria-label="${t('num')}">
       <select data-player="${i}" data-field="size" aria-label="${t('size')}">${SIZES.map(s => `<option ${s === p.size ? 'selected' : ''}>${s}</option>`).join('')}</select>
       <button type="button" data-remove="${i}" aria-label="×" ${players.length <= sport().minJerseys ? 'disabled' : ''}>×</button>`).join('')}</div>
      <div class="opts"><button type="button" id="add" ${players.length >= 50 ? 'disabled' : ''}>${t('add')}</button></div><div id="sum">${summary()}</div>`;
  }
  function confirmPanel() {
    const f = (k, type, label, max) => `<input type="${type}" maxlength="${max}" data-customer="${k}" value="${esc(customer[k])}" placeholder="${label}" aria-label="${label}">`;
    return `<h2>${t('s5')}</h2><div>${summary()}</div>
      ${f('customerName', 'text', t('cname'), 80)}${f('phone', 'tel', t('phone'), 20)}${f('email', 'email', t('email'), 120)}${f('teamName', 'text', t('team'), 60)}
      <textarea rows="3" maxlength="500" data-customer="note" placeholder="${t('note')}" aria-label="${t('note')}">${esc(customer.note)}</textarea>`;
  }

  function preview() {
    const picked = players[Math.min(shown, players.length - 1)];
    const player = {...picked, number: picked.number || SAMPLE_NUMBER};   // preview only, never saved
    $('#stage').innerHTML = `<svg viewBox="0 0 720 600" role="img" aria-label="${t('both')}">${Kit.scene(cfg, view, side, player)}</svg>`;
    $$('.price').forEach(e => e.textContent = money(unit()));
  }

  function render() {
    $$('[data-d]').forEach(e => e.textContent = t(e.dataset.d));
    $$('.tools button').forEach(b => b.classList.toggle('on', b.dataset.view === view));
    if (!cat) { $('#msg').textContent = message ? t(message) : ''; return; }
    $$('[data-sport]').forEach(b => b.classList.toggle('on', b.dataset.sport === cfg.sport));
    const name = sport().name[lang()];
    const balls = {soccer:'⚽', volleyball:'🏐', basketball:'🏀'};
    $('#progress').innerHTML = `<li class="ball" aria-hidden="true">${balls[cfg.sport]}</li>` + [`${t('s1')} (${esc(name)})`, t('s2'), t('s3'), t('s4'), t('s5')].map((s, i) => {
      const n = i + 1, current = step === 1 ? 3 : step + 2;   // step 1 = design, 2 = players, 3 = confirm
      return `<li class="${n < current ? 'done' : n === current ? 'now' : ''}">${n}. ${s}${n < current ? ' ✓' : ''}</li>`;
    }).join('');
    const scrolled = $('.pats')?.scrollTop ?? 0;   // keep the pattern list where it was
    $('#panel').innerHTML = done
      ? `<div class="done-box">${t('ok')} <b>#${done.orderNo}</b><br>${t('total')}: <b>${money(done.total)}</b><br>${t('call')}</div>`
      : step === 1 ? designPanel() : step === 2 ? playersPanel() : confirmPanel();
    if ($('.pats')) $('.pats').scrollTop = scrolled;
    $('#back').hidden = step === 1 || !!done;
    $('#back').textContent = t('back');
    $('#next').textContent = done ? t('newd') : step === 3 ? t('order') : t('next') + ' →';
    $('#next').disabled = false;
    $('#save').disabled = !!done;
    $('#msg').textContent = message ? (Array.isArray(message) ? `${t(message[0])} ${message[1]}` : t(message)) : '';
    preview();
  }

  async function post(url, body) {
    let res;
    try { res = await fetch(url, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)}); }
    catch { message = 'offline'; return null; }
    if (res.ok) return res.json();
    const code = res.status === 400 ? (await res.json().catch(() => ({}))).error : null;
    message = res.status === 429 ? 'busy' : res.status === 400 ? (T.en['e_' + code] ? 'e_' + code : 'err') : 'offline';
    return null;
  }

  document.addEventListener('click', async e => {
    if (e.target.closest('[data-lang]')) { render(); return; }
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.view) {
      if (b.dataset.view === 'flip' && view === 'flip') side = side === 'front' ? 'back' : 'front';
      view = b.dataset.view;
    } else if (b.id === 'zoom') { $('#stage').classList.toggle('zoomed'); return; }
    else if (!cat) return;
    else if (b.dataset.sport) { setSport(b.dataset.sport); step = 1; done = null; message = null; }
    else if (b.dataset.set) set(b.dataset.set, b.dataset.val);
    else if (b.dataset.remove) players.splice(+b.dataset.remove, 1);
    else if (b.id === 'add') players.push({name:'', number:'', size:'L'});
    else if (b.id === 'back') { step--; message = null; }
    else if (b.id === 'next') {
      message = null;
      if (done) { done = null; step = 1; }
      else if (step < 3) { step++; if (step === 2) view = 'both'; }
      else {
        b.disabled = true;
        const res = await post('/api/orders', {design:design(), ...customer, players});
        if (res) done = res;
      }
    } else if (b.id === 'save') {
      const res = await post('/api/designs', design());
      if (res) {
        const link = `${location.origin}${location.pathname}?d=${res.id}`;
        history.replaceState(null, '', link);
        navigator.clipboard?.writeText(link).catch(() => {});
        message = ['saved', link];
      }
    } else return;
    render();
  });

  document.addEventListener('input', e => {
    const d = e.target.dataset;
    if (d.bind) { set(d.bind, e.target.value); preview(); }
    else if (d.player !== undefined) { players[+d.player][d.field] = e.target.value; shown = +d.player; preview(); $('#sum').innerHTML = summary(); }
    else if (d.customer) customer[d.customer] = e.target.value;
    else if (d.check) { set(d.check, e.target.checked); render(); }
  });
  document.addEventListener('toggle', e => { if (e.target.matches?.('#panel details') && e.target.open) open = e.target.dataset.key; }, true);

  (async () => {
    render();
    try {
      const res = await fetch('/api/catalog');
      if (!res.ok) throw new Error(res.status);
      cat = await res.json();
      const id = new URLSearchParams(location.search).get('d');
      if (id) {
        const saved = await fetch(`/api/designs/${encodeURIComponent(id)}`);
        if (saved.ok) Object.assign(cfg, await saved.json());
      }
    } catch { message = 'offline'; }
    render();
  })();
})();
