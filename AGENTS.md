# BRXProd base project

Reusable base for building on a Bricks site running Bricks Productivity
(BRXProd). Each project made from it connects to exactly **one** site.

Shared by **Claude Code** (reads `CLAUDE.md`, which imports this file) and
**Codex** (reads this file). Skills live in `.claude/skills/`; `.agents/skills`
is a symlink to it, so both agents load the same ones. Invoke a skill as
`/name` in Claude Code or `$name` in Codex.

**Read this file (and `CLAUDE.md` in Claude Code) in full before doing any
work** — including straight after copying the base into a new folder. The
session must run *in* the project folder; one started elsewhere hasn't loaded
these rules, the skills or the site connection — stop and start a new session
there.

- **New project:** copy this base's files into a new folder, then run
  `brxp-start` (with the site URL, if there is one). It runs the phases in
  order — `brxp-setup` (connect, inspect) → `brxp-brief` (what we're building) →
  optionally `brxp-mood` (mood board) → `brxp-design` → `brxp-plan` → optionally `brxp-mockup` — and resumes from
  `PROJECT_BRIEF.md` › *Progress*.
- **This site's facts and tokens:** [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md), generated
  by the `brxp-design-system` skill. **Read it before writing any CSS or naming any token** —
  resolve every concept ("spacing M", "section padding", "brand colour") through
  its *Concept map*. If it is missing or stale, run the `brxp-design-system` skill.
- **What to write:** [PROJECT_BRIEF.md](PROJECT_BRIEF.md) — business, audience,
  voice, pages, content sources — and the site's own **Site context**
  (`brxprod/get-site-context`), the brief its owner wrote for AI in BRXProd.
  `brxp-brief` copies what the Site context says into the brief; where the two
  disagree, ask. Anything still `_TODO_` is unknown: ask, never invent content,
  contact details or claims — **except for a demo client** (*Project type* in
  the brief), where the agent invents consistent, clearly marked placeholder
  content (testimonials and statistics included), uses reserved contact values
  and may use stock images.

## Order of authority

1. **Bricks' own skills and abilities** (`bricks:*` skills, `bricks/*`
   abilities) — the highest priority, always. They own *how* anything is
   built: pages, posts, templates, elements, components, global classes,
   variables, theme styles, the save pipeline and render verification. Load
   `bricks:bricks-start-here` and the task's Bricks skill before any write, and
   use a `bricks/*` ability whenever one exists — not a `novamira/bricks-*`
   ability or a BRXProd ability in its place, and not execute-php except where
   *Abilities or execute-php* below says PHP makes more sense.
2. `brxprod/get-design-instructions` — the site owner's live house rules for
   *what* to write (CSS, naming, labels, semantics, code location), plus the
   `rails` / `corners` / `grids` sections when those systems are installed.
3. This file (`AGENTS.md`) and `standards/` — how we work in every project. Where they
   explicitly say they override the site's instructions (label case; no
   HTML/CSS import; rails start at `layout`), they win.
4. Other skills (`brxprod`, `brxprod-notes`, `brxprod-feedback`, `novamira`).

Where they disagree, the higher one wins.

**Abilities or execute-php — use whichever makes more sense.** Abilities are
the default; `novamira/execute-php` is a first-class tool, not only a last
resort. For every task:

1. **An ability does it in a few calls** → use it (`bricks/*` first, then
   `brxprod/*`, then other `novamira` abilities).
2. **An ability exists but would take many round trips** — bulk or repetitive
   work such as deleting, renaming or re-categorising many classes, creating
   many pages or menu items, or any loop where each call needs a fresh
   ownership read (roughly more than ~10 calls, or minutes of waiting) → do it
   in **one execute-php call** with the same WordPress / Bricks PHP APIs the
   ability uses. Say up front that you are doing so and why.
3. **It exists but is switched off** (`get-context` / the status check lists
   it as unavailable) → tell the user which switch turns it on (Bricks → AI,
   BRXProd → Settings → AI Tools) and ask whether to wait for that or go ahead
   with execute-php.
4. **No ability covers it** → use execute-php, for reads *and* writes.

Reads are always fair game for execute-php when one PHP call answers what
would take several ability calls (usage counts, scans, bulk lookups).

