// Review tools for mood boards (brxp-mood) and page mock-ups (brxp-mockup). Local only (localhost); never part of the design.
//   1. A small number on every element that carries data-ref="N" (written into the board by scripts/number.mjs, so numbers never move).
//   2. An "Inspect" switch: hover outlines an element, click copies its ID, e.g. `slide 7 › div.mini › div.card[#14] › h3`
//      on a board, or `home.html › main › section.hero › h1.hero__title` on a mock-up.
//      Alt+Shift+I toggles, Esc turns it off, ArrowUp / ArrowDown selects the parent / first child, Enter copies.
// ?refs=off hides both (used when printing or screenshotting a clean board).
(() => {
  if (/[?&]refs=off\b/.test(location.search)) return;

  const css = (text) => {
    const style = document.createElement('style');
    style.textContent = text;
    document.head.append(style);
  };
  css(`
    .ref-tag{position:absolute;top:-6px;left:-6px;z-index:60;min-width:15px;height:15px;padding:0 4px;display:grid;place-items:center;border-radius:8px;background:rgba(104,114,128,.92);color:#fff;font:600 8.5px/1 ui-monospace,Menlo,monospace;letter-spacing:0;box-shadow:0 0 0 1px rgba(0,0,0,.3);pointer-events:none}
    .ref-tag--in{top:4px;left:auto;right:4px}
  `);
  for (const el of document.querySelectorAll('[data-ref]')) {
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    const tag = document.createElement('span');
    tag.className = 'ref-tag' + (getComputedStyle(el).overflow === 'visible' ? '' : ' ref-tag--in');
    tag.textContent = el.dataset.ref;
    tag.setAttribute('aria-hidden', 'true');
    el.append(tag);
  }

  if (!['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) return;

  css(`
    .insp-btn{position:fixed;left:12px;bottom:12px;z-index:2147483647;padding:9px 14px;border:1px solid rgba(255,255,255,.4);border-radius:999px;background:#3b4252;color:#fff;font:600 12px/1 system-ui,sans-serif;cursor:pointer}
    .insp-btn[aria-pressed="true"]{background:#1f6feb}
    .insp-box{position:fixed;z-index:2147483646;pointer-events:none;display:none;outline:2px solid #1f6feb;background:rgba(31,111,235,.1)}
    .insp-msg{position:fixed;left:12px;bottom:56px;z-index:2147483647;display:none;max-width:90vw;padding:10px 12px;border-radius:8px;background:#1b7f3b;color:#fff;font:500 12px/1.4 ui-monospace,Menlo,monospace;overflow-wrap:anywhere}
    @media print{.insp-btn,.insp-box,.insp-msg{display:none!important}}
  `);
  const make = (tag, className) => {
    const el = document.createElement(tag);
    el.className = className;
    el.dataset.inspUi = '';
    document.body.append(el);
    return el;
  };
  const button = make('button', 'insp-btn');
  button.type = 'button';
  button.textContent = 'Inspect';
  button.setAttribute('aria-pressed', 'false');
  const box = make('div', 'insp-box');
  const message = make('div', 'insp-msg');
  message.setAttribute('role', 'status');

  const usable = (el) =>
    el instanceof Element && el !== document.body && el !== document.documentElement &&
    !el.closest('[data-insp-ui], .ref-tag') && !(el instanceof SVGElement && el.localName !== 'svg');
  const nearest = (el) => {
    while (el && !usable(el)) el = el.parentElement;
    return el;
  };

  const segment = (el) => {
    if (el.matches('.page')) return `slide ${[...document.querySelectorAll('.page')].indexOf(el) + 1}`;
    // name by the element's own (BEM) class, not Bricks' or a utility's
    const own = (node) => [...node.classList].find((c) => !/^(brxe-|brxp-|bricks-|is-|has-)/.test(c)) || '';
    const cls = own(el) ? `.${own(el)}` : '';
    if (el.dataset.ref) return `${el.localName}${cls}[#${el.dataset.ref}]`;
    const same = [...el.parentElement.children].filter((s) => s.localName === el.localName && own(s) === own(el));
    return `${el.localName}${cls}${same.length > 1 ? `[${same.indexOf(el) + 1}]` : ''}`;
  };
  const idOf = (el) => {
    const parts = [];
    for (let e = el; e && e !== document.body; e = e.parentElement) parts.unshift(segment(e));
    if (!el.closest('.page')) parts.unshift(location.pathname.split('/').pop() || 'index.html');
    return parts.join(' › ');
  };

  let on = false;
  let selected = null;
  let timer = 0;
  const draw = () => {
    if (!on || !selected) { box.style.display = 'none'; return; }
    const r = selected.getBoundingClientRect();
    Object.assign(box.style, { display: 'block', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
  };
  const set = (value) => {
    on = value;
    button.setAttribute('aria-pressed', String(on));
    document.documentElement.style.cursor = on ? 'crosshair' : '';
    if (!on) { selected = null; message.style.display = 'none'; }
    draw();
  };
  const copy = async (el) => {
    const id = idOf(el);
    let ok = true;
    try { await navigator.clipboard.writeText(id); } catch { ok = false; }
    message.textContent = ok ? `Copied: ${id}` : `Could not copy. The ID is: ${id}`;
    message.style.display = 'block';
    clearTimeout(timer);
    timer = setTimeout(() => { message.style.display = 'none'; }, 4000);
  };

  button.addEventListener('click', () => set(!on));
  addEventListener('mousemove', (e) => { if (on && usable(e.target)) { selected = e.target; draw(); } }, true);
  addEventListener('scroll', draw, true);
  addEventListener('click', (e) => {
    if (!on || e.target.closest('[data-insp-ui]')) return;
    const el = nearest(e.target);
    if (!el) return;
    e.preventDefault();
    e.stopPropagation();
    selected = el;
    draw();
    copy(el);
  }, true);
  addEventListener('keydown', (e) => {
    if (e.altKey && e.shiftKey && e.code === 'KeyI') { e.preventDefault(); set(!on); return; }
    if (!on) return;
    if (e.key === 'Escape') { set(false); return; }
    if (!selected) return;
    if (e.key === 'Enter') { e.preventDefault(); copy(selected); return; }
    const next = e.key === 'ArrowUp' ? selected.parentElement : e.key === 'ArrowDown' ? selected.firstElementChild : null;
    if (usable(next)) { e.preventDefault(); selected = next; draw(); }
  }, true);
})();
