---
name: brxp-paper
description: Paper.design as the medium for a BRXProd project's mood board and page mock-ups — connect Paper's MCP, set up the project's Paper file, copy the site's tokens into it (mobile and desktop values for fluid ones), design with those tokens, and pull the user's Paper edits back as a list of changes to confirm. Use when PROJECT_BRIEF.md records Paper as the mock-up medium, when brxp-mood or brxp-mockup run in Paper, when the user says "pull from Paper", or pastes a Paper link.
---

# /brxp-paper

The Paper route for `brxp-mood` and `brxp-mockup`: same steps and approvals,
with Paper in place of local HTML. Those skills say *what* to make; this one
says how to do it in Paper. Paths below: `S` = `.claude/skills/brxp-paper`.
**Writes only to the Paper file and `paper/` until the user approves** — never
to the site.

## 1. Connect

Paper's tools (`mcp__paper__*`) must be loaded. If they aren't, connect the
remote server **to this project only** and sign in:

- Claude Code: `claude mcp add --transport http paper https://mcp.paper.design -s local`
  (run in the project folder), then `/mcp` → `paper` → authenticate.
- Codex: `[mcp_servers.paper]` with `url = "https://mcp.paper.design"` in
  `.codex/config.toml`, then `codex mcp login paper`.

Then **start a new session** — a running one doesn't pick up new tools. No
Paper Desktop needed.

**Call limit:** Paper's free plan allows 100 MCP calls a week; one hero used
about 25. A real project needs Paper Pro. Say so before starting, and batch
work (several styles per `update_styles`, all tokens in one `create_tokens`).

## 2. The project's file

Once per project:

1. `get_guide` (`paper-mcp-instructions`), once per session. Its design
   advice (moods, palettes) yields to the brief, the mood board and our
   standards.
2. `list_resources`; if `PROJECT_BRIEF.md` › *Design material* names a Paper
   file, use it, else `create_file` named after the site. Record its link
   there: `Paper: https://app.paper.design/file/<id>`.
3. Pages: **Mood board** and **Pages**. Artboards: `<Page> / <Section> /
   Desktop 1440` and `… / Mobile 375`; mood board slides 1280×720.

Every Paper call needs `fileId` (the remote server has no open file).

## 3. Tokens

Designs use **only tokens**, as `var(--name)`, with the site's own names, so
everything pulled maps to the site's variables.

- **Site connected and design applied** (mock-ups): run `brxp-mockup` step 1
  (`pull-site.mjs`), then

  ```bash
  node S/scripts/tokens.mjs mockup/site/site.css > .claude/tmp/paper-tokens.json
  ```

  It measures every variable in headless Chrome: colours and shades as hex,
  sizes in px. A **fluid** value (`clamp()`) becomes two tokens,
  `<name>__m` (at 375px) and `<name>__d` (at 1440px). Shadows, grids, ratios
  and size-relative line heights can't be Paper tokens; they're listed under
  `skipped`.
- **Mood board** (before the design is applied): the board's proposed values,
  under the site's names from `DESIGN_SYSTEM.md` (colours: `--brxp-primary`,
  `--brxp-secondary`, `--brxp-surface` …). No site yet → those colour names and
  plain values.

Compare with `get_tokens` (json): `create_tokens` the new ones in one call,
`set_tokens` the changed ones. Never delete a token the user added.

Rules learned by testing:

- Separator is `__` — Paper turns `--` inside a name into `-`, and `-d` would
  clash with BRXProd's `-d-N` shades.
- No `color-mix()` or other computed colours as token values (Paper stores
  them wrong): use the measured hex.
- Desktop artboards use `__d` tokens, mobile ones `__m`.
- Set `lineHeight` on every text element, and again after changing its
  `fontSize` (Paper resets it).
- Fonts: `get_font_family_info` before the first text; the site's fonts must
  be available to Paper (Google Fonts are).

## 4. Designing

- Build with `create_artboard`, then `write_html` one section at a time,
  inline styles using `var(--…)` only; `duplicate_nodes` + `update_styles` for
  the mobile artboard. `get_screenshot` to check; `finish_working_on_nodes`
  when done.
- **Name every layer** `<element>.<bem-class>` — `section.hero`,
  `h1.hero__title`, `Button primary lg` — with the `layer-name` attribute.
  Paper turns every tag into a box, so the layer name is the record of what
  each element will be in Bricks (`brxp-mockup` › element table).
- Draw only what Bricks can build on this base (`standards/`); content rules
  are the brief's.
- After writing, save the snapshot (step 5).

## 5. Pull — "pull from Paper"

1. For each artboard: `get_jsx` (inline styles, node IDs) and
   `get_tree_summary` for the layer names; `get_tokens` (its `contentHash`
   changes when anyone edits tokens); `list_comment_threads` (open ones).
2. Compare with the last snapshot in `paper/<artboard-slug>.jsx` — node IDs
   stay the same, so match by ID:
   ```bash
   diff -u paper/<slug>.jsx paper/<slug>.new.jsx
   ```
3. **List the changes for the user** in plain words, per artboard: text,
   colours and sizes (as tokens, suffix removed: `--brxw-space-xl__d` →
   `--brxw-space-xl`), moved, added and removed elements, token value
   changes, and comments. Flag:
   - raw values instead of tokens → the nearest token, or ask;
   - `__m` tokens on a desktop artboard or `__d` on mobile;
   - a changed token value → a change to the site's design, asked separately
     (fluid values come from the framework's scale settings);
   - contrast failures and anything Bricks can't build as drawn.
4. **Wait for confirmation**, then carry the changes into the brief (mood
   board) or the build notes (mock-up), replace the snapshot with the new
   read, and resolve the handled comments (`set_comment_thread_status`).

## 6. Building in Bricks from Paper

As `brxp-mockup` step 4, reading the design from `get_jsx`, never from
screenshots: layer names give the element and class, inline styles become the
block's class CSS with the suffix removed. A style that differs between the
desktop and mobile artboards and isn't a fluid token becomes a container
query. Never paste Paper's HTML or JSX into Bricks.
