---
name: brxp-start
description: Entry point for a BRXProd project — works out which phase the project is at and runs the next one (brxp-setup, brxp-brief, optionally brxp-mood, brxp-design, brxp-plan, optionally brxp-mockup). Use when the user runs `/brxp-start`, starts a new project from the base, asks what to do next, or asks whether the project is ready to build on.
---

# /brxp-start [site-url]

Four phases take a project from nothing to ready to build, with two
optional steps: a mood board before the design and page mock-ups after the plan. Each is its own skill; this one
only picks the next.

| Phase | Skill | Done when |
|---|---|---|
| 1. Connect and inspect | `brxp-setup` | site reachable, skills installed, no FAIL lines, design system read |
| 2. Discover | `brxp-brief` | the user approves the brief |
| Optional: mood board | `brxp-mood` | the user approves the board, or skips it |
| 3. Design | `brxp-design` | the user approves the applied design system |
| 4. Plan | `brxp-plan` | the user approves the build plan; Site context written |
| Optional: mock-ups | `brxp-mockup` | the user approves the pages, or skips it |

1. **Check the working directory is the project root** (`AGENTS.md` and
   `CLAUDE.md` are in it) and read both if they aren't in context. If the
   project is a subfolder, stop: the user must start a session in it.
2. Read `PROJECT_BRIEF.md` › *Progress* if the file exists.
3. **No site yet?** If there is no connection and no URL was given, ask:
   connect a site now, or write the brief first (a proposal, or the site
   doesn't exist yet)? Brief first → run `brxp-brief`, then `brxp-setup` when
   there is a site.
4. Run the first phase not ticked, in the order above. When it finishes, say
   what comes next and ask whether to carry on.
   **Deferred design:** if *Design* is unticked and `PROJECT_BRIEF.md` ›
   *Colour scheme* is marked `Deferred`, pass over it to `brxp-plan` and what
   follows. Say each time that the design is still outstanding (`/brxp-design`
   when ready); leave it unticked.
5. **Medium:** after the brief, ask **once** how any mood board and mock-ups
   are made: **static HTML** (local, the default) or **Paper.design**
   (`brxp-paper`; needs a Paper account, Pro for a real project). Record it
   under `PROJECT_BRIEF.md` › *Design material* as `Mock-ups in: HTML` or
   `Paper`. The user can switch later; work done so far stays where it is.
6. **Mood board:** after the brief, offer it **once**. Declined → tick it as
   `- [x] Mood board — skipped` and go to `brxp-design`. Never offer it again
   unprompted; the user can run `/brxp-mood` at any time.
7. **Mock-ups:** after the plan, ask **once**: mock up pages first (in the recorded medium), or
   build straight into Bricks? Straight to Bricks → tick it as
   `- [x] Mock-up — skipped`.

All phases ticked (a deferred design aside) → say the project is ready to build, and run
`brxp-setup` step 3 only if the user wants the site re-checked.
