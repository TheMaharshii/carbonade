# Setup
1. Create a Sanity project and Studio: `npm create sanity@latest` (Node is needed for the Studio only, not the website).
2. Add `sanity/schema.js` to the Studio.
3. Optional, from the Studio folder: `npx sanity dataset import path/to/seed.ndjson production`
   (post titles and dates only; paste the post text in the Studio).
4. Put your project ID in `js/config.js`. Keep the dataset public.
5. In sanity.io/manage > API > CORS origins, add your Vercel URL and http://localhost:3000 (no credentials).
6. Deploy this folder to Vercel: preset "Other", no build command.

Local preview: `python3 -m http.server 3000`
