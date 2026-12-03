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


  /* ---------- shared helpers for the character lessons ---------- */
  const rrect = (x, y, w, h, r) => 'M' + (x + r) + ',' + y + ' H' + (x + w - r) + ' Q' + (x + w) + ',' + y + ' ' + (x + w) + ',' + (y + r) + ' V' + (y + h - r) + ' Q' + (x + w) + ',' + (y + h) + ' ' + (x + w - r) + ',' + (y + h) + ' H' + (x + r) + ' Q' + x + ',' + (y + h) + ' ' + x + ',' + (y + h - r) + ' V' + (y + r) + ' Q' + x + ',' + y + ' ' + (x + r) + ',' + y + ' Z';
  const spark = (x, y, r) => 'M' + x + ',' + (y - r) + ' Q' + x + ',' + y + ' ' + (x + r) + ',' + y + ' Q' + x + ',' + y + ' ' + x + ',' + (y + r) + ' Q' + x + ',' + y + ' ' + (x - r) + ',' + y + ' Q' + x + ',' + y + ' ' + x + ',' + (y - r) + ' Z';
  const dot = (x, y, r) => 'M' + (x - r) + ',' + y + ' a' + r + ',' + r + ' 0 1 0 ' + (2 * r) + ',0 a' + r + ',' + r + ' 0 1 0 ' + (-2 * r) + ',0';
  const eye = (x, y, r, px, py) => [{ d: circ(x, y, r), tone: 'line' }, { d: dot(x + (px || 0), y + (py || 0), Math.round(r * .5)), tone: 'fill' }, { d: dot(x + (px || 0) + Math.round(r * .25), y + (py || 0) - Math.round(r * .25), Math.max(2, Math.round(r * .18))), tone: 'white' }];
  const hatch = (xs, y0, y1) => xs.map((x, i) => ({ d: 'M' + x + ',' + y0 + ' L' + x + ',' + y1, tone: 'shade', clip: 1, arrow: i === 0 }));
  const flat = (ys, x0, x1) => ys.map((y, i) => ({ d: 'M' + (x0 + i * 6) + ',' + y + ' L' + (x1 - i * 6) + ',' + y, tone: 'shade', arrow: i === 0 }));
  const fair = arr => { arr[0].arrow = 1; return arr; };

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
