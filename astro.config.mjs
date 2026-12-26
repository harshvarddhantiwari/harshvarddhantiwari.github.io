import { defineConfig } from 'astro/config';
import { url, base } from './scripts/pages.mjs';
export default defineConfig({
  output: 'static',
  site: url.origin,
  base,
  trailingSlash: 'always',
  vite: { build: { sourcemap: false } },
});
