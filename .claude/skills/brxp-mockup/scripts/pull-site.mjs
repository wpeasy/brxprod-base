#!/usr/bin/env node
// Copy the site's real front-end CSS (variables, theme styles, buttons, utilities, fonts) so local mock-ups look like the site.
// Reads public pages only; no login, nothing is written to the site.
//   node .claude/skills/brxp-mockup/scripts/pull-site.mjs https://example.test/ [more page URLs of the same site]
// Writes mockup/site/site.css, mockup/site/fonts/, and mockup/site/header.html + footer.html when the site has them.
// Pass several pages (home, Style Guide): a utility or global class is only in a page's CSS when that page uses it.
import { mkdirSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';

const urls = process.argv.slice(2);
if (!urls.length) { console.error('usage: node pull-site.mjs <page-url> [page-url...]'); process.exit(2); }
const origin = new URL(urls[0]).origin;
// local development certificates are self-signed; only ever relaxed for local host names, and only this origin is fetched
if (/^(localhost|127\.0\.0\.1|.*\.(local|test|localhost))$/.test(new URL(origin).hostname)) {
  process.removeAllListeners('warning');
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
}

const out = 'mockup/site';
mkdirSync(join(out, 'fonts'), { recursive: true });

const get = async (url) => {
  const res = await fetch(url, { redirect: 'follow' });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  if (new URL(res.url).origin !== origin) throw new Error(`redirected off the site: ${res.url}`);
  return res;
};

const fonts = new Map();
// make url() absolute against the sheet it came from; fonts are copied locally (a browser blocks cross-origin fonts)
const rewrite = (css, base) => css.replace(/url\(\s*(['"]?)(?!data:|#)([^'")]+)\1\s*\)/g, (_, q, ref) => {
  const abs = new URL(ref, base);
  if (abs.origin === origin && /\.(woff2?|ttf|otf)$/i.test(abs.pathname)) {
    const name = basename(abs.pathname);
    fonts.set(name, abs.href);
    return `url("fonts/${name}")`;
  }
  return `url("${abs.href}")`;
});

const blocks = new Set();
let header = '';
let footer = '';
for (const url of urls) {
  if (new URL(url).origin !== origin) { console.error(`skipped (other site): ${url}`); continue; }
  const page = await get(url);
  const html = await page.text();
  if (!/\bbrx-body\b/.test(html)) console.error(`warning: ${url} does not look like a Bricks page (maintenance or login screen?)`);
  const head = html.replace(/<script\b[\s\S]*?<\/script>/gi, '').replace(/<noscript\b[\s\S]*?<\/noscript>/gi, '');
  for (const m of head.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>|<link\b[^>]*>/gi)) {
    if (m[1] !== undefined) { blocks.add(rewrite(m[1], page.url)); continue; }
    if (!/rel=['"]stylesheet['"]/i.test(m[0])) continue;
    const href = m[0].match(/href=['"]([^'"]+)['"]/i)?.[1];
    if (!href) continue;
    const abs = new URL(href.replace(/&#0?38;|&amp;/g, '&'), page.url);
    if (abs.origin !== origin) { console.error(`not copied (other host): ${abs.href}`); continue; }
    blocks.add(rewrite(await (await get(abs)).text(), abs));
  }
  header ||= head.match(/<header\b[^>]*id="brx-header"[\s\S]*?<\/header>/i)?.[0] || '';
  footer ||= head.match(/<footer\b[^>]*id="brx-footer"[\s\S]*?<\/footer>/i)?.[0] || '';
}

const css = [...blocks].join('\n');
writeFileSync(join(out, 'site.css'), css);
writeFileSync(join(out, 'header.html'), header);
writeFileSync(join(out, 'footer.html'), footer);
for (const [name, href] of fonts) {
  try { writeFileSync(join(out, 'fonts', name), Buffer.from(await (await get(href)).arrayBuffer())); } catch (e) { console.error(`font not copied: ${e.message}`); }
}
const count = (re) => new Set(css.match(re) || []).size;
console.log(`${out}/site.css: ${Math.round(css.length / 1024)} KB, ${count(/--brx[wp]-[\w-]+(?=\s*:)/g)} brx variables, ${count(/\.brxp-[\w-]+/g)} brxp classes, ${fonts.size} font file(s)`);
console.log(`header: ${header ? 'yes' : 'none'}, footer: ${footer ? 'yes' : 'none'}`);
