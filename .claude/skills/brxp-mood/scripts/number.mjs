#!/usr/bin/env node
// Give every component on a mood board a PERMANENT reference number, written into the HTML as data-ref="N".
//   node .claude/skills/brxp-mood/scripts/number.mjs mood/moodboard.html
// Components are the elements carrying one of the class names in <body data-kinds="card btn ...">; only the outermost one is
// numbered (a button inside a card is part of the card). Existing numbers never change and a removed number is never reused
// (<body data-ref-next="N">), so "#14" keeps meaning the same thing while the board is revised. Safe to re-run.
import { readFileSync, writeFileSync } from 'node:fs';

const file = process.argv[2];
if (!file) { console.error('usage: node number.mjs <board.html>'); process.exit(2); }
const html = readFileSync(file, 'utf8');

const body = html.match(/<body\b[^>]*>/i);
const kinds = new Set((body?.[0].match(/data-kinds="([^"]*)"/)?.[1] || '').split(/\s+/).filter(Boolean));
if (!kinds.size) { console.error('error: <body> has no data-kinds="..." list of component class names'); process.exit(1); }

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
// comments, scripts and styles are matched first so tags inside them are ignored
const TOKEN = /<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>|<(\/?)([a-zA-Z][\w:-]*)((?:\s+[^\s"'>\/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+))?)*)\s*(\/?)>/g;

const used = [...html.matchAll(/\sdata-ref="(\d+)"/g)].map((m) => Number(m[1]));
let next = Math.max(Number(body[0].match(/data-ref-next="(\d+)"/)?.[1] || 1), ...used.map((n) => n + 1), 1);

const stack = [];
const inserts = [];
const seen = new Set();
const duplicates = [];
for (const m of html.matchAll(TOKEN)) {
  const [token, , closing, rawName, attrs = '', selfClosing] = m;
  if (!rawName) continue;
  const name = rawName.toLowerCase();
  if (closing) {
    const i = stack.map((s) => s.name).lastIndexOf(name);
    if (i > -1) stack.length = i;
    continue;
  }
  const classes = (attrs.match(/\sclass\s*=\s*"([^"]*)"/)?.[1] || '').split(/\s+/);
  const isKind = classes.some((c) => kinds.has(c));
  const ref = attrs.match(/\sdata-ref="(\d+)"/)?.[1];
  if (ref) { if (seen.has(ref)) duplicates.push(ref); seen.add(ref); }
  if (isKind && !ref && !stack.some((s) => s.kind)) inserts.push({ at: m.index + 1 + rawName.length, number: next++ });
  if (!VOID.has(name) && !selfClosing && !token.endsWith('/>')) stack.push({ name, kind: isKind || Boolean(ref) });
}

let out = html;
for (const { at, number } of inserts.reverse()) out = `${out.slice(0, at)} data-ref="${number}"${out.slice(at)}`;
out = out.replace(/<body\b[^>]*>/i, (tag) =>
  /data-ref-next="\d+"/.test(tag) ? tag.replace(/data-ref-next="\d+"/, `data-ref-next="${next}"`) : tag.replace(/>$/, ` data-ref-next="${next}">`));
if (out !== html) writeFileSync(file, out);
console.log(`${file}: ${inserts.length} new number(s), next is ${next}`);
if (duplicates.length) { console.error(`error: duplicate numbers ${[...new Set(duplicates)].join(', ')} (a copied component kept its data-ref: remove it from the copy and re-run)`); process.exit(1); }
