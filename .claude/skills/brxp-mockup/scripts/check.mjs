#!/usr/bin/env node
// Check mock-ups follow the rules the Bricks build will follow, so they transfer without rework.
//   node .claude/skills/brxp-mockup/scripts/check.mjs [mockup]
// Checks mockup/css/*.css (one file per block = that block's global class CSS) and mockup/*.html. Exit 1 on any problem.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2] || 'mockup';
const read = (p) => readFileSync(join(dir, p), 'utf8');
if (!existsSync(join(dir, 'site/site.css'))) { console.error(`error: ${dir}/site/site.css missing: run pull-site.mjs first`); process.exit(1); }

const problems = [];
const strip = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');
const declared = (css) => new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
const siteCss = read('site/site.css');
const site = declared(siteCss);
const cssFiles = existsSync(join(dir, 'css')) ? readdirSync(join(dir, 'css')).filter((f) => f.endsWith('.css')) : [];
const local = new Set(cssFiles.flatMap((f) => [...declared(read(`css/${f}`))]));

for (const file of cssFiles) {
  const css = strip(read(`css/${file}`));
  const block = file.replace(/\.css$/, '');
  const bad = (msg) => problems.push(`css/${file}: ${msg}`);
  if (/@media\b(?![^{]*prefers-)/.test(css)) bad('@media: use container queries');
  if (/@import\b/.test(css)) bad('@import is not allowed');
  if (/font-family\s*:/.test(css)) bad('font-family: families come from the theme style');
  if (/%root%/.test(css)) bad('%root%: write the literal class selector');
  for (const m of css.matchAll(/(?:^|[{};])\s*([^{};@]+?)\s*\{/g)) {
    const selector = m[1];
    if (/\.bricks-button|\.brxe-button|(^|[\s>+~,(&])(a|button)(?![\w-])|__(button|link|cta)(?![\w-])/.test(selector)) bad(`styles a button or link: "${selector}"`);
    if (/\.brxp-/.test(selector)) bad(`restyles a brxp utility: "${selector}"`);
  }
  const classes = [...css.matchAll(/\.([a-z][\w-]*)/gi)].map((m) => m[1]).filter((c) => !/^(brx|bricks|is-|has-)/.test(c));
  for (const c of new Set(classes)) {
    if (c !== block && !c.startsWith(`${block}__`) && !c.startsWith(`${block}--`)) bad(`".${c}" does not belong to the block "${block}"`);
  }
  for (const m of css.matchAll(/var\(\s*(--[\w-]+)\s*(,)?/g)) {
    const [, name, fallback] = m;
    if (site.has(name) || local.has(name)) continue;
    if (/^--brx[wp]-/.test(name) || !fallback) bad(`${name} is not on the site (invented, or its page was not pulled)`);
  }
}

for (const file of readdirSync(dir).filter((f) => f.endsWith('.html'))) {
  // the header and footer are the site's own markup: only the page content is checked
  const html = read(file).match(/<main\b[\s\S]*<\/main>/i)?.[0];
  const bad = (msg) => problems.push(`${file}: ${msg}`);
  if (!html) { bad('no <main id="brx-content">'); continue; }
  if (/\sstyle=/.test(html)) bad('inline style attribute');
  if (/<style\b/.test(read(file))) bad('<style> block: CSS goes in css/<block>.css');
  if ((html.match(/<h1\b/g) || []).length !== 1) bad('needs exactly one h1');
  if (/<button\b(?![^>]*type="(button|submit)")/.test(html)) bad('<button> without a type');
  if (/\bbrxe-block\b/.test(html)) bad('Block element: use Div (brxe-div)');
  for (const m of html.matchAll(/class="([^"]*)"/g)) {
    for (const u of m[1].split(/\s+/).filter((x) => x.startsWith('brxp-') && !x.startsWith('brxp-fx-'))) {
      if (!new RegExp(`\\.${u}(?![\\w-])`).test(siteCss)) bad(`${u} has no CSS in site/site.css (wrong name, or no pulled page uses it, so it cannot be previewed)`);
    }
  }
  for (const m of html.matchAll(/<img\b[^>]*>/g)) if (!/\salt=/.test(m[0])) bad('image without alt');
  for (const m of html.matchAll(/<(?!\/)(\w+)\b[^>]*\sclass="([^"]*)"/g)) {
    const classes = m[2].split(/\s+/);
    if (!classes.some((c) => c.startsWith('brxe-'))) continue;
    for (const c of classes.filter((x) => x.includes('__') || x.includes('--'))) {
      const block = c.split(/__|--/)[0];
      if (!c.startsWith('brx') && !cssFiles.includes(`${block}.css`)) bad(`class "${c}" has no css/${block}.css`);
    }
  }
  for (const f of cssFiles) {
    const used = new RegExp(`class="[^"]*\\b${f.replace(/\.css$/, '')}(?![\\w-])`).test(html);
    if (used && !read(file).includes(`css/${f}`)) bad(`uses css/${f} but does not link it`);
  }
}

console.log(problems.length ? [...new Set(problems)].join('\n') : `ok: ${cssFiles.length} block file(s)`);
process.exit(problems.length ? 1 : 0);
