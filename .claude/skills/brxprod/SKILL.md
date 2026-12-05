---
name: brxprod
description: House standards for building and styling on a Bricks site running the Bricks Productivity plugin (BRXProd). Use when writing CSS or applying classes on such a site, identifying which token framework it uses, applying BRXProd rails/corner/utility classes, painting panels with the Surface classes or re-theming a site (e.g. to dark) through the Surface colours, setting brand or palette colours, regenerating the a11y text colours after a palette change, choosing a class category, finding Unsplash photos, working with the Style Guide page, deciding where JavaScript or PHP should live, installing, reading or fixing snippets, adding animation, GSAP or shader effects (see brxprod-gsap), reading or writing the Site context the owner wrote for AI (the site's purpose, audience, tone and conventions), or reading or changing the prompts the plugin's deprecated AI Completion uses on older sites. Says what to delegate to Bricks' own abilities and what is genuinely this plugin's. For builder notes, use the brxprod-notes skill.
---

# Working on a BRXProd site

This covers **how we work**, not how Bricks works. Bricks ships its own agent
layer and that layer is the authority on Bricks itself.

## Rule 0: read the site's own instructions first

**Call `brxprod/get-design-instructions` before anything else.** It returns the
house rules the site owner has written: which tokens to use, how classes and
element labels are formed, which CSS practices are required, and where code is
allowed to live. It comes back as Markdown, both joined (`instructions`) and
split (`sections.general`, `.css`, `.code`).

**The response may carry additional sections the owner did not write** —
`sections.rails`, `.corners`, `.grids` — describing this plugin's own layout
systems. They are switched on per site and are **omitted entirely when the
system they describe is not installed**, so their presence is itself the signal
that the system is available here. Where one appears it is the authoritative
account of that system; prefer it over anything below.

**Then read the Site context: `brxprod/get-site-context`** (plugin 1.5.31+). It
is what the owner wrote for AI about the site itself — what it is for, who it
serves, its tone, services, pages and conventions — in Settings → AI Agent.
`get-context` tells you whether one exists (`siteContext.written`). Follow it as
guidance about the site; the person's own request still comes first. See Rule 7.

**Then read `sections.building`** of `get-design-instructions` (plugin 1.5.31+):
the building rules the plugin's own AI chat follows — doing only what was asked,
one-call colours, fonts and drawn graphics, publishing, headers, sections and
grids, sliders, and changing an existing layout. See Rule 10.

**Those rules outrank this file.** This skill describes how BRXProd sites work
in general; that ability describes how *this* site works, and the owner can
change it without anyone republishing a skill. Where the two disagree, the site
wins.

**Two starting sets ship, and they are opposites**, so read rather than assume:

- **Code** — styling stays in CSS and never in Bricks' style controls; BEM
  names; container queries rather than `@media`.
- **Visual** — everything must land in Bricks' own controls; short `ai-`
  prefixed class names; Bricks' breakpoints, never container queries.

On a visual site the HTML/CSS import is expected to run with
`options.custom_css_policy: "forbid"`, which makes Bricks reject any candidate
needing a Code element or custom CSS. A `custom_css_forbidden` error there is
that policy working as intended: revise the source, and do not switch the
policy to `allow` without asking the owner first.

## Boxes are Divs, always

When you build, every wrapper, column, row, grid, list, card, item and slide is the
Bricks `div` element. **Never use the `block` element**, for any purpose: Bricks gives
it its own flex column, width and breakpoint CSS, which fights the classes you write.

A Div has no default styles, so set its layout in your own CSS: `display` (flex, grid or
block), `flex-direction`, gap, columns, alignment, and `width: 100%` wherever it should
fill its parent (a section centres its children).

This overrides any skill or example (Bricks' own included) that uses a Block. In an
HTML/CSS import, give boxes `brxe-div`, never `brxe-block`. Leave Blocks already on a
page as they are unless asked to change them.

## Components come first

Before building something, check the site's Bricks components. Judge each by its
**name and its contents** (the elements inside, its description and its
properties). When one serves the same purpose as what you are about to build (a
card, a button row, a title group, a call to action, a testimonial…), **place an
instance of that component** instead of building new elements, whether or not
the request mentions components.

- `bricks/list-components` lists them and `bricks/get-component` shows what is in
  one. When the name suggests one thing and the contents another, the contents
  decide.
- Put this use's text, links, images and options in the instance's properties.
  Where the section has to position an instance, wrap it in a Div that carries
  the section's element class.
- To let each use show or hide a part, give the component a toggle property
  linked to BOTH `_hideElementBuilder` and `_hideElementFrontend` of that element
  (Bricks' two "Hide element" settings). Never use a class, CSS, Display or
  Visibility for it. A toggle can drive only on/off settings.
- `bricks/update-component` replaces the whole property list: never send only the
  new properties.
- Never edit or detach a component to suit one build: editing it changes every
  page that uses it.
- When a component has the right purpose but cannot hold what is needed (a part
  or a property is missing), say so and ask whether to change the component or
  build something separate.
- When no component does the job, build it as below. Make a new component only
  when asked. Leave what is already on a page as it is unless asked to change it.

## Say what is true when you finish

- If something will probably not work, say so BEFORE saving it, and ask. Do not
  save it anyway to see.
- Call a thing done, or "as you asked", only when you know it works. Otherwise say
  exactly what is untested.
- Add nothing that was not asked for, such as a backup class or a second way of
  doing the same thing.

## Code elements

This overrides any wording elsewhere that says never to use a Bricks Code element
for JavaScript.

- When the person asks for a Code element, or for code inside an element or a
  component, use a Code element. Do not swap it for a snippet. Otherwise
  JavaScript goes in a code manager. Never write PHP into a Code element.
- JavaScript: `executeCode: true` with the script in `javascriptCode` (CSS in
  `cssCode`). It needs the person's `unfiltered_html` and Bricks "Execute code"
  permissions.
- Never include `parseDynamicData` or `useDynamicData`, not even as false, and
  leave `code` (the PHP & HTML field) out. Bricks refuses these when an ability
  writes the element, a component for example, even if the element is otherwise
  empty. Only the person can set them, in the builder, and sign the code.
- A dynamic data token such as `{prop.name}` is NOT replaced in the JavaScript or
  CSS field. To give a script a value, put the token in a custom attribute
  (`_attributes`) on an element and have the script read that attribute. In a
  component, `name` is the property's `key`.
- When code is refused, say which setting was refused. Never say the person's
  account lacks a permission unless you were told it does. Ask before putting the
  code anywhere else.

## Atomic groups

Look for these in everything you build, whether or not the request mentions them,
and make each one a block of its own:

- **Title group:** a heading with its eyebrow, lead or subtitle (`title-group`,
  with `title-group__eyebrow`, `title-group__title`, `title-group__lead`).
- **Button group or button row:** buttons that sit together (`button-group`). The
  buttons keep Bricks' button styles and need no class of their own.
- **Any other small group that belongs together**, such as a media object, an
  icon with its text, a meta row, a statistic or a price with its label.

**Reuse first, create when needed.** A component that does the job comes first
(above). Otherwise, before making a group, look through the global classes the
site already has. When one exists for the same kind of thing
(a group, a card, a nav item…), use its block, element and modifier names on the
same parts. A different look is a new modifier on that block and a missing part is
a new element of it, never a parallel block (a `hero-buttons` beside an existing
`button-group`). Do not rewrite an existing class to suit one build: that changes
every page using it. When nothing existing does the same job, create the group,
named for what it is so it works anywhere (`title-group`, not `hero__heading-wrap`).

**The surrounding section only places a group**, through its own element class on
the same element (`hero__intro title-group`, `hero__actions button-group`); it
never styles the group's insides. A heading or button standing alone needs no
group. The names here are BEM: where the site's naming rules differ, name the
groups by those rules. Leave what is already on a page as it is unless asked to
change it.

`get-design-instructions` also states the groups rule from plugin 1.5.23
(`sections.atomicGroups`), and from 1.5.24 the three sections above it
(`sections.components`, `sections.finishing`, `sections.codeElements`).

## Rule 1: use Bricks' own abilities and skills first

Bricks 2.4+ ships ~176 `bricks/…` abilities and its own skills. **Read
`bricks/…`'s own start-here guidance and load the relevant Bricks skill before
you write anything.** Its ability names use slashes (`bricks/get-design-context`);
the MCP tools use hyphens (`bricks-get-design-context`).

Bricks owns all of this — do not look for a BRXProd equivalent, and do not accept
a second-hand account of it from anywhere, including this file:

| task | Bricks owns it |
|---|---|
| element structure, ids, validation, normalisation | `bricks/get-page-elements`, `bricks/get-page-structure`, element validator/normaliser |
| creating or editing page content | `bricks/checkout-page-workspace`, `bricks/commit-site-edit-plan`, changesets |
| HTML/CSS → Bricks conversion | `bricks/commit-html-css-page-import` + the `bricks-html-css-to-bricks` skill |
| global classes, variables, categories, colours | `bricks/list-global-classes`, `bricks/list-global-variables`, `bricks/batch-create-global-classes`, `bricks/list-color-palettes` |
| theme styles, typography, breakpoints, pseudo-classes | `bricks/…` design + style-manager abilities |
| design system overview | `bricks/get-design-context` |
| render verification | `bricks/render-elements` |

One shortcut sits on top of the colour row: for **brand or palette colours**, use
`brxprod/set-brand-colors` (Rule 4). It calls Bricks' own colour abilities for you.

Its save pipeline is journaled, idempotent and resumable, and it validates what
you send. Hand-building content and pushing it some other way loses all of that.

**BRXProd used to expose `get-design-tokens`, `get-typography`, `create-page` and
`update-page`. They have been removed** — each duplicated the Bricks ability less
capably, and two tools that disagree about the same site is worse than one
because you cannot tell which is authoritative. If you find them on an older
install, do not use them.

## Rule 2: what this plugin actually adds

Reach for BRXProd abilities only for these:

| ability | for |
|---|---|
| `brxprod/get-design-instructions` | the site's own house rules — **call this first**, they outrank this file |
| `brxprod/get-context` | which token framework this site runs, what BRXProd has installed, which code managers are present |
| `brxprod/find-style-guide` | locate the plugin-managed Style Guide page |
| `brxprod/render-frontend-html` | render an element as the FRONT END outputs it — Bricks' own render runs in builder mode |
| `brxprod/get-site-js` | read the site-wide custom scripts before proposing more |
| `brxprod/create-snippet` | store JavaScript or PHP you wrote, as a draft snippet |
| `brxprod/get-snippet`, `update-snippet` | read the BRXProd group's snippets, and fix a draft you wrote — see Rule 6 |
| `brxprod/list-snippets`, `install-snippet` | install one of the plugin's own bundled snippets |
| `brxprod/get-diagnostics` | server / WP / plugin diagnostics for support |
| `brxprod/set-brand-colors` | set or add palette colours, their shades and the a11y text colours in one call — see Rule 4 |
| `brxprod/set-fonts` | set the heading and body fonts in one call: checks the names against Google Fonts and the site's Custom Fonts, then writes the site-wide Theme Style — see Rule 10 |
| `brxprod/set-post-status` | publish a page or template that is a WordPress draft, or take one back to draft (`bricks/publish-draft` is only for Bricks' own drafts) — see Rule 10 |
| `brxprod/regenerate-a11y-colors` | recompute the `--brxp-a11y-*-text` variables after the site's colours change — see Rule 4 |
| `brxprod/get-site-context` | the Site context the owner wrote for AI: purpose, audience, tone, conventions — **read it before building**, see Rule 7 |
| `brxprod/set-site-context` | write it, or add to it — see Rule 7 |
| `brxprod/get-ai-prompts`, `update-global-ai-prompts`, `update-page-ai-prompt` | the prompts of the deprecated AI Completion, **only on sites that still run it** — see Rule 7 |
| `brxprod/get-surfaces` | the six Surface colour sets, whether their text and links reach 4.5:1, and each Theme Style's page colours — see Rule 4 |
| `brxprod/set-surfaces` | re-point a Surface's background, text, link or link-hover colour site-wide — see Rule 4 |
| `brxprod/find-unsplash-photo`, `import-unsplash-photo` | a photo from Unsplash when the media library has nothing suitable — see Rule 9 |
| `brxprod/list-effects` and the effect abilities | GSAP animation and shader backgrounds — see the `brxprod-gsap` skill |

Each group is behind its own switch in **Settings → AI Settings → WordPress
Abilities** (plugin versions before 1.5.9 call the tab **AI Tools**). All are off
by default except reads. Two abilities are in no group: `regenerate-a11y-colors`
and `set-brand-colors` are there whenever the Abilities master switch is on
(`get-context` lists them under `abilityGroups.ungrouped`), and both need
`manage_options`.

**If an ability you expect is missing, it is almost certainly switched off
rather than broken** — an unregistered ability and a nonexistent one look
identical from outside. `get-context` reports the group state: anything
it lists under `abilityGroups.unavailable` is off, and it names the switch. Tell
the user which one to turn on; do not work around it, and do not report a fault.
An ability your plugin version predates is also simply absent: `set-brand-colors`,
`get-snippet` and `update-snippet` arrived in 1.5.13; `set-fonts` in 1.5.30;
`get-site-context`, `set-site-context` and `get-context`'s `openBuilders` in 1.5.31. The AI Completion prompt abilities are absent on
sites installed after AI Completion was deprecated, and no switch brings them back.

| switch | what it allows |
|---|---|
| **Install code snippets**, **Create code snippets** | `install-snippet`; `create-snippet`, `get-snippet`, `update-snippet` — they put runnable code on the site |
| **Edit Site context** (**Edit AI prompts and Site context** on older sites) | `set-site-context`, plus the two prompt writes where AI Completion still runs — they change what every AI working on the site is told |
| **Edit Surfaces** | `set-surfaces` — it repaints every element using a Surface |
| **Unsplash photos** | the two photo abilities — they also need an Unsplash key in the Bricks settings |
| **Effects** | every GSAP and shader ability — they publish JavaScript and change pages |

Installing something the plugin vetted and storing something you just wrote are
not the same risk, so they are **separate switches**. Notes and client feedback
have their own switches and are additionally Pro, so on a free licence the switch
cannot help.

There is no general BRXProd ability that writes page content. That is not an
oversight; use Bricks'. The one deliberate exception is the effects set (GSAP and
shaders), which puts what an effect needs on an element: Bricks cannot know that, so
those abilities check it. See the `brxprod-gsap` skill.

**Effects are a separate skill** — `brxprod-gsap`. Fifteen abilities sit behind the
**Effects** switch: nine for GSAP animation and six for shaders and the combined list.
Use them for any animation or animated background: never write GSAP by hand.

**Builder notes are a separate skill** — `brxprod-notes`. Six more abilities sit
behind it (`list-notes`, `create-note`, `update-note`, `delete-note`,
`list-note-groups`, `save-note-groups`). Nothing in this file is needed to use
them: Bricks has no notes feature, so none of the delegation rules apply there.

## Rule 3: establish which framework is in play before naming a token

A BRXProd site runs on one of three token systems, and **the same concept has a
different variable name in each**. Guessing produces CSS that references a
variable that does not exist, which resolves to nothing: the declaration is
dropped, no error is raised, and the spacing or colour is simply absent.

**`brxprod/get-context` answers this in one call** — it
reports the detected framework, the variable prefix actually in force, and what
BRXProd has installed. Prefer it over inferring the answer yourself.

If you are inferring it, read the variable list (`bricks/list-global-variables`
or `bricks/get-design-context`) and identify the system by prefix:

| you see | system |
|---|---|
| `brxw-*` (e.g. `brxw-space-l`, `brxw-grid-12`, `brxw-content-gap`) | **Bricks Wireframes** |
| unprefixed structural names (`--primary`, `--space-m`, `--gutter`, `--container`) | **Core Framework** |
| the same names under a user prefix (`--cf-space-m`) | Core Framework **with a prefix set** — follow whatever prefix is actually there |
| neither | the site's own framework, or none |

`brxp-*` is orthogonal — see Rule 4. Its presence tells you BRXProd features are
installed, not which framework the site uses. A site can have `brxw-*` and
`brxp-*` together, which is the common case.

**Never hardcode a framework's variable name into generated CSS.** Resolve the
concept against the list you just read. If the site has no variable for what you
need, say so and use a literal value — do not invent a plausible name.

**Core Framework's prefix is the user's to set.** Do not impose one, and do not
assume it is empty: third-party template libraries built for Core Framework
reference the bare names, so a prefixed install and an unprefixed one are both
normal. Read the actual names.

## Rule 4: BRXProd's own classes and variables

Installed by the plugin, under fixed, readable category ids:

| class category | classes |
|---|---|
| `brxp-layout-rails` | `brxp-rails`, `brxp-rail-content`, `brxp-rail-wide`, `brxp-rail-breakout`, `brxp-rail-layout`, `brxp-rail-full`, `brxp-gutter-x`, `brxp-gutter-left`, `brxp-gutter-right`, `brxp-has-bg-media`, `brxp-has-bg-media__media` |
| `brxp-corners` | 16 classes — `brxp-outset-radius-{corner}-{horizontal\|vertical}` and `brxp-inverted-radius-{corner}-{horizontal\|vertical}` |
| `brxp-utilities` | `brxp-line-clamp`, `brxp-line-clamp--2…6`, `brxp-list-none`, the zero-margin family (`brxp-m--0`, `brxp-mi--0`, `brxp-mb--0`, `brxp-mbs--0`, `brxp-mbe--0`, `brxp-mis--0`, `brxp-mie--0`) and its padding twin (`brxp-p--0`, `brxp-pi--0`, …), the form colour schemes `brxp-form--dark` / `brxp-form--light`, and the Surfaces `brxp-surface1`…`brxp-surface6` (1.3.6+; 5 and 6 from 1.3.8) |

Variables live under the `brxp-layout` category ("Design Vars"): the rails
(`--brxp-page-gutter`, `--brxp-layout-width`, `--brxp-content-width`,
`--brxp-wide-width`, `--brxp-breakout-width`), the corner pair
(`--brxp-outset-radius`, `--brxp-outset-color`, `--brxp-inverted-radius`), plus
generated accessibility text colours (`--brxp-a11y-*-text`) and animation
variables.

**If `get-design-instructions` returned a `rails`, `corners` or `surfaces` section, read
that instead of this rule** — it is generated from the same source that installs
the classes, so it cannot drift from them, whereas this file is a second account
written by hand. What follows is the summary for when those blocks are switched
off.

Three things to know before using them:

- **Check they exist on this site.** All of it is opt-in — installed by Process
  or the "Add BRXProd features" button. `get-context` reports which of
  the three class categories are installed and lists their class names, so there
  is no need to assume.
- **The two corner families work differently.** Outset paints its fillet with a
  pseudo-element, so an element has exactly **two** slots (`-horizontal` →
  `::before`, `-vertical` → `::after`) and a third pick silently renders nothing.
  Inverted is a mask over the element itself with **no such ceiling** — all four
  corners can be on at once. For inverted, `-horizontal` and `-vertical` are
  back-compat aliases for the same corner.
- **There is no `--inverted-color`.** The inverted mask cuts a real hole showing
  the true parent, so there is nothing to fill. A value written there is read by
  nothing.

**Style a Bricks Form with `brxp-form--dark` or `brxp-form--light`** rather
than hand-writing field CSS. Put the class on the Form element (or a wrapper
around the fields); its inputs, selects, choices, error messages and date-picker
popup take that scheme. Pick the one that suits the section's background. To
adjust it, set its public variables on the form or a parent, e.g.
`--brxp-form--dark-field-background` or `--brxp-form--light-field-border-color`.
Do not edit the class's own CSS (see below). Plugin 1.3.2 and later.

**Paint a panel with a Surface class, never with a background plus a text
colour.** `brxp-surface1` page / section, `brxp-surface2` raised card / panel,
`brxp-surface3` inset well, `brxp-surface4` accent block, `brxp-surface5` primary
block, `brxp-surface6` secondary block. The class sets the background AND a readable
text colour, makes headings inside follow it, and colours links inside, including
their hover colour (Bricks buttons are left alone). Underlining is left to the Theme
Style: on surfaces 4, 5 and 6 the link colour is the text colour, so links there only
stand out if the Theme Style underlines them. Inside one, use
`var(--brxp-on-muted)` for captions and metadata and `var(--brxp-on-line)` for
borders — never a fixed grey, which disappears on a dark Surface. A primary button
on `brxp-surface4` or `brxp-surface5` is invisible, as is a secondary button on
`brxp-surface6`; use another style there. Use only the Surfaces `get-context` and
`get-surfaces` report: older sites have fewer.

**Re-theme through the Surfaces, not element by element.** "Make the site
dark" is a `brxprod/set-surfaces` call that re-points the twenty-four
`--brxp-surface{1-6}-bg / -color / -link / -link-hover` variables — every element painted
with a Surface follows. Point values at the site's own tokens (`var(--…)`), give
each `-color` the a11y text variable for its new `-bg`
(`var(--brxp-a11y-<token>-text)`), and fix anything the response lists under
`failing` (most often a `-link` or `-link-hover`) before reporting done. Read them
first with `get-surfaces`. The plugin never overwrites a Surface once installed, so your
values stick. If `get-surfaces` lists them as `missing`, the site predates them:
creating or updating the Style Guide page in the builder installs both the
variables and the classes.

**The page is not a Surface — move it too.** The page behind everything is
the Theme Style's site background (`settings.general.siteBackground.color`)
and body text colour (`settings.typography.typographyBody.color`).
`set-surfaces` does not touch them, so a dark re-theme of the Surfaces alone
leaves a light page around them. `get-surfaces` lists every Theme Style's page
colours under `page`, with `followsSurface1` — only for a caller with
`edit_theme_options` (Administrators by default); otherwise `page` is empty and
`pageHidden` is true, so say you could not check the page rather than assume it
follows. For any style that does not
follow it, link it — once linked, the page follows every later re-theme:

1. `bricks/get-theme-styles` for the style's `id` and `expectedOwnership`;
2. `bricks/update-theme-style` with them and `settings`
   `{"general":{"siteBackground":{"color":{"raw":"var(--brxp-surface1-bg)"}}},"typography":{"typographyBody":{"color":{"raw":"var(--brxp-surface1-color)"}}}}`.

It is deep-merged, so the body font and background image are kept. Link the
page to Surface 1 rather than giving it colours of its own, and include it in
"done": a re-theme is not finished while `page` shows a style that does not
follow. If `bricks/update-theme-style` is missing, Bricks' own abilities are off
(its Abilities / MCP setting): tell the user to switch them on, or to press
**Use Surface 1** in Design Variables → Surfaces — never edit the Theme Style
another way.

These are locked, plugin-owned classes. Hand-edits to their CSS are replaced on
the next install or Process run — if a rule needs changing, that is a plugin
change, not a site change.

**Set brand colours in one call.** `brxprod/set-brand-colors` takes `colors`, a list
of `{name, value, shades}`: `primary`, `secondary` or a new name that says what it is
(`french-red`). Each existing colour is updated and the shades it has are rebuilt
(`shades: true` adds them to a colour with none), a missing one is created, and the
a11y text variables are recalculated. No palette lookup is needed first. It needs
`manage_options` and changes the colour everywhere it is used, so do it when the
user asked for those colours. Doing the same with Bricks' colour abilities one at a
time costs many more calls. After it, do not call `regenerate-a11y-colors` as well.
It works through Bricks' abilities, so those must be switched on too.

**The `--brxp-a11y-*-text` variables are generated, not authored.** Each one is
the light or dark text colour that reads best on one palette colour or shade
(`--brxp-a11y-primary-text`, `--brxp-a11y-primary-d-2-text`, …). Use them as the
text colour on that background rather than picking one yourself. Do not set
their values by hand: after the site's colours change — a palette edit through
Bricks' abilities, or a Core Framework save — call
`brxprod/regenerate-a11y-colors`. It creates any variable a new shade needs and
updates the ones whose pick changed.

- It reads the BRX Prod palette (Bricks Wireframes), or Core Framework's
  colours when there is no palette.
- **Omit `method`** unless the user asked for one. It then uses the contrast
  method they last chose in the plugin, which is what the builder's Recalculate
  button would do. `wcag2` lets WCAG 2 AA decide and APCA break ties; `apca`
  follows APCA always and can fail WCAG 2 AA. The light and dark text colours
  are always the user's saved ones.
- Report `created` and `updated` from the response. An `abp_cf_unresolved`
  error means Core Framework's colours have not synced to Bricks: ask the user
  to click Save changes in Core Framework, then run it again.

### Class categories: file every class you create

Put every global class you **create** in a category: `Utilities` for a utility class
(a small single-purpose helper), `AI` for every other one, unless the user or the
site's instructions name a different category. It lets the owner find, and clear
out, the classes an assistant made.

- **Never move a class that already existed.**
- Classes this plugin installs (the `brxp-*` sets, effect classes) keep their own
  categories.
- Match the category by name, regardless of case, and pass its id when you create the
  class. **Bricks has no ability that creates a class category**: if `AI` does not
  exist and you have no other way to create it, ask the owner to add it once in the
  Global Classes manager.
- From plugin 1.5.13, `get-design-instructions` states this rule too, with the
  category's id when it exists (`sections.classCategories`).

## Rule 5: the managed Style Guide page

`brxprod/find-style-guide` locates it — it is identified by a marker
in post meta, not by its title, so searching for a page called "Style Guide" is
not the same question.

**Edit it with Bricks' own page abilities**, like any other page. BRXProd no
longer exposes a writer for it.

One thing to tell the user before you touch it: **the generator is
authoritative.** The plugin regenerates the page's `sg{n}-*` classes, so
hand-edits to those are replaced on the next *Update Style Guide Page*. The
supported workflow is to tune in the builder, then fold the change back into the
plugin's variant template. Edits to your own content on that page are safe.

## Rule 6: where code goes

**Do not put code in a Bricks Code element unless the person asks for one**
(JavaScript only, never PHP: see Code elements above). A Code element ties
the script to one element on one page, runs wherever that element happens to be
placed, and is invisible to anyone looking for the site's scripts.

Use a **code manager**, so generated code lives apart from code the site owner
wrote by hand and can be read, disabled or deleted as a unit.
`brxprod/get-context` reports `codeManager` — every manager it found in
`detected`, and whether you can write one yourself in `canCreateSnippet`.

Then:

1. **`canCreateSnippet` true** → `brxprod/create-snippet` with
   `language: php | js | css | html`. It lands as a **draft** in the BRXProd
   group. To change it afterwards, use `update-snippet` (below): do not create
   a second one.
2. **Another manager installed** (WPCode, Code Snippets, WPCodeBox, Advanced
   Scripts…) → that is a perfectly good home. Write the code and hand it over
   for the user to add. Do not offer to install a different one.
3. **None at all** → stop and ask: install Fluent Snippets, or, for JavaScript
   only, use Bricks' Site/Page settings via the plugin's JavaScript Panel. PHP
   has no fallback.

**Fluent Snippets is preferred for one concrete reason** — it is the manager
this plugin can write to directly, so code lands without a copy-paste step.
That is convenience, not a judgement about the others.

**Read before you write, and fix your own draft.** `brxprod/get-snippet` lists the
BRXProd group's snippets (title, type, draft or published, whether you may change
it), or with `file` returns one with its code: use it to troubleshoot before writing
anything new. Snippets outside that group cannot be read. `brxprod/update-snippet`
(`file`, `code`) replaces the code of a **draft that `create-snippet` wrote and
nobody has edited since** (`editable: true`). A published snippet is refused: ask the
user to set it back to Draft. It stays a draft.

**Never activate a snippet, and never say you have.** `create-snippet` produces
a draft and there is no ability that activates one. PHP runs on every request
and a mistake takes the site down, so enabling it is the user's decision. Say
where it is and what it does.

`install-snippet` is the separate case: it installs one of the **plugin's own
bundled snippets** by id, also as a draft in the BRXProd group. It cannot
install arbitrary code — the source is read server-side.

Installing, writing and reading snippets needs `unfiltered_html` **and**
`install_plugins` — the same pair Fluent Snippets demands of its own UI — and both
groups are off by default. On single-site WordPress an Editor holds `unfiltered_html` without
`install_plugins`, so an Editor cannot write snippets through these abilities
either.

**You cannot write the JavaScript Panel's own fields.** Its block sits inside a
marker fence in the user's field and splicing that fence is done in exactly one
place, so nothing else can drift from it and clobber somebody's script. Read
them with `brxprod/get-site-js`; to change them, hand the code over.

## Rule 7: the Site context, and the AI Completion prompts

**The Site context** is the owner's brief for every AI that works on the site:
what the site is for, its audience, tone, services, pages and conventions, in
Markdown, up to 40,000 characters. They write it in Settings → AI Agent → Site
context. The plugin's AI chat in the builder sends it with every request; you
read it with an ability.

- **`brxprod/get-site-context`** returns `context` (the text), `length` and
  `limit`. It is in the reads group. An empty `context` means the owner has not
  written one: ask about the site when the work needs it.
- **`brxprod/set-site-context`** writes it: `context`, and `append: true` to add
  after what is there instead of replacing it. **Without `append` it replaces
  the whole text**, so read it first and keep what the owner wrote unless they
  asked to change it. Show the person the text and get their agreement before
  writing. It needs `manage_options` and the **Edit Site context** switch, refuses
  text over the limit, and returns the `previous` text so a mistake can be put
  back. Use it to turn a brief, a `PROJECT_BRIEF.md` or an interview with the
  owner into the site's context.

Plugin 1.5.31 and later.

**The AI Completion prompts (older sites only).** AI Completion (content generated
inside Bricks' inputs) is deprecated. Sites that had it before keep it; sites
installed since never get it, and on those these three abilities do not exist —
do not report them as missing. Where they exist, AI Completion sends **Global
Instructions**, then the **Page-Specific Instructions** of the page being edited,
then the **Writing Style** and **Output Language** with every request.

- **`brxprod/get-ai-prompts`** returns the global three, the allowed style and
  language values (`choices`), and — with `postId` — that page's instructions.
  It is in the reads group.
- **`brxprod/update-global-ai-prompts`** changes any of `writingStyle`,
  `outputLanguage`, `globalInstructions`; fields you leave out are unchanged, and
  each text field is replaced whole, not appended to. Style and language must be
  one of the `choices` values. It needs `manage_options`, and **the change
  applies to every user and every page** — read first, show the user what will
  change, and confirm before writing.
- **`brxprod/update-page-ai-prompt`** replaces one page's instructions
  (`postId`, `pageInstructions`; an empty string clears them). It needs
  permission to edit that page, and leaves the page's other AI context (URLs and
  documents) as it is.

The two writes share the Site context's switch (shown there as **Edit AI prompts
and Site context**), off by default.

**Providers are not yours to touch.** No ability reads or writes the AI
providers, models or API keys. Every prompt response carries `aiProviders.ready`,
and when it is false a `notice` saying what needs enabling — a Pro licence, the
AI Providers switch, an enabled provider with an API key. **Pass that notice on
to the user** when you change a prompt: the write did succeed, but it will have
no effect on completions until the providers are set up, which they do in the
builder. It is not an error and does not block anything.

Writing Style and Output Language are site-wide from plugin 1.3.5; before that
they were per user, so an older site may show different values to different
accounts.

## Rule 8: say what you did not verify

**`brxprod/render-frontend-html` is the one thing that can show you real
output.** Every Bricks render path runs in builder mode, which replaces the
children of nestable elements (nav, dropdown, accordion, slider, tabs,
offcanvas, back-to-top) with a placeholder — so Bricks' own render cannot show
you what you just built inside one. Use ours to check.

Beyond that, a write response is not proof the result looks right — Bricks' own
guidance says the same, and it matters more here because BRXProd's rails and
corner classes are geometric.

When you finish, say plainly what you did not see, and point at what most needs a
human eye. Do not describe a page you have not viewed as looking good.

## Rule 9: photos

**Look in the site's media library first.** Only when it has nothing suitable:

1. `brxprod/find-unsplash-photo` with `query` (a few plain English words), and
   `orientation` when it matters. Searches count against a small hourly limit, so
   search once with good words, not once per photo. A search that matches nothing is
   retried with fewer words by itself.
2. `brxprod/import-unsplash-photo` with the `id` of **only the photos you will use**.
   It returns an attachment `id` and `url`: use them like any library image.

Both need the **Unsplash API key in the Bricks settings** (Bricks → Settings → API
keys), not in this plugin. If an answer says the key is missing or refused, or the
hourly limit is used up, **tell the user exactly that** and carry on with library
photos. Do not fetch images from anywhere else.

**Credit the photographer.** The import writes "Photo by … on Unsplash" as the
attachment's caption, and a Bricks Image element shows the caption unless its
caption setting is `none`. A shown caption wraps the image in a `<figure>`, which
breaks backgrounds and CSS written for the bare image. If you turn it off, keep a
small visible credit near the photo: Unsplash asks for attribution.

## Rule 10: building, and the person in the builder

`get-design-instructions` → `sections.building` holds the details; these are the
points agents most often get wrong.

- **One call each.** Palette colours: `brxprod/set-brand-colors` (a dark
  `surface` colour makes Surfaces 1–3 dark). Fonts: `brxprod/set-fonts`, with no
  theme-style, schema or font-list lookups first; on an unknown name use a close
  match it returns.
- **A graphic you draw** (a made-up logo, icon or mark) never goes in the SVG
  element's Code source: Bricks shows that as unsigned until a person signs it.
  Upload it with `bricks/upload-custom-icon` into a custom icon set
  (`bricks/list-icon-sets`, or `bricks/create-custom-icon-set`), then add an `svg`
  element with `{"file":{"id":…,"url":…}}` from that answer.
- **Publishing.** Create templates with status `publish` unless asked for a draft
  (a draft template never shows). A WordPress draft page or template is published
  with `brxprod/set-post-status`.
- **Someone may have the builder open.** Before writing colours, theme styles,
  variables, global classes or components, check `brxprod/get-context` →
  `openBuilders`. While a builder there holds unsaved changes to that kind of data,
  do not write it: their next Save would conflict with yours and one side's work
  would be lost. Ask them to save first. From plugin 1.5.31 such writes made
  through MCP, Novamira or the Abilities REST API are refused anyway
  (`abp_builder_unsaved`): pass the message on, do not work around it.
- **Look at what you built** when you have a browser (Bricks'
  `bricks-browser-verify` skill): text that cannot be read on its background,
  columns squeezed narrow, anything overflowing. Without one, say what you could
  not check (Rule 8).
