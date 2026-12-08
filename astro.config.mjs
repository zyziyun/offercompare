// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const SITE = 'https://huiguo-or-liumei.vercel.app';
const LANGS = { zh: 'zh-CN', en: 'en', fr: 'fr', es: 'es' };

// Every page exists under /zh/, /en/, /fr/ and /es/. "/" is the x-default language picker.
const alternates = (/** @type {string} */ path) => [
  ...Object.entries(LANGS).map(([l, tag]) => ({ lang: tag, url: `${SITE}/${l}${path}` })),
  { lang: 'x-default', url: path === '/' ? `${SITE}/` : `${SITE}/en${path}` },
];

export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404'),
      serialize(item) {
        const path = new URL(item.url).pathname;
        const m = path.match(/^\/(zh|en|fr|es)(\/.*)$/);
        return { ...item, links: alternates(m ? m[2] : '/') };
      },
    }),
  ],
});
