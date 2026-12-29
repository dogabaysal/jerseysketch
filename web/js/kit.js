// Photo jersey renderer: Kit.scene(config, view, side, player). Colours and patterns are
// multiplied onto plain white kit photos, so folds and shading stay real.
const Kit = (() => {
  let uid = 0;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const EDGE = 'rgba(160,190,215,.55)';
  const JERSEY = {
    soccer:     'M122 92Q150 104 178 92L222 106L256 178L226 194L208 162L212 292Q150 302 88 292L92 162L74 194L44 178L78 106Z',
    volleyball: 'M122 92Q150 104 178 92L218 106L246 164L219 178L204 154L206 292Q150 302 94 292L96 154L81 178L54 164L82 106Z',
    basketball: 'M110 94L130 90Q150 NECK 170 90L190 94Q188 154 214 178L213 300Q150 310 87 300L86 178Q112 154 110 94Z'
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
  const defs = (id, c) => `<linearGradient id="f${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="${c}" stop-opacity="0"/><stop offset="1" stop-color="${c}"/></linearGradient>
    <pattern id="k${id}" width="40" height="40" patternUnits="userSpaceOnUse">${r(0,0,20,20,c)}${r(20,20,20,20,c)}</pattern>`;

  function text(s, x, y, size, color, max) {
    if (!s) return '';
    const fit = s.length * size * .62 > max ? `textLength="${max}" lengthAdjust="spacingAndGlyphs"` : '';
    const light = parseInt(color.slice(1, 3), 16) + parseInt(color.slice(3, 5), 16) > 300;
    return `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="800" fill="${color}" stroke="${light ? '#0006' : '#fff8'}" stroke-width="${size / 18}" paint-order="stroke" ${fit}>${esc(s)}</text>`;
  }

  const WHITE = '#feffff';
  // Garment outlines, traced on the 1456x1088 photos (left half = front, right half = back).
  const MASK = {"soccer":{"front":["M254 245L241 260L233 277L230 288L229 303L217 349L222 352L223 363L227 362L228 356L243 357L256 361L262 361L267 356L274 357L276 414L272 436L272 459L267 474L264 503L257 528L256 545L457 546L458 539L451 512L450 490L445 471L442 396L446 359L457 359L487 351L496 351L498 363L499 349L503 346L494 310L490 283L479 255L467 242L447 235L399 210L394 211L396 224L385 234L369 240L350 240L334 234L329 228L330 211L328 210L272 239Z","M255 544L248 580L241 635L235 661L236 666L253 674L286 678L318 678L340 673L341 660L348 631L348 615L352 591L359 592L364 635L369 658L368 671L370 674L393 678L432 677L459 673L474 665L468 634L465 595L461 586L462 572L460 558L456 543Z"],"back":["M1049 196L1048 199L1039 207L989 232L970 239L958 254L950 270L947 280L943 311L932 344L933 347L938 349L939 356L943 351L951 351L978 358L982 358L986 352L992 352L994 357L995 370L993 375L995 409L992 439L992 468L987 486L986 504L978 533L976 550L1182 551L1183 542L1177 520L1174 490L1168 459L1168 432L1165 407L1167 358L1169 356L1175 356L1180 361L1211 353L1219 353L1222 360L1223 352L1228 349L1216 307L1214 283L1210 269L1189 239L1173 233L1158 224L1122 207L1115 200L1114 196L1112 196L1110 200L1052 200Z","M976 549L972 564L968 597L966 600L961 641L955 666L957 668L996 679L1022 682L1042 682L1062 678L1064 676L1064 662L1076 600L1083 601L1085 625L1091 657L1091 676L1093 678L1112 682L1137 682L1187 673L1199 668L1194 642L1186 564L1182 548Z"]},"volleyball":{"front":["M490 232L462 225L424 208L418 209L413 215L413 220L403 228L389 232L372 232L356 226L349 220L348 212L341 209L274 239L263 252L254 278L252 294L240 335L240 340L245 345L275 354L297 354L299 377L299 399L297 402L298 416L294 438L295 454L289 478L285 519L282 528L282 532L285 536L466 537L472 534L473 525L470 512L469 488L463 458L463 422L461 411L463 355L465 350L471 350L474 353L479 354L517 344L520 340L505 270L493 242L493 236Z","M282 539L276 566L269 626L264 650L264 657L267 661L284 667L315 672L343 672L362 666L365 662L366 642L373 614L373 607L375 604L383 605L391 651L390 662L393 666L412 672L440 672L467 668L485 663L489 660L490 651L488 646L479 561L475 541L472 537L288 536Z"],"back":["M962 231L954 238L943 255L943 261L938 275L934 305L925 334L925 339L930 344L970 354L983 352L985 355L988 377L988 399L985 423L985 459L979 487L976 524L973 532L974 540L980 543L1164 542L1167 538L1167 530L1164 518L1161 483L1155 457L1155 428L1153 418L1154 404L1151 393L1155 355L1166 355L1208 344L1212 339L1212 333L1203 301L1199 269L1188 245L1186 233L1184 231L1174 230L1155 223L1099 194L1036 195L1014 208Z","M973 543L964 582L964 597L959 644L957 649L957 656L961 661L990 668L1012 671L1035 671L1054 665L1057 661L1057 641L1067 591L1073 591L1075 594L1075 608L1084 649L1083 661L1087 666L1105 671L1129 671L1152 668L1177 662L1182 659L1183 651L1181 647L1172 566L1168 545L1165 541L979 540Z"]},"basketball":{"front":["M460 218L427 201L415 223L403 234L387 241L373 240L362 234L349 219L347 207L350 205L348 203L337 205L304 223L304 250L297 283L297 292L301 309L300 329L303 340L303 394L300 416L291 442L293 446L298 448L299 453L338 462L432 462L456 456L459 454L461 449L468 445L468 437L463 418L462 344L465 279L460 247L460 235L463 221Z","M297 455L290 466L284 490L269 606L259 666L268 672L281 676L310 680L342 681L364 676L366 656L373 621L373 612L380 611L388 655L388 674L391 678L410 683L427 683L469 678L492 670L494 666L488 632L487 613L485 611L485 595L482 588L483 573L481 570L475 514L470 482L462 459L457 457L432 464L338 463Z"],"back":["M998 219L990 228L995 230L992 281L994 294L993 312L998 336L998 397L996 420L991 442L992 445L1003 449L1075 442L1160 449L1168 446L1171 443L1171 438L1164 416L1160 377L1160 349L1168 311L1169 276L1167 271L1165 248L1165 228L1168 226L1161 218L1133 205L1130 202L1112 195L1099 198L1062 198L1051 194Z","M1002 446L1000 448L1001 455L996 462L992 474L987 497L978 572L976 604L967 667L992 674L1030 679L1051 679L1067 675L1069 653L1078 603L1085 602L1096 657L1096 673L1099 676L1109 678L1138 678L1170 674L1195 668L1197 663L1189 608L1179 510L1170 467L1162 454L1163 447L1087 441Z"]}};
  // torso: centre x, shoulder y, hem y, width. legs: outer edge x of the shorts (left top/bottom, right top/bottom), top y, bottom y.
  // neck: left x, right x, y, dip. print: centre x, then y of each printed line.
  const FIT = {
    soccer: {
      front: {torso: [357, 212, 546, 196], legs: [256, 237, 458, 473, 545, 684], neck: [318, 403, 214, 34], print: {cx: 358, sponsor: 350, num: [424, 650, 40]}},
      back:  {torso: [1082, 196, 552, 200], legs: [977, 958, 1180, 1199, 550, 686], neck: [1047, 1118, 201, 9], print: {cx: 1082, name: 290, num: [1082, 425, 125], sponsor: 478}}},
    volleyball: {
      front: {torso: [380, 204, 537, 192], legs: [280, 264, 476, 494, 538, 676], neck: [346, 420, 208, 30], print: {cx: 381, sponsor: 338, num: [381, 440, 78]}},
      back:  {torso: [1071, 193, 543, 190], legs: [973, 955, 1170, 1188, 542, 676], neck: [1036, 1107, 196, 9], print: {cx: 1071, name: 282, num: [1071, 415, 122], sponsor: 468}}},
    basketball: {
      front: {torso: [381, 200, 462, 176], legs: [293, 262, 465, 493, 455, 682], print: {cx: 382, sponsor: 292, num: [382, 396, 86]}},
      back:  {torso: [1081, 195, 448, 178], legs: [999, 968, 1166, 1197, 446, 683], print: {cx: 1081, name: 264, num: [1081, 372, 104], sponsor: 414}}}
  };
  const photoUrl = sport => `img/models/${sport}.jpg`;
  Object.keys(MASK).forEach(s => { new Image().src = photoUrl(s); });

  function jerseyPattern(code, c, id, sport, fit, mask) {
    const [cx, top, hem, w] = fit.torso;
    if (code === 'sleeves') {
      const edge = sport === 'basketball' ? 18 : 6, depth = sport === 'basketball' ? 130 : 175;
      return r(cx - 200, top, 200 - w / 2 + edge, depth, c) + r(cx + w / 2 - edge, top, 200 - w / 2 + edge, depth, c);
    }
    const sx = w / 124, sy = (hem - top) / 208;
    return `<g transform="translate(${cx - 150 * sx} ${top - 92 * sy}) scale(${sx} ${sy})">${pattern(code, c, id, sport)}</g>`;
  }

  function shortsPattern(code, c, id, fit) {
    const [lt, lb, rt, rb, top, bottom] = fit.legs;
    const strip = (a, b, t, u, from, to) => p(`M${a + from} ${t}L${a + to} ${t}L${b + to} ${u}L${b + from} ${u}Z`, c);
    const down = (from, to) => strip(lt, lb, top - 10, bottom + 10, from, to) + strip(rt, rb, top - 10, bottom + 10, -to, -from);
    switch (code) {
      case 'stripe': return down(10, 26);
      case 'sides': return down(-10, 36);
      case 'hem': return r(lb - 10, bottom - 26, rb - lb + 20, 40, c);
      case 'fade': return r(lb - 10, top, rb - lb + 20, bottom - top + 6, `url(#f${id})`);
      default: return '';
    }
  }

  // Printed or contrasting neckline. Nothing is drawn until a collar or collar colour is chosen.
  function collar(cfg, back, fit) {
    const j = cfg.jersey, c = j.collarColor;
    if (!fit.neck || (!j.collar && c === WHITE)) return '';
    const [a, b, y, dip] = fit.neck, mid = (a + b) / 2;
    const line = d => (c === WHITE ? p(d, 'none', `stroke="${EDGE}" stroke-width="12" stroke-linejoin="round"`) : '') +
      p(d, 'none', `stroke="${c}" stroke-width="9" stroke-linejoin="round"`);
    const round = `M${a} ${y}Q${mid} ${y + dip * 2} ${b} ${y}`;
    if (back || !j.collar || j.collar === 'crew') return line(round);
    if (j.collar === 'v') return line(`M${a} ${y}L${mid} ${y + dip + 24}L${b} ${y}`);
    const flap = s => p(`M${mid - s * 37} ${y - 4}L${mid} ${y + 30}L${mid - s * 17} ${y + 56}L${mid - s * 52} ${y + 16}Z`, c, `stroke="${EDGE}" stroke-width="2"`);
    return r(mid - 9, y + 30, 18, 62, c, `stroke="${EDGE}" stroke-width="2"`) + flap(1) + flap(-1) +
      [50, 72].map(d => `<circle cx="${mid}" cy="${y + d}" r="3" fill="${EDGE}"/>`).join('');
  }

  // Coloured layers for one side of the photo, in photo coordinates.
  function kit(cfg, view, player) {
    const id = ++uid, back = view === 'back', s = cfg.sport, j = cfg.jersey, sh = cfg.shorts;
    const fit = FIT[s][view], [jd, sd] = MASK[s][view], pr = fit.print;
    const paint = (clip, body) => `<g clip-path="url(#${clip}${id})" style="mix-blend-mode:multiply">${body}</g>`;
    let o = `<defs><clipPath id="j${id}"><path d="${jd}"/></clipPath><clipPath id="s${id}"><path d="${sd}"/></clipPath>${defs(id, j.patternColor)}${defs(id + 's', sh.patternColor)}</defs>`;
    if (sh.on) o += paint('s', r(0, 0, 1456, 1088, sh.color) + shortsPattern(sh.pattern, sh.patternColor, id + 's', fit));
    o += paint('j', r(0, 0, 1456, 1088, j.color) + jerseyPattern(j.pattern, j.patternColor, id, s, fit, jd));
    o += collar(cfg, back, fit);
    const ink = cfg.printColor, name = player?.name ?? '', num = player?.number ?? '';
    const [nx, ny, size] = pr.num ?? [0, 0, 0];
    if (back) o += text(name.toLocaleUpperCase(), pr.cx, pr.name, 32, ink, 170) + text(num, nx, ny, size, ink, 170) + text(cfg.backSponsor, pr.cx, pr.sponsor, 28, ink, 160);
    else o += text(cfg.frontSponsor, pr.cx, pr.sponsor, 36, ink, 165) + text(num, nx, ny, size, ink, s === 'soccer' ? 55 : 140);
    return o;
  }

  const image = (sport, extra = '') => `<image href="${photoUrl(sport)}" width="1456" height="1088" ${extra}/>`;
  const layers = (cfg, views, player) => `<g style="isolation:isolate">${image(cfg.sport)}${views.map(v => kit(cfg, v, player)).join('')}</g>`;

  // view: 'both' | 'flip' (one side) | 'shorts'. Returns the inside of a 720x600 SVG.
  function scene(cfg, view, side, player) {
    if (view === 'both') return `<svg width="720" height="600" viewBox="73 0 1310 1088">${layers(cfg, ['front', 'back'], player)}</svg>`;
    const backdrop = `<image href="${photoUrl(cfg.sport)}" x="-40" y="-40" width="800" height="680" preserveAspectRatio="xMidYMid slice" style="filter:blur(14px) brightness(.45)"/>`;
    if (view === 'flip') return `${backdrop}<svg x="159.3" width="401.4" height="600" viewBox="${side === 'back' ? 728 : 0} 0 728 1088">${layers(cfg, [side], player)}</svg>`;
    return ['front', 'back'].map((v, i) => {
      const [cx] = FIT[cfg.sport][v].torso, top = FIT[cfg.sport][v].legs[4];
      return `<svg x="${i * 360}" width="360" height="600" viewBox="${cx - 150} ${top - 140} 300 500">${layers(cfg, [v], player)}</svg>`;
    }).join('');
  }

  function thumb(cfg, code) {
    const id = ++uid, body = JERSEY[cfg.sport].replace('NECK', '142'), j = cfg.jersey;
    return `<svg viewBox="40 80 220 236" aria-hidden="true"><defs><clipPath id="j${id}"><path d="${body}"/></clipPath>${defs(id, j.patternColor)}</defs>
      <g clip-path="url(#j${id})">${r(30, 70, 240, 260, j.color)}${pattern(code, j.patternColor, id, cfg.sport)}</g>${p(body, 'none', `stroke="${EDGE}" stroke-width="3"`)}</svg>`;
  }

  return {scene, thumb};
})();
