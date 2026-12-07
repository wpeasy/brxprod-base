---
name: brxp-setup
description: Phase 1 of a BRXProd project — connect to the site (Novamira CLI or the user's own MCP), install the Bricks and BRXProd skills, check the site is ready for agent work, then read what is already there (framework, design system, Site context, existing content). Use when the user runs `/brxp-setup`, asks to connect or re-check a site, or brxp-start picks this phase. Safe to re-run.
---

# /brxp-setup [site-url]

Read-only on the site apart from what the user approves. Run the steps in
order and report one line per step.

## 0. Project root

`AGENTS.md` and `CLAUDE.md` must be in the working directory — if the project
is a subfolder, stop and ask for a session there. Read both in full if they
aren't in context. If `PROJECT_BRIEF.md` is missing, copy
`.claude/skills/brxp-brief/templates/PROJECT_BRIEF.md` to the project root.

## 1. Connect — Novamira or your own MCP

Skip the question when the project is already connected: `NOVAMIRA_HOME` /
`NOVAMIRA_SITE` are set (Novamira), or a project-scoped MCP server for this
site is connected and exposes the Bricks abilities (own MCP). Otherwise **ask
the user** how the agent reaches the site:

- **Novamira CLI** (recommended — set up here) → follow
  [novamira.md](novamira.md) (with the URL argument if given; otherwise ask
  for it). Also follow it when `novamira doctor --json` fails on the profile.
- **Your own MCP** → don't set anything up. Tell the user to connect their MCP
  server to **this project only** — never user/global scope — and named after
  the site:
  - Claude Code: `claude mcp add <site-name> -s local -- …` run in this
    folder, or a `.mcp.json` (`-s project`) with secrets as `${ENV_VAR}`;
  - Codex: an `[mcp_servers.<site-name>]` entry in `.codex/config.toml`;

  then **start a new session** in this folder and re-run `/brxp-setup`. The
  server must expose the Bricks (`bricks/*`) and BRXProd (`brxprod/*`)
  abilities, and a PHP-execution ability (`novamira/execute-php` or
  equivalent) for CSS writes and the design-system extract. On the re-run,
  confirm it targets the intended site (a read-only home-URL check) before any
  other step. Stop here until it's connected.

With your own MCP, every later `novamira run <ability> …` in this skill means
calling that same ability through the MCP, and step 3's `status.py` (which
needs the CLI) is replaced by the same checks by hand: list the abilities,
call `brxprod/get-context`, and report PASS / WARN / FAIL as below.

## 2. Skills

Install both skill sets automatically. Each script **checks first** and only
downloads or changes what is missing or out of date — run both every time.

**BRXProd skills** (`wpeasy/bricks-productivity-skills`, into this project):

```bash
sh .claude/skills/brxp-setup/scripts/install-skills.sh
```

Compares the repo's latest commit with `.claude/skills/.brxprod-skills-version`
and the installed `brxprod`, `brxprod-notes`, `brxprod-feedback` folders.
Prints `BRXPROD_SKILLS_CURRENT <commit>` (nothing downloaded) or
`BRXPROD_SKILLS_INSTALLED old -> new`. The skills are committed with the project.

**Bricks skills** (`codeerhq/bricks-skills`, machine-wide, per its README's
release-managed install):

```bash
sh .claude/skills/brxp-setup/scripts/install-bricks-skills.sh
```

- Checkout `~/.bricks/skills/bricks-skills`: cloned if missing, then Bricks'
  own `bricks-skills-upgrade` compares `VERSION` with the latest GitHub release
  (`BRICKS_SKILLS_ALREADY_CURRENT …` when nothing to do). Needs Node.js.
- Claude Code: adds that checkout as the `bricks-skills` marketplace and
  installs `bricks@bricks-skills`, each only if not already there
  (`BRICKS_MARKETPLACE_PRESENT` / `BRICKS_PLUGIN_PRESENT`).
- Codex: symlinks each `bricks-*` skill into `~/.agents/skills`
  (`BRICKS_CODEX_LINKS present=N added=M`).

A `…_FAILED` line names the manual command to give the user (e.g.
`/plugin install bricks@bricks-skills`); continue with the other steps.

New or updated skills load in a **new chat**; say so if anything was installed
or updated.

## 3. Site status

```bash
python3 .claude/skills/brxp-setup/scripts/status.py
```

Read-only. Prints PASS / WARN / FAIL lines, each FAIL/WARN with the fix, and a
`facts` line (ability counts, framework, house-rule set, Bricks post types).

- **FAIL** lines block agent building. Relay each fix verbatim — they are
  switches only the site owner can turn on (Bricks → AI, BRXProd → Settings →
  AI Tools). Don't silently replace a disabled ability with execute-php — tell
  the user the switch and ask (AGENTS.md › Abilities or execute-php).
- **No `bricks/*` abilities** is the critical one: without Bricks' agent layer
  there is no supported way to create or edit pages, templates, classes or
  variables. Continue the remaining read-only steps, then report it as blocking.
- **WARN** lines are worth fixing but don't block. Offer what the agent can do:
  - missing bundled snippets (`header-height` — needed by the sticky-header
    CSS pattern; `fadein-fix`, `register-compound-animation` — animations) →
    `novamira run brxprod/install-snippet --input '{"id":"<id>"}'` (they land as
    Fluent Snippets drafts);
  - snippets in draft → activate the ones the build needs (AGENTS.md ›
    Activating snippets) and report which;
  - no Style Guide page → BRXProd's *Update Style Guide Page* (owner action).
- If `facts.bricksPostTypes` lacks a type the brief needs (e.g. `post`), say so:
  Bricks → Settings → Post types.

## 4. Inspect what is already there

1. Run the **brxp-design-system** skill: it records the framework (Bricks
   Wireframes, Core Framework or the owner's own), house rules and tokens in
   `DESIGN_SYSTEM.md`.
2. Read the **Site context**: `brxprod/get-site-context`. If the ability isn't
   listed (BRXProd older than 1.5.31, or **Read-only tools** off), say so.
3. Take stock of existing content with Bricks' read abilities (or one
   read-only execute-php call): pages and their status, Bricks templates, nav
   menus, custom post types, media count, theme style.
4. Write a short summary to `PROJECT_BRIEF.md` › *Site snapshot*, including
   whether the site is **empty or already has content**.
5. If the brief is already filled in (written before the site existed),
   compare it with the Site context, list any differences and ask which is
   right.

## 5. Report

Connection, skills (versions; **a new chat is needed** if any were installed or
updated), FAIL / WARN lines with their fixes, framework + house-rule set, Site
context (read / empty / unavailable) and the site snapshot. With no FAIL lines,
tick **Setup** in `PROJECT_BRIEF.md` › *Progress*; next is `brxp-brief` (or
`brxp-design` if the brief is already approved).

In a site project (not the base), remind the user to delete the per-site lines
from `.gitignore` so those files are committed.
