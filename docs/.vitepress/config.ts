import { changelogPlugin } from './plugins/changelog.ts';
import { defineConfig } from 'vitepress';
import llmstxt from 'vitepress-plugin-llms';

const siteUrl = `https://ocularbudget.org/`;
const demoUrl = `${siteUrl}demo/index.html#demo`;
const repository = 'https://github.com/simonwep/ocular';
const keywords = 'ocular, finance, budgeting, budget planner, self-hosted, privacy, docker, PWA, Simon Reinisch';
const description =
  'Plan income and expenses month by month, carry budgets across years, and keep your data on your own server. Ocular is a free, open-source annual budget planner.';

const image = `${siteUrl}cover.png`;
const imageAlt = 'Ocular: self-hosted annual budget planning, shown with the monthly expense grid.';

const showcase = [
  { text: 'Plan an Annual Budget', link: '/showcase/annual-budget-planner.html' },
  { text: 'Plan Across Years', link: '/showcase/multi-year-budget-planning.html' },
  { text: 'Dashboard and Analytics', link: '/showcase/budget-dashboard.html' },
  { text: 'Annual Household Budget', link: '/showcase/annual-household-budget.html' }
];

const installation = [
  { text: 'Quickstart', link: '/installation/quickstart.html' },
  { text: 'Docker', link: '/installation/deploy.html' },
  { text: 'Importing Data', link: '/installation/import-data.html' },
  { text: 'Backup and Restore', link: '/installation/backup-and-restore.html' },
  { text: 'Migrating from v1 to v2', link: '/installation/migrating-v1-to-v2.html' },
  { text: 'Managed Deployment', link: '/installation/managed.html' },
  { text: 'Changelog', link: '/installation/changelog.html' },
  { text: 'FAQs', link: '/installation/faq.html' }
];

export default defineConfig({
  title: 'Ocular',
  titleTemplate: false,
  description,
  sitemap: { hostname: 'https://ocularbudget.org' },
  vite: {
    plugins: [
      // VitePress 1 uses Vite 5 types; this plugin resolves Vite 8 types from the app.
      // @ts-expect-error Plugin hooks are compatible at runtime despite the duplicate Vite types.
      llmstxt({ domain: 'https://ocularbudget.org' }),
      // @ts-expect-error Plugin hooks are compatible at runtime despite the duplicate Vite types.
      changelogPlugin()
    ]
  },
  transformPageData: ({ relativePath, title, description, frontmatter }) => {
    const path = relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '.html');
    const url = new URL(path, siteUrl).href;

    const head: NonNullable<typeof frontmatter.head> = [
      ['link', { rel: 'canonical', href: url }],
      ['meta', { property: 'og:site_name', content: 'Ocular' }],
      ['meta', { property: 'og:type', content: 'website' }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { property: 'og:url', content: url }],
      ['meta', { property: 'og:image', content: image }],
      ['meta', { property: 'og:image:type', content: 'image/png' }],
      ['meta', { property: 'og:image:width', content: '1200' }],
      ['meta', { property: 'og:image:height', content: '630' }],
      ['meta', { property: 'og:image:alt', content: imageAlt }],
      ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
      ['meta', { name: 'twitter:image:alt', content: imageAlt }]
    ];

    if (path === '') {
      head.push([
        'script',
        { type: 'application/ld+json' },
        JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: 'Ocular',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'Web',
          description: 'A free, open-source, self-hosted annual budget planner.',
          url: siteUrl,
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }
        })
      ]);
    }

    frontmatter.head = [...(frontmatter.head ?? []), ...head];
  },
  head: [
    ['meta', { name: 'author', content: 'Simon Reinisch' }],
    ['meta', { name: 'keywords', content: keywords }],
    ['meta', { name: 'subject', content: 'Budgeting software' }],
    ['meta', { name: 'topic', content: 'Budgeting software' }],
    ['meta', { name: 'summary', content: description }],
    ['meta', { name: 'copyright', content: 'Simon Reinisch' }],
    ['meta', { name: 'owner', content: 'Simon Reinisch' }],
    ['meta', { name: 'robots', content: 'index, follow' }],
    ['meta', { name: 'revisit-after', content: '7 days' }],
    [
      'script',
      {
        defer: 'true',
        src: 'https://numai.reinisch.io/script.js',
        'data-website-id': 'efc379ab-744b-48d9-a1cd-72133f3f36e3'
      }
    ],
    ['link', { rel: 'icon', href: `/logo.png`, sizes: '512x512', type: 'image/png' }],
    ['link', { rel: 'icon', href: `/favicon.svg`, sizes: 'any', type: 'image/svg+xml' }],
    ['link', { rel: 'apple-touch-icon', href: `/logo.png` }]
  ],
  themeConfig: {
    nav: [
      { text: 'Home', link: '/' },
      { text: 'Installation', items: installation, activeMatch: '^/installation/' },
      { text: 'Showcase', items: showcase, activeMatch: '^/showcase/' },
      { text: 'Live Demo', link: demoUrl }
    ],
    sidebar: [
      { text: 'Installation', items: installation },
      { text: 'Showcase', items: showcase },
      {
        text: 'Project',
        items: [
          { text: 'GitHub', link: repository },
          { text: 'Release Notes', link: `${repository}/releases/latest` },
          { text: 'Contributing', link: `${repository}/blob/main/.github/CONTRIBUTING.md` },
          { text: 'Support me', link: 'https://github.com/sponsors/simonwep' },
          { text: 'Ocular vs Others', link: '/project/ocular-vs-actual-budget-vs-firefly-iii.html' }
        ]
      }
    ],
    socialLinks: [{ icon: 'github', link: repository }],
    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2022-present Simon Reinisch'
    }
  }
});
