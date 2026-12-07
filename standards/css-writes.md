# Writing CSS — through execute-php (temporary)

Bricks' abilities rewrite any `_cssCustom` they save (*Why*, below), so
**all class and element CSS is written with `novamira/execute-php`**, unwrapped
— no `@supports` wrapper. The rewrite lives only in the abilities
(`Bricks\Abilities\Element_Style_Normalizer`); CSS stored directly is kept and
rendered byte-for-byte (tested on Bricks 2.4.3, 2026-10-18).

1. **Structure through the abilities, CSS through PHP.** Create classes
   (`bricks/batch-create-global-classes`, no `_cssCustom`) and build element
   trees as usual, then set the CSS in a separate execute-php call.
2. **Global class CSS** lives in the `bricks_global_classes` option. Read it,
   change only the `_cssCustom` of the named classes, write it back in the
   same call, and bump `bricks_global_classes_timestamp`:

   ```php
   $css_by_name = array( 'site-footer' => "/* Settings */\n.site-footer{\n  …\n}" );
   $locked  = (array) get_option( 'bricks_global_classes_locked', array() );
   $classes = get_option( 'bricks_global_classes', array() );
   foreach ( $classes as &$class ) {
   	if ( isset( $css_by_name[ $class['name'] ] ) && ! in_array( $class['id'], $locked, true ) ) {
   		$class['settings'] = is_array( $class['settings'] ?? null ) ? $class['settings'] : array();
   		$class['settings']['_cssCustom'] = $css_by_name[ $class['name'] ];
   	}
   }
   unset( $class );
   update_option( 'bricks_global_classes', $classes );
   update_option( 'bricks_global_classes_timestamp', time() );
   ```

   Never write a locked class (BRXProd's `brxp-*` shells, framework classes).
   Don't do this while someone has the builder open on the site's classes — a
   builder save writes the whole list and would overwrite yours (ask first if
   unsure).
3. **Element CSS** lives in the element tree's post meta. Use the area's key
   (`\Bricks\Database::get_bricks_data_key( 'content' | 'header' | 'footer' )`),
   change only that element's `_cssCustom`, and save with `wp_slash()`.
   **Replace `%root%` with the real selector before saving** — `#brxe-{id}`,
   or `#{_cssId}` when the element has one. The builder and the abilities do
   that substitution on save; stored `%root%` is printed literally and ignored
   by the browser.
4. **Read it back** in the same call (the stored string must equal what you
   sent, with no new style-control keys), then check the front end renders it.
5. When Bricks ships a fixed normaliser, re-run the re-test under *Why*; if it
   passes, go back to ability writes for CSS.

## Why

- **Bricks 2.4.2 / 2.4.3 rewrite CSS written through the abilities.** Every
  `_cssCustom` saved by an ability (element or global class) passes a
  normaliser that ignores the "sync Custom CSS ↔ style controls" setting —
  moving root declarations into style controls — and cannot parse CSS nesting,
  corrupting `&:hover`, nested `@container` and nested selectors (unbalanced
  braces, wrong values) while the save still reports `ok: true`.
  On 2026-10-16 Bricks 2.4.3 still rewrote unwrapped CSS (root
  `display`/`gap`/`padding`/`color` moved into style controls; `&:hover` →
  `&: hover`, `&::before` → `&: :before`; `@container` braces dropped).
  **Workaround: write `_cssCustom` through execute-php** (above). The rewrite is only in the abilities' write path; CSS
  stored directly renders unchanged. (The previous workaround — wrapping all CSS in
  `@supports (display: grid) { … }` so the normaliser skipped it — is retired;
  unwrap any CSS still carrying it when you next touch that class.)
  **Re-test when Bricks updates:** through the abilities, save a throwaway
  class with unwrapped CSS containing root declarations, `&:hover`,
  `&::before` and a nested `@container`; read it back; delete it. If it comes
  back byte-identical with no style-control keys, go back to ability writes
  for CSS, delete this file and its references in AGENTS.md.
