// Copy into your Sanity Studio and set: schema: { types: schemaTypes }
const f = (name, type, extra = {}) => ({ name, type, ...extra });
const slug = f('slug', 'slug', { options: { source: 'title' }, validation: r => r.required() });
const alt = f('alt', 'string');
const image = { type: 'image', options: { hotspot: true }, fields: [alt] };
const body = f('body', 'array', { of: [{ type: 'block' }, image] });
const link = [f('label', 'string'), f('href', 'string', { description: '#/page/about, #/post/slug or https://…' })];

export const schemaTypes = [
  { name: 'post', type: 'document', fields: [f('title', 'string'), slug, f('publishedAt', 'datetime'), f('excerpt', 'text'), { name: 'mainImage', ...image }, body] },
  { name: 'page', type: 'document', fields: [f('title', 'string'), slug, body] },
  { name: 'siteSettings', type: 'document', fields: [f('title', 'string'), f('tagline', 'string')] },
  { name: 'navigation', type: 'document', fields: [f('items', 'array', { of: [{ type: 'object', fields: [...link, f('children', 'array', { of: [{ type: 'object', fields: link }] })] }] })] }
];
