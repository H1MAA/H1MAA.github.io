// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';

// Keep in step with SITE_URL in src/site.config.ts.
const SITE_URL = 'https://h1maa.github.io';

export default defineConfig({
  site: SITE_URL,
  // Astro 7's default 'jsx' compression drops spaces between inline elements in prose.
  compressHTML: true,
  build: { format: 'directory' },
  // Keep scripts as separate files (never inlined), so pages carry no inline JavaScript.
  vite: { build: { assetsInlineLimit: 0 } },
  // Keep straight quotes: the owner's style rules ban curly quotes.
  markdown: { processor: satteri({ features: { smartPunctuation: false } }) },
  integrations: [
    mdx(),
    sitemap({ filter: (page) => !page.includes('/preview/') && !page.includes('/og/') }),
  ],
  fonts: [
    { provider: fontProviders.fontsource(), name: 'Literata', cssVariable: '--font-literata', weights: ['400 600'], styles: ['normal'], subsets: ['latin'] },
    { provider: fontProviders.fontsource(), name: 'Commit Mono', cssVariable: '--font-commit', weights: [400], styles: ['normal'], subsets: ['latin'] },
    { provider: fontProviders.fontsource(), name: 'Spline Sans Mono', cssVariable: '--font-spline', weights: ['400 600'], styles: ['normal'], subsets: ['latin'] },
    { provider: fontProviders.fontsource(), name: 'Atkinson Hyperlegible Next', cssVariable: '--font-atkinson', weights: ['400 600'], styles: ['normal'], subsets: ['latin'] },
  ],
});
