// Data layer: GROQ queries against the Content Lake HTTP API.
import { config } from './config.js';

const card = `title, "slug": slug.current, publishedAt, excerpt, "image": mainImage{alt, "url": asset->url}`;

export const queries = {
  site: `{
    "settings": *[_id == "siteSettings"][0]{title, tagline},
    "nav": *[_id == "navigation"][0].items[]{label, href, children[]{label, href}}
  }`,
  posts: `*[_type == "post" && defined(slug.current)] | order(publishedAt desc)[0...50]{${card}}`,
  // Works for both posts and pages
  doc: `*[_type == $type && slug.current == $slug][0]{${card},
    body[]{..., _type == "image" => {alt, "url": asset->url}}}`
};

export async function fetchSanity(query, params = {}) {
  if (config.projectId === 'YOUR_PROJECT_ID') throw new Error('Add your Sanity project ID in js/config.js.');
  const host = config.useCdn ? 'apicdn' : 'api';
  const url = new URL(`https://${config.projectId}.${host}.sanity.io/v${config.apiVersion}/data/query/${config.dataset}`);
  url.searchParams.set('query', query);
  url.searchParams.set('perspective', 'published');
  for (const [k, v] of Object.entries(params)) url.searchParams.set('$' + k, JSON.stringify(v));

  const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`Sanity request failed (${res.status}).`);
  return (await res.json()).result;
}

// Sanity's image CDN resizes and picks a modern format
export const imageUrl = (url, width) => `${url}?w=${width}&auto=format&q=75&fit=max`;
