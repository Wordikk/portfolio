import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

const site = process.env.SITE_URL;
export default defineConfig({
  site,
  devToolbar: { enabled: false },
  integrations: [react(), ...(site ? [sitemap()] : [])],
});
