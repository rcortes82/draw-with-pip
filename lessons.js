/* Draw with Pip — lesson library.
   Each lesson is plain data. See LESSON-FORMAT.md for the schema.
   Canvas is 400 x 400. Light always comes from the top left. */
(function () {
  const rad = a => a * Math.PI / 180;
  const f = n => n.toFixed(1);
  // Arc of an ellipse centred on (cx,cy), angles in degrees, drawn clockwise on screen.
  function arcE(cx, cy, rx, ry, a0, a1) {
    const p = a => f(cx + rx * Math.cos(rad(a))) + ',' + f(cy + ry * Math.sin(rad(a)));
    return 'M' + p(a0) + ' A' + f(rx) + ',' + f(ry) + ' 0 ' + (a1 - a0 > 180 ? 1 : 0) + ' 1 ' + p(a1);
  }
  // Tilted oval as a single stroke starting at the top.
  function oval(cx, cy, rx, ry, rot) {
    let d = ''; const r = rad(rot);
    for (let i = 0; i <= 48; i++) {
      const t = i / 48 * 2 * Math.PI - Math.PI / 2, x = rx * Math.cos(t), y = ry * Math.sin(t);
      d += (i ? 'L' : 'M') + f(cx + x * Math.cos(r) - y * Math.sin(r)) + ',' + f(cy + x * Math.sin(r) + y * Math.cos(r));
    }
    return d;
  }
  // Circle as one stroke starting at the top: left half then right half.
  const circ = (cx, cy, r) => 'M' + cx + ',' + (cy - r) + ' a' + r + ',' + r + ' 0 1 0 0,' + (2 * r) + ' a' + r + ',' + r + ' 0 1 0 0,' + (-2 * r);

  /* ---------- Shiny apple ---------- */
  const AP = 'M200,140 C222,118 272,112 294,150 C316,190 308,262 272,300 C248,326 220,324 200,314 C180,324 152,326 128,300 C92,262 84,190 106,150 C128,112 178,118 200,140 Z';
  const aShade = [96, 88, 80, 72, 64].map((r, i) => ({ d: arcE(200, 222, r, r, -50 + i * 6, 120 - i * 10), tone: 'shade', clip: 1, arrow: i === 0 }));
  const aDark = [98, 93, 88].map((r, i) => ({ d: arcE(200, 222, r, r, -25 + i * 8, 100 - i * 8), tone: 'dark', clip: 1, arrow: i === 0 }));
  aDark.push({ d: 'M184,143 Q200,152 216,143', tone: 'dark' });
  const aCast = [326, 331, 336, 341].map(y => { const dx = Math.round(88 * Math.sqrt(1 - ((y - 333) / 11) ** 2)); return { d: 'M' + (232 - dx) + ',' + y + ' L' + (232 + dx) + ',' + y, tone: 'shade' }; });
  aCast.unshift({ d: 'M168,323 Q205,331 248,321', tone: 'dark', arrow: 1 });
  const aFreckles = [[236, 170], [262, 196], [222, 214], [250, 238], [214, 262], [178, 236], [196, 186], [270, 262], [236, 286], [168, 278]]
    .map(([x, y]) => ({ d: 'M' + x + ',' + y + ' l3,4', tone: 'dark' }));

  const apple = {
    id: 'apple', name: 'Shiny apple', theme: 'food', minTier: 1, maxTier: 4, skills: 'shapes, light and shading',
    clip: AP,
    twists: ['draw a little worm peeking out of it', 'give it a big bite mark', 'draw two more apples to make a bowl of fruit', 'turn it into a house for a ladybird'],
    steps: [
      { t: 'Get ready', say: 'Find a pencil and a piece of paper. Hold your pencil gently, like holding a little bird. This is the shiny apple we will draw together.', p: 1, preview: 1 },
      { t: 'Big light circle', lv: [2, 3, 4], say: 'Draw a big circle, very lightly. Do the left side first, then the right side. It is a helper line, so it does not need to be perfect.', p: 1,
        strokes: [{ d: 'M200,122 A100,100 0 0 0 200,322', tone: 'guide', arrow: 1 }, { d: 'M200,122 A100,100 0 0 1 200,322', tone: 'guide', arrow: 1 }] },
      { t: 'Middle line', lv: [2, 3, 4], say: 'Draw a light line straight down through the middle of your circle. Start at the top and go down.', p: 1,
        strokes: [{ d: 'M200,92 L200,345', tone: 'guide', arrow: 1 }] },
      { t: 'Apple shape', say: 'Start at the little dip at the top. Draw down the left side, round and full, then curve in at the bottom. Now do the same on the right side.',
        say1: 'Start at the little dip at the top. Go round the left side, all the way to the bottom. Then go round the right side.', p: 2,
        strokes: [{ d: 'M200,140 C178,118 128,112 106,150 C84,190 92,262 128,300 C152,326 180,324 200,314', tone: 'line', arrow: 1 },
                  { d: 'M200,140 C222,118 272,112 294,150 C316,190 308,262 272,300 C248,326 220,324 200,314', tone: 'line', arrow: 1 }] },
      { t: 'Stem and leaf', say: 'Draw a short curved stem going up from the dip. Then add a leaf, like a little boat, with a line down its middle.', p: 2,
        strokes: [{ d: 'M200,142 C197,122 200,104 208,88', tone: 'stem', arrow: 1 }, { d: 'M206,110 C220,84 252,78 272,86 C258,108 232,116 206,110', tone: 'line', arrow: 1 },
                  { d: 'M210,108 C232,98 252,90 270,87', tone: 'shade', arrow: 1 }] },
      { t: 'Rub out helpers', lv: [2, 3, 4], say: 'Gently rub out the circle and the middle line. Your apple shape stays.', p: 0, erase: 1 },
      { t: 'Find the light', lv: [2, 3, 4], say: 'The light is coming from the top left, like the sun. Draw a tiny, light oval where the apple shines. We keep this spot white.', p: 1, sun: 1, ray: 1,
        strokes: [{ d: oval(150, 186, 15, 27, 28), tone: 'hl', arrow: 1 }] },
      { t: 'Shadow side', say: 'Shade the side away from the light. Draw curved lines that hug the apple, like the lines on a ball. Keep your pencil light.',
        say1: 'Colour the right side of your apple with soft, curvy lines. Press very lightly.', p: 1, strokes: aShade },
      { t: 'Make it darker', lv: [3, 4], say: 'Press a little harder and go over the edge of the shadow side again. Dark near the edge makes the apple look round.', p: 3, strokes: aDark },
      { t: 'Table shadow', lv: [2, 3, 4], say: "Draw short, flat lines under the apple, on the right side. This is the apple's shadow on the table. Make it darkest right under the apple.", p: 2, strokes: aCast },
      { t: 'Reflected light', lv: [4], say: 'Pro trick: light bounces off the table back up onto the apple. Use your eraser to lift a thin, soft line just inside the bottom of the shadow side.', p: 0,
        strokes: [{ d: arcE(200, 222, 89, 89, 25, 100), tone: 'lift', clip: 1, arrow: 1 }] },
      { t: 'Apple freckles', lv: [3, 4], say: 'Real apples have tiny freckles. Add a few tiny dashes, curving with the shape of the apple. Leave the shiny spot clean.', p: 2, strokes: aFreckles },
      { t: 'All done!', say: 'You did it! Hold your drawing next to the screen. What looks the same? What would you like to try next time?', done: 1 }
    ]
  };

  /* ---------- Little owl ---------- */
  const OB = 'M200,125 A95,115 0 1 0 200,355 A95,115 0 1 0 200,125 Z';
  const scallop = (x, y) => ({ d: 'M' + (x - 10) + ',' + y + ' Q' + x + ',' + (y + 14) + ' ' + (x + 10) + ',' + y, tone: 'line' });
  const tummy = [[180, 268], [200, 268], [220, 268], [170, 292], [190, 292], [210, 292], [230, 292], [180, 316], [200, 316], [220, 316]].map(([x, y]) => scallop(x, y));
  tummy[0].arrow = 1;
  const oShade = [[.94, -10, 100], [.87, 0, 95], [.80, 10, 90], [.73, 20, 85]].map(([k, a0, a1], i) => ({ d: arcE(200, 240, 95 * k, 115 * k, a0, a1), tone: 'shade', clip: 1, arrow: i === 0 }));
  oShade.push({ d: 'M178,372 L248,374', tone: 'dark' }, { d: 'M184,377 L242,378', tone: 'shade' });
  const flicks = [];
  for (let y = 248; y <= 318; y += 14) { const x = 132 + (y - 248) * 0.16; flicks.push({ d: 'M' + f(x) + ',' + y + ' l9,9', tone: 'shade' }, { d: 'M' + f(400 - x) + ',' + y + ' l-9,9', tone: 'shade' }); }
  flicks.unshift({ d: 'M134,166 Q160,150 192,170', tone: 'dark', arrow: 1 }, { d: 'M266,166 Q240,150 208,170', tone: 'dark', arrow: 1 }, { d: 'M190,144 l6,8 l6,-8', tone: 'shade' });

  const oDeep = [{ d: arcE(200, 240, 92, 112, 0, 90), tone: 'dark', clip: 1, arrow: 1 }, { d: arcE(238, 200, 39, 39, -10, 100), tone: 'dark' },
    { d: arcE(162, 200, 39, 39, 20, 110), tone: 'dark' }, { d: 'M70,389 C150,383 260,395 340,385', tone: 'dark' }];
  // Small owl head showing a feeling, for the Animator feelings sheet.
  function face(x, y, kind) {
    const s = [{ d: circ(x, y, 50), tone: 'line', arrow: kind === 'happy' ? 1 : 0 },
      { d: 'M' + (x - 34) + ',' + (y - 36) + ' L' + (x - 42) + ',' + (y - 68) + ' L' + (x - 14) + ',' + (y - 47), tone: 'line' },
      { d: 'M' + (x + 34) + ',' + (y - 36) + ' L' + (x + 42) + ',' + (y - 68) + ' L' + (x + 14) + ',' + (y - 47), tone: 'line' }];
    const pair = (l, r) => s.push({ d: l, tone: 'line' }, { d: r, tone: 'line' });
    if (kind === 'happy') pair('M' + (x - 30) + ',' + (y - 2) + ' Q' + (x - 20) + ',' + (y - 18) + ' ' + (x - 10) + ',' + (y - 2), 'M' + (x + 10) + ',' + (y - 2) + ' Q' + (x + 20) + ',' + (y - 18) + ' ' + (x + 30) + ',' + (y - 2));
    if (kind === 'sleepy') { pair('M' + (x - 30) + ',' + (y - 6) + ' Q' + (x - 20) + ',' + (y + 3) + ' ' + (x - 10) + ',' + (y - 6), 'M' + (x + 10) + ',' + (y - 6) + ' Q' + (x + 20) + ',' + (y + 3) + ' ' + (x + 30) + ',' + (y - 6)); s.push({ d: 'M' + (x + 40) + ',' + (y - 74) + ' h12 l-12,12 h12', tone: 'shade' }); }
    if (kind === 'cross') { s.push({ d: 'M' + (x - 33) + ',' + (y - 24) + ' L' + (x - 8) + ',' + (y - 13), tone: 'dark' }, { d: 'M' + (x + 33) + ',' + (y - 24) + ' L' + (x + 8) + ',' + (y - 13), tone: 'dark' });
      pair(circ(x - 19, y, 9), circ(x + 19, y, 9)); s.push({ d: circ(x - 17, y + 2, 4), tone: 'fill' }, { d: circ(x + 17, y + 2, 4), tone: 'fill' }); }
    s.push({ d: 'M' + (x - 6) + ',' + (y + 12) + ' L' + x + ',' + (y + 22) + ' L' + (x + 6) + ',' + (y + 12) + ' Z', tone: 'line' });
    return s;
  }

  /* ---------- shared helpers for the character lessons ---------- */
  const rrect = (x, y, w, h, r) => 'M' + (x + r) + ',' + y + ' H' + (x + w - r) + ' Q' + (x + w) + ',' + y + ' ' + (x + w) + ',' + (y + r) + ' V' + (y + h - r) + ' Q' + (x + w) + ',' + (y + h) + ' ' + (x + w - r) + ',' + (y + h) + ' H' + (x + r) + ' Q' + x + ',' + (y + h) + ' ' + x + ',' + (y + h - r) + ' V' + (y + r) + ' Q' + x + ',' + y + ' ' + (x + r) + ',' + y + ' Z';
  const spark = (x, y, r) => 'M' + x + ',' + (y - r) + ' Q' + x + ',' + y + ' ' + (x + r) + ',' + y + ' Q' + x + ',' + y + ' ' + x + ',' + (y + r) + ' Q' + x + ',' + y + ' ' + (x - r) + ',' + y + ' Q' + x + ',' + y + ' ' + x + ',' + (y - r) + ' Z';
  const dot = (x, y, r) => 'M' + (x - r) + ',' + y + ' a' + r + ',' + r + ' 0 1 0 ' + (2 * r) + ',0 a' + r + ',' + r + ' 0 1 0 ' + (-2 * r) + ',0';
  const eye = (x, y, r, px, py) => [{ d: circ(x, y, r), tone: 'line' }, { d: dot(x + (px || 0), y + (py || 0), Math.round(r * .5)), tone: 'fill' }, { d: dot(x + (px || 0) + Math.round(r * .25), y + (py || 0) - Math.round(r * .25), Math.max(2, Math.round(r * .18))), tone: 'white' }];
  const hatch = (xs, y0, y1) => xs.map((x, i) => ({ d: 'M' + x + ',' + y0 + ' L' + x + ',' + y1, tone: 'shade', clip: 1, arrow: i === 0 }));
  const flat = (ys, x0, x1) => ys.map((y, i) => ({ d: 'M' + (x0 + i * 6) + ',' + y + ' L' + (x1 - i * 6) + ',' + y, tone: 'shade', arrow: i === 0 }));
  const fair = arr => { arr[0].arrow = 1; return arr; };

  /* ---------- Little owl: five tiers, from colouring-book outline to ink illustration ---------- */
  let os = 11; const orr = () => (os = (os * 16807) % 2147483647) / 2147483647;
  const OW = {
    body: 'M132,124 C160,98 240,98 268,124 C300,154 310,210 304,262 C298,312 278,342 250,354 C230,362 170,362 150,354 C122,342 102,312 96,262 C90,210 100,154 132,124 Z',
    disc: 'M200,150 C185,128 140,124 122,150 C104,176 110,220 140,236 C160,246 186,240 200,252 C214,240 240,246 260,236 C290,220 296,176 278,150 C260,124 215,128 200,150 Z',
    chest: 'M150,262 C150,302 166,338 200,346 C234,338 250,302 250,262 C232,272 216,270 200,262 C184,270 168,272 150,262 Z',
    wingL: 'M112,226 C92,268 96,322 142,352 C152,328 154,294 150,262 C142,246 128,234 112,226 Z',
    wingR: 'M288,226 C308,268 304,322 258,352 C248,328 246,294 250,262 C258,246 272,234 288,226 Z',
    branch: 'M28,372 C120,362 250,362 372,350 L372,366 C250,380 120,382 28,388 Z'
  };
  const bz = (P, t) => { const u = 1 - t; return [u * u * u * P[0][0] + 3 * u * u * t * P[1][0] + 3 * u * t * t * P[2][0] + t * t * t * P[3][0], u * u * u * P[0][1] + 3 * u * u * t * P[1][1] + 3 * u * t * t * P[2][1] + t * t * t * P[3][1]]; };
  const L2 = (x0, y0, x1, y1, tone, ex) => Object.assign({ d: 'M' + f(x0) + ',' + f(y0) + ' L' + f(x1) + ',' + f(y1), tone }, ex || {});
  const Q2 = (x0, y0, cx, cy, x1, y1, tone, ex) => Object.assign({ d: 'M' + f(x0) + ',' + f(y0) + ' Q' + f(cx) + ',' + f(cy) + ' ' + f(x1) + ',' + f(y1), tone }, ex || {});
  const Uq = (x, y, w, tone) => ({ d: 'M' + f(x - w) + ',' + f(y) + ' Q' + f(x) + ',' + f(y + w * 1.4) + ' ' + f(x + w) + ',' + f(y), tone: tone || 'line' });
  const inE = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
  const first = a => { if (a.length) a[0].arrow = 1; return a; };
  const EYES = [[163, 190], [237, 190]];

  const owlEyes = [];
  for (const [cx, cy] of EYES) owlEyes.push({ d: circ(cx, cy, 30), tone: 'line', arrow: 1 });
  for (const [cx, cy] of EYES) { const px = cx + (cx < 200 ? 3 : -3); owlEyes.push({ d: dot(px, cy + 2, 14), tone: 'fill' }, { d: dot(px + 5, cy - 4, 5), tone: 'white' }, { d: dot(px - 5, cy + 8, 2), tone: 'white' }); }

  // Easy chest pattern, then a second staggered set for Intermediate and up
  const chestU = (y0, off) => { const a = []; let r = 0; for (let y = y0; y <= 340; y += 14, r++) for (let x = 156 + ((r % 2) ? 9 : 0) + off; x <= 246; x += 18) if (inE(x, y, 200, 304, 44, 40)) a.push(Uq(x, y, 6)); return first(a); };
  const chestEasy = chestU(280, 0), chestMore = chestU(287, 4.5);

  const wingLP = [[112, 226], [92, 268], [96, 322], [142, 352]], wingRP = wingLP.map(([x, y]) => [400 - x, y]);
  const wingHatch = (P, side, clip) => { const a = []; for (let t = 0.05; t < 0.97; t += 0.04) { const [x, y] = bz(P, t), [x2, y2] = bz(P, t + 0.01); let tx = x2 - x, ty = y2 - y; const m = Math.hypot(tx, ty); tx /= m; ty /= m; const nx = side * ty, ny = -side * tx, len = 13 + orr() * 8; a.push(L2(x + nx * 2, y + ny * 2, x + nx * len + tx * 5, y + ny * len + ty * 5, 'fine', { clip })); } return first(a); };
  const wingEasy = [{ d: 'M120,268 C114,294 120,318 136,336', tone: 'line', arrow: 1 }, { d: 'M133,268 C129,292 133,316 146,334', tone: 'line' }, { d: 'M280,268 C286,294 280,318 264,336', tone: 'line', arrow: 1 }, { d: 'M267,268 C271,292 267,316 254,334', tone: 'line' }];
  const wingLayers = first([[118, 250], [132, 248], [124, 262], [138, 260], [282, 250], [268, 248], [276, 262], [262, 260]].map(([x, y]) => Uq(x, y, 6)).concat([[128, 338], [140, 344], [272, 338], [260, 344]].map(([x, y]) => Uq(x, y, 5, 'shade'))));
  const wingCross = []; for (const [clip, x0, x1] of [['wingL', 96, 152], ['wingR', 248, 304]]) for (let y = 272; y < 352; y += 6) for (let x = x0; x < x1; x += 6) wingCross.push(L2(x, y, x + (clip === 'wingL' ? 6 : -6), y + 6, 'hair', { clip }));
  first(wingCross);

  const toe = x => 'M' + (x - 4.5) + ',352 L' + (x - 4.5) + ',366 Q' + (x - 4.5) + ',372 ' + x + ',372 Q' + (x + 4.5) + ',372 ' + (x + 4.5) + ',366 L' + (x + 4.5) + ',352';
  const TOES = [168, 178, 188, 212, 222, 232];
  const owlFeet = first(TOES.map(x => ({ d: toe(x), tone: 'line' })));
  const talons = first(TOES.map(x => Q2(x - 2, 371, x, 379, x + 4, 374, 'dark')));
  const tailX = [182, 191, 200, 209];
  const owlTail = first(tailX.map(x => ({ d: 'M' + x + ',384 L' + x + ',393 Q' + (x + 4.5) + ',399 ' + (x + 9) + ',393 L' + (x + 9) + ',384', tone: 'line' })));
  const tailHatch = first([].concat(...tailX.map(x => [L2(x + 3, 386, x + 3, 394, 'hair'), L2(x + 6, 386, x + 6, 394, 'hair')])));
  const yb = x => 388 - (x - 28) * 22 / 344 - 6 * Math.sin(Math.PI * (x - 28) / 344);
  const owlBranch = [{ d: 'M28,372 C120,362 250,362 372,350', tone: 'line', arrow: 1 }, { d: 'M28,388 C120,382 250,380 372,366', tone: 'line', arrow: 1 }, { d: 'M28,372 C22,378 22,384 28,388', tone: 'line' }, { d: 'M372,350 C378,356 378,362 372,366', tone: 'line' }];
  const branchHatch = []; for (let x = 36; x < 368; x += 7) branchHatch.push(L2(x, yb(x) - 2, x + 5, yb(x) - 11, 'fine', { clip: 'branch' }));
  branchHatch.push({ d: 'M326,357 C334,342 346,334 362,326', tone: 'line', arrow: 1 }, { d: 'M341,342 L358,341', tone: 'line' }); first(branchHatch);
  const branchDeep = [{ d: 'M50,378 Q150,370 238,371', tone: 'hair', arrow: 1 }, { d: 'M262,368 Q310,364 352,359', tone: 'hair' }, { d: oval(300, 364, 7, 3, -5), tone: 'line' }, Q2(158, 372, 200, 380, 244, 370, 'dark', { clip: 'branch' })];
  for (let x = 40; x < 368; x += 10) branchDeep.push(L2(x, yb(x) - 2, x - 5, yb(x) - 10, 'hair', { clip: 'branch' }));

  const lids = [{ d: 'M131,180 Q163,136 195,180', tone: 'line', arrow: 1 }, { d: 'M205,180 Q237,136 269,180', tone: 'line' }, { d: 'M184,152 Q195,158 200,168 Q205,158 216,152', tone: 'line', arrow: 1 }];
  const tuftLines = [{ d: 'M112,96 C122,104 130,112 136,120', tone: 'shade', arrow: 1 }, { d: 'M106,88 C116,97 124,106 130,114', tone: 'shade' }, { d: 'M288,96 C278,104 270,112 264,120', tone: 'shade' }, { d: 'M294,88 C284,97 276,106 270,114', tone: 'shade' }];
  const eyeDetail = []; for (const [cx, cy] of EYES) { const px = cx + (cx < 200 ? 3 : -3); eyeDetail.push({ d: circ(px, cy + 2, 22), tone: 'shade' }); for (let a = 0; a < 360; a += 30) { const t = rad(a); eyeDetail.push(L2(px + 15 * Math.cos(t), cy + 2 + 15 * Math.sin(t), px + 22 * Math.cos(t), cy + 2 + 22 * Math.sin(t), 'hair')); } eyeDetail.push({ d: arcE(cx, cy, 26, 26, 25, 155), tone: 'fine' }); }
  first(eyeDetail);
  const discRays = []; EYES.forEach(([cx, cy], i) => { for (let a = 0; a < 360; a += 12) { const d = ((a - (i ? 180 : 0)) + 540) % 360 - 180; if (Math.abs(d) < 42) continue; const t = rad(a), r2 = 44 + orr() * 10; discRays.push(L2(cx + 33 * Math.cos(t), cy + 33 * Math.sin(t), cx + r2 * Math.cos(t), cy + r2 * Math.sin(t), 'hair', { clip: 'disc' })); } }); first(discRays);
  const discDeep = []; EYES.forEach(([cx, cy], i) => { for (let a = 0; a < 360; a += 8) { const d = ((a - (i ? 180 : 0)) + 540) % 360 - 180; if (Math.abs(d) < 48) continue; const t = rad(a); discDeep.push(L2(cx + 48 * Math.cos(t), cy + 48 * Math.sin(t), cx + (60 + orr() * 8) * Math.cos(t), cy + (60 + orr() * 8) * Math.sin(t), 'hair', { clip: 'disc' })); } });
  discDeep.push(...EYES.map(([cx, cy]) => ({ d: circ(cx, cy, 31), tone: 'dark' })), Q2(148, 244, 174, 254, 197, 256, 'dark'), Q2(252, 244, 226, 254, 203, 256, 'dark'), L2(203, 240, 203, 256, 'hair'), L2(206, 238, 205, 250, 'hair')); first(discDeep);
  const flicksAll = []; for (let x = 140; x <= 260; x += 7) { const top = Math.abs(x - 200) < 16 ? 146 : 128; for (let y = 118 + (x % 2) * 3; y < top; y += 8) flicksAll.push(Q2(x, y, x + 2, y + 4, x + 1, y + 8, 'hair', { clip: 'body' })); }
  for (let a = 200; a <= 340; a += 9) { const t = rad(a), x = 200 + 66 * Math.cos(t) * -1, y = 300 + 52 * Math.sin(t) * -1; if (y > 250) flicksAll.push(Q2(x, y, x + 3, y + 4, x + 1, y + 9, 'hair', { clip: 'body' })); }
  first(flicksAll);
  const chestFluff = []; { let r = 0; for (let y = 268; y < 344; y += 8, r++) for (let x = 154 + (r % 2) * 3.5; x < 248; x += 7) if (inE(x, y, 200, 304, 46, 40) && orr() > .2) chestFluff.push(Q2(x, y, x + 2, y + 4, x, y + 8, 'hair', { clip: 'chest' })); } first(chestFluff);
  const bodyShade = []; for (let y = 136; y < 356; y += 6) for (let x = 230; x < 306; x += 6) { if (!inE(x, y, 200, 238, 103, 123)) continue; if (Math.hypot(x - 237, y - 190) < 50 && y < 246) continue; if (x < 244 + (y < 250 ? 26 : 0)) continue; bodyShade.push(L2(x, y, x + 5, y - 5, 'hair', { clip: 'body' })); }
  for (let y = 290; y < 356; y += 6) for (let x = 256; x < 306; x += 6) if (inE(x, y, 200, 238, 103, 123)) bodyShade.push(L2(x, y, x + 5, y + 5, 'hair', { clip: 'body' }));
  first(bodyShade);

  /* Pro (lifelike) generators */
  const SEG = { body: [[[132, 124], [160, 98], [240, 98], [268, 124]], [[268, 124], [300, 154], [310, 210], [304, 262]], [[304, 262], [298, 312], [278, 342], [250, 354]], [[250, 354], [230, 362], [170, 362], [150, 354]], [[150, 354], [122, 342], [102, 312], [96, 262]], [[96, 262], [90, 210], [100, 154], [132, 124]]],
    disc: [[[200, 150], [185, 128], [140, 124], [122, 150]], [[122, 150], [104, 176], [110, 220], [140, 236]], [[140, 236], [160, 246], [186, 240], [200, 252]], [[200, 252], [214, 240], [240, 246], [260, 236]], [[260, 236], [290, 220], [296, 176], [278, 150]], [[278, 150], [260, 124], [215, 128], [200, 150]]] };
  const along = (segs, step, fn) => { for (const P of segs) for (let t = 0; t < 1; t += step) { const [x, y] = bz(P, t), [x2, y2] = bz(P, Math.min(1, t + 0.01)); let tx = x2 - x, ty = y2 - y; const m = Math.hypot(tx, ty) || 1; fn(x, y, tx / m, ty / m); } };
  const featherEdge = []; along(SEG.body, 0.03, (x, y, tx, ty) => { const nx = ty, ny = -tx, l = 3 + orr() * 4; featherEdge.push(Q2(x - nx * 4, y - ny * 4, x + nx * l * .6 + tx * 3, y + ny * l * .6 + ty * 3, x + nx * l + tx * 6, y + ny * l + ty * 6, 'fine')); }); first(featherEdge);
  const discRuff = []; along(SEG.disc, 0.03, (x, y, tx, ty) => { const nx = ty, ny = -tx; discRuff.push(L2(x - nx * 2 - tx, y - ny * 2 - ty, x + nx * 3 + tx * 2, y + ny * 3 + ty * 2, discRuff.length % 3 ? 'fine' : 'dark')); }); first(discRuff);
  const tuftPro = []; for (const sgn of [1, -1]) for (let k = 0; k < 7; k++) { const bx = 200 - sgn * (68 - k * 3.4), by = 128 - k * 2, tx = 200 - sgn * (112 - k * 5), ty = 74 + k * 5; tuftPro.push(Q2(bx, by, (bx + tx) / 2 - sgn * 5, (by + ty) / 2 - 2, tx, ty, k === 0 || k === 6 ? 'line' : 'fine')); } first(tuftPro);
  const eyePro = []; for (const [cx, cy] of EYES) { const px = cx + (cx < 200 ? 3 : -3), py = cy + 2;
    for (let a = 0; a < 360; a += 6) { const t = rad(a), r2 = a % 12 ? 21 : 23; eyePro.push(L2(px + 15 * Math.cos(t), py + 15 * Math.sin(t), px + r2 * Math.cos(t), py + r2 * Math.sin(t), 'hair')); }
    eyePro.push({ d: circ(px, py, 23), tone: 'fine' }, { d: circ(cx, cy, 32), tone: 'dark' });
    for (const r of [17, 19, 21]) eyePro.push({ d: arcE(px, py, r, r, 200, 340), tone: 'fine' });
    for (let a = 200; a <= 340; a += 10) { const t = rad(a); eyePro.push(L2(cx + 36 * Math.cos(t), cy + 36 * Math.sin(t), cx + (42 + orr() * 5) * Math.cos(t), cy + (42 + orr() * 5) * Math.sin(t), 'fine', { clip: 'disc' })); } }
  eyePro.push({ d: 'M131,176 Q163,130 195,176', tone: 'line' }, { d: 'M205,176 Q237,130 269,176', tone: 'line' }); first(eyePro);
  const headPro = []; { let r = 0; for (let y = 112; y < 146; y += 6, r++) for (let x = 136 + (r % 2) * 4.5; x < 266; x += 9) { if (y > 128 && Math.abs(x - 200) > 16) continue; const jx = x + (orr() - .5) * 4, jy = y + (orr() - .5) * 3, w = 3 + orr() * 1.8; headPro.push(Q2(jx - w, jy, jx, jy + w, jx + w, jy, 'hair', { clip: 'body' })); if (orr() < .15) headPro.push(Q2(jx, jy + 1, jx + 1, jy + 3, jx, jy + 5, 'fine', { clip: 'body' })); } } first(headPro);
  const chestPro = []; { let r = 0, y = 256; while (y < 352) { const sz = 5 + (y - 256) / 24; for (let x = 148 + (r % 2) * sz; x < 254; x += sz * 2) { if (!inE(x, y, 200, 300, 58, 58)) continue; const jx = x + (orr() - .5) * 3, jy = y + (orr() - .5) * 2.5, tilt = (jx - 200) / 60 * 2, w = sz * (.85 + orr() * .3);
      chestPro.push({ d: 'M' + f(jx - w) + ',' + f(jy - tilt) + ' C' + f(jx - w) + ',' + f(jy + w * 1.4) + ' ' + f(jx + w) + ',' + f(jy + w * 1.4) + ' ' + f(jx + w) + ',' + f(jy + tilt), tone: 'fine', clip: 'body' });
      if (orr() < .5) chestPro.push(L2(jx, jy + w * .1, jx + tilt * .3, jy + w * .9, 'hair', { clip: 'body' }));
      if (orr() < .22) chestPro.push(Q2(jx - 1.2, jy + w * .3, jx, jy + w * 1.3, jx + 1.2, jy + w * .3, 'dark', { clip: 'body' })); } y += sz * 1.15; r++; } } first(chestPro);
  const wingPro = []; for (const sgn of [1, -1]) { const X = x => sgn > 0 ? x : 400 - x, clip = sgn > 0 ? 'wingL' : 'wingR';
    for (const [x, y] of [[116, 246], [128, 242], [140, 246], [112, 260], [124, 257], [136, 258], [146, 262], [118, 274], [130, 272], [142, 274]]) wingPro.push({ d: 'M' + f(X(x - 6)) + ',' + y + ' Q' + f(X(x)) + ',' + (y + 11) + ' ' + f(X(x + 6)) + ',' + y, tone: 'fine', clip });
    for (let k = 0; k < 5; k++) { const x0 = 106 + k * 9, y0 = 282, x1 = 120 + k * 7, y1 = 346 - k * 2; wingPro.push(Q2(X(x0), y0, X(x0 - 4), (y0 + y1) / 2, X(x1), y1, 'line', { clip }));
      for (let b = 0; b < 4; b++) { const yy = 294 + b * 13 + k; wingPro.push(L2(X(x0 - 2 + b * 1.5), yy, X(x0 + 6 + b * 1.5), yy + 3, 'dark', { clip })); } } }
  first(wingPro);
  const bodyContour = []; for (let k = .6; k <= .99; k += .028) bodyContour.push({ d: arcE(200, 250, 100 * k, 118 * k, 8, 84), tone: 'hair', clip: 'body' });
  for (let k = .78; k <= .99; k += .03) bodyContour.push({ d: arcE(214, 236, 100 * k, 118 * k, 30, 96), tone: 'hair', clip: 'body' });
  for (let k = .86; k <= .99; k += .03) bodyContour.push({ d: arcE(200, 250, 100 * k, 118 * k, 100, 160), tone: 'hair', clip: 'body' });
  first(bodyContour);
  const toePro = []; for (const x of TOES) for (let y = 355; y < 368; y += 3.5) toePro.push(Q2(x - 4, y, x, y + 1.5, x + 4, y, 'hair'));
  for (let x = 162; x < 240; x += 4) if (x < 194 || x > 206) toePro.push(Q2(x, 344, x + 1, 349, x - 1, 354, 'fine'));
  first(toePro);

  const owl = {
    id: 'owl', name: 'Little owl', theme: 'animals', minTier: 1, maxTier: 5, skills: 'shapes, patterns, feather texture and ink shading',
    clip: OW.body, clips: OW,
    twists: ['give your owl a woolly scarf', 'add a baby owl on the branch', 'give your owl a tiny party hat', 'draw a mouse peeking up at your owl'],
    steps: [
      { t: 'Get ready', say: 'Find a pencil and a piece of paper. Hold your pencil gently. Today we are drawing an owl sitting on a branch.', p: 1, preview: 1 },
      { t: 'Helper shapes', lv: [2, 3, 4, 5], say: 'Artists start with light helper shapes. Draw a big egg for the body, two circles for the eyes, a line down the middle and a line for the branch.', p: 1,
        strokes: [{ d: 'M200,116 A102,122 0 0 0 200,360', tone: 'guide', arrow: 1 }, { d: 'M200,116 A102,122 0 0 1 200,360', tone: 'guide' }, { d: circ(163, 190, 30), tone: 'guide' }, { d: circ(237, 190, 30), tone: 'guide' }, { d: 'M200,100 L200,372', tone: 'guide', arrow: 1 }, { d: 'M28,380 L372,358', tone: 'guide', arrow: 1 }] },
      { t: 'Head and body', lv: [1, 2, 3], say: 'Draw one big rounded shape for the head and body together. Owls have no neck! Start at the top, then round down each side.', p: 2,
        strokes: [{ d: OW.body, tone: 'line', arrow: 1 }] },
      { t: 'Head and body', lv: [4, 5], say: 'Draw one big rounded shape for the head and body together, very lightly. Later, feathers will make the real edge.', p: 1,
        strokes: [{ d: OW.body, tone: 'fine', arrow: 1 }] },
      { t: 'Ear tufts', lv: [1, 2, 3], say: 'Draw a pointy feather tuft at each top corner of the head, leaning outwards.', p: 2,
        strokes: [{ d: 'M128,126 C116,108 106,94 96,78 C114,88 132,100 150,114', tone: 'line', arrow: 1 }, { d: 'M272,126 C284,108 294,94 304,78 C286,88 268,100 250,114', tone: 'line', arrow: 1 }] },
      { t: 'Feather tufts', lv: [4, 5], say: 'Draw each ear tuft as a bunch of long curved feathers fanning out from the top corners of the head.', p: 2, demo: 3, strokes: tuftPro },
      { t: 'Face mask', say: 'Draw a big heart shape for the face, dipping in at the top and coming to a point at the bottom.', p: 2, strokes: [{ d: OW.disc, tone: 'line', arrow: 1 }] },
      { t: 'Big eyes', say: 'Draw two big round eyes inside the face. Colour the middles dark, but leave one big and one small white sparkle in each.', p: 3, strokes: owlEyes },
      { t: 'Lids and brow', lv: [2, 3, 4, 5], say: 'Draw a curved lid above each eye, then a V shape between the eyes, like a frowny brow. This gives your owl character.', p: 2, strokes: lids },
      { t: 'Hooked beak', say: 'Draw a small hooked beak between the eyes, pointing down.', p: 2, strokes: [{ d: 'M192,234 Q200,229 208,234 L201,262 Q199,264 197,258 Z', tone: 'line', arrow: 1 }] },
      { t: 'Wings', say: 'Draw a folded wing on each side of the body, like a long leaf shape, pointing down.', p: 2,
        strokes: [{ d: OW.wingL, tone: 'line', arrow: 1 }, { d: OW.wingR, tone: 'line', arrow: 1 }] },
      { t: 'Wing feathers', lv: [1, 2, 3], say: 'Draw two long curved lines inside each wing. These are the big flight feathers.', p: 2, strokes: wingEasy },
      { t: 'Chest', lv: [1, 2, 3], say: 'Draw a soft rounded shape on the chest, between the wings. This is the fluffy tummy.', p: 2, strokes: [{ d: OW.chest, tone: 'line', arrow: 1 }] },
      { t: 'Chest feathers', lv: [1, 2, 3], say: 'Fill the tummy with little U shapes in rows. Move each row along a bit, like bricks in a wall.', p: 1, demo: 4, strokes: chestEasy },
      { t: 'Feet', say: 'Draw three round toes for each foot at the bottom of the body.', p: 2, strokes: owlFeet },
      { t: 'Branch', say: 'Draw a long branch under the feet, going slightly uphill, with rounded ends.', p: 2, strokes: owlBranch },
      { t: 'Tail', say: 'Draw four little tail feathers peeking out under the branch.', p: 2, strokes: owlTail },
      { t: 'Rub out helpers', lv: [2, 3, 4, 5], say: 'Gently rub out the helper lines. Your owl stays.', p: 0, erase: 1 },
      { t: 'More chest feathers', lv: [2, 3], say: 'Add more little U shapes in the gaps between the first ones, so the tummy looks full of feathers.', p: 1, demo: 4, strokes: chestMore },
      { t: 'Tuft feathers', lv: [2, 3], say: 'Draw two curved lines inside each ear tuft, following its shape.', p: 1, strokes: tuftLines },
      { t: 'Hatch the wings', lv: [2, 3, 4, 5], say: 'Hatching is lots of short lines side by side. Hatch along the outside edge of each wing, every line pointing inwards. Watch a few, then do the rest the same way.', p: 2, demo: 4,
        strokes: wingHatch(wingLP, 1, 'wingL').concat(wingHatch(wingRP, -1, 'wingR')) },
      { t: 'Hatch the branch', lv: [2, 3, 4, 5], say: 'Hatch along the bottom of the branch with short slanted lines, then add a little twig at the right end.', p: 2, demo: 4, strokes: branchHatch },
      { t: 'Tail lines', lv: [2, 3, 4, 5], say: 'Draw two thin lines down each tail feather.', p: 1, demo: 2, strokes: tailHatch },
      { t: 'Eye detail', lv: [3], say: 'Draw a ring around each dark pupil, then tiny lines from the pupil out to the ring, like the spokes of a wheel. Add a soft curve of shading inside the bottom of each eye.', p: 1, demo: 4, strokes: eyeDetail },
      { t: 'Face feathers', lv: [3, 4, 5], say: 'Owl faces have feathers that spread out from the eyes like sun rays. Draw short lines going outwards all round each eye, but not between them.', p: 1, demo: 5, strokes: discRays },
      { t: 'Wing layers', lv: [3], say: 'Draw small U shapes at the top of each wing for the little feathers, and a few at the bottom tips.', p: 2, demo: 3, strokes: wingLayers },
      { t: 'Fluffy chest', lv: [3], say: 'Fill the chest with tiny soft flicks, all going downwards. Keep your pencil light and quick. Watch a few, then fill the rest.', p: 1, demo: 5, strokes: chestFluff },
      { t: 'Head feathers', lv: [3], say: 'Add tiny flicks across the top of the head and around the tummy, to show soft feathers everywhere.', p: 1, demo: 5, strokes: flicksAll },
      { t: 'Talons', lv: [3, 4, 5], say: 'Give each toe a small dark hooked claw, gripping the branch.', p: 3, strokes: talons },
      { t: 'Realistic eyes', lv: [4, 5], say: 'Fill each iris with fine lines from the pupil to the edge, close together. Shade the top of the iris where the lid casts a shadow, press hard around the outside, and draw a second line on each lid.', p: 2, demo: 6, strokes: eyePro },
      { t: 'Wing feathers', lv: [4, 5], say: 'Draw the small feathers at the top of each wing like roof tiles, then five long flight feathers below, each with dark stripes across it.', p: 2, demo: 6, strokes: wingPro },
      { t: 'Chest feathers', lv: [4, 5], say: 'Draw the chest as real feathers: small rounded feather shapes with a line down the middle, tiny at the top and bigger lower down. Give some of them a dark stripe. Watch a few, then cover the whole chest.', p: 2, demo: 6, strokes: chestPro },
      { t: 'Crown feathers', lv: [4, 5], say: 'Cover the top of the head with tiny curved marks and short dark streaks, like real owl markings.', p: 1, demo: 6, strokes: headPro },
      { t: 'Feathered edge', lv: [4, 5], say: 'Go all the way round the outside of your owl with short flicks pointing outwards. Now the edge looks soft and feathery instead of a hard line.', p: 2, demo: 6, strokes: featherEdge },
      { t: 'Face rim', lv: [4, 5], say: 'Owls have a dark rim of tiny feathers round their face. Draw short dark ticks all the way round the heart shape.', p: 3, demo: 6, strokes: discRuff },
      { t: 'Feathered feet', lv: [4, 5], say: 'Draw tiny curved scales across each toe, and soft feathers covering the tops of the feet.', p: 1, demo: 4, strokes: toePro },
      { t: 'Shadow side', lv: [4, 5], sun: 1, say: 'Light comes from the top left. Shade the right side and bottom of the body with curved lines that wrap round its shape, like lines on a ball. Then add a second set crossing them where it is darkest.', p: 2, demo: 5, strokes: bodyContour },
      { t: 'Wing shadows', lv: [4, 5], say: 'Cross-hatch the lower part of each wing, so the wings look tucked in and deep.', p: 2, demo: 4, strokes: wingCross },
      { t: 'Deep face detail', lv: [4, 5], say: 'Add longer feather lines on the outside of the face, press harder round each eye, and shade under the face and down one side of the beak.', p: 3, demo: 5, strokes: discDeep },
      { t: 'Bark and shadow', lv: [4, 5], say: 'Draw long bark lines along the branch, a knot, a second layer of hatching, and a dark shadow just under the feet.', p: 3, demo: 4, strokes: branchDeep },
      { t: 'Surprised!', lv: [5], say: 'Animators show feelings with eyebrows. Draw eyebrows high above the eyes, curving up. Now your owl looks surprised!', p: 3,
        strokes: [{ d: 'M132,146 Q160,118 190,140', tone: 'dark', arrow: 1 }, { d: 'M268,146 Q240,118 210,140', tone: 'dark', arrow: 1 }] },
      { t: 'Feelings sheet', lv: [5], page: 1, say: 'Animators practise feelings. On a new piece of paper, draw three owl faces: happy, sleepy and cross. Watch how the eyes and eyebrows change each feeling.', p: 2,
        labels: [[80, 300, 'happy'], [200, 300, 'sleepy'], [320, 300, 'cross']], strokes: [].concat(face(80, 210, 'happy'), face(200, 210, 'sleepy'), face(320, 210, 'cross')) },
      { t: 'All done!', say: 'Hoo-ray, you did it! Hold your owl next to the screen. What looks the same? What would you change next time?', done: 1 }
    ]
  };

  /* ---------- Friendly dinosaur ---------- */
  const DB = 'M135,265 A90,58 0 1 0 315,265 A90,58 0 1 0 135,265 Z';
  const dLegs = [[150, 297, 176, 314], [188, 319, 212, 322], [245, 321, 271, 316], [283, 309, 307, 297]]
    .map(([a, ya, b, yb], i) => ({ d: 'M' + a + ',' + ya + ' L' + a + ',360 Q' + ((a + b) / 2) + ',368 ' + b + ',360 L' + b + ',' + yb, tone: 'line', arrow: i === 0 }));
  const dSpots = [[205, 235], [242, 226], [280, 243], [232, 262], [268, 268], [196, 262]].map(([x, y], i) => ({ d: oval(x, y, 12, 8, -10), tone: 'line', arrow: i === 0 }));
  const dScales = [[146, 136], [156, 160], [166, 186], [330, 258], [350, 271], [368, 285]].map(([x, y]) => ({ d: 'M' + (x - 6) + ',' + y + ' Q' + x + ',' + (y + 7) + ' ' + (x + 6) + ',' + y, tone: 'shade' }));
  const dino = {
    id: 'dino', name: 'Friendly dinosaur', theme: 'animals', minTier: 1, maxTier: 5, skills: 'big shapes, patterns and feelings',
    clip: DB,
    twists: ['draw a baby dinosaur hatching from an egg next to it', 'add a volcano puffing smoke in the background', 'give it a long leafy branch to munch', 'draw some palm trees around it'],
    steps: [
      { t: 'Get ready', say: 'Find a pencil and a piece of paper. Today we are drawing a friendly long-necked dinosaur.', p: 1, preview: 1 },
      { t: 'Helper shapes', lv: [2, 3, 4, 5], say: 'Draw two light helper shapes: a big oval for the body, and a small oval for the head, up and to the left.', p: 1,
        strokes: [{ d: 'M135,265 A90,58 0 0 1 315,265', tone: 'guide', arrow: 1 }, { d: 'M315,265 A90,58 0 0 1 135,265', tone: 'guide' }, { d: oval(100, 118, 34, 24, -15), tone: 'guide' }] },
      { t: 'Round body', say: 'Draw the big round body. Start at the top near where the neck will go, and go all the way round to the front.', p: 2,
        strokes: [{ d: 'M188,212 A90,58 0 1 1 144,240', tone: 'line', arrow: 1 }] },
      { t: 'Head and neck', say: 'Draw a small oval head. Then draw two long curved lines for the neck, joining the head to the body.', p: 2,
        strokes: [{ d: oval(100, 118, 34, 24, -15), tone: 'line', arrow: 1 }, { d: 'M130,108 C150,124 170,180 188,212', tone: 'line', arrow: 1 }, { d: 'M110,139 C120,175 132,215 144,240', tone: 'line' }] },
      { t: 'Long tail', say: 'Draw a long tail that gets thinner and thinner, ending in a point.', p: 2,
        strokes: [{ d: 'M298,231 C345,236 372,268 392,302 C360,304 330,300 302,296', tone: 'line', arrow: 1 }] },
      { t: 'Chunky legs', say: 'Draw four short, chunky legs, like tree trunks, with round feet at the bottom.', p: 2, strokes: dLegs },
      { t: 'Happy face', lv: [1, 2, 3, 4], say: 'Draw a dark eye with a white sparkle, a little nostril dot, and a happy smile.', p: 2,
        strokes: [{ d: dot(108, 112, 5), tone: 'fill' }, { d: dot(109, 110, 2), tone: 'white' }, { d: dot(76, 112, 2), tone: 'fill' }, { d: 'M80,128 Q92,137 106,129', tone: 'line', arrow: 1 }] },
      { t: 'Excited face', lv: [5], say: 'Animators show feelings. Give your dinosaur an excited face: a big round eye, an eyebrow lifted high, and a wide open smile.', p: 2,
        strokes: [].concat(eye(108, 112, 8, 1, -1), [{ d: 'M98,96 Q108,88 120,96', tone: 'dark', arrow: 1 }, { d: dot(76, 112, 2), tone: 'fill' }, { d: 'M78,124 Q92,142 108,127 Z', tone: 'line', arrow: 1 }]) },
      { t: 'Rub out helpers', lv: [2, 3, 4, 5], say: 'Gently rub out the helper ovals. Your dinosaur stays.', p: 0, erase: 1 },
      { t: 'Spots', say: 'Give your dinosaur some spots on its back. Mix big ones and small ones.', p: 2, strokes: dSpots },
      { t: 'Shadow side', lv: [2, 3, 4, 5], sun: 1, say: 'The light comes from the top left. Shade the bottom of the body with curved lines that follow its round tummy.', p: 1,
        strokes: [.92, .82, .72].map((k, i) => ({ d: arcE(225, 265, 90 * k, 58 * k, 15 + i * 10, 150 - i * 12), tone: 'shade', clip: 1, arrow: i === 0 })) },
      { t: 'Ground shadow', lv: [2, 3, 4, 5], say: 'Draw short, flat lines on the ground under the dinosaur, a little to the right.', p: 2, strokes: flat([370, 375, 380], 150, 345) },
      { t: 'Scaly skin', lv: [3, 4, 5], say: 'Add tiny scale shapes along the neck and tail: little U shapes, close together.', p: 1, strokes: fair(dScales) },
      { t: 'Deeper shadows', lv: [4, 5], say: 'Press a bit harder along the bottom edge of the tummy and down the right side of each leg.', p: 3,
        strokes: [{ d: arcE(225, 265, 88, 56, 25, 145), tone: 'dark', clip: 1, arrow: 1 }].concat([173, 209, 268, 304].map(x => ({ d: 'M' + x + ',324 L' + x + ',356', tone: 'dark' }))) },
      { t: 'Reflected light', lv: [4, 5], say: 'Pro trick: light bounces up from the ground. Use your eraser to lift a soft line just inside the bottom of the tummy.', p: 0,
        strokes: [{ d: arcE(225, 265, 82, 50, 45, 135), tone: 'lift', clip: 1, arrow: 1 }] },
      { t: 'All done!', say: 'Roar-some, you did it! Hold your dinosaur next to the screen. What looks the same? What would you change next time?', done: 1 }
    ]
  };

  /* ---------- Magic unicorn ---------- */
  const UH = 'M232,102 C190,100 160,130 140,170 C125,195 100,215 102,240 C104,265 135,272 160,262 C180,256 195,250 210,252 C235,256 250,280 258,330 L320,340 C305,300 294,250 292,200 C290,150 275,110 232,102 Z';
  const unicorn = {
    id: 'unicorn', name: 'Magic unicorn', theme: 'fantasy', minTier: 1, maxTier: 5, skills: 'curves, flowing hair and sparkle',
    clip: UH,
    twists: ['draw a rainbow behind your unicorn', 'add flowers in its mane', 'draw stars and a moon around it', 'give it a friend: a tiny baby unicorn'],
    steps: [
      { t: 'Get ready', say: 'Find a pencil and a piece of paper. Today we are drawing a magic unicorn, from its head to its shoulders.', p: 1, preview: 1 },
      { t: 'Helper shapes', lv: [2, 3, 4, 5], say: 'Draw a big light circle for the head, and a smaller tilted oval down and to the left for the nose.', p: 1,
        strokes: [{ d: circ(212, 168, 62), tone: 'guide', arrow: 1 }, { d: oval(140, 232, 44, 32, -30), tone: 'guide', arrow: 1 }] },
      { t: 'Face line', say: 'Start at the top of the head. Draw down the forehead and the long nose, round the end of the nose, then along the jaw and down the neck.', p: 2,
        strokes: [{ d: 'M232,102 C190,100 160,130 140,170 C125,195 100,215 102,240 C104,265 135,272 160,262 C180,256 195,250 210,252 C235,256 250,280 258,330', tone: 'line', arrow: 1 }] },
      { t: 'Back of the neck', say: 'Now draw the back of the head and neck: a long curve from the top of the head down to the shoulders. Join the bottom with a little curve.', p: 2,
        strokes: [{ d: 'M232,102 C275,110 290,150 292,200 C294,250 305,300 320,340', tone: 'line', arrow: 1 }, { d: 'M258,330 Q290,346 320,340', tone: 'line', arrow: 1 }] },
      { t: 'Pointy ear', say: 'Draw a pointy ear on top of the head, like a tall triangle.', p: 2, strokes: [{ d: 'M262,122 L280,72 L296,130', tone: 'line', arrow: 1 }] },
      { t: 'Magic horn', say: 'Draw a long pointy horn on the forehead. Then add three little slanted lines across it, so it twists.', p: 2,
        strokes: [{ d: 'M203,104 L192,38 L226,98', tone: 'line', arrow: 1 }, { d: 'M201,88 L218,81', tone: 'line' }, { d: 'M198,72 L212,66', tone: 'line' }, { d: 'M196,56 L205,52', tone: 'line' }] },
      { t: 'Eye and smile', lv: [1, 2, 3, 4], say: 'Draw a round eye with a dark middle and a sparkle, and three eyelashes on top. Add a curly nostril and a little smile.', p: 2,
        strokes: [].concat(eye(198, 168, 13, -3, 2), [{ d: 'M188,157 l-6,-7', tone: 'line', arrow: 1 }, { d: 'M196,155 l-2,-9', tone: 'line' }, { d: 'M205,156 l3,-8', tone: 'line' }, { d: 'M114,228 Q120,221 127,230', tone: 'line' }, { d: 'M118,252 Q132,259 146,252', tone: 'line', arrow: 1 }]) },
      { t: 'Cheeky wink', lv: [5], say: 'Animators show feelings. Make your unicorn wink: draw the eye as a happy curve with lashes, and give it a big cheeky smile.', p: 2,
        strokes: [{ d: 'M184,168 Q198,180 212,168', tone: 'line', arrow: 1 }, { d: 'M186,166 l-7,-5', tone: 'line' }, { d: 'M198,163 l-1,-8', tone: 'line' }, { d: 'M210,166 l5,-6', tone: 'line' }, { d: 'M114,228 Q120,221 127,230', tone: 'line' }, { d: 'M112,250 Q132,268 152,250', tone: 'line', arrow: 1 }] },
      { t: 'Flowing mane', say: 'Draw a wavy mane down the back of the neck, like soft ocean waves. Add a little curl of hair on the forehead.', p: 2,
        strokes: [{ d: 'M236,98 C268,84 302,104 300,136 C328,148 330,186 310,204 C338,220 336,258 316,272 C342,292 338,326 322,344', tone: 'line', arrow: 1 }, { d: 'M234,104 C220,112 222,130 236,134', tone: 'line', arrow: 1 }] },
      { t: 'Rub out helpers', lv: [2, 3, 4, 5], say: 'Gently rub out the helper circle and oval. Your unicorn stays.', p: 0, erase: 1 },
      { t: 'Shadow side', lv: [2, 3, 4, 5], sun: 1, say: 'The light comes from the top left. Shade under the jaw and down the back of the neck with soft curved lines.', p: 1,
        strokes: [{ d: 'M170,252 C200,244 225,252 245,282', tone: 'shade', clip: 1, arrow: 1 }, { d: 'M192,262 C215,260 232,272 248,302', tone: 'shade', clip: 1 }, { d: 'M283,182 C285,232 293,280 307,326', tone: 'shade', clip: 1, arrow: 1 }, { d: 'M274,196 C276,240 284,284 296,326', tone: 'shade', clip: 1 }] },
      { t: 'Mane strands', lv: [3, 4, 5], say: 'Inside each wave of the mane, draw a smaller curved line. It makes the hair look soft and full.', p: 1,
        strokes: fair([{ d: 'M252,112 C276,110 290,126 288,146', tone: 'shade' }, { d: 'M290,160 C308,170 310,192 300,204', tone: 'shade' }, { d: 'M296,224 C316,236 316,256 304,268', tone: 'shade' }, { d: 'M302,286 C320,300 318,324 308,338', tone: 'shade' }]) },
      { t: 'Deeper shadows', lv: [4, 5], say: 'Press a bit harder right under the jaw and along the back of the neck. Then lift a thin shiny line down the left side of the horn with your eraser.', p: 3,
        strokes: [{ d: 'M162,262 C185,254 205,252 222,256', tone: 'dark', clip: 1, arrow: 1 }, { d: 'M290,200 C292,250 303,300 318,338', tone: 'dark', clip: 1 }, { d: 'M199,94 L194,54', tone: 'lift', arrow: 1 }] },
      { t: 'Magic sparkles', say: 'Add some magic sparkles around your unicorn: little stars with four points.', p: 2,
        strokes: fair([{ d: spark(90, 90, 12), tone: 'line' }, { d: spark(340, 78, 10), tone: 'line' }, { d: spark(76, 320, 11), tone: 'line' }, { d: spark(360, 200, 8), tone: 'line' }]) },
      { t: 'All done!', say: 'Magical, you did it! Hold your unicorn next to the screen. What looks the same? What would you change next time?', done: 1 }
    ]
  };

  /* ---------- Baby dragon ---------- */
  const DGB = 'M176,197 C125,235 125,330 165,345 L235,345 C275,330 275,235 224,197 Z';
  const DG = circ(200, 140, 62) + ' Z ' + DGB;
  const dragon = {
    id: 'dragon', name: 'Baby dragon', theme: 'fantasy', minTier: 1, maxTier: 5, skills: 'circles, zigzags and exaggeration',
    clip: DG,
    twists: ['draw a pile of treasure for it to sit on', 'give it a castle to guard', 'draw a tiny knight waving hello', 'add a big egg it just hatched from'],
    steps: [
      { t: 'Get ready', say: 'Find a pencil and a piece of paper. Today we are drawing a baby dragon sitting down.', p: 1, preview: 1 },
      { t: 'Helper shapes', lv: [2, 3, 4, 5], say: 'Draw a big light circle for the head, and a big oval underneath it for the body.', p: 1,
        strokes: [{ d: circ(200, 140, 62), tone: 'guide', arrow: 1 }, { d: oval(200, 275, 70, 72, 0), tone: 'guide', arrow: 1 }] },
      { t: 'Round head', say: 'Draw a big round head. Start at the top and go all the way round.', p: 2, strokes: [{ d: circ(200, 140, 62), tone: 'line', arrow: 1 }] },
      { t: 'Snout', say: 'Draw a wide oval at the bottom of the head for the snout, with two dots for nostrils.', p: 2,
        strokes: [{ d: 'M162,182 a38,24 0 1 0 76,0 a38,24 0 1 0 -76,0', tone: 'line', arrow: 1 }, { d: dot(188, 178, 3), tone: 'fill' }, { d: dot(212, 178, 3), tone: 'fill' }] },
      { t: 'Big eyes', lv: [1, 2, 3, 4], say: 'Draw two round eyes with dark middles. Leave a white sparkle in each.', p: 2, strokes: fair([].concat(eye(176, 128, 12, 1, 2), eye(224, 128, 12, -1, 2))) },
      { t: 'Squeezed eyes', lv: [5], say: 'Animators exaggerate feelings. Your dragon is about to sneeze! Draw the eyes squeezed shut, like two arrows pointing at each other.', p: 2,
        strokes: [{ d: 'M164,120 L182,128 L164,136', tone: 'line', arrow: 1 }, { d: 'M236,120 L218,128 L236,136', tone: 'line', arrow: 1 }] },
      { t: 'Horns', say: 'Draw two pointy horns on top of the head, leaning outwards.', p: 2,
        strokes: [{ d: 'M158,94 L140,48 L178,82', tone: 'line', arrow: 1 }, { d: 'M242,94 L260,48 L222,82', tone: 'line', arrow: 1 }] },
      { t: 'Chubby body', say: 'Draw a chubby body under the head, wide at the bottom like a pear, with a flat line along the bottom.', p: 2,
        strokes: [{ d: 'M176,197 C125,235 125,330 165,345 L235,345 C275,330 275,235 224,197', tone: 'line', arrow: 1 }] },
      { t: 'Tummy and arms', say: 'Draw a tummy shape in the middle of the body, with curved stripes across it. Then add two little arms.', p: 2,
        strokes: [{ d: 'M180,232 C162,268 168,322 186,336 L214,336 C232,322 238,268 220,232', tone: 'line', arrow: 1 }, { d: 'M176,262 Q200,268 224,262', tone: 'line' }, { d: 'M172,290 Q200,296 228,290', tone: 'line' }, { d: 'M178,316 Q200,322 222,316', tone: 'line' },
                  { d: 'M170,244 C150,258 152,280 172,276', tone: 'line', arrow: 1 }, { d: 'M230,244 C250,258 248,280 228,276', tone: 'line' }] },
      { t: 'Zigzag wings', say: 'Draw a wing on each side of the body with zigzag edges, like a bat wing.', p: 2,
        strokes: [{ d: 'M152,215 L80,170 L95,205 L70,215 L95,232 L80,252 L146,250', tone: 'line', arrow: 1 }, { d: 'M248,215 L320,170 L305,205 L330,215 L305,232 L320,252 L254,250', tone: 'line', arrow: 1 }] },
      { t: 'Feet and tail', say: 'Draw two round feet at the bottom. Then draw a curly tail with a pointy tip like an arrowhead.', p: 2,
        strokes: [{ d: 'M148,346 a24,12 0 1 0 48,0 a24,12 0 1 0 -48,0', tone: 'line', arrow: 1 }, { d: 'M204,346 a24,12 0 1 0 48,0 a24,12 0 1 0 -48,0', tone: 'line' },
                  { d: 'M262,320 C320,330 345,300 340,272', tone: 'line', arrow: 1 }, { d: 'M330,278 L338,246 L356,270 Z', tone: 'line', arrow: 1 }] },
      { t: 'Rub out helpers', lv: [2, 3, 4, 5], say: 'Gently rub out the helper circle and oval. Your dragon stays.', p: 0, erase: 1 },
      { t: 'Achoo!', lv: [5], say: 'Draw a tiny puff of flame coming out of the nose, wobbly and pointy, as if your dragon just sneezed. Exaggerating makes it funny!', p: 2,
        strokes: [{ d: 'M164,186 C146,176 136,190 124,180 C130,196 114,200 124,212 C140,212 152,200 164,194', tone: 'line', arrow: 1 }] },
      { t: 'Shadow side', lv: [2, 3, 4, 5], sun: 1, say: 'The light comes from the top left. Shade the right side of the head and body with curved lines that follow their round shapes.', p: 1,
        strokes: [{ d: arcE(200, 140, 56, 56, -40, 70), tone: 'shade', clip: 1, arrow: 1 }, { d: arcE(200, 140, 49, 49, -25, 60), tone: 'shade', clip: 1 }, { d: 'M250,240 C262,272 262,312 244,338', tone: 'shade', clip: 1, arrow: 1 }, { d: 'M240,236 C252,270 252,310 236,336', tone: 'shade', clip: 1 }] },
      { t: 'Wing bones', lv: [3, 4, 5], say: 'Draw lines inside each wing, from the shoulder out to each point. These are the wing bones.', p: 1,
        strokes: fair([{ d: 'M150,222 L95,205', tone: 'shade' }, { d: 'M150,230 L95,232', tone: 'shade' }, { d: 'M250,222 L305,205', tone: 'shade' }, { d: 'M250,230 L305,232', tone: 'shade' }]) },
      { t: 'Deeper shadows', lv: [4, 5], say: 'Press harder just under the head, where it makes a shadow on the body, and on the ground by the feet. Then lift a shiny curve on the top left of the head with your eraser.', p: 3,
        strokes: [{ d: 'M180,206 Q200,216 220,206', tone: 'dark', clip: 1, arrow: 1 }, { d: 'M150,364 L262,364', tone: 'dark' }, { d: 'M160,370 L250,370', tone: 'shade' }, { d: arcE(200, 140, 54, 54, 200, 245), tone: 'lift', clip: 1 }] },
      { t: 'All done!', say: 'Fantastic, you did it! Hold your dragon next to the screen. What looks the same? What would you change next time?', done: 1 }
    ]
  };

  /* ---------- Helpful robot ---------- */
  const RH = rrect(140, 80, 120, 90, 16), RB = rrect(130, 184, 140, 126, 12);
  const robot = {
    id: 'robot', name: 'Helpful robot', theme: 'space', minTier: 1, maxTier: 5, skills: 'boxes, straight lines and shiny metal',
    clip: RH + ' ' + RB,
    twists: ['give your robot a pet robot dog', 'draw it holding a bunch of balloons', 'add rocket boots with flames', 'draw the control panel it lives in'],
    steps: [
      { t: 'Get ready', say: 'Find a pencil and a piece of paper. Today we are drawing a helpful robot made of boxes.', p: 1, preview: 1 },
      { t: 'Helper boxes', lv: [2, 3, 4, 5], say: 'Draw two light boxes with straight lines: a smaller one for the head, on top of a bigger one for the body.', p: 1,
        strokes: [{ d: 'M140,80 H260 V170 H140 Z', tone: 'guide', arrow: 1 }, { d: 'M130,184 H270 V310 H130 Z', tone: 'guide', arrow: 1 }] },
      { t: 'Head', say: 'Draw the head: a box with round corners.', p: 2, strokes: [{ d: RH, tone: 'line', arrow: 1 }] },
      { t: 'Antenna and ears', say: 'Draw a straight antenna on top with a ball on the end. Then add a small box on each side of the head for ears.', p: 2,
        strokes: [{ d: 'M200,80 L200,50', tone: 'line', arrow: 1 }, { d: circ(200, 42, 8), tone: 'line' }, { d: 'M140,104 H128 V136 H140', tone: 'line', arrow: 1 }, { d: 'M260,104 H272 V136 H260', tone: 'line' }] },
      { t: 'Eyes', say: 'Draw two round eyes with dark middles, and leave a white sparkle in each.', p: 2, strokes: fair([].concat(eye(172, 116, 15, 0, 1), eye(228, 116, 15, 0, 1))) },
      { t: 'Mouth grille', lv: [1, 2, 3, 4], say: 'Draw a thin box for the mouth, with short up-and-down lines inside like a speaker.', p: 2,
        strokes: [{ d: 'M170,144 H230 V158 H170 Z', tone: 'line', arrow: 1 }, { d: 'M182,144 V158', tone: 'line' }, { d: 'M194,144 V158', tone: 'line' }, { d: 'M206,144 V158', tone: 'line' }, { d: 'M218,144 V158', tone: 'line' }] },
      { t: 'Excited!', lv: [5], say: 'Animators show feelings. Make your robot excited: eyebrows lifted high, and a big D-shaped smile.', p: 2,
        strokes: [{ d: 'M158,92 Q172,84 186,92', tone: 'dark', arrow: 1 }, { d: 'M214,92 Q228,84 242,92', tone: 'dark' }, { d: 'M176,146 Q200,170 224,146 Z', tone: 'line', arrow: 1 }] },
      { t: 'Body', say: 'Draw a short neck with two lines. Then draw a big box for the body with round corners.', p: 2,
        strokes: [{ d: 'M188,170 L188,184', tone: 'line' }, { d: 'M212,170 L212,184', tone: 'line' }, { d: RB, tone: 'line', arrow: 1 }] },
      { t: 'Heart and buttons', say: 'Draw a heart in the middle of the chest, and three round buttons underneath it.', p: 2,
        strokes: [{ d: 'M200,250 C170,230 178,212 192,214 C198,215 200,220 200,222 C200,220 202,215 208,214 C222,212 230,230 200,250 Z', tone: 'line', arrow: 1 }, { d: circ(172, 282, 7), tone: 'line' }, { d: circ(200, 282, 7), tone: 'line' }, { d: circ(228, 282, 7), tone: 'line' }] },
      { t: 'Bendy arms', say: 'Draw two bendy arms, like tubes, coming from the top of the body. Add a round hand at the end of each.', p: 2,
        strokes: [{ d: 'M130,200 C100,210 92,240 98,268', tone: 'line', arrow: 1 }, { d: 'M130,222 C114,230 110,250 116,268', tone: 'line' }, { d: circ(107, 280, 12), tone: 'line' },
                  { d: 'M270,200 C300,210 308,240 302,268', tone: 'line', arrow: 1 }, { d: 'M270,222 C286,230 290,250 284,268', tone: 'line' }, { d: circ(293, 280, 12), tone: 'line' }] },
      { t: 'Legs and feet', say: 'Draw two straight legs under the body, then a flat box for each foot.', p: 2,
        strokes: [{ d: 'M160,310 V350', tone: 'line', arrow: 1 }, { d: 'M184,310 V350', tone: 'line' }, { d: 'M216,310 V350', tone: 'line' }, { d: 'M240,310 V350', tone: 'line' },
                  { d: 'M150,350 H194 V364 H150 Z', tone: 'line', arrow: 1 }, { d: 'M206,350 H250 V364 H206 Z', tone: 'line' }] },
      { t: 'Rub out helpers', lv: [2, 3, 4, 5], say: 'Gently rub out the helper boxes. Your robot stays.', p: 0, erase: 1 },
      { t: 'Metal shading', lv: [2, 3, 4, 5], sun: 1, say: 'Metal is flat and shiny, so shade it with straight lines, not curves. Draw short up-and-down lines on the right side of the head and the body.', p: 1,
        strokes: [].concat(hatch([246, 252], 90, 162), hatch([254, 260], 194, 302)) },
      { t: 'Bolts and scratches', lv: [3, 4, 5], say: 'Add little round bolts in the corners, and a few short scratches, so your robot looks well used.', p: 2,
        strokes: fair([[154, 94], [246, 94], [154, 156], [246, 156], [144, 198], [256, 198], [144, 296], [256, 296]].map(([x, y]) => ({ d: circ(x, y, 3), tone: 'line' })).concat([{ d: 'M168,196 l14,5', tone: 'shade' }, { d: 'M150,262 l10,8', tone: 'shade' }, { d: 'M236,300 l12,-4', tone: 'shade' }])) },
      { t: 'Shine and shadows', lv: [4, 5], say: 'Press harder for the shadow the head makes on the body, and on the ground. Then lift two shiny diagonal stripes on the head with your eraser.', p: 3,
        strokes: [{ d: 'M150,190 L250,190', tone: 'dark', clip: 1, arrow: 1 }, { d: 'M150,196 L250,196', tone: 'shade', clip: 1 }, { d: 'M152,372 L262,372', tone: 'dark' }, { d: 'M160,377 L254,377', tone: 'shade' },
                  { d: 'M145,100 L155,86', tone: 'lift', clip: 1, arrow: 1 }, { d: 'M145,112 L164,87', tone: 'lift', clip: 1 }] },
      { t: 'All done!', say: 'Beep boop, you did it! Hold your robot next to the screen. What looks the same? What would you change next time?', done: 1 }
    ]
  };

  /* ===== Five-tier upgrades: Easy stays as first drawn; Pro is lifelike ===== */
  const retag = (L, title, lv, nth) => { const st = L.steps.filter(x => x.t === title)[nth || 0]; if (st) st.lv = lv; };
  const take = (L, title) => { const i = L.steps.findIndex(x => x.t === title); return i < 0 ? null : L.steps.splice(i, 1)[0]; };
  const addBeforeDone = (L, steps) => { const i = L.steps.findIndex(x => x.done); L.steps.splice(i, 0, ...steps.filter(Boolean)); };
  const arcs = (cx, cy, rx, ry, k0, k1, dk, a0, a1, tone, clip) => { const a = []; for (let k = k0; k <= k1 + 1e-9; k += dk) a.push(Object.assign({ d: arcE(cx, cy, rx * k, ry * k, a0, a1), tone }, clip ? { clip } : {})); return first(a); };
  const shiftD = (d, dx, dy) => d.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (m, a, b) => f(+a + dx) + ',' + f(+b + dy));
  const rotArc = (cx, cy, rx, ry, rot, a0, a1) => { let d = ''; const r = rad(rot); for (let i = 0; i <= 24; i++) { const t = rad(a0 + (a1 - a0) * i / 24), x = rx * Math.cos(t), y = ry * Math.sin(t); d += (i ? 'L' : 'M') + f(cx + x * Math.cos(r) - y * Math.sin(r)) + ',' + f(cy + x * Math.sin(r) + y * Math.cos(r)); } return d; };
  const lerpP = (A, B, u) => A.map((p, i) => [p[0] + (B[i][0] - p[0]) * u, p[1] + (B[i][1] - p[1]) * u]);
  const cub = (P, tone, ex) => Object.assign({ d: 'M' + f(P[0][0]) + ',' + f(P[0][1]) + ' C' + P.slice(1).map(q => f(q[0]) + ',' + f(q[1])).join(' '), tone }, ex || {});
  const across = (A, B, t0, t1, dt, tone, ex) => { const a = []; for (let t = t0; t <= t1 + 1e-9; t += dt) { const [x0, y0] = bz(A, t), [x1, y1] = bz(B, t); a.push(L2(x0, y0, x1, y1, tone, ex)); } return first(a); };
  const P4 = 'P4';

  /* --- Apple --- */
  apple.clips = { leaf: 'M206,110 C220,84 252,78 272,86 C258,108 232,116 206,110 Z', shadow: 'M144,333 A88,11 0 1 0 320,333 A88,11 0 1 0 144,333 Z' };
  const aStreak = offs => first(offs.map(o => ({ d: 'M' + f(200 + o * .3) + ',148 C' + f(200 + o * 1.25) + ',190 ' + f(200 + o * 1.2) + ',282 ' + f(200 + o * .45) + ',312', tone: 'hair', clip: 1 })));
  const aVeins = []; for (const t of [.2, .4, .6, .8]) { const x = 210 + 60 * t, y = 108 - 21 * t; aVeins.push(L2(x, y, x + 8, y - 9, 'shade'), L2(x, y, x + 8, y + 7, 'shade')); } first(aVeins);
  const aLeafShade = []; for (let t = .08; t < .95; t += .06) { const x = 210 + 60 * t, y = 108 - 21 * t; aLeafShade.push(L2(x, y + 1, x + 3, y + 9, 'hair', { clip: 'leaf' })); } first(aLeafShade);
  const aFreck = []; for (let i = 0; i < 34; i++) { const a = rad(-80 + orr() * 230), r = 20 + orr() * 72, x = 200 + r * Math.cos(a), y = 222 + r * Math.sin(a); if (Math.hypot(x - 150, y - 186) < 30) continue; aFreck.push(L2(x, y, x + 1.5, y + 2.5, 'fine', { clip: 1 })); } first(aFreck);
  const aCastX = []; for (let x = 146; x < 320; x += 5) { aCastX.push(L2(x, 322, x + 9, 344, 'hair', { clip: 'shadow' })); if (x > 196 && x < 280) aCastX.push(L2(x + 9, 322, x, 344, 'hair', { clip: 'shadow' })); } first(aCastX);
  const aStem = first([{ d: shiftD('M200,142 C197,122 200,104 208,88', 2, 0), tone: 'hair' }, { d: shiftD('M200,142 C197,122 200,104 208,88', -1.5, 0), tone: 'hair' }, L2(196, 92, 206, 86, 'fine')]);
  retag(apple, 'Apple freckles', [3]);
  const aLift = take(apple, 'Reflected light');
  addBeforeDone(apple, [
    { t: 'Leaf veins', lv: [2, 3, 4], say: 'Draw little veins coming off the middle line of the leaf, pointing towards the tip.', p: 1, strokes: aVeins },
    { t: 'Skin streaks', lv: [3], say: 'Apples have faint stripes running from the stem to the bottom. Draw four light curved lines that follow the round shape.', p: 1, strokes: aStreak([-56, -20, 20, 56]) },
    { t: 'Skin streaks', lv: [4], say: 'Apples have faint stripes running from the stem to the bottom. Draw lots of light curved lines that wrap round the apple, closer together at the edges.', p: 1, demo: 3, strokes: aStreak([-82, -68, -54, -40, -26, -12, 12, 26, 40, 54, 68, 82]) },
    { t: 'Form shading', lv: [4], say: 'Shade the whole apple with curved lines that follow its round shape, like lines on a ball. Leave the shiny spot white, and let the lines get closer together towards the bottom right.', p: 1, demo: 4, strokes: arcs(200, 222, 100, 100, .32, .98, .033, -75, 150, 'hair', 1) },
    { t: 'Core shadow', lv: [4], say: 'Just before the edge on the shadow side, press harder in a band. This dark band is called the core shadow, and it makes the apple look solid.', p: 3, strokes: arcs(200, 222, 100, 100, .84, .92, .025, -40, 125, 'fine', 1) },
    { t: 'Cross-hatching', lv: [4], say: 'In the darkest part, at the bottom right, draw a second set of curved lines crossing the first ones.', p: 2, demo: 3, strokes: arcs(214, 236, 100, 100, .55, .95, .04, -10, 110, 'hair', 1) },
    { t: 'Leaf and stem detail', lv: [4], say: 'Shade the bottom half of the leaf with short lines, and draw thin lines along the stem so it looks woody.', p: 1, demo: 3, strokes: aLeafShade.concat(aStem) },
    { t: 'Shadow texture', lv: [4], say: 'Fill the shadow on the table with slanted lines, then cross them right under the apple, where it is darkest.', p: 2, demo: 4, strokes: aCastX },
    { t: 'Speckles', lv: [4], say: 'Add lots of tiny speckles all over the skin, but keep the shiny spot clean.', p: 2, demo: 4, strokes: aFreck },
    aLift ]);

  /* --- Friendly dinosaur --- */
  const dNeckB = [[130, 108], [150, 124], [170, 180], [188, 212]], dNeckF = [[110, 139], [120, 175], [132, 215], [144, 240]];
  const dTailU = [[298, 231], [345, 236], [372, 268], [392, 302]], dTailL = [[302, 296], [330, 300], [360, 304], [392, 302]];
  dino.clips = { neck: 'M130,108 C150,124 170,180 188,212 L144,240 C132,215 120,175 110,139 Z', head: oval(100, 118, 34, 24, -15) + ' Z', tail: 'M298,231 C345,236 372,268 392,302 C360,304 330,300 302,296 Z' };
  const dNeckLines = first([.25, .5, .75].map(u => cub(lerpP(dNeckF, dNeckB, u), 'hair', { clip: 'neck' })).concat(across(dNeckF, dNeckB, .3, .96, .07, 'hair', { clip: 'neck' })));
  const dScalesPro = []; { let r = 0; for (let y = 212; y < 324; y += 8, r++) for (let x = 140 + (r % 2) * 4.5; x < 314; x += 9) if (inE(x, y, 225, 265, 88, 56)) dScalesPro.push(Uq(x + (orr() - .5) * 2, y, 3 + orr(), 'hair')); dScalesPro.forEach(q => q.clip = 1); } first(dScalesPro);
  const dHead = first([{ d: circ(108, 112, 8), tone: 'fine' }, Q2(96, 101, 108, 95, 121, 103, 'fine'), Q2(112, 125, 122, 129, 128, 121, 'hair'), { d: rotArc(100, 118, 30, 20, -15, 10, 130), tone: 'hair', clip: 'head' }, { d: rotArc(100, 118, 25, 16, -15, 20, 120), tone: 'hair', clip: 'head' }, { d: rotArc(100, 118, 20, 12, -15, 30, 110), tone: 'hair', clip: 'head' }]);
  const dTail = first([.3, .55, .8].map(u => cub(lerpP(dTailU, dTailL.slice().reverse(), u), 'hair', { clip: 'tail' })).concat(across(dTailU, dTailL.slice().reverse(), .05, .8, .09, 'hair', { clip: 'tail' })));
  const dLegsPro = []; for (const [a, b] of [[150, 176], [188, 212], [245, 271], [283, 307]]) { for (const y of [330, 338, 346]) dLegsPro.push(Q2(a + 1, y, (a + b) / 2, y + 3, b - 1, y, 'hair')); for (let x = b - 8; x < b; x += 2.5) dLegsPro.push(L2(x, 318, x, 358, 'hair')); for (const o of [5, 13, 21]) dLegsPro.push(Q2(a + o - 2, 364, a + o, 369, a + o + 3, 364, 'fine')); } first(dLegsPro);
  const dGround = []; for (const x of [62, 104, 336, 368]) dGround.push(Q2(x, 368, x - 3, 358, x - 7, 349, 'fine'), Q2(x, 368, x, 356, x + 1, 346, 'fine'), Q2(x, 368, x + 4, 358, x + 9, 351, 'fine'));
  dGround.push({ d: oval(88, 377, 7, 4, 0), tone: 'fine' }, { d: oval(304, 379, 9, 4, 0), tone: 'fine' }, { d: oval(344, 375, 5, 3, 0), tone: 'fine' }); first(dGround);
  addBeforeDone(dino, [
    { t: 'Neck lines', lv: [3, 4, 5], say: 'Draw a few long lines down the neck, following its curve, and short curved lines across it like soft wrinkles.', p: 1, demo: 3, strokes: dNeckLines },
    { t: 'Skin scales', lv: [4, 5], say: 'Cover the body with tiny scales: small U shapes in rows, like a crocodile. Watch a few, then fill the body.', p: 1, demo: 5, strokes: dScalesPro },
    { t: 'Head detail', lv: [4, 5], say: 'Draw a ring round the eye, a bony brow above it, a cheek line, and curved shading under the head.', p: 2, strokes: dHead },
    { t: 'Tail detail', lv: [4, 5], say: 'Draw long lines down the tail following its curve, and short lines across it, so it looks round and strong.', p: 1, demo: 3, strokes: dTail },
    { t: 'Leg detail', lv: [4, 5], say: 'Give each leg wrinkles across it, shading down its right side, and three toenails at the bottom.', p: 2, demo: 4, strokes: dLegsPro },
    { t: 'Body shading', lv: [4, 5], say: 'Shade the body with curved lines that wrap round its round tummy, then cross them at the bottom right where it is darkest.', p: 2, demo: 4, strokes: arcs(225, 265, 90, 58, .6, .98, .035, 15, 165, 'hair', 1).concat(arcs(238, 258, 90, 58, .7, .97, .04, 30, 120, 'hair', 1)) },
    { t: 'Grass and pebbles', lv: [4, 5], say: 'Add tufts of grass and a few pebbles on the ground, so your dinosaur is standing somewhere real.', p: 1, demo: 3, strokes: dGround } ]);

  /* --- Magic unicorn --- */
  unicorn.clips = { horn: 'M203,104 L192,38 L226,98 Z', ear: 'M262,122 L280,72 L296,130 Z' };
  const uMane = 'M236,98 C268,84 302,104 300,136 C328,148 330,186 310,204 C338,220 336,258 316,272 C342,292 338,326 322,344', uFore = 'M234,104 C220,112 222,130 236,134', uNeck = 'M232,102 C275,110 290,150 292,200 C294,250 305,300 320,340';
  const uManePro = first([1, 2, 3, 4, 5, 6].map(k => ({ d: shiftD(uMane, -k * 3.2, k * .8), tone: k % 2 ? 'fine' : 'hair' })).concat([1, 2].map(k => ({ d: shiftD(uMane, k * 3, -k * .6), tone: 'hair' })), [1, 2, 3].map(k => ({ d: shiftD(uFore, -k * 2, k * 1.5), tone: 'hair' }))));
  const uNeckPro = first([1, 2, 3, 4, 5, 6, 7].map(k => ({ d: shiftD(uNeck, -k * 5, 0), tone: 'hair', clip: 1 })).concat(arcs(212, 168, 62, 62, .78, .98, .05, 30, 120, 'hair', 1), [.75, .85, .95].map(k => ({ d: rotArc(140, 232, 44 * k, 32 * k, -30, 30, 150), tone: 'hair', clip: 1 }))));
  const uHorn = []; for (let t = .06; t < .92; t += .07) { const lx = 203 + (192 - 203) * t, ly = 104 + (38 - 104) * t, rx = 226 + (192 - 226) * (t + .05), ry = 98 + (38 - 98) * (t + .05); uHorn.push(L2(lx, ly, rx, ry, 'fine', { clip: 'horn' })); uHorn.push(L2(rx - 3, ry + 1, rx - 1, ry + 6, 'hair', { clip: 'horn' })); } first(uHorn);
  const uEar = first([{ d: 'M268,124 L281,86 L289,128', tone: 'fine' }].concat([0, 1, 2, 3, 4].map(i => L2(272 + i * 3, 104 + i * 4, 278 + i * 3, 104 + i * 4, 'hair', { clip: 'ear' }))));
  const uEye = []; for (let a = 0; a < 360; a += 20) { const t = rad(a); uEye.push(L2(195 + 7.5 * Math.cos(t), 170 + 7.5 * Math.sin(t), 195 + 12 * Math.cos(t), 170 + 12 * Math.sin(t), 'hair')); }
  uEye.push(Q2(182, 154, 198, 144, 215, 156, 'fine'), L2(190, 182, 188, 187, 'fine'), L2(198, 183, 198, 188, 'fine'), L2(206, 181, 208, 186, 'fine'), Q2(112, 233, 118, 238, 126, 234, 'dark'), Q2(150, 254, 156, 258, 160, 254, 'fine')); first(uEye);
  addBeforeDone(unicorn, [
    { t: 'Silky mane', lv: [4, 5], say: 'Draw lots of long flowing lines inside the mane, each one following the same waves, so it looks like silky hair. Add a few lines to the forelock too.', p: 1, demo: 3, strokes: uManePro },
    { t: 'Twisted horn', lv: [4, 5], say: 'Draw more slanted lines all the way up the horn, then shade the right side of each twist with tiny lines.', p: 2, demo: 4, strokes: uHorn },
    { t: 'Ear detail', lv: [4, 5], say: 'Draw a line inside the ear and shade it with short lines.', p: 1, strokes: uEar },
    { t: 'Sparkling eye', lv: [4], say: 'Draw tiny lines round the pupil, a crease above the eye, and three little lashes underneath. Darken the nostril and add a chin line.', p: 1, demo: 4, strokes: uEye },
    { t: 'Form shading', lv: [4, 5], say: 'Shade the neck with long lines that follow its curve, and the cheek and nose with curved lines that wrap round them. Keep the front of the face light.', p: 1, demo: 4, strokes: uNeckPro } ]);

  /* --- Baby dragon --- */
  dragon.clips = { wingL: 'M152,215 L80,170 L95,205 L70,215 L95,232 L80,252 L146,250 Z', wingR: 'M248,215 L320,170 L305,205 L330,215 L305,232 L320,252 L254,250 Z', belly: 'M180,232 C162,268 168,322 186,336 L214,336 C232,322 238,268 220,232 Z', hornL: 'M158,94 L140,48 L178,82 Z', hornR: 'M242,94 L260,48 L222,82 Z' };
  const gScales = []; { let r = 0; for (let y = 84; y < 344; y += 8, r++) for (let x = 132 + (r % 2) * 4.5; x < 270; x += 9) { const inHead = Math.hypot(x - 200, y - 140) < 60, inBody = inE(x, y, 200, 282, 64, 64) && y > 200; if (!(inHead || inBody) || inE(x, y, 200, 284, 34, 56) || inE(x, y, 200, 182, 41, 27) || Math.hypot(x - 176, y - 128) < 17 || Math.hypot(x - 224, y - 128) < 17) continue; gScales.push(Object.assign(Uq(x + (orr() - .5) * 2, y, 3.2, 'hair'), { clip: 1 })); } } first(gScales);
  const gMembrane = []; for (const [clip, sx, pts] of [['wingL', 150, [[80, 170], [95, 205], [70, 215], [95, 232], [80, 252]]], ['wingR', 250, [[320, 170], [305, 205], [330, 215], [305, 232], [320, 252]]]]) for (let i = 0; i < pts.length - 1; i++) for (let u = .2; u < 1; u += .2) { const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u; gMembrane.push(Q2(sx, 226, (sx + x) / 2, (226 + y) / 2 + 4, x, y, 'hair', { clip })); } first(gMembrane);
  const gHorns = []; for (const [b1, tip, b2, clip] of [[[158, 94], [140, 48], [178, 82], 'hornL'], [[242, 94], [260, 48], [222, 82], 'hornR']]) for (let t = .15; t < .85; t += .12) gHorns.push(L2(b1[0] + (tip[0] - b1[0]) * t, b1[1] + (tip[1] - b1[1]) * t, b2[0] + (tip[0] - b2[0]) * t, b2[1] + (tip[1] - b2[1]) * t, 'fine', { clip })); first(gHorns);
  const gBelly = []; for (const y of [262, 290, 316]) for (let x = 180; x < 222; x += 4) gBelly.push(L2(x, y + 3, x, y + 9, 'hair', { clip: 'belly' })); first(gBelly);
  const gEye = []; for (const [cx, cy] of [[176, 128], [224, 128]]) { for (let a = 0; a < 360; a += 30) { const t = rad(a); gEye.push(L2(cx + 7 * Math.cos(t), cy + 2 + 7 * Math.sin(t), cx + 11 * Math.cos(t), cy + 2 + 11 * Math.sin(t), 'hair')); } gEye.push(Q2(cx - 15, cy - 9, cx, cy - 20, cx + 15, cy - 9, 'fine')); } first(gEye);
  const gClaws = first([158, 172, 186, 214, 228, 242].map(x => Q2(x - 2, 354, x, 361, x + 3, 355, 'dark')));
  const gTail = first([.25, .5, .75].map(t => { const [x, y] = bz([[262, 320], [320, 330], [345, 300], [340, 272]], t); return Uq(x, y, 4, 'hair'); }).concat([{ d: 'M336,272 L340,252', tone: 'hair' }, { d: 'M342,268 L348,258', tone: 'hair' }]));
  addBeforeDone(dragon, [
    { t: 'Dragon scales', lv: [4, 5], say: 'Cover the head and body with tiny scales: small U shapes in rows. Leave the tummy, snout and eyes smooth. Watch a few, then fill the rest.', p: 1, demo: 5, strokes: gScales },
    { t: 'Wing skin', lv: [4, 5], say: 'Draw thin curved lines from the shoulder out to every edge of each wing. This makes the stretchy wing skin.', p: 1, demo: 4, strokes: gMembrane },
    { t: 'Horn rings', lv: [4, 5], say: 'Draw lines across each horn, like rings, getting closer together towards the tip.', p: 2, strokes: gHorns },
    { t: 'Eye detail', lv: [4], say: 'Draw tiny lines round each pupil and a heavy brow above each eye.', p: 2, demo: 4, strokes: gEye },
    { t: 'Tummy plates', lv: [4, 5], say: 'Shade under each stripe on the tummy with short up-and-down lines, so each plate looks raised.', p: 1, demo: 4, strokes: gBelly },
    { t: 'Claws and tail', lv: [4, 5], say: 'Give each foot three dark claws, and add scales and lines to the tail tip.', p: 3, strokes: gClaws.concat(gTail) },
    { t: 'Form shading', lv: [4, 5], say: 'Shade the right side of the head and body with curved lines that wrap round them, then cross them where it is darkest.', p: 2, demo: 4, strokes: arcs(200, 140, 62, 62, .6, .98, .04, -30, 100, 'hair', 1).concat(arcs(200, 282, 70, 66, .7, .98, .04, -20, 100, 'hair', 1), arcs(212, 290, 70, 66, .8, .98, .05, 20, 90, 'hair', 1)) } ]);

  /* --- Helpful robot --- */
  robot.clips = { head: RH, body: RB, heart: 'M200,250 C170,230 178,212 192,214 C198,215 200,220 200,222 C200,220 202,215 208,214 C222,212 230,230 200,250 Z', legL: 'M160,310 H184 V350 H160 Z', legR: 'M216,310 H240 V350 H216 Z' };
  const rArmLA = [[130, 200], [100, 210], [92, 240], [98, 268]], rArmLB = [[130, 222], [114, 230], [110, 250], [116, 268]];
  const rArmRA = rArmLA.map(([x, y]) => [400 - x, y]), rArmRB = rArmLB.map(([x, y]) => [400 - x, y]);
  const rBevel = first([{ d: rrect(146, 86, 108, 78, 12), tone: 'fine' }, { d: rrect(136, 190, 128, 114, 9), tone: 'fine' }, L2(146, 102, 254, 102, 'fine'), L2(136, 206, 264, 206, 'fine'), L2(136, 298, 264, 298, 'fine')].concat([150, 164, 236, 250].map(x => ({ d: circ(x, 94, 1.8), tone: 'fine' })), [146, 160, 240, 254].map(x => ({ d: circ(x, 198, 1.8), tone: 'fine' }))));
  const rVents = []; for (let y = 110; y <= 130; y += 5) rVents.push(L2(130, y, 138, y, 'fine'), L2(262, y, 270, y, 'fine')); first(rVents);
  const rArms = across(rArmLA, rArmLB, .12, .92, .1, 'fine').concat(across(rArmRA, rArmRB, .12, .92, .1, 'fine'), [.2, .35].map(u => cub(lerpP(rArmRA, rArmRB, u), 'hair')), [{ d: circ(107, 280, 8), tone: 'hair' }, { d: circ(293, 280, 8), tone: 'hair' }]);
  const rMetal = []; for (const x of [234, 241, 247, 252, 256, 259]) rMetal.push(L2(x, 88, x, 164, 'hair', { clip: 'head' })); for (const x of [238, 246, 253, 258, 262, 265, 268]) rMetal.push(L2(x, 192, x, 304, 'hair', { clip: 'body' }));
  for (let y = 196; y < 306; y += 6) rMetal.push(L2(254, y, 270, y + 10, 'hair', { clip: 'body' })); for (let y = 92; y < 166; y += 6) rMetal.push(L2(250, y, 262, y + 8, 'hair', { clip: 'head' })); first(rMetal);
  const rDetail = []; for (const x of [176, 182, 232, 238]) rDetail.push(L2(x, 312, x, 348, 'hair', { clip: x < 200 ? 'legL' : 'legR' })); rDetail.push(L2(160, 324, 184, 324, 'fine'), L2(216, 324, 240, 324, 'fine'), L2(152, 354, 192, 354, 'hair'), L2(208, 354, 248, 354, 'hair'));
  for (let x = 204; x < 228; x += 3) rDetail.push(L2(x, 212, x, 250, 'hair', { clip: 'heart' }));
  for (const [cx, cy] of [[172, 116], [228, 116]]) rDetail.push({ d: circ(cx, cy, 11), tone: 'fine' }, L2(cx - 9, cy - 7, cx - 5, cy - 11, 'fine'));
  for (const y of [56, 64, 72]) rDetail.push(L2(196, y, 204, y, 'fine')); for (let a = 0; a < 360; a += 45) { const t = rad(a); rDetail.push(L2(200 + 12 * Math.cos(t), 42 + 12 * Math.sin(t), 200 + 17 * Math.cos(t), 42 + 17 * Math.sin(t), 'hair')); }
  for (let x = 150; x < 262; x += 5) rDetail.push(L2(x, 368, x + 6, 380, 'hair')); first(rDetail);
  addBeforeDone(robot, [
    { t: 'Panels and rivets', lv: [4, 5], say: 'Real metal has thickness. Draw a second rounded box just inside the head and body, seam lines across, and tiny rivets along them.', p: 2, demo: 4, strokes: rBevel },
    { t: 'Vents and joints', lv: [4, 5], say: 'Draw air vents on the ears, then rings all the way down each bendy arm, like a hose.', p: 2, demo: 4, strokes: rVents.concat(rArms) },
    { t: 'Shiny metal', lv: [4, 5], say: 'Metal is bright on one side and dark on the other. Draw straight up-and-down lines on the right of the head and body, closer together towards the edge, then cross them at the very edge.', p: 2, demo: 4, strokes: rMetal },
    { t: 'Finishing details', lv: [4, 5], say: 'Shade the legs and heart, add lens rings and a glint to each eye, rings on the antenna with a glow, and a shadow on the ground.', p: 2, demo: 5, strokes: rDetail } ]);

  window.PIP_LESSONS = [
    apple,
    owl,
    dino,
    unicorn,
    dragon,
    robot,
    { id: 'cat', name: 'Sleepy cat', theme: 'animals', minTier: 2, maxTier: 5, skills: 'proportion and fur texture' },
    { id: 'car', name: 'Racing car', theme: 'vehicles', minTier: 3, maxTier: 5, skills: 'perspective and shine' }
  ];
})();
