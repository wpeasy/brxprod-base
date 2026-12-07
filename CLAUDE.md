@AGENTS.md

## Claude Code specifics

- Invoke skills as `/brx-start`, `/brx-setup`, `/brx-brief`, `/brx-mood`,
  `/brx-design`, `/brx-plan`, `/brx-mockup`, `/design-system`.
- Bricks' skills come from the `bricks@bricks-skills` plugin, installed by
  `brx-setup` from the `~/.bricks/skills/bricks-skills` release checkout, and
  appear as `bricks:<skill>`.
- `.claude/settings.json` (shared) allows `novamira` and the project scripts,
  so they run without prompting. Nothing blocks login, site switching or
  `NOVAMIRA_*` overrides — the *Connection* rules in AGENTS.md are the guard.
  `.claude/settings.local.json` (per site, gitignored) holds `NOVAMIRA_HOME` /
  `NOVAMIRA_SITE`.
