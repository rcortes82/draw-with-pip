# Draw with Pip: lesson format

Every lesson is one object in `lessons.js` (`window.PIP_LESSONS`). To add a lesson, add an object, then bump `VERSION` in `sw.js` so the iPads download it.

## Lesson
| Field | Meaning |
|---|---|
| `id` | Short unique name, e.g. `dino` |
| `name` | Title on the card, e.g. `Friendly dinosaur` |
| `theme` | One of `animals`, `food`, `vehicles`, `nature`, `fantasy`, `space` (Pip's ideas favour a child's themes) |
| `minTier`, `maxTier` | Ability range, 1–5. Below `minTier` the card is locked; above `maxTier` the child gets the `maxTier` steps |
| `skills` | Shown on the card |
| `clip` | Outline path of the main shape; shading strokes with `clip: 1` stay inside it |
| `twists` | 3–4 bonus ideas, written to follow "then …" e.g. `give it a party hat` |
| `steps` | Ordered steps (below). A lesson with no `steps` shows as "coming next" |

## Step
| Field | Meaning |
|---|---|
| `t` | Short title (2–3 words) |
| `say` | What Pip says: one instruction, short sentences, no idioms |
| `say1` | Optional simpler wording for Easy |
| `lv` | Tiers that see this step: 1 Easy, 2 Intermediate, 3 Advanced, 4 Pro, 5 Animator. Omit for all. Two steps can share a title with different `lv` to give a tier its own version |
| `p` | Pencil pressure: 0 eraser, 1 very light, 2 light, 3 a bit harder |
| `preview` | First step only: shows the finished drawing faintly |
| `erase` | Rubs out every earlier `guide` stroke |
| `sun`, `ray` | Show the light source (top left) / an arrow from it |
| `page` | Starts a fresh sheet of paper (earlier strokes are hidden) |
| `labels` | `[[x, y, 'text'], …]` words printed on the picture |
| `done` | Last step only |
| `strokes` | Lines drawn in order (below) |

## Stroke
`{ d, tone, arrow, clip }`. `d` is an SVG path on a 400 × 400 page, drawn in the direction the child's pencil should move.
Tones: `guide` (helper line, rubbed out later), `line`, `mid` (medium line), `stem` (thick line), `hl` (highlight outline), `shade`, `soft` (light hatching), `hair` (fine hatching), `dark`, `fill` (coloured-in shape), `white` (sparkle left white), `lift` (eraser line that lifts graphite off).

## House rules
- Light always comes from the top left.
- Easy: the whole picture, simply: outline, main features, one soft shading layer. No helper lines or rubbing out. About 8–10 drawing steps.
- Intermediate: adds helper shapes, structure details (e.g. an owl's facial disc, layered feathers) and setting props (leaves, rocks).
- Advanced: adds fine detail (eye irises, bark, fur or feather texture) and a simple background that sets the light source (moon, sun, horizon).
- Pro: adds full value range: a toned background (sky hatching that leaves a glow), cross-hatching in the darkest areas, deep shadows and reflected light.
- Animator: only for characters. Teach feelings (eyes, eyebrows, mouth), poses and squash-and-stretch with original characters. Never copy existing cartoon characters.

## Lifelike levels (Advanced and Pro)
Advanced and Pro are traced from a real source drawing, not built from shapes in code: hand-built curves cannot reach a lifelike standard.
- The source must be a drawing Rich made or generated himself, or one that is clearly public domain. Never trace stock or copyrighted art.
- Pipeline (in `tools/trace`): `trace.py` turns ink lines into centre-line strokes and solid black areas into hatching; `group.py` sorts strokes into teaching steps using region outlines (`regions.json`); `build.py` adds soft shading in the white gaps (`shade.json`) and writes the stroke data.
- Pencil drawings with shading (`tools/trace/pencil`): `pencil.py <folder>` reads `src.jpg` and `cfg.json` from the folder; the settings for each drawing are kept here as `<name>.json` (the subject outline, the parts that become steps, and tuning). Rich's source images are kept outside the repository. It traces the drawn lines with hysteresis so they stay long and unbroken, fills small solid shapes such as pupils and spots, and builds three layers of hatching from the drawing's own light and dark. `pack.py` writes the compact `TRX` data in `lessons.js`; `lifeSteps()` in `lessons.js` turns it into steps.
- Advanced gets the main lines, one layer of shading and the darkest places. Pro adds fine detail (fur, scales, feathers), denser shading, cross-hatching and a third layer for the darkest darks.
- Easy, Intermediate and Animator stay simple cartoon drawings built in code.

## How a child's tier is set
1. Pip's drawing check: 4 paper drawings, each compared with 3 example pictures (scored 0–2, shown in random order, after the child has drawn). Total 0–1 Easy, 2–3 Intermediate, 4–5 Advanced, 6–7 Pro, 8 Animator. A grown-up confirms.
2. Progress: after each drawing the child taps Tricky / Just right / Easy-peasy. Pip suggests moving up after 3 drawings at the current tier that all felt easy or just right (at least one easy-peasy, 3 replays or fewer in total), and suggests a comfier tier after 2 tricky ones in a row. A grown-up confirms; "Not yet" pauses suggestions for 2 drawings.
- One instruction per step, and the direction arrow must match the words.
