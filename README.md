# BRXProd base project

A starting point for building WordPress sites with **Bricks Builder** and the
**Bricks Productivity** plugin (BRXProd) with an AI coding agent —
[Claude Code](https://claude.com/claude-code) or [Codex](https://openai.com/codex).
Both read the same instructions (`AGENTS.md`) and the same skills.

Each project made from this base connects to **one** site and gives the
agent everything it needs to build pages, posts, templates and content the way
we do: Bricks' own skills and abilities first, BRXProd's rules on top, and the
site's own framework tokens — Bricks Wireframes or Core Framework.

**[See the project flow diagram](https://wpeasy.github.io/brxprod-base/process/flow.html)** —
every step, decision and outcome (source: `process/flow.html`).

## Requirements

**On the site**

- WordPress with **Bricks 2.4+**, and **Bricks → AI** (the Bricks Abilities API) enabled
- **Bricks Productivity** with its abilities on (Settings → AI Tools → WordPress Abilities)
- **Novamira** (provides the connection) — or your own MCP server exposing the
  Bricks and BRXProd abilities plus PHP execution, which you connect yourself
- A token framework: **Bricks Wireframes** or **Core Framework**
- A code manager — **Fluent Snippets** recommended (the agent writes and activates snippets in it)

**On your machine**

- Claude Code and/or Codex
- Node.js 22.20+ (for the Novamira CLI), `python3`, `git`
- Nothing else — `/brxp-setup` installs the agent skills (BRXProd's and
  [Bricks'](https://github.com/codeerhq/bricks-skills)) itself.

## Quick start

1. Copy the files into a new project folder — a plain local copy, with no link
   back to this repository:

   ```bash
   git clone --depth 1 https://github.com/wpeasy/brxprod-base.git "my-site" && rm -rf "my-site/.git"
   ```

   Run `git init` in it if the site gets its own repository.
2. In the new project, delete the per-site lines from `.gitignore`
   (`DESIGN_SYSTEM.md`, `PROJECT_BRIEF.md`, `mood/`, `mockup/`) so the site's files get
   committed.
3. **Start a new agent session inside the new folder** (it must be the
   session's working directory), then run `/brxp-start`. Agents load
   `CLAUDE.md` / `AGENTS.md`, the project skills and `.claude/settings*.json`
   only from the folder the session starts in — a session that copied the files
   into a subfolder has none of them and will ignore the house rules. If an
   agent did the copy, or you're unsure, tell it first: *"Read `CLAUDE.md` and
   `AGENTS.md` in full before doing any work."*

   - Claude Code: `/brxp-start https://example.com/`
   - Codex: **trust the project** first (Codex only applies the project's
     `.codex/config.toml` to trusted projects), then `$brxp-start https://example.com/`

   No site yet? Run `/brxp-start` without a URL and write the brief first.
   Approve the login in your browser when asked.

## The four phases

`/brxp-start` runs the next unfinished one and records progress in
`PROJECT_BRIEF.md`, so a new chat carries on where you left off.

| Phase | |
|---|---|
| **1. `/brxp-setup`** | Novamira CLI or your own MCP; installs and checks the Bricks and BRXProd skills; readiness check (each problem names the switch to fix it); reads the framework, design system, Site context and existing content. |
| **2. `/brxp-brief`** | Demo or real client, new or existing site; design material (mood boards, mockups, Figma or paper.design are matched closely, reference sites are inspiration only); a short questionnaire; you approve the brief. |
| **3. `/brxp-design`** | Keep, adjust or replace the design system. Proposes colours, fonts and shapes before writing anything. |
| **4. `/brxp-plan`** | Pages and sections, header and footer, data, forms, motion (GSAP or Bricks Interactions), special instructions; then writes the site's BRXProd Site context. |

The agent never turns on a disabled ability itself — it tells you which switch
to use. It does activate the code snippets the build needs, checking the site
after each, and tells you which.

## Mood board (optional)

After the brief, **`/brxp-mood`** makes a local HTML mood board from your brief
and inspiration, starting from one of five example styles or a fresh template.
Every component has a number, and an **Inspect** button copies the ID of
anything you click, so you can say "make #14 rounder". Once approved, its
colours, type, scales and shapes go into the brief and `/brxp-design` applies
them to the site. Needs Node and `python3`; Chrome only for a PDF.

## Page mock-ups (optional)

After the plan, **`/brxp-mockup`** builds the pages you choose as local HTML on a
copy of your site's real CSS, so fonts, colours, buttons, header and footer
match. Review them with the same **Inspect** button. On approval they are built
in Bricks as elements, with each block's CSS file becoming that global class's
CSS. Needs the site's pages to be publicly viewable from your machine.

## Paper.design instead of HTML (optional)

After the brief you choose how the mood board and mock-ups are made: local
HTML, or **[Paper.design](https://paper.design)** (`/brxp-paper`). With Paper,
the agent sets up a Paper file, copies your site's design tokens into it under
the site's own names (fluid sizes as a mobile and a desktop value), and designs
with those tokens. Edit in Paper, then say **"pull from Paper"**: the agent
lists what you changed and applies nothing until you confirm. Connect Paper's
MCP to the project (`claude mcp add --transport http paper
https://mcp.paper.design -s local`, then sign in with `/mcp`). The free plan's
100 calls a week only covers a trial; use Paper Pro for real projects.

## Project layout

```
AGENTS.md                 How the agent works in every project (Codex reads it directly)
CLAUDE.md                 Imports AGENTS.md + Claude Code specifics
standards/
  css.md                  CSS, BEM and label standard
  js.md                   JavaScript standard
  php.md                  PHP standard
  html.md                 HTML semantics & accessibility standard
  navigation.md           Nav element choice + mobile menu standard
  css-writes.md           How CSS is written to the site
  motion.md               GSAP, Bricks Interactions and carousels
  brxprod-systems.md      Rails, corners, animation classes, grids
  examples/               Reference Bricks builds
.agents/skills -> .claude/skills   Same skills for Codex (symlink)
.claude/
  settings.json           Shared Claude Code permission rules
  skills/
    brxp-start/           Picks the next phase
    brxp-setup/           Connect, skills, readiness check
    brxp-brief/           Questionnaire and brief
    brxp-mood/            Optional mood board, examples and review tools
    brxp-mockup/          Optional local page mock-ups
    brxp-paper/           Optional: mood board and mock-ups in Paper.design
    brxp-design/          Design system
    brxp-plan/            Build plan and Site context
    brxp-design-system/   Generates DESIGN_SYSTEM.md
    brxprod*/             BRXProd skills (installed by brxp-setup)

Per site — created by the phases, not in this base:
  DESIGN_SYSTEM.md        Framework, tokens, concept map, classes
  PROJECT_BRIEF.md        Business, audience, voice, pages, content
  mood/                   The mood board, if you made one
  mockup/                 Page mock-ups, if you made any
  paper/                  Snapshots for comparing Paper edits, if you use Paper
  .claude/novamira/              Site profile store (never committed)
  .claude/settings.local.json    Site pin for Claude Code (never committed)
  .codex/config.toml             Site pin for Codex (never committed)
```

## DESIGN_SYSTEM.md

Generated from the site by the `brxp-design-system` skill (run by brxp-setup and brxp-design; re-run whenever the
site's variables, classes or palettes change). Its **concept map** turns
framework-neutral ideas — "spacing M", "section padding", "brand colour" — into
the site's real token names, so the standards work on both frameworks and the
agent never invents a variable.

Only the fenced region is regenerated. Notes you add under *Project notes*
survive.

## Standards

- **[CSS](standards/css.md)** — BEM classes; labels match the BEM name in
  Title Case; all component CSS in the block class; a `/* Settings */` block of
  `--_private: var(--public, token)` variables; Settings-only modifiers;
  container queries, never `@media`.
- **[JavaScript](standards/js.md)** — IIFE, ES6+, browser APIs first, events
  instead of timers (including Bricks' frontend events).
- **[HTML & accessibility](standards/html.md)** — tags chosen for the content
  (lists, `dl`/`dt`/`dd`, `article`, `time`, `table`…), named landmarks and
  sections, native elements before ARIA, WCAG 2.2 AA.
- **[PHP](standards/php.md)** — WordPress PHP Coding Standards; code goes in a
  code manager as a snippet (activated when needed), never a Bricks Code element.
- **[Navigation](standards/navigation.md)** — Nav Menu bound to a WordPress
  menu by default; Nav (Nestable) only for designed, mixed-content or
  data-driven navs; every mobile menu fixed (X top right, padding, colours).

Order of authority: **Bricks' skills and abilities** → the site's BRXProd
design instructions → `AGENTS.md` and `standards/` → other skills.

## Site isolation

A project can only reach its own site:

- `/brxp-setup` gives the project a private Novamira profile store (`.claude/novamira/`)
  holding exactly one site, and pins it for Claude Code
  (`.claude/settings.local.json`) and Codex (`.codex/config.toml`). All are
  gitignored.
- The access token is kept in the OS keychain, not in the repository.
- `AGENTS.md` tells the agent never to log in, switch sites or override the
  connection without asking. There are no permission rules for this, so
  `novamira` commands don't prompt.

## Updating

- **BRXProd skills:** re-run `/brxp-setup` (or
  `sh .claude/skills/brxp-setup/scripts/install-skills.sh`). The installed
  version is in `.claude/skills/.brxprod-skills-version`.
- **Bricks skills:** re-run `/brxp-setup` (or
  `sh .claude/skills/brxp-setup/scripts/install-bricks-skills.sh`) — it
  upgrades the release checkout, which both Claude Code and Codex read from.
- **This base:** a project is a copy, not a fork — copy improved files
  (`AGENTS.md`, `standards/`, `.claude/skills/`) across from a fresh clone.
