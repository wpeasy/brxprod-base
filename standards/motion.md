# Motion and carousels

## GSAP or Bricks Interactions

The project uses **one** motion system, recorded in `PROJECT_BRIEF.md` › Motion
(asked by `brxp-plan`). If it's not recorded, ask before adding any motion.
Never mix the two on the same element.

- **Bricks Interactions:** Bricks' interactions and entrance animations
  (`bricks:bricks-interactions`), tuned with BRXProd's tamed-animation classes
  ([brxprod-systems.md](brxprod-systems.md)). No GSAP.
- **GSAP:** the effects come from BRXProd's GSAP Effects library
  (https://gsap.brxprod.com), installed **only through the plugin's
  abilities**. First call `brxprod/get-design-instructions` (code variant) and
  follow its "Where code goes" and "GSAP animation" sections — the plugin's
  text wins where it differs from this one.
  - **Never** write GSAP yourself, paste library code into a snippet, fetch
    effect code from the website, or load GSAP from another source (CDN,
    `npm`). The `gsap-loader` snippet provides GSAP and its plugins.
  - **To use an effect** (nine abilities, all behind the plugin's **GSAP
    effects** switch; the `brxprod-gsap` skill has the detail):
    1. `brxprod/get-gsap-status` first: is the feature on, are Fluent and the
       loader ready, which installed effects are outdated.
    2. `brxprod/get-gsap-effects` (filter by category: buttons, text, media,
       svg, boxes), then again with the effect `id` for its target role,
       required inner classes, options and claims. A `container` effect goes on
       a wrapper and animates what is inside it: its children must be real
       elements, **never bare images** (wrap each image in a Block with the
       **global** class `gsap-box`, created as a Bricks global class if missing; never the plain
       "CSS classes" text box, which the editor does not show).
    3. `brxprod/apply-gsap-effect { postId, elementId, id, options }`. It
       installs the effect if needed (the loader, any GSAP plugin lines, the
       effect's own Fluent snippet, and its locked global class
       `brxp-fx-<id in lower case>` in `BRXProd Effects`, carrying the effect
       CSS), adds the class to the element and writes the options as custom
       attributes. **Do not create the class, write its CSS, or edit the class
       or the snippet yourself.** One class serves every element that uses the
       effect — never put the effect's CSS on a BEM block class or hard-code
       BEM selectors into it. Styling (colours, sizes) is the CSS variables on
       that class.
    4. On a `claim_clash` reply (another effect on the element, or a page-wide
       claim, takes over the same thing) **stop and ask the user**; retry with
       `acknowledgeClashes` only when they agree.
    5. Change or remove it with `set-gsap-effect-options` and
       `remove-gsap-effect`; find where effects are used with
       `get-gsap-effect-usage`; refresh outdated ones with
       `update-gsap-effects`; `uninstall-gsap-effect` removes one from the
       site and refuses while elements use it (`force` only with the user's
       agreement). Tell the user to reload any editor tab already open on the
       page, or its next save overwrites the change.
    6. Verify on the front end that the effect runs and nothing flashes.
  - **Effect not in the plugin (temporary fallback).** The plugin carries
    only part of the library. If `get-gsap-effects` doesn't list the effect,
    tell the user which one is missing and use the library version **only
    with their OK**; treat it exactly like a plugin effect:
    - read `https://gsap.brxprod.com/effects/<id>.md` (code, CSS, plugins);
    - store the code as its own snippet, one per effect, named after it
      (e.g. "GSAP T-01 Line Reveal"), with `brxprod/create-snippet`, under
      [js.md](js.md) (IIFE, no globals), and activate it
      (AGENTS.md › Activating snippets); load only the plugins it lists, through the
      `gsap-loader` — never the library's CDN tags or `npm`;
    - create the same `brxp-fx-<id in lower case>` class in `BRXProd
      Effects` yourself, since no install made it: with Bricks' own ability and
      **no CSS**, then write the effect's CSS as its `_cssCustom` through
      execute-php ([css-writes.md](css-writes.md)), byte-for-byte, and read it back; lock it
      (add its id to `bricks_global_classes_locked`) if you can; assign it to
      the element (`_cssGlobalClasses`) and write the options as custom
      attributes. Use `.brxp-fx-<id>` as `[SELECTOR]` — never BEM selectors;
    - keep the library's `data-gsap-init` guard and `gsap.matchMedia()`
      reduced-motion handling;
    - there is no `claimConflicts` data, so ask the user before stacking it
      on an element that already has an effect.

    Delete this fallback once the plugin carries the whole library.
  - **In the Bricks editor** the effect reaches the canvas only after the
    builder reloads, and the loader re-runs each effect's init for about 5
    seconds there. Expect nothing until the canvas has reloaded. The loader
    carries its own ScrollTrigger re-measure watcher; a site still on an old
    copy of the loader (no watcher in its description in
    `brxprod/list-snippets`) must have it re-imported — tell the user.
  - The library is experimental, off by default and needs Fluent Snippets. If
    an ability reports it is switched off, **stop and ask the user** to enable
    it under BRXProd → Settings → Features → GSAP Effects — don't work around
    it. If the abilities aren't listed, the **GSAP effects** group (Settings →
    AI Tools → WordPress Abilities) is off: tell the user.
  - Never for carousels, sliders or marquees — see *Carousels* below.

## Carousels — Slider (Nestable) + Splide Extensions

**Any sliding content** — carousels, sliders, testimonial rotators, logo
tickers, marquees — is built with Bricks' **Slider (Nestable)**
(`slider-nested`; load `bricks:bricks-nestable-elements`), on every project
whatever its motion system. **Never GSAP** (not even the library's marquee
effects) and never hand-written carousel JS.

- **Install and activate BRXProd's "Splide Extensions for Slider (Nestable)"
  snippet** first: find its id with `brxprod/list-snippets` (read its
  description for the extensions and options it adds), `brxprod/install-snippet`
  if missing, then activate it (AGENTS.md › Activating snippets).
- **Configure through the slider's Splide custom options JSON** — the
  extension options go there, alongside Splide's own. Check the control's key
  and shape with `bricks/get-element-schema` for `slider-nested`; use only
  options the snippet's description lists.
- **Slides are Divs**, not the Block slides Bricks creates by default (the
  no-Block rule). Keep the slider's native child structure otherwise; a looped
  carousel puts the query on the one slide Div.
- Styling follows the CSS standard (BEM class on the slider and slides,
  container queries, a11y text tokens); the slider's own UI controls only for
  what Splide needs (per-page, gap, arrows, pagination).
- Verify on the front end: it initialises, autoplay/marquee motion respects
  reduced motion, and arrows/pagination are keyboard-operable and labelled.
