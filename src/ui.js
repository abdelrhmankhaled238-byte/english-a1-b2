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
