export function h(tag, attrs, children) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const key in attrs) {
      const value = attrs[key];
      if (value == null || value === false) continue;
      if (key === 'class') el.className = value;
      else if (key.startsWith('on') && typeof value === 'function') {
        el.addEventListener(key.slice(2).toLowerCase(), value);
      } else {
        el.setAttribute(key, value === true ? '' : String(value));
      }
    }
  }
  if (children != null) {
    for (const child of Array.isArray(children) ? children : [children]) {
      if (child == null || child === false) continue;
      el.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    }
  }
  return el;
}

export function addClass(el, names) {
  for (const name of names.split(' ')) if (name) el.classList.add(name);
}

export function removeClass(el, names) {
  for (const name of names.split(' ')) if (name) el.classList.remove(name);
}

export function offset(el) {
  const rect = el.getBoundingClientRect();
  let top = el.offsetTop;
  let parent = el.offsetParent;
  while (parent) {
    top += parent.offsetTop;
    if (parent.tagName !== 'BODY') top -= parent.scrollTop;
    parent = parent.offsetParent;
  }
  return { left: rect.left, right: rect.right, top };
}
