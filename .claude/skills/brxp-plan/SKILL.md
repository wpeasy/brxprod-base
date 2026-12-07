---
name: brxp-plan
description: Phase 4 of a BRXProd project — turn the approved brief and design into a build plan (sitemap, sections per page, header and footer, data, forms, menus, motion, special instructions), then write the site's BRXProd Site context so every AI working on the site knows it. Use when the user runs `/brxp-plan`, asks to plan the build or update the Site context, or brxp-start picks this phase.
---

# /brxp-plan

Needs an approved brief; the design phase should be done or deliberately
deferred.

## 1. Draft the plan

Write `PROJECT_BRIEF.md` › *Build plan* (load `bricks:bricks-plan-from-brief`
for the Bricks side):

- pages, and each page's sections in order (**high** fidelity: take them from
  the design);
- header and footer templates and their conditions; navigation menus
  (`standards/navigation.md`);
- post types, fields and query loops; forms and where they send;
- images needed and where each comes from;
- build order: header and footer, home, then the rest.

Say which Bricks post types or ability switches are still missing.

## 2. Motion — GSAP or Bricks Interactions

Skip if `PROJECT_BRIEF.md` › Motion already records a choice (including one
one copied from the Site context). Otherwise **ask the user** which the
site uses for animations and transitions:

- **GSAP** — effects adapted from the GSAP Prompt Library
  (https://gsap.brxprod.com/), loaded by BRXProd's `gsap-loader` snippet.
- **Bricks Interactions** — Bricks' own interactions and animations, tuned by
  BRXProd's tamed animations; no GSAP.

Write the answer into `PROJECT_BRIEF.md` › Motion. Then:

- **GSAP:** `novamira run brxprod/list-snippets --json` to confirm the
  `gsap-loader` id and whether its description includes the ScrollTrigger
  re-measure watcher (if not, tell the user to re-import the loader). Install
  it with `brxprod/install-snippet` if missing, and activate it (AGENTS.md ›
  Activating snippets). Effects are added later, per use, through
  `brxprod/get-gsap-status` / `get-gsap-effects` / `apply-gsap-effect` (`standards/motion.md`;
  skill `brxprod-gsap`); if those abilities aren't listed (the
  **GSAP effects** group) or the library is switched off (BRXProd → Settings →
  Features → GSAP Effects), say which switch. Don't
  install `fadein-fix` / `register-compound-animation` for this — they serve
  Bricks' animations.
- **Bricks Interactions:** offer `fadein-fix` and `register-compound-animation`
  (`brxp-setup` step 3's WARN lines) and no GSAP loader.

## 3. Special instructions

Ask once for anything else every build must follow (things to avoid, legal
text, integrations, review rules). Record under *Special instructions*.

## 4. Approve

Show the plan in short form and get approval or changes.

## 5. Write the Site context

The Site context is the short version of the brief that BRXProd gives to every
AI on the site. `PROJECT_BRIEF.md` stays the full copy.

1. `brxprod/get-site-context`. Keep what the owner wrote unless they ask to
   change it.
2. Draft: what the site is for, audience, voice and spelling, offer, pages,
   visual and motion rules, special instructions. **Leave out** private client
   notes, anything secret, `_TODO_` items and the build checklist. For a demo,
   say the content is fictional.
3. **Show the whole text and get agreement**, then `brxprod/set-site-context`
   (needs BRXProd 1.5.31+ and the **Edit Site context** switch). If it isn't
   available, say which switch, or give the user the text to paste.

Tick **Plan** in *Progress* and report: **ready to build**, or blocked by what. When ready, ask whether to mock
up pages locally first (`brxp-mockup`, optional) or build straight into Bricks.
