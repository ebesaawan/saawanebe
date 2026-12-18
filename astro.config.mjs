import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://ebesaawan.github.io',
  base: process.env.SITE_BASE || '/saawanebe',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' }
});
