#!/usr/bin/env node
// Turn the site's CSS variables into Paper design tokens.
//   node .claude/skills/brxp-paper/scripts/tokens.mjs [mockup/site/site.css] > .claude/tmp/paper-tokens.json
// Reads the CSS that pull-site.mjs copied; nothing is sent anywhere. Each variable is measured in headless
// Chrome, so var() chains, colour shades and clamp() come out as plain values Paper can store.
// A value that differs between 375px and 1440px (fluid) becomes two tokens: <name>__m and <name>__d.
// Prints {"tokens":[{type,name,value}...],"skipped":[names]} ready for create_tokens / set_tokens.
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const cssPath = resolve(process.argv[2] || 'mockup/site/site.css');
const css = readFileSync(cssPath, 'utf8');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

// every custom property declared anywhere, except private ones (--_x) and Bricks/WordPress internals
const names = [...new Set([...css.matchAll(/(?<![\w-])(--[A-Za-z][\w-]*)\s*:/g)].map((m) => m[1]))]
  .filter((n) => !/^--(wp|wp--|bricks|brx-)/.test(n) && !n.includes('__'));

// measured in the page: colour through `color` (an unusable value leaves the sentinel), length through letter-spacing
const probe = `<!doctype html><html><head><link rel="stylesheet" href="${pathToFileURL(cssPath).href}"></head>
<body style="margin:0"><div id="p" style="color:rgb(1, 2, 3)"></div><script>
const names = ${JSON.stringify(names)}, p = document.getElementById('p'), root = getComputedStyle(document.documentElement), out = {};
for (const n of names) {
  const raw = root.getPropertyValue(n).trim();
  if (!raw) continue;
  const c = document.createElement('i'); c.style.color = 'var(' + n + ')'; p.append(c);
  const l = document.createElement('i'); l.style.letterSpacing = 'var(' + n + ')'; p.append(l);
  const color = getComputedStyle(c).color, len = getComputedStyle(l).letterSpacing;
  out[n] = { raw, color: color === 'rgb(1, 2, 3)' ? null : color, len: /^-?[\\d.]+px$/.test(len) ? len : null };
}
document.body.textContent = JSON.stringify(out);
</script></body></html>`;

const dir = mkdtempSync(join(tmpdir(), 'paper-tokens-'));
const page = join(dir, 'probe.html');
writeFileSync(page, probe);
const measure = (width) => {
  const html = execFileSync(CHROME, ['--headless=new', '--disable-gpu', `--user-data-dir=${join(dir, 'u' + width)}`,
    `--window-size=${width},900`, '--allow-file-access-from-files', '--virtual-time-budget=3000', '--dump-dom', pathToFileURL(page).href],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  return JSON.parse(html.replace(/^[\s\S]*?<body[^>]*>/, '').replace(/<\/body>[\s\S]*$/, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"'));
};
const m = measure(375), d = measure(1440);

const hex = (rgb) => {
  const [r, g, b, a = 1] = rgb.match(/[\d.]+/g).map(Number);
  const h = [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
  return a < 1 ? `#${h}${Math.round(a * 255).toString(16).padStart(2, '0')}` : `#${h}`;
};
const px = (v) => `${Math.round(parseFloat(v) * 100) / 100}px`;
const kind = (n) =>
  /radius/.test(n) ? 'radius'
  : /(^|-)(text|font-size|fs|h[1-6])(-|$)/.test(n) ? 'fontSize'
  : /(space|gap|padding|margin|gutter|section)/.test(n) ? 'spacing'
  : /(width|container|content|measure|max-w)/.test(n) ? 'container'
  : /(leading|line-height|lh)/.test(n) ? 'lineHeight'
  : /(tracking|letter-spacing)/.test(n) ? 'letterSpacing'
  : /weight/.test(n) ? 'fontWeight'
  : /(font|family|heading-font|body-font)/.test(n) ? 'fontFamily' : null;

const tokens = [], skipped = [];
for (const n of names) {
  const a = m[n], b = d[n];
  if (!a || !b) { skipped.push(n); continue; }
  if (a.color && b.color) {
    const hm = hex(a.color), hd = hex(b.color);
    if (hm === hd) tokens.push({ type: 'color', name: n, value: hm });
    else tokens.push({ type: 'color', name: `${n}__m`, value: hm }, { type: 'color', name: `${n}__d`, value: hd });
    continue;
  }
  const t = kind(n);
  if (!t) { skipped.push(n); continue; }
  if (t === 'fontWeight' && /^\d{3}$/.test(a.raw)) { tokens.push({ type: t, name: n, value: Number(a.raw) }); continue; }
  if (t === 'fontFamily' && /^[\d.]+$/.test(a.raw)) { skipped.push(n); continue; }
  if (t === 'fontFamily') { tokens.push({ type: t, name: n, value: a.raw }); continue; }
  if (t === 'lineHeight' && /^[\d.]+$/.test(a.raw)) { tokens.push({ type: t, name: n, value: Number(a.raw) }); continue; }
  // relative to each element's own font size: a single px value would be wrong, so leave it out (or pass simple em through)
  if ((t === 'lineHeight' || t === 'letterSpacing') && /(\d)(r?ex|em|ch|%)|\b(ex|ch)\b/.test(a.raw) && !/rem/.test(a.raw)) {
    if (t === 'letterSpacing' && /^-?[\d.]+em$/.test(a.raw)) tokens.push({ type: t, name: n, value: a.raw }); else skipped.push(n);
    continue;
  }
  if (!a.len || !b.len) { skipped.push(n); continue; }
  if (px(a.len) === px(b.len)) tokens.push({ type: t, name: n, value: px(a.len) });
  else tokens.push({ type: t, name: `${n}__m`, value: px(a.len) }, { type: t, name: `${n}__d`, value: px(b.len) });
}
process.stdout.write(JSON.stringify({ source: cssPath, widths: { m: 375, d: 1440 }, tokens, skipped }, null, 1) + '\n');
