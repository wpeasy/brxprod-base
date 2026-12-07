# BRXProd systems

Summary — the site's design instructions are authoritative.

All plugin classes are **locked, empty shells**. Their CSS lives in the active
theme style's stylesheet inside `BRXP_*_START/END` fences (rails, corners) or,
for animation/utility classes, in the class's own custom CSS. Never hand-edit
either — fixes belong in the BRXProd plugin.

- **Rails** — `brxp-rails` on the Section/Container makes a grid with named lines
  `full / layout / breakout / wide / content` (each `-start` / `-end`). Without
  a class, children land on `content` — the narrowest rail — so never rely on
  that default.
  - **Start wide, then step inwards.** `layout` is the site box width (the
    same as the Bricks container width) and is the **default for section
    content**: card grids, CTAs, feature rows, media, headers of a section —
    give them `brxp-rail-layout` explicitly. Step in to `breakout` / `wide` /
    `content` only for content that should be narrower than the site box
    (long-form text, a centred intro, a quote); `content` is for reading-width
    text. Never start narrow and widen. This overrides the site's `rails`
    instructions where they differ.
  - **Symmetric span** → the utility class only:
    `brxp-rail-{content|wide|breakout|layout|full}`. No width, max-width or
    negative margin. `brxp-rail-full` strips inline padding; compose
    `brxp-gutter-{x|left|right}` back on for edge protection.
  - **Asymmetric span** → ID-level CSS on the element, never a new class:
    `%root%{ grid-column-start: content-start; grid-column-end: full-end; }`.
  - Widths: `--brxp-{content,wide,breakout,layout}-width`, `--brxp-page-gutter`;
    the rails converge fluidly as the viewport narrows.
  - Background media: `brxp-has-bg-media` + child `brxp-has-bg-media__media`
    (child hidden from assistive tech).
- **Corners** — `brxp-inverted-radius-{corner}-*`: a mask scoop into the element;
  all four at once is fine; `-horizontal`/`-vertical` are aliases (use one); tune
  `--inverted-radius`; no colour variable. `brxp-outset-radius-{corner}-{horizontal|vertical}`:
  a pseudo-element flare into the parent (`-horizontal` = `::before`,
  `-vertical` = `::after`), so **max two per element**, one of each; tune
  `--outset-radius` and `--outset-color` (match the element's background) in the
  element's own `%root%`.
- **Tamed animations** — the theme stylesheet rewrites Bricks' animation
  keyframes to read `--brxp-distance` / `--brxp-rotate`, forces
  `.brx-animated { animation-duration: var(--brxp-duration) }`, adds
  `@keyframes brxpCompound` (driven by `--brxp-compound-{x,y,scale,rotate}`) and
  reduced-motion handling. Size tiers are global vars
  `--brxp-{distance,rotate,duration}--{s,m,l,xl}`, chosen per element with
  `brxp-animation-{distance|rotate|duration}--*` and
  `brxp-animation-compound-*` classes. `brxp-animation-stagger-{duration|delay}`
  on a parent staggers its children (step via `brxp-animation-stagger-step--*ms`),
  indexed by `--brx-entry-index` else `sibling-index() - 1`.
- **Animation snippets** (bundled; install with `brxprod/install-snippet`, they
  land as Fluent Snippets drafts — activate them when the page needs them,
  per AGENTS.md › Activating snippets):
  `fadein-fix` (JS — hides fadeIn*/Compound enter-view elements until Bricks'
  trigger point, fades them out on exit, sets `--brx-entry-index` per entering
  batch) and `register-compound-animation` (PHP — adds "Compound" to the
  builder's Animation Type list). Without them Compound can't be picked and
  fade-ins can flash.
- **GSAP effect classes** — `brxp-fx-<effect-id>` (lower case), one global class
  per installed effect carrying its CSS ([motion.md](motion.md)). Reuse it on any
  element that should get the effect.
- **Grids** — hand-written layout grids match the Grid Builder format (see the
  site's `grids` instructions): `/* abp-grid:start */` fence on the grid's ID
  CSS, placement by `> :nth-child(N)`, containment via `:has(> #id)`.