**Keep on the abilities** whatever the call count: writing page / template
element trees (`bricks/set-page-elements`, `create-template`…) and creating
global classes — they run Bricks' save pipeline, revisions and validation.
**The exception is `_cssCustom` itself:** until Bricks fixes its CSS
normaliser, class and element CSS is written through execute-php (*Writing
CSS* below). See *Connection* for how to run execute-php safely.

### Writing CSS — through execute-php (temporary)

Bricks' abilities rewrite any `_cssCustom` they save. **All class and element
CSS is written with `novamira/execute-php`, unwrapped, and read back** —
never through an ability. **Read [standards/css-writes.md](standards/css-writes.md)
before any CSS write**: how to write class and element CSS safely (locked
classes, `%root%`, the open-builder risk).

## Building content — element trees, never copy/paste or HTML import

**Never create content with Bricks' copy/paste or HTML/CSS conversion.** The
converter turns CSS into values in the element **Settings model** (Bricks'
style controls) instead of CSS — the opposite of our CSS standard. This
covers:

- the builder's paste (pasting HTML/CSS or copied elements into the canvas);
- `bricks/convert-html-css-to-bricks-data`,
  `bricks/preview-html-css-page-import`, `bricks/apply-html-css-page-import`,
  `bricks/commit-html-css-page-import`, and the `bricks:bricks-html-css-to-bricks`
  workflow.

This overrides the site's default instruction to build through the HTML/CSS
import, and the `brxprod` skill's pointer to it.

**Build element structures directly with Bricks' abilities:**

- write the tree with `bricks/add-element` (nested children), or
  `bricks/set-page-elements` / `bricks/create-template` with `elements` for an
  empty page or template; edit with `bricks/update-element`,
  `bricks/batch-update-elements` or the page-workspace abilities
  (`checkout` → `preview` → `apply`);
- check element settings against `bricks/get-element-schema` (load
  `bricks:bricks-element-schemas`);
- **never use the Block element — use Div.** Block ships default CSS (flex,
  width) and media queries that we'd then have to find and override; a Div
  starts clean and gets only the CSS we write. That includes the slides of a
  Slider (Nestable), which Bricks creates as Blocks;
- element settings carry **structure and content only** — `_cssGlobalClasses`,
  label, `tag`, text, links, media, attributes; never style-control values
  (spacing, colour, typography, layout);
- **buttons are the exception:** a Button element is styled only with its own
  controls — `size` (sm/md/lg/xl), `style` (primary/secondary/…), `circle`,
  `outline` — never CSS. Anything that looks like a button is a Button element,
  never a Text Link styled as one;
- all other styling goes in the **block's global class CSS** (`_cssCustom`) per
  [standards/css.md](standards/css.md) — the class created with Bricks'
  global-class abilities, its CSS written through execute-php (*Writing CSS*)
  — and **never targets a button or a link**; layout around a button
  (alignment, spacing) goes on its parent and siblings;
- **element defaults live in the active theme style**
  (`bricks/update-theme-style`): button colours in every state, sizes, borders
  and radius (`button.*`), links (`links.*`), site background and body/heading
  text colour (`general.siteBackground`, `typography.typographyBody.color`,
  `typography.typographyHeadings.color`). They are already mapped to the colour
  variables (e.g. `primaryBackground: var(--brxp-primary)`, hover
  `var(--brxp-primary-d-2)`), so a palette change flows through. Change a
  mapping only when the design needs it, and report exactly which keys changed
  and why. Shape shared by every button (radius, border width/style) goes on the
  default `button.border` and `button.border:hover`; the per-style keys
  (`primaryBorder`, `outlineBorder`…) stay colour-only;
- **image format:** photos / JPEG / PNG — stock or supplied — are converted to
  **WebP** before upload (SVG, animated GIFs, share/email images and
  favicons excepted); originals are kept
  ([standards/html.md](standards/html.md) › Images);
- **image loading:** an image that starts inside a 1920×1080 desktop first
  screen is `loading: eager`; every image below it stays `lazy`
  ([standards/html.md](standards/html.md) › Images);
