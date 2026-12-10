---
name: brxp-mockup
description: Optional step of a BRXProd project — build chosen pages as local static HTML on a copy of the site's real CSS, refine them from the user's feedback (Inspect picker), then build the approved pages in Bricks. Use when the user runs `/brxp-mockup`, asks to mock up, prototype or preview a page locally before building it, or pastes a mock-up ID such as `home.html › main › section.hero`.
---

# /brxp-mockup

Optional: try pages locally, then build them. Needs the design applied
(`brxp-design`) and a plan or a clear page to build. **Writes only inside
`mockup/` until the user approves** — then the build follows AGENTS.md like any
other. Paths below: `S` = `.claude/skills/brxp-mockup`.

**In Paper** (*Mock-ups in: Paper*): run step 1 here (its CSS gives Paper the
site's tokens), then follow `brxp-paper` for the pages — desktop and mobile
artboards, layer names as the element table below, pull to review — and
step 4 here to build.

## 1. Pull the site's CSS

```bash
node S/scripts/pull-site.mjs <home URL> <Style Guide URL> <other pages>
```

URL and Style Guide page are in `DESIGN_SYSTEM.md`. It reads public pages only
and writes `mockup/site/` (`site.css`, fonts, the site's header and footer).
Re-run it after any design change. A maintenance or login screen means it can't
work: say so and ask.

**A utility or global class is in `site.css` only if a pulled page uses it.**
Pull more pages that do; if none does, it can't be previewed — say so.

## 2. Build the pages

Ask which pages (suggest home). Read `PROJECT_BRIEF.md` (plan, visual
language), the approved board `mood/moodboard.html` if there is one, and
`standards/css.md`, `html.md`, `brxprod-systems.md`, `navigation.md`.

```
mockup/<page-slug>.html     from S/templates/page.html
mockup/css/<block>.css      one file per BEM block = that global class's CSS
mockup/board-tools.js       copy of .claude/skills/brxp-mood/scripts/board-tools.js
mockup/images/              WebP, per standards/html.md
```

The markup is a drawing of the element tree, so every element says what it will
be:

| Class | Bricks element |
|---|---|
| `brxe-section`, `brxe-container`, `brxe-div` | Section, Container, Div (never Block) |
| `brxe-heading`, `brxe-text-basic`, `brxe-text` | Heading, Basic Text, Rich Text |
| `brxe-image`, `brxe-text-link` | Image, Text Link |
| `brxe-button bricks-button bricks-background-primary lg` | Button (`style: primary`, `size: lg`; add `outline`) |

- BEM classes and the site's tokens only (concept map); CSS exactly as it will
  be stored: literal class selectors, no `%root%`.
- No inline styles, `<style>` blocks or hand-written JavaScript. Motion,
  sliders and mobile menus don't run here: describe them, add them in Bricks.
- Header and footer: paste `site/header.html` / `footer.html`. Changing them is
  its own work on the templates; mock them as blocks only if asked.
- Content rules are the brief's; no invented facts for a real client.

Check, and fix everything it reports:

```bash
node S/scripts/check.mjs
```

## 3. Show and refine

Run in the background, then give the user the link:

```bash
python3 -m http.server 4318 --bind 127.0.0.1 --directory mockup
```

Look at it yourself first, at desktop and phone width. The **Inspect** button
copies an ID such as `home.html › main › section.hero › h1.hero__title`: change
**that** element (unclear → ask). Run `check.mjs` after each round.

## 4. Approve, then build

Only on a clear yes. Ask whether to build now. Building:

1. Load `bricks:bricks-start-here` and the task's Bricks skill.
2. Write each page's element tree with Bricks' abilities from the markup
   (table above; labels from the BEM name). **Never paste or import the HTML.**
3. Create the global classes with the abilities, then write each
   `css/<block>.css` into its class through execute-php
   (`standards/css-writes.md`) and read it back. A class that already exists:
   compare first, never overwrite blindly.
4. Upload images, add motion and anything else the mock-up only described.
5. **Compare** the built page with the mock-up at desktop and phone width,
   side by side, and fix the differences; report what still differs.
6. Tick **Mock-up** in *Progress* and stop the server.

**Skipped:** tick it as `- [x] Mock-up — skipped`.
