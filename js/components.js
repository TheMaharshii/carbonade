// Reusable DOM builders. Text is always inserted as text, never as HTML.
import { imageUrl } from './sanity.js';

export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) node.setAttribute(k, v);
  node.append(...children.flat().filter(c => c != null && c !== false));
  return node;
}

// Block javascript: and other unsafe links coming from the CMS
const safeHref = h => (/^(https?:|mailto:|#|\/)/i.test(h || '') ? h : '#/');

export const image = (img, sizes, lazy = true) => img?.url && el('img', {
  src: imageUrl(img.url, 800),
  srcset: [400, 800, 1600].map(w => `${imageUrl(img.url, w)} ${w}w`).join(', '),
  sizes, alt: img.alt || '', loading: lazy ? 'lazy' : null, decoding: 'async'
});

export const date = iso => iso && el('time', { datetime: iso },
  new Date(iso).toLocaleDateString('en', { dateStyle: 'long', timeZone: 'UTC' }));

export const postCard = p => el('a', { class: 'card', href: `#/post/${encodeURIComponent(p.slug)}` },
  image(p.image, '(min-width: 48rem) 22rem, 100vw'),
  el('h2', {}, p.title), date(p.publishedAt), p.excerpt && el('p', {}, p.excerpt));

export const status = (message, retry) => {
  const box = el('div', { class: 'status', role: 'status' }, el('p', {}, message));
  if (retry) {
    const b = el('button', {}, 'Try again');
    b.onclick = retry;
    box.append(b);
  }
  return box;
};

export function navigation(items = []) {
  const link = i => el('li', {}, el('a', { href: safeHref(i.href) }, i.label));
  return el('ul', {}, items.map(i => {
    if (!i.children?.length) return link(i);
    const button = el('button', { 'aria-expanded': 'false' }, i.label);
    const item = el('li', { class: 'drop' }, button, el('ul', {}, i.children.map(link)));
    button.onclick = () => button.setAttribute('aria-expanded', item.classList.toggle('open'));
    return item;
  }));
}

// Minimal Portable Text renderer: headings, quotes, lists, marks, links, images
export function portableText(blocks = []) {
  const out = [];
  let list = null;
  for (const b of blocks) {
    if (b._type === 'image') { list = null; const i = image(b, '(min-width: 48rem) 42rem, 100vw'); if (i) out.push(i); continue; }
    if (b._type !== 'block') continue;
    const spans = (b.children || []).map(s => (s.marks || []).reduce((node, mark) => {
      const def = b.markDefs?.find(d => d._key === mark);
      if (def?.href) return el('a', { href: safeHref(def.href) }, node);
      const tag = { strong: 'strong', em: 'em', code: 'code', underline: 'u', 'strike-through': 's' }[mark];
      return tag ? el(tag, {}, node) : node;
    }, s.text || ''));
    if (b.listItem) {
      const tag = b.listItem === 'number' ? 'ol' : 'ul';
      if (list?.localName !== tag) { list = el(tag); out.push(list); }
      list.append(el('li', {}, spans));
    } else {
      list = null;
      const tag = ['h2', 'h3', 'h4', 'blockquote'].includes(b.style) ? b.style : 'p';
      out.push(el(tag, {}, spans));
    }
  }
  return out;
}
