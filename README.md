# BRXProd base project

A starting point for building WordPress sites with **Bricks Builder** and the
**Bricks Productivity** plugin (BRXProd) with an AI coding agent —
[Claude Code](https://claude.com/claude-code) or [Codex](https://openai.com/codex).
Both read the same instructions (`AGENTS.md`) and the same skills.

Each project made from this base connects to **one** site and gives the
agent everything it needs to build pages, posts, templates and content the way
we do: Bricks' own skills and abilities first, BRXProd's rules on top, and the
site's own framework tokens — Bricks Wireframes or Core Framework.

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
- Nothing else — the init skill installs the agent skills (BRXProd's and
  [Bricks'](https://github.com/codeerhq/bricks-skills)) itself.

## Quick start

1. Copy the files into a new project folder — a plain local copy, with no link
   back to this repository:

   ```bash
   git clone --depth 1 https://github.com/wpeasy/brxprod-base.git "my-site" && rm -rf "my-site/.git"
   ```

   Run `git init` in it if the site gets its own repository.
2. In the new project, delete the per-site lines from `.gitignore`
   (`DESIGN_SYSTEM.md`, `PROJECT_BRIEF.md`) so the site's files get committed.
3. **Start a new agent session inside the new folder** (it must be the
   session's working directory), then run the init skill. Agents load
   `CLAUDE.md` / `AGENTS.md`, the project skills and `.claude/settings*.json`
   only from the folder the session starts in — a session that copied the files
   into a subfolder has none of them and will ignore the house rules. If an
   agent did the copy, or you're unsure, tell it first: *"Read `CLAUDE.md` and
   `AGENTS.md` in full before doing any work."*

   - Claude Code: `/init-brxprod https://example.com/`
   - Codex: **trust the project** first (Codex only applies the project's
     `.codex/config.toml` to trusted projects), then `$init-brxprod https://example.com/`

   Approve the login in your browser when asked. Init writes the site
   connection for both agents, so you can switch between them.
4. Fill in `PROJECT_BRIEF.md`, then start a new chat and start building.

Re-run the init skill any time to re-check that the site is ready; finished
steps are skipped.

## What the init skill does

| Step | |
|---|---|
| **Connect** | Asks: Novamira CLI or your own MCP. Novamira → logs in to the site and pins this project to it (see *Site isolation*). Own MCP → tells you to add it at project scope, then checks it reaches the right site on the next run. |
| **Skills** | Checks, then installs or updates, the BRXProd skills (`brxprod`, `brxprod-notes`, `brxprod-feedback`, into the project) and Bricks' skills (the release checkout in `~/.bricks/skills/bricks-skills`, as a Claude Code plugin and Codex symlinks). Skips anything already current. |
| **Status** | Read-only readiness check — Bricks abilities, BRXProd ability groups, framework, class sets, theme style, code manager, snippets, Style Guide. Every problem comes with the switch to fix it. |
| **Brief** | Creates `PROJECT_BRIEF.md` and fills in whatever the site's **Site context** (BRXProd → Settings → AI, read with `brxprod/get-site-context`, BRXProd 1.5.31+) already says; you fill in the rest. |
| **Theme & colours** | First asks whether to take them from the Site context, define them now, or later in the brief (later skips this step until the brief is filled in and init is re-run). If now: asks whether the site is light or dark, then for the Primary and Secondary colours. After you approve the mapping it sets the palette roots, regenerates their shades and the a11y text colours, sets BRXProd Surfaces 1–4 for the theme (5 and 6 follow the palette by default) (needs BRXProd 1.3.6+ and **Edit Surfaces**), and links the page background, body, heading and link colours to Surface 1. Records it all in the brief. |
| **Design system** | Generates `DESIGN_SYSTEM.md` from the live site, after the colours are set. |
| **Motion** | Asks whether the site uses GSAP (effects installed through BRXProd's GSAP Effects abilities, loaded by its `gsap-loader` snippet) or Bricks Interactions, and records it in the brief. |
| **Report** | Ends with *ready to build* or *blocked by …*. |

The agent never turns on a disabled ability itself — it tells you which switch
to use. It does activate the code snippets the build needs, checking the site
after each, and tells you which.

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
  examples/               Reference Bricks builds
.agents/skills -> .claude/skills   Same skills for Codex (symlink)
.claude/
  settings.json           Shared Claude Code permission rules
  skills/
    init-brxprod/         One-command setup and status check
    setup-site/           Connection step on its own
    design-system/        Generates DESIGN_SYSTEM.md
    brxprod*/             BRXProd skills (installed by init)

Per site — created by init, not in this base:
  DESIGN_SYSTEM.md        Framework, tokens, concept map, classes
  PROJECT_BRIEF.md        Business, audience, voice, pages, content
  .claude/novamira/              Site profile store (never committed)
  .claude/settings.local.json    Site pin for Claude Code (never committed)
  .codex/config.toml             Site pin for Codex (never committed)
```

## DESIGN_SYSTEM.md

Generated from the site by the `design-system` skill (run by init; re-run whenever the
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

- Init gives the project a private Novamira profile store (`.claude/novamira/`)
  holding exactly one site, and pins it for Claude Code
  (`.claude/settings.local.json`) and Codex (`.codex/config.toml`). All are
  gitignored.
- The access token is kept in the OS keychain, not in the repository.
- `AGENTS.md` tells the agent never to log in, switch sites or override the
  connection without asking. There are no permission rules for this, so
  `novamira` commands don't prompt.

## Updating

- **BRXProd skills:** re-run the init skill (or
  `sh .claude/skills/init-brxprod/scripts/install-skills.sh`). The installed
  version is in `.claude/skills/.brxprod-skills-version`.
- **Bricks skills:** re-run the init skill (or
  `sh .claude/skills/init-brxprod/scripts/install-bricks-skills.sh`) — it
  upgrades the release checkout, which both Claude Code and Codex read from.
- **This base:** a project is a copy, not a fork — copy improved files
  (`AGENTS.md`, `standards/`, `.claude/skills/`) across from a fresh clone.
