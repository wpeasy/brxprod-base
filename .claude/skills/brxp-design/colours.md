# Writing the colours, Surfaces and page colours

Part of `brxp-design` step 4, in this order — Surfaces and page colours are
derived from the palette.

## 1. Write the palette

Per the `brxp-design-system` skill › *Changing colours*:

1. If `brxprod/set-brand-colors` is listed, use it for the roots, shades and
   a11y colours in one call (`brxprod` skill, Rule 4), keeping Surface at **50%
   lightness**, read the result back, then go to point 4. Otherwise set each
   role's **root** palette colour (the BRX Prod palette entries whose
   `raw` is `var(--brxp-primary)`, `var(--brxp-secondary)`,
   `var(--brxp-surface)`) with `bricks/update-color`, using the colour's
   `itemOwnership` from a fresh `bricks/list-color-palettes` read. Surface
   keeps the chosen hue and saturation at **50% lightness**.
2. **Regenerate the shades** — `update-color` changes the root only; the
   `-l-N` / `-d-N` / `-t-N` children keep their old values until regenerated.
   For each root and each shade type it already has (`light`, `dark`,
   `transparent`, same step count): `bricks/generate-color-shades` with
   `paletteId`, `colorId`, `baseVariable` (the root's `raw`), `shadeType`,
   `steps` → take `saveOwnership` → call again with `save: true` and that
   ownership. Read back one shade per type to confirm it moved.
3. `brxprod/regenerate-a11y-colors` (no input) and report `created` / `updated`.
4. Record the final roles and values in `PROJECT_BRIEF.md` › Colour scheme.

## 2. Set the Surfaces for the theme

Needs BRXProd 1.3.6+ and its **Edit Surfaces** ability group. If
`brxprod/set-surfaces` is unavailable (`get-context` lists it under
`abilityGroups.unavailable`), tell the user to switch on **Edit Surfaces**
(BRXProd → Settings → AI Tools → WordPress Abilities) and stop this part — do
not write the variables another way.

Read `brxprod/get-surfaces` first. There are **six** Surfaces; set 1–4 with
`set-surfaces` (5 and 6 — see below),
pointing at the palette's own tokens and giving every `-color` the a11y text
variable of its `-bg` (`var(--brxp-a11y-<token>-text)`):

| Surface | Role | Light theme `-bg` | Dark theme `-bg` |
|---|---|---|---|
| 1 | page / section | `--brxp-surface-l-9` | `--brxp-surface-d-9` |
| 2 | raised card / panel | `--brxp-surface-l-10` | `--brxp-surface-d-8` |
| 3 | inset well | `--brxp-surface-l-8` | `--brxp-surface-d-10` |
| 4 | accent block | `--brxp-primary` | `--brxp-primary` |

- **`-color`**: `var(--brxp-a11y-<that bg token>-text)`, e.g.
  `var(--brxp-a11y-surface-d-9-text)`.
- **`-link`**: light theme — a darker Primary/Secondary shade (start at
  `--brxp-primary-d-2`); dark theme — a lighter one (start at
  `--brxp-secondary-l-2`); Surface 4 — its own `-color`. Fix whatever the
  response lists under `failing` (move the link one shade further from the
  background) until `failing` is empty — never lower the 4.5:1 minimum.
- **Surfaces 5 and 6** (primary block, secondary block) follow the palette by
  default (`--brxp-primary` / `--brxp-secondary` with their a11y text), so we
  leaves them alone. Read them in `get-surfaces` and fix only a pair listed
  under `failing`; mention them in the report so the user knows all six exist.
- `classesInstalled: false` means the `brxp-surface{1-6}` classes aren't on
  the site yet: `set-surfaces` creates the variables, but the classes come from
  creating or updating the Style Guide page in the builder (owner action) —
  say so.

## 3. Link the page body to Surface 1

The page is not a Surface: its background and text come from the active theme
style. For every style `get-surfaces` lists under `page` with
`followsSurface1: false`: `bricks/get-theme-styles` (`style` = its id) for the
ownership, then `bricks/update-theme-style` with

```json
{"general":{"siteBackground":{"color":{"raw":"var(--brxp-surface1-bg)"}}},
 "typography":{"typographyBody":{"color":{"raw":"var(--brxp-surface1-color)"}},
               "typographyHeadings":{"color":{"raw":"var(--brxp-surface1-color)"}}},
 "links":{"typography":{"color":{"raw":"var(--brxp-surface1-link)"}}}}
```

`siteBackground` takes the background-control shape (`{"color":{"raw":…}}`),
not a bare `{"raw":…}`. It deep-merges, so fonts and background images stay.
Report which keys changed. Then re-read `get-surfaces`: done only when
`failing` is empty and every `page` entry shows `followsSurface1: true` — from
then on, a re-theme of the Surfaces moves the page too.
