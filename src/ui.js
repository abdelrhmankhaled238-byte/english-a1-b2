/* The whole UI toolkit: one element builder and three small helpers. No framework, no build. */
export function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else if (key === 'html') node.innerHTML = value;
    else if (key === 'dir') node.dir = value;
    else if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else node.setAttribute(key, value === true ? '' : String(value));
  }
  for (const child of [].concat(children)) {
    if (child == null || child === false) continue;
    node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
  }
  return node;
}

export const frag = (children) => {
  const f = document.createDocumentFragment();
  [].concat(children).forEach((c) => c && f.appendChild(c));
  return f;
};

export function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
  return node;
}

let toastTimer = null;
export function toast(message, ms = 2600) {
  document.querySelectorAll('.toast').forEach((n) => n.remove());
  const node = el('div', { class: 'toast', role: 'status', text: message });
  document.body.appendChild(node);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.remove(), ms);
}

export const fmt = {
  n: (value) => new Intl.NumberFormat('en-US').format(Math.round(Number(value) || 0)),
  pct: (part, whole) => (whole ? Math.round((part / whole) * 100) : 0)
};

/* A ratio has to be one left-to-right run. Inside Arabic text "1 / 32" mirrors to "32 / 1"
   because the slash is neutral, so the pair is isolated and forced LTR. */
export function ratio(a, b) {
  return el('bdi', { dir: 'ltr', class: 'num', text: `${fmt.n(a)} / ${fmt.n(b)}` });
}

/* Plain numbers get isolated too, so they can never swap places with the Arabic word
   between them; their Arabic reading order (first number on the right) stays as it is. */
export function num(value) {
  return el('bdi', { class: 'num', text: fmt.n(value) });
}

/* Icons are inline SVG on purpose: emoji glyphs are missing on some Android builds and
   ship as empty boxes, and an empty box on the mic button reads as a broken app. */
const PATHS = {
  speaker: "<path d='M4 9.5h3l4.5-3.5v12L7 14.5H4z'/><path d='M16 9a4 4 0 0 1 0 6'/><path d='M18.5 6.5a7.5 7.5 0 0 1 0 11'/>",
  mic: "<rect x='9' y='3' width='6' height='11' rx='3'/><path d='M5.5 11.5a6.5 6.5 0 0 0 13 0'/><path d='M12 18v3'/><path d='M9 21h6'/>",
  slow: "<path d='M4 9.5h3l4.5-3.5v12L7 14.5H4z'/><path d='M16 10.5a3 3 0 0 1 0 4'/>",
  close: "<path d='M6 6l12 12M18 6L6 18'/>",
  check: "<path d='M4.5 12.5l5 5 10-11'/>",
  play: "<path d='M8 5.5v13l10-6.5z'/>",
  stop: "<rect x='6' y='6' width='12' height='12' rx='2'/>",
  calendar: "<rect x='3.5' y='5' width='17' height='15.5' rx='3'/><path d='M8 3v4M16 3v4M3.5 10h17'/>",
  book: "<path d='M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z'/><path d='M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z'/>",
  chart: "<path d='M4 19h16'/><path d='M7 16V9M12 16V5M17 16v-5'/>"
};

export function icon(name, size = 18) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.8');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.flex = '0 0 auto';
  svg.innerHTML = PATHS[name] || '';
  return svg;
}