- **read every CSS write back and compare** ([css-writes.md](standards/css-writes.md) › 4);
- verify with `bricks/render-elements` (and `brxprod/render-frontend-html` for
  content inside nestable elements — it needs an `elementId` and reads only a
  post's content area, so check header / footer templates with
  `bricks/render-elements` and the template's post id), and check the page
  really renders with Bricks (*Known issues* › render mode).

**Never use or suggest Bricks Wireframes templates** — the remote template
library (`bricks/list-remote-templates` / `bricks/insert-remote-template`,
`source: "wireframes"` or `"design-sets"`), the builder's Templates panel, or
copying a Wireframes layout. This holds on a Bricks Wireframes site too: we use
the framework's *tokens*, never its templates. Build every section, header and
footer ourselves (or from the user's own design) as element trees, as above.

The reference shape is [standards/examples/test-card.bricks.json](standards/examples/test-card.bricks.json)
— that is the structure to produce, written through abilities, never pasted.

**After building a new page**, if BRXProd's Client Feedback is enabled and its
abilities are exposed (`brxprod/create-feedback` is listed; `get-context`
reports the group), log one internal review item on it with
`brxprod/create-feedback` — `scope: "page"`, `postId` the page,
`visibility: "internal"`, `label: "Review new page"`, `body: "AI Generated
page, please check and confirm the page quality and content"`.

- A **new page** is any page whose whole content the agent wrote: a page it
  created, **and** an existing page that was blank, empty or wiped (or that it
  cleared and rebuilt) before the agent filled it.
- Not for edits to a page that already had content — adding or changing
  sections there is an edit.
- Once per page build (the ability isn't idempotent): check `list-feedback`
  for that `postId` first and don't add a second open "Review new page" item.
- If the feedback abilities aren't available, skip it and say so.

### Design fidelity — match the brief and mood board

When the user supplies a brief, mood board, mockup or screenshots, **look at the
images, not only the text.** Shapes, corners, backgrounds and details are
rarely written down, so a build from the words alone misses them.

1. **Before building, write a visual checklist** under `PROJECT_BRIEF.md` ›
   *Visual language*: button shape (pill, rounded, square), card and image
   corners, borders and shadows, backgrounds (flat, photo with overlay,
   patterns), image treatment, type scale and weight, motion, and any
   signature detail (a line motif, tag chips, a glow on the main button). Fill
   it from what the images show. Ask only when there is no design to read.
2. **Apply the site-wide parts through the theme style first**
   (`bricks/update-theme-style`), then build the sections:
   - button shape on the default `button.border` **and** `button.border:hover`
     (`radius` on all four corners; a pill is `var(--<framework>-radius-full)`),
     plus weight if the design shows it. Never per-button CSS;
   - report which keys changed.
3. **Then take the rest from the checklist** — corner radii and chip shapes in
   the block class CSS, photo backgrounds with an overlay, the signature
   details — using the framework's tokens (via the concept map).
4. **After building, compare** a screenshot of the page with the mood board
   (the same sections side by side) and fix every difference in the checklist
   before saying it's done. Say what still differs. "It renders and animates"
   is not the same as "it looks like the design".

### Example designs with a header or footer

When an example design (mockup, screenshot, Figma frame, HTML) includes a
header and/or footer, **build them as Bricks templates**, never as sections in
a page:

- load `bricks-headers-footers` (and `bricks-templates-conditions`) first;
- create each with `bricks/create-template` (`type: "header"` /
  `type: "footer"`), then build its element tree and classes exactly as for any
  other content (BEM, Title Case labels, class CSS, readback);
- the page itself gets only what sits between them;
- a sticky header gets BRXProd's `sticky-header` pattern in its top element's
  CSS ([standards/css.md](standards/css.md) › BRXProd CSS Patterns);
- display conditions decide where a template appears site-wide — **confirm
  with the user before setting them** (e.g. entire website), since that
  changes every page; until then leave them unset and say so. **Unset does
  not mean hidden** (seen on Bricks 2.4.2): when no other header/footer
  template matches, Bricks falls back to a condition-less one, so a published
  one can appear on every page at once. Say so when you create one, or keep it
  a draft if it must stay off the site.

### Navigation

**Read [standards/navigation.md](standards/navigation.md) before adding or
changing any navigation.** In short — this overrides `bricks:bricks-mega-menus`'
default of Nav (Nestable) for new headers:

- **Default: the Nav Menu element bound to a WordPress menu** (Appearance →
  Menus), so editors change links without Bricks. Link pages as page objects
  via `bricks/save-nav-menu`. Mega panels can stay on this path (a Bricks
  section template attached to the menu item).
- **Nav (Nestable) only when the nav is designed UI**: CTA/search/icons inside
  the bar, extra content in the mobile drawer, rich or data-driven dropdowns,
  bespoke dropdown behaviour, fixed structural links, or data-driven labels.
  Tell the user its links are edited in Bricks.
- **Always fix the mobile menu** (Bricks' defaults are bare): X close control
  top right, labelled toggles, edge padding, gap, size, brand background +
  a11y text — in the header block's class CSS on the open state — then verify
  at phone width.

### Motion and carousels

**Read [standards/motion.md](standards/motion.md) before adding any motion,
GSAP effect or sliding content.**

- One motion system per project, **GSAP or Bricks Interactions**, recorded in
  `PROJECT_BRIEF.md` › Motion (asked by `brxp-plan`). Not recorded → ask.
- **Never write GSAP yourself** or load it from elsewhere: effects are applied
  through BRXProd's GSAP abilities. An effect the plugin lacks needs the
  user's OK.
- **Any sliding content** (carousel, slider, marquee, logo ticker) is Bricks'
  Slider (Nestable) + BRXProd's Splide Extensions snippet. Never GSAP or
  hand-written carousel JS.

## Connection — Novamira CLI, or the user's own MCP

The site is reached **one** way, chosen in `brxp-setup` step 1:

- **Novamira CLI** (default, set up by `brxp-setup`) — the rules below.
- **The user's own MCP server** — connected by the user at **project scope**,
  never user/global, named after the site; the base doesn't set it up. Call
  the same abilities through it (wherever this file or a skill says
  `novamira run <ability>`, call that ability through the MCP). Before any
  write, confirm it targets this project's site with a read-only home-URL
  check. Without a PHP-execution ability on it, *Writing CSS* and the
  design-system extract can't run — tell the user, don't fall back to the
  abilities' CSS writes. If neither connection is present, stop and run
  `brxp-setup`.

### Novamira CLI

- The site is reached through the `novamira` CLI. The `brxp-setup`
  skill sets `NOVAMIRA_HOME` and `NOVAMIRA_SITE` for each agent — Claude Code in
  `.claude/settings.local.json`, Codex in `.codex/config.toml` (Codex applies it
  only when the project is **trusted**). Neither file is committed. They point
  `NOVAMIRA_HOME` at this
  project's own profile store `.claude/novamira/` — containing only this site —
  and `NOVAMIRA_SITE` to its profile. The global Novamira store stays empty.
- **Never** override `NOVAMIRA_HOME` / `NOVAMIRA_SITE`, pass `--site`, or run
  `novamira auth login` for a different site from here. No permission rule
  stops these — this instruction is the only guard, so ask the user first.
- If `NOVAMIRA_HOME` / `NOVAMIRA_SITE` are not set (and the project doesn't use
  its own MCP), **stop** — do not run `novamira` against the global store. Run
  `brxp-setup` (or, in Codex, check the project is trusted so
  `.codex/config.toml` applies).
- Health check: `novamira doctor --json`.
- **Run every `novamira` command on its own** — one command per shell call,
  from the project root: no `cd … &&`, no pipes (`| python3`, `| jq`), no
  heredocs, `;` or `&&` chains. The `Bash(novamira:*)` allow rule only covers a
  command that is *only* `novamira`; anything chained to it makes Claude Code
  prompt for every call. Write input JSON with the file-writing tool (not the
  shell) to `.claude/tmp/` (gitignored), pass it as
  `--input @.claude/tmp/<name>.json`, and read the `--json` output directly
  instead of piping it into a parser.
- `novamira/execute-php` always needs `--yes` (the CLI treats it as destructive).
  Only add it after confirming what the code does. Pass code through a JSON file:
  `novamira --yes run novamira/execute-php --input @.claude/tmp/input.json` with
  `{"code": "..."}` — no `<?php`, `return` a value.
- Use execute-php when it makes more sense than the abilities (*Order of
  authority* › Abilities or execute-php) — bulk work, many-call loops, scans —
  or when no ability covers the task, for reads and writes alike. When writing
  with it: read the current state before changing it; use WordPress / Bricks PHP APIs, never raw
  SQL; change only what the task needs; read the result back; and tell the user
  you used execute-php and why. Everything else in this file — the CSS and HTML
  standards, readback, no HTML/CSS import — still applies to what it writes.

## Frameworks

A BRXProd site runs one of two token frameworks, and the same concept has a
different name in each:

| Framework | Variables | Brand colours |
|---|---|---|
| **Bricks Wireframes** | `brxw-*` (e.g. `--brxw-space-m`) | BRXProd palette: `--brxp-primary`, shades `-{l,d,t}-N` |
| **Core Framework** | unprefixed (`--space-m`), or a user-chosen prefix | its own: `--primary`, transparency `-{5…90}`, shades `-{l,d}-N`; plus semantic `--text-body`, `--bg-surface`, `--border-primary` |

`brxprod/get-context` reports which one and the prefix in force;
`DESIGN_SYSTEM.md` records it. **The `brxp-*` CSS, classes and variables are
common to both.** Never hard-code a framework's token name in a rule meant for
either — and never invent a name the site doesn't have. Each framework lacks
some concepts the other has (Core Framework: no width, measure, line-height,
transition or ratio tokens); the concept map shows these as *not found*.

**Colours deferred to the brief:** if `PROJECT_BRIEF.md` › Colour scheme is
marked *Deferred* and still `_TODO_`, don't pick colours yourself — check the
Site context (`brxprod/get-site-context`) for them, else ask, or build with the
current palette. Once the user fills it in, apply it with
`brxp-design` before building more.

**Changing colours:** change only each colour's root (unsuffixed) value —
variants are auto-generated. **Only the neutral `base` / `surface` colour is
set to 50% HSL lightness** (use its `-l-N` / `-d-N` variants for lighter or
darker neutrals); brand colours (`primary`, `secondary`, and `tertiary` where a
site's palette has one) and status colours keep whatever lightness the design
needs. Then always run `brxprod/regenerate-a11y-colors`. Details: the `brxp-design-system` skill › *Changing colours*.

**A brief with more colours than our roles:** map Primary (action colour),
Secondary (nav, links, headings) and Surface (background + text, still at 50%)
by use; every leftover colour becomes an extra palette colour, root only, named
`brxp-<spec-name>` — never Tertiary, even where the site has one; check
contrast and get approval before writing. Steps: the `brxp-design-system` skill › *Mapping a brief's colours to the roles*.

## BRXProd systems

**Read [standards/brxprod-systems.md](standards/brxprod-systems.md) before
using rails, corners, animation classes or hand-written grids.** The site's
design instructions are authoritative.

- All `brxp-*` classes are **locked shells — never hand-edit them or their
  CSS**; fixes belong in the BRXProd plugin.
- On rails, section content starts on **`brxp-rail-layout`** and steps inwards;
  never rely on the default (`content`, the narrowest). This overrides the
  site's `rails` instructions.

## CSS standards

**Read [standards/css.md](standards/css.md) before writing any class, label or
CSS.** Reference build: [standards/examples/test-card.bricks.json](standards/examples/test-card.bricks.json).
Never:

- style a button or link with CSS, or write `font-family` in CSS;
- use `@media` (container queries only);
- use a brand colour for text (use the `--brxp-a11y-*-text` token);
- invent a token name the site doesn't have.

## HTML semantics & accessibility

**Read [standards/html.md](standards/html.md) before building any element
tree or uploading images.** Tags match what the content is; one `h1`; never
add a second `main`; WCAG 2.2 AA.

## JavaScript & PHP standards

**Read [standards/js.md](standards/js.md) before writing any JavaScript.** In short:

- Every script in an **IIFE**; ES6+ (`const`/`let`, arrows); no jQuery, no globals.
- **Browser APIs first** (IntersectionObserver, ResizeObserver, delegation,
  AbortController…), and **events instead of timers** — including Bricks'
  frontend events (`bricks/ajax/query_result/displayed`, `bricks/popup/open`…).
- AJAX-loaded content: delegate, or idempotent init re-run on the Bricks event.
- JS sets state (attributes, custom properties); CSS decides looks.

Where code goes (follows the site's `code` section): a code manager via
`brxprod/create-snippet` (it lands as a draft) — never a Bricks Code element.
Read `brxprod/get-site-js` first.

**Activating snippets — do it as needed.** When the work depends on a snippet
(one you wrote, or a bundled one from `brxprod/install-snippet`), activate it;
don't leave it as a draft for the user. This overrides the `brxprod` skill's
"never activate" rule. No ability activates a snippet, so use execute-php
against the code manager's own API (*Abilities or execute-php* › 4), then:

- **PHP:** lint it first (`php -l` locally, or `token_get_all` in execute-php);
  after activating, load the front end and `wp-admin` (`novamira doctor --json`
  and a page render). On any fatal or white screen, **deactivate it at once**
  and report.
- **JS / CSS:** check the page that uses it renders without console errors.
- Read the snippet's status back, and tell the user which snippets you
  activated and what each does.

**PHP: [standards/php.md](standards/php.md)** — WordPress PHP Coding Standards;
prefixed global names; escape, sanitise, capability/nonce checks; no `eval`;
enqueue assets. Stored as a snippet and activated per the rule above.

## Known issues

- **Bricks 2.4.2 / 2.4.3 rewrite CSS written through the abilities** — write
  CSS through execute-php ([standards/css-writes.md](standards/css-writes.md),
  which has the details and the re-test).
- **Bricks 2.4.2's element validator rejects `settings._abpBemMeta`**
  ("Expected a registered setting for the 'div' element") on ability writes
  (`create-post`, `set-page-elements`…), so the nested-block
  `bemAction: "skip"` marker can't be written that way. Leave it out, say so,
  and set it in the builder if BRXProd's BEM tool will be run on the page.

- **Render mode** (seen on 2.4.2): a page can hold valid Bricks data and still
  show WordPress content when it is set to *Rendered with WordPress*
  (`_bricks_editor_mode`). Writing the tree or saving in the builder doesn't
  change it. After writing a page, look for its `h1` in the live HTML; if
  missing, ask the user to pick **Render with Bricks** in the admin bar on the
  page's WordPress edit screen. Don't write that meta yourself.
- **Deleting a global class** (`bricks/delete-global-class`) needs the class's
  `itemOwnership`, the store's `lockOwnership` (both from
  `bricks/list-global-classes`) and `allowOrphans: true`, even when unused —
  confirm it is unused first.

### BRXProd plugin (not site faults)

- `bricks/audit-design-system` reports locally-scoped custom properties (e.g.
  `--_layout`, `--_m-tl`, `--brxp-distance`, `--brxp-duration`) as orphans. They
  are set inside the theme style / class CSS — ignore.
- The generated Style Guide references `--brxp-{info,success,warning,danger}-d-2`,
  which don't exist (contextual colours shouldn't use d-shades). Being fixed in
  BRXProd — don't create the variables or edit the page.
- The theme stylesheet carries the reduced-motion block twice (one copy outside
  any fence). Harmless.

## Skills

- `brxp-start [url]` — picks and runs the next phase:
  1. `brxp-setup` — connect, install skills, check the site, read what's there;
  2. `brxp-brief` — demo or real, design material, questionnaire (works with no
     site);
  - optional `brxp-mood` — a local mood board refined by feedback; "#14" or a
    pasted board ID means that component (`mood/moodboard.html`);
  3. `brxp-design` — keep, adjust or replace the design system;
  4. `brxp-plan` — build plan, motion, special instructions, Site context;
  - optional `brxp-mockup` — local HTML pages on the site's real CSS, approved
    before building (`mockup/`);
  - `brxp-paper` — the mood board and mock-ups in Paper.design instead of
    HTML (chosen after the brief); "pull from Paper" lists the user's edits.
- `brxp-design-system` — (re)generate `DESIGN_SYSTEM.md`.
- **Bricks skills first** (`bricks-start-here` and the task's Bricks skill) for
  all Bricks work — from the `~/.bricks/skills/bricks-skills` release checkout,
  as the `bricks@bricks-skills` plugin in Claude Code and symlinked into
  `~/.agents/skills` for Codex; `brxp-setup` installs and updates both. Then
  the project's `brxprod`,
  `brxprod-notes`, `brxprod-feedback` (installed by `brxp-setup` from
  `wpeasy/bricks-productivity-skills`, version in
  `.claude/skills/.brxprod-skills-version`) for plugin features, and
  `novamira` for general CLI use.
