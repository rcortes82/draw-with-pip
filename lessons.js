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

  const owl = {
    id: 'owl', name: 'Little owl', theme: 'animals', minTier: 1, maxTier: 5, skills: 'circles, patterns, feathers and feelings',
    clip: OB,
    twists: ['give your owl a woolly scarf', 'draw a big round moon behind your owl', 'add a baby owl on the branch', 'give your owl a tiny party hat'],
    steps: [
      { t: 'Get ready', say: 'Find a pencil and a piece of paper. Hold your pencil gently. Today we are drawing a little owl sitting on a branch.', p: 1, preview: 1 },
      { t: 'Egg-shaped body', say: 'Draw a big egg shape, standing up tall. Start at the top, go down the left side, then come back up the right side.', p: 2,
        strokes: [{ d: 'M200,125 A95,115 0 0 0 200,355', tone: 'line', arrow: 1 }, { d: 'M200,125 A95,115 0 0 1 200,355', tone: 'line', arrow: 1 }] },
      { t: 'Ear tufts', say: 'Draw two pointy ear tufts on top of the head, like two little triangles.', p: 2,
        strokes: [{ d: 'M140,151 L126,104 L170,131', tone: 'line', arrow: 1 }, { d: 'M260,151 L274,104 L230,131', tone: 'line', arrow: 1 }] },
      { t: 'Big round eyes', say: 'Draw two big circles for eyes, side by side, so they nearly touch.', p: 2,
        strokes: [{ d: circ(162, 200, 34), tone: 'line', arrow: 1 }, { d: circ(238, 200, 34), tone: 'line', arrow: 1 }] },
      { t: 'Colour the pupils', lv: [1, 2, 3, 4], say: 'Draw a small circle in each eye and colour it in dark. Leave a tiny white dot in each one, so the eyes sparkle.', p: 3,
        strokes: [{ d: 'M152,204 a14,14 0 1 0 28,0 a14,14 0 1 0 -28,0', tone: 'fill' }, { d: 'M220,204 a14,14 0 1 0 28,0 a14,14 0 1 0 -28,0', tone: 'fill' },
                  { d: 'M167,198 a4,4 0 1 0 8,0 a4,4 0 1 0 -8,0', tone: 'white' }, { d: 'M235,198 a4,4 0 1 0 8,0 a4,4 0 1 0 -8,0', tone: 'white' }] },
      { t: 'Looking up', lv: [5], say: 'Draw small pupils near the top of each eye, as if your owl is looking up. Colour them dark and leave a tiny white sparkle.', p: 3,
        strokes: [{ d: 'M157,188 a9,9 0 1 0 18,0 a9,9 0 1 0 -18,0', tone: 'fill' }, { d: 'M225,188 a9,9 0 1 0 18,0 a9,9 0 1 0 -18,0', tone: 'fill' },
                  { d: 'M167,184 a3,3 0 1 0 6,0 a3,3 0 1 0 -6,0', tone: 'white' }, { d: 'M235,184 a3,3 0 1 0 6,0 a3,3 0 1 0 -6,0', tone: 'white' }] },
      { t: 'Little beak', lv: [1, 2, 3, 4], say: 'Draw a small pointy beak between the eyes, like a little triangle pointing down.', p: 2,
        strokes: [{ d: 'M190,228 L200,252 L210,228 Z', tone: 'line', arrow: 1 }] },
      { t: 'Open beak', lv: [5], say: 'Draw the beak open: a small triangle on top, and another underneath with a gap between, as if your owl is saying "Oh!"', p: 2,
        strokes: [{ d: 'M189,226 L200,240 L211,226 Z', tone: 'line', arrow: 1 }, { d: 'M193,246 L200,258 L207,246 Z', tone: 'line', arrow: 1 }] },
      { t: 'Wings', say: 'Draw a curved wing on each side of the body. Start near the eyes and curve down to the bottom.', p: 2,
        strokes: [{ d: 'M122,215 C112,260 120,305 152,330', tone: 'line', arrow: 1 }, { d: 'M278,215 C288,260 280,305 248,330', tone: 'line', arrow: 1 }] },
      { t: 'Tummy feathers', say: 'Draw little U shapes on the tummy, in rows, like a pattern. Three, then four, then three.', p: 1, strokes: tummy },
      { t: 'Feet and branch', say: 'Draw a long branch under the owl with two wavy lines. Then add three little toes on each foot, hugging the branch.', p: 2,
        strokes: [{ d: 'M60,366 C150,358 260,372 345,362', tone: 'line', arrow: 1 }, { d: 'M60,384 C150,378 260,390 345,380', tone: 'line', arrow: 1 }, { d: 'M345,362 C352,368 352,376 345,380', tone: 'line' },
                  { d: 'M162,350 Q160,360 164,368', tone: 'line', arrow: 1 }, { d: 'M172,353 L172,370', tone: 'line' }, { d: 'M182,350 Q184,360 180,368', tone: 'line' },
                  { d: 'M218,350 Q216,360 220,368', tone: 'line' }, { d: 'M228,353 L228,370', tone: 'line' }, { d: 'M238,350 Q240,360 236,368', tone: 'line' }] },
      { t: 'Shadow side', lv: [2, 3, 4, 5], say: 'The light comes from the top left. Shade the right side of the owl with curved lines that follow its round body. Press lightly.', p: 1, sun: 1, strokes: oShade },
      { t: 'Feather flicks', lv: [3, 4], say: 'Add frowny eyebrows over the eyes, then lots of tiny flicks on the wings. Short, quick strokes look like real feathers.', p: 2, strokes: flicks },
      { t: 'Feather flicks', lv: [5], say: 'Add lots of tiny flicks on the wings. Short, quick strokes look like real feathers.', p: 2, strokes: flicks.slice(2) },
      { t: 'Deeper shadows', lv: [4, 5], say: 'Press a bit harder along the shadow edge of the body, under each eye on the right, and under the branch. Deep shadows make your owl pop off the page.', p: 3, strokes: oDeep },
      { t: 'Surprised!', lv: [5], say: 'Animators show feelings with eyebrows, eyes and mouth. Draw eyebrows high up and curved. With the small pupils and open beak, your owl now looks surprised!', p: 2,
        strokes: [{ d: 'M134,152 Q160,124 190,148', tone: 'dark', arrow: 1 }, { d: 'M266,152 Q240,124 210,148', tone: 'dark', arrow: 1 }] },
      { t: 'Feelings sheet', lv: [5], page: 1, say: 'Animators practise feelings. On a new piece of paper, draw three owl faces: happy, sleepy and cross. Watch how the eyes and eyebrows change each feeling.', p: 2,
        labels: [[80, 300, 'happy'], [200, 300, 'sleepy'], [320, 300, 'cross']], strokes: [].concat(face(80, 210, 'happy'), face(200, 210, 'sleepy'), face(320, 210, 'cross')) },
      { t: 'All done!', say: 'Hoo-ray, you did it! Hold your owl next to the screen. What looks the same? What would you change next time?', done: 1 }
    ]
  };

  window.PIP_LESSONS = [
    apple,
    owl,
    { id: 'cat', name: 'Sleepy cat', theme: 'animals', minTier: 2, maxTier: 5, skills: 'proportion and fur texture' },
    { id: 'car', name: 'Racing car', theme: 'vehicles', minTier: 3, maxTier: 5, skills: 'perspective and shine' }
  ];
})();
