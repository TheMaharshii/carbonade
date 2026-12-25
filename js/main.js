// App shell: theme, menu and hash router (#/, #/post/slug, #/page/slug)
import { fetchSanity, queries } from './sanity.js';
import { el, image, date, postCard, status, navigation, portableText } from './components.js';

const $ = id => document.getElementById(id);
const app = $('app'), nav = $('nav'), menuBtn = $('menuBtn');
let settings = {}, siteLoaded = false, latest = 0;

function closeMenus() {
  nav.classList.remove('open');
  menuBtn.setAttribute('aria-expanded', 'false');
  nav.querySelectorAll('.drop.open').forEach(d => {
    d.classList.remove('open');
    d.firstElementChild.setAttribute('aria-expanded', 'false');
  });
}
menuBtn.onclick = () => menuBtn.setAttribute('aria-expanded', nav.classList.toggle('open'));
addEventListener('keydown', e => e.key === 'Escape' && closeMenus());
addEventListener('click', e => (!e.target.closest('.bar') || e.target.closest('#nav a')) && closeMenus());

$('themeBtn').onclick = () => {
  const root = document.documentElement;
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = dark ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
};

// Fetched once, retried on the next route if it failed
async function loadSite() {
  if (siteLoaded) return;
  const site = await fetchSanity(queries.site);
  settings = site.settings || {};
  $('brand').textContent = settings.title || 'Home';
  nav.replaceChildren(navigation(site.nav || []));
  siteLoaded = true;
}

async function view(type, slug) {
  if (!type) {
    const posts = await fetchSanity(queries.posts);
    return { title: settings.title, nodes: [
      el('h1', {}, settings.title || 'Home'),
      settings.tagline && el('p', { class: 'lead' }, settings.tagline),
      posts.length ? el('div', { class: 'cards' }, posts.map(postCard)) : status('No posts published yet.')
    ] };
  }
  const doc = ['post', 'page'].includes(type) && await fetchSanity(queries.doc, { type, slug });
  if (!doc) return { title: 'Not found', nodes: [status('That page does not exist. Use the menu to continue.')] };
  return { title: doc.title, nodes: [el('article', {},
    el('h1', {}, doc.title), date(doc.publishedAt),
    image(doc.image, '(min-width: 48rem) 42rem, 100vw', false),
    portableText(doc.body || []))] };
}

async function render() {
  const id = ++latest; // ignore slow responses from earlier routes
  closeMenus();
  app.replaceChildren(status('Loading…'));
  try {
    const [, type, slug = ''] = location.hash.split('/');
    await loadSite();
    const page = await view(type, decodeURIComponent(slug));
    if (id !== latest) return;
    app.replaceChildren(...page.nodes.filter(Boolean));
    document.title = [page.title, settings.title].filter((v, i, a) => v && a.indexOf(v) === i).join(' | ');
    scrollTo(0, 0);
    if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.from('#app h1, #app .card, #app article > *', { y: 20, opacity: 0, duration: .5, stagger: .05, clearProps: 'all' });
    }
  } catch (err) {
    console.error(err);
    if (id === latest) app.replaceChildren(status(`Content could not load. ${err.message}`, render));
  }
}

// Plain anchors such as the skip link are not routes
addEventListener('hashchange', () => (!location.hash || location.hash.startsWith('#/')) && render());
render();
