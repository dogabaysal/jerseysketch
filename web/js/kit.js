// Vector jersey renderer: Kit.figure(config, 'front'|'back', player)
const Kit = (() => {
  let uid = 0;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const SKIN = '#8796a8', EDGE = 'rgba(160,190,215,.55)';
  const JERSEY = {
    soccer:     'M122 92Q150 104 178 92L222 106L256 178L226 194L208 162L212 292Q150 302 88 292L92 162L74 194L44 178L78 106Z',
    volleyball: 'M122 92Q150 104 178 92L218 106L246 164L219 178L204 154L206 292Q150 302 94 292L96 154L81 178L54 164L82 106Z',
    basketball: 'M110 94L130 90Q150 NECK 170 90L190 94Q188 154 214 178L213 300Q150 310 87 300L86 178Q112 154 110 94Z'
  };
  const SHORTS = {
    soccer:     'M90 286H210L222 400L160 406L150 340L140 406L78 400Z',
    volleyball: 'M94 286H206L214 372L160 378L150 334L140 378L86 372Z',
    basketball: 'M88 292H212L224 432L160 438L150 350L140 438L76 432Z'
  };
  const r = (x,y,w,h,c,extra='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${extra}/>`;
  const p = (d,c,extra='') => `<path d="${d}" fill="${c}" ${extra}/>`;

  function pattern(code, c, id, sport) {
    const bars = (from, step, w, vertical) => Array.from({length: 24}, (_, i) =>
      vertical ? r(from + i * step, 70, w, 260, c) : r(30, from + i * step, 240, w, c)).join('');
    switch (code) {
      case 'stripes': return bars(52, 36, 18, true);
      case 'pinstripes': return bars(48, 12, 2.5, true);
      case 'hoops': return bars(112, 40, 20, false);
      case 'halves': return r(150, 70, 130, 260, c);
      case 'sash': return p('M196 80L236 100L104 310L64 300Z', c);
      case 'chevron': return p('M60 140L150 205L240 140L240 172L150 237L60 172Z', c);
      case 'band': return r(30, 165, 240, 46, c);
      case 'sides': return p('M80 150H112L104 310H80Z', c) + p('M220 150H188L196 310H220Z', c);
      case 'sleeves': return sport === 'basketball'
        ? p('M110 90L124 90Q122 165 88 196L80 176Q112 154 110 94Z', c) + p('M190 90L176 90Q178 165 212 196L220 176Q188 154 190 94Z', c)
        : p('M122 90L94 100L40 180L76 200L96 160Z', c) + p('M178 90L206 100L260 180L224 200L204 160Z', c);
      case 'fade': return r(30, 70, 240, 260, `url(#f${id})`);
      case 'checker': return `<rect x="30" y="70" width="240" height="260" fill="url(#k${id})"/>`;
      default: return '';
    }
  }
  function shortsPattern(code, c, id) {
    switch (code) {
      case 'stripe': return p('M95 286H104L90 445H80Z', c) + p('M205 286H196L210 445H220Z', c);
      case 'sides': return p('M90 286H114L96 445H66Z', c) + p('M210 286H186L204 445H234Z', c);
      case 'hem': return r(60, 0, 180, 14, c, 'class="hem"');
      case 'fade': return r(60, 286, 180, 160, `url(#f${id})`);
      default: return '';
    }
  }
  const defs = (id, c) => `<linearGradient id="f${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="${c}" stop-opacity="0"/><stop offset="1" stop-color="${c}"/></linearGradient>
    <pattern id="k${id}" width="40" height="40" patternUnits="userSpaceOnUse">${r(0,0,20,20,c)}${r(20,20,20,20,c)}</pattern>`;

  function collar(cfg, back) {
    const j = cfg.jersey, c = j.collarColor;
    if (cfg.sport === 'basketball') return ''; // basketball jerseys have no collar
    const line = d => p(d, 'none', `stroke="${c}" stroke-width="7" stroke-linejoin="round"`);
    if (back) return line('M122 93Q150 106 178 93');
    if (j.collar === 'v') return p('M122 92Q150 104 178 92L150 130Z', SKIN) + line('M122 92L150 130L178 92');
    if (j.collar === 'polo') return r(143, 100, 14, 44, c) + p('M122 89L150 108L136 126L114 100Z', c, `stroke="${EDGE}"`) +
      p('M178 89L150 108L164 126L186 100Z', c, `stroke="${EDGE}"`) + [116, 130].map(y => `<circle cx="150" cy="${y}" r="2" fill="${EDGE}"/>`).join('');
    return p('M122 92Q150 104 178 92Q150 128 122 92Z', SKIN) + line('M122 92Q150 128 178 92');
  }

  function text(s, x, y, size, color, max) {
    if (!s) return '';
    const fit = s.length * size * .62 > max ? `textLength="${max}" lengthAdjust="spacingAndGlyphs"` : '';
    const light = parseInt(color.slice(1, 3), 16) + parseInt(color.slice(3, 5), 16) > 300;
    return `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="800" fill="${color}" stroke="${light ? '#0006' : '#fff8'}" stroke-width="${size / 18}" paint-order="stroke" ${fit}>${esc(s)}</text>`;
  }

  function figure(cfg, view, player) {
    const id = ++uid, back = view === 'back', s = cfg.sport, j = cfg.jersey, sh = cfg.shorts;
    const body = JERSEY[s].replace('NECK', back ? '108' : '142');
    const hem = {soccer: 388, volleyball: 360, basketball: 420}[s];
    const shorts = sh.on ? sh.color : '#3a4a5c';
    let o = `<defs><clipPath id="j${id}"><path d="${body}"/></clipPath><clipPath id="s${id}"><path d="${SHORTS[s]}"/></clipPath>${defs(id, j.patternColor)}${defs(id + 's', sh.patternColor)}
      <linearGradient id="v${id}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".55" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient></defs>`;
    // mannequin: head, neck, arms, legs
    o += `<ellipse cx="150" cy="46" rx="27" ry="33" fill="${SKIN}"/>` + r(137, 70, 26, 34, SKIN);
    o += p('M88 110Q62 160 58 215L40 322Q46 336 58 326L82 220L106 140Z', SKIN) + p('M212 110Q238 160 242 215L260 322Q254 336 242 326L218 220L194 140Z', SKIN);
    o += p('M98 330L140 330L134 450L130 545H108L102 450Z', SKIN) + p('M202 330L160 330L166 450L170 545H192L198 450Z', SKIN);
    // socks and shoes
    const top = s === 'soccer' ? 436 : 508, sock = cfg.socks.on ? cfg.socks.color : '#e8eef3';
    o += p(`M102 ${top}H136L130 548H108Z`, sock) + p(`M164 ${top}H198L192 548H170Z`, sock);
    if (s === 'volleyball') o += r(100, 428, 36, 30, '#111a26', 'rx="12"') + r(164, 428, 36, 30, '#111a26', 'rx="12"');
    o += p('M106 542H132L134 566Q106 574 86 566Q88 554 106 542Z', '#e8eef3') + p('M194 542H168L166 566Q194 574 214 566Q212 554 194 542Z', '#e8eef3');
    // shorts
    let sp = shortsPattern(sh.pattern, sh.patternColor, id + 's');
    sp = sp.replace('y="0"', `y="${hem}"`);
    o += p(SHORTS[s], shorts) + `<g clip-path="url(#s${id})">${sh.on ? sp : ''}${r(60, 280, 180, 170, `url(#v${id})`)}</g>` + p(SHORTS[s], 'none', `stroke="${EDGE}"`);
    // jersey
    o += `<g clip-path="url(#j${id})">${r(30, 70, 240, 260, j.color)}${pattern(j.pattern, j.patternColor, id, s)}${r(40, 80, 220, 240, `url(#v${id})`)}</g>`;
    o += p(body, 'none', `stroke="${EDGE}" stroke-width="1.5"`) + collar(cfg, back);
    // printing
    const ink = cfg.printColor, name = player?.name ?? '', num = player?.number ?? '';
    if (back) o += text(name.toLocaleUpperCase(), 150, 150, 21, ink, 100) + text(num, 150, 232, 78, ink, 100) + text(cfg.backSponsor, 150, 266, 18, ink, 104);
    else {
      o += text(cfg.frontSponsor, 150, 196, 24, ink, 108);
      o += s === 'soccer' ? text(num, 188, 385, 26, ink, 40) : text(num, 150, 258, 48, ink, 90);
    }
    return `<g>${o}</g>`;
  }

  function thumb(cfg, code) {
    const id = ++uid, body = JERSEY[cfg.sport].replace('NECK', '142'), j = cfg.jersey;
    return `<svg viewBox="40 80 220 236" aria-hidden="true"><defs><clipPath id="j${id}"><path d="${body}"/></clipPath>${defs(id, j.patternColor)}</defs>
      <g clip-path="url(#j${id})">${r(30, 70, 240, 260, j.color)}${pattern(code, j.patternColor, id, cfg.sport)}</g>${p(body, 'none', `stroke="${EDGE}" stroke-width="3"`)}</svg>`;
  }

  // night arena behind the figures, in the site's navy/teal
  function arena(sport) {
    const floor = {soccer: ['#1d7a46', '#0b3a26'], volleyball: ['#b5763c', '#5a3a22'], basketball: ['#a8733f', '#4a3020']}[sport];
    const lamps = x => Array.from({length: 10}, (_, i) => `<circle cx="${x + (i % 5) * 16}" cy="${44 + Math.floor(i / 5) * 14}" r="5" fill="#dff6ff"/>`).join('');
    return `<defs><radialGradient id="glow"><stop offset="0" stop-color="#9fe8ff" stop-opacity=".55"/><stop offset="1" stop-color="#9fe8ff" stop-opacity="0"/></radialGradient>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#030d1c"/><stop offset="1" stop-color="#10404a"/></linearGradient>
      <linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${floor[1]}"/><stop offset="1" stop-color="${floor[0]}"/></linearGradient></defs>
      ${r(0, 0, 720, 600, 'url(#sky)')}<circle cx="92" cy="52" r="120" fill="url(#glow)"/><circle cx="628" cy="52" r="120" fill="url(#glow)"/>${lamps(60)}${lamps(596)}
      ${p('M0 260Q360 210 720 260V430H0Z', '#0b2236')}${p('M0 300Q360 262 720 300', 'none', 'stroke="#35e0c0" stroke-opacity=".35" stroke-width="3"')}
      ${r(0, 430, 720, 170, 'url(#fl)')}${p('M0 520H720M360 430V600', 'none', 'stroke="#fff" stroke-opacity=".3" stroke-width="2"')}
      <ellipse cx="360" cy="520" rx="110" ry="34" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="2"/>`;
  }
  return {figure, thumb, arena};
})();
