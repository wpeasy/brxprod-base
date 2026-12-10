---
name: brxp-mood
description: Optional step of a BRXProd project — make a local HTML mood board from the brief and design material, refine it from the user's feedback (numbered components and an Inspect picker), and on approval record its colours, type, scales and shapes in PROJECT_BRIEF.md for brxp-design to apply. Use when the user runs `/brxp-mood`, asks for a mood board, style directions or a style tile, wants to change an existing board, or names a board number or pasted board ID.
---

# /brxp-mood

Optional. It gives the project a visual base before anything touches the site.
Needs a brief (run `brxp-brief` first, or ask only what the board needs). No
site connection is needed. **Writes only inside `mood/` and
`PROJECT_BRIEF.md` — never to the site.**

Paths below: `S` = `.claude/skills/brxp-mood`.

**In Paper** (*Mock-ups in: Paper*): same steps and approval, on the Paper
file's *Mood board* page instead of `mood/` — follow `brxp-paper` for the
file, tokens, layer names and pulling feedback. The examples and template are
style references only; the user's feedback is their edits and comments in
Paper. On approval, the values come from the file's tokens (`get_tokens`).

## 1. Gather

Read `PROJECT_BRIEF.md`, everything in `inspiration/` (look at the images) and
the Site context if connected. If the site's design system is being **kept**,
take colours, fonts, scales and shapes from `DESIGN_SYSTEM.md`: the board shows
that system, it doesn't propose a new one.

## 2. Pick a starting point

Offer the choices as a numbered list and **wait for a number** (skip if the
user already named one). Offer to show the examples first (step 4, with
`--directory S/examples`; each file is `/<name>.html`).

1. **Original** — editorial, dark, photography accents
2. **Corporate** — flat and ordered, trust badges and figures
3. **Creative** — heavy decoration: seals, arches, flourishes
4. **Backgrounds** — filtered background photography throughout
5. **Textures** — mostly plain, with photo pages and faint vector textures
6. **Fresh board** from `S/templates/moodboard.html`, designed for this client

The examples were made for a fictional law firm. They are **styles**, not
content: restyle for this client and leave none of the firm's name, copy,
figures, logos or photos.

## 3. Build `mood/`

```
mood/moodboard.html      the board (1280×720 slides)
mood/board-tools.js      copy of S/scripts/board-tools.js (keep the script tag)
mood/assets/logo/        client logos
mood/assets/photos/      photos the board uses
```

- Content rules are the brief's: a demo client may be invented; a real
  client's facts, prices and proof never are. Never copy text or images from
  reference websites.
- Photos: the client's own, else stock (`brxprod/find-unsplash-photo` when
  connected), marked as placeholders for a real client. No logo → set the name
  in the heading font and say so.
- Fonts: Google Fonts (linked in the head). Anything else needs the client's
  licence.
- One theme unless the client asked for two.
- Check every text pairing and show the ratios on the board:
  `node S/scripts/contrast.mjs "#text" "#background"` (`--palette`,
  `--suggest` for a failing brand colour).
- **The board is what the site will be set from**, so state real values: hex
  colours with their role (Primary, Secondary, Surface/base, extras), fonts
  and weights, type sizes, spacing steps, corner radii, borders, shadows,
  button shape. Draw only what Bricks can build on this base (`standards/`).
- Then number it: `node S/scripts/number.mjs mood/moodboard.html`. Add any new
  component class to `<body data-kinds="…">` first.

## 4. Show it

Run in the background, then give the user the link:

```bash
python3 -m http.server 4317 --bind 127.0.0.1 --directory mood
```

`http://localhost:4317/moodboard.html` — look at it yourself first (screenshot
every slide, fix overflow, broken images and unreadable text). Tell the user:
every component has a grey number; the **Inspect** button (bottom left) copies
the ID of anything clicked; paste either into the chat with the change wanted.

## 5. Feedback, until approved

- **"#14"** → the element with `data-ref="14"`.
- **A pasted ID** (`slide 7 › div.mini › div.card[#14] › h3`) → follow the path
  from that slide; `[#14]` is `data-ref="14"`, `[2]` the second such sibling.
  Change **that** element. Unclear → ask, don't guess.
- A change to one component may be a rule for all like it (corners, button
  shape): say which you did.
- **Numbers never move.** Don't edit `data-ref` by hand; after adding
  components re-run `number.mjs`. When copying a component, delete `data-ref`
  from the copy. Replacing the whole board starts new numbers: say so.
- Report each change by number, and ask the user to reload.

A PDF to send a client, only when asked (numbers stay on it, so their feedback
can use them):

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --no-pdf-header-footer --user-data-dir="$(mktemp -d)" --print-to-pdf=mood/moodboard.pdf "file://$PWD/mood/moodboard.html"
```

## 6. Approve

Only on the user's clear yes:

1. Write the board's values into `PROJECT_BRIEF.md` › *Colour scheme*,
   *Typography* (with the type scale) and *Visual language* (include spacing
   and section padding).
2. Under *Design material* add `mood/moodboard.html — approved <date>, High
   fidelity`, plus any numbers the user singled out ("services use #22").
3. Tick **Mood board** in *Progress* and stop the server.

Next: `brxp-design`, which applies these values to the theme. While building,
"use #22" means reproduce that component (structure, type, spacing, colour) in
Bricks, with the site's tokens; the number tags are never built. Compare each
built section with its slide (AGENTS.md › Design fidelity).

**Skipped or abandoned:** tick it as `- [x] Mood board — skipped`.
