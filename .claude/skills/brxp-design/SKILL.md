---
name: brxp-design
description: Phase 3 of a BRXProd project — decide whether to keep, adjust or replace the site's design system, propose colours, type, spacing and button shapes from the brief and design material, apply them after approval and regenerate DESIGN_SYSTEM.md. Never offers or inserts Bricks Wireframes templates. Use when the user runs `/brxp-design`, asks to set up or change the design system, colours or fonts, or brxp-start picks this phase.
---

# /brxp-design

Needs `brxp-setup` done (connection, `DESIGN_SYSTEM.md`) and an approved brief.
If the brief is missing, run `brxp-brief` first, or ask only for what this phase
needs.

## 1. Show what is there

Summarise the current system from `DESIGN_SYSTEM.md`: framework, brand and
surface colours, fonts, type and spacing scale, button shape.

## 2. Choose

Ask which, suggesting one from the brief's fidelity:

- **Keep** the existing system — change nothing; skip to step 5.
- **Adjust the brand** — colours, fonts and shapes; keep framework scales.
  Usually right.
- **Set it all from the brief / design** — colours, type, spacing, buttons.

On a site that **already has content**, say first that these are site-wide and
will repaint existing pages, and get a clear yes.

## 3. Propose — before writing anything

**An approved mood board** (`mood/moodboard.html` or the Paper file's
*Mood board* page, recorded under *Design material*) is the proposal: take colours, fonts, type scale, spacing and shapes
from it and the brief, map them to the site's tokens, and show that mapping for
approval. Don't offer other directions.

From the design material (**high** fidelity: take values from it;
**inspiration**: take the feel) or the Site context. With nothing to work from,
offer two or three directions and let the user pick.

Show: theme (light or dark); colour roles and contrast check (`brxp-design-system`
skill › *Mapping a brief's colours to the roles*); heading and body fonts; any
type or spacing scale changes; button shape; card and image corners, borders,
backgrounds and signature details. Record the visual ones under *Visual
language*. **Get approval.** The user may defer: mark *Colour scheme*
`Deferred`, and stop here without ticking the phase.

## 4. Apply

1. **Colours, Surfaces, page colours:** [colours.md](colours.md).
2. **Fonts:** a Google Font is first installed as a Bricks Custom Font
   (`bricks:bricks-custom-fonts`); then `brxprod/set-fonts` with that name, or
   `bricks/update-theme-style` if it isn't listed.
3. **Type and spacing** (only if replacing): change the framework's own
   variables with Bricks' variable abilities — never invent new names.
4. **Button shape:** `bricks/get-theme-styles` for the ownership, then
   `bricks/update-theme-style` with `radius` on `button.border` and
   `button.border:hover` (all four corners; a pill is the framework's
   `radius-full` token).

Report every key and colour changed. Corners, backgrounds and signature details
are applied while building, from the same checklist.

## 5. Confirm

Re-run the **brxp-design-system** skill. Ask the user to look at the Style Guide
page (updating it is their action in BRXProd) and approve. On approval tick
**Design** in *Progress*. Next: `brxp-plan`.
