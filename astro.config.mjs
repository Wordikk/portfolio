import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

// Keep preview builds canonical to the custom domain, not a temporary pages.dev URL.
const site = process.env.SITE_URL || (
  process.env.CF_PAGES === '1' ? 'https://mateuszkropidlowski.dev' : undefined
);
export default defineConfig({
  site,
  devToolbar: { enabled: false },
  integrations: [react(), ...(site ? [sitemap()] : [])],
});
