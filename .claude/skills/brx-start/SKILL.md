---
name: brx-start
description: Entry point for a BRXProd project — works out which phase the project is at and runs the next one (brx-setup, brx-brief, optionally brx-mood, brx-design, brx-plan). Use when the user runs `/brx-start`, starts a new project from the base, asks what to do next, or asks whether the project is ready to build on.
---

# /brx-start [site-url]

Four phases take a project from nothing to ready to build, with an optional
mood board between the brief and the design. Each is its own skill; this one
only picks the next.

| Phase | Skill | Done when |
|---|---|---|
| 1. Connect and inspect | `brx-setup` | site reachable, skills installed, no FAIL lines, design system read |
| 2. Discover | `brx-brief` | the user approves the brief |
| Optional: mood board | `brx-mood` | the user approves the board, or skips it |
| 3. Design | `brx-design` | the user approves the applied design system |
| 4. Plan | `brx-plan` | the user approves the build plan; Site context written |

1. **Check the working directory is the project root** (`AGENTS.md` and
   `CLAUDE.md` are in it) and read both if they aren't in context. If the
   project is a subfolder, stop: the user must start a session in it.
2. Read `PROJECT_BRIEF.md` › *Progress* if the file exists.
3. **No site yet?** If there is no connection and no URL was given, ask:
   connect a site now, or write the brief first (a proposal, or the site
   doesn't exist yet)? Brief first → run `brx-brief`, then `brx-setup` when
   there is a site.
4. Run the first phase not ticked, in the order above. When it finishes, say
   what comes next and ask whether to carry on.
5. **Mood board:** after the brief, offer it **once**. Declined → tick it as
   `- [x] Mood board — skipped` and go to `brx-design`. Never offer it again
   unprompted; the user can run `/brx-mood` at any time.

All phases ticked → say the project is ready to build, and run
`brx-setup` step 3 only if the user wants the site re-checked.
