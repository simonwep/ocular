import { defineConfig } from 'vitepress';

const keywords = 'ocular, finance, budgeting, budget planner, self-hosted, privacy, docker, PWA, Simon Reinisch';

const description =
  'Ocular - A simplistic, straight-forward budgeting app. Self-hosted, privacy-focused, and easy to use.';

export default defineConfig({
  title: 'Ocular',
  base: '/',
  sitemap: {
    hostname: 'https://ocularbudget.org'
  },
  description: 'Ocular - A simplistic, straight-forward budgeting app. Self-hosted, privacy-focused, and easy to use.',
  head: [
    // SEO
    ['meta', { name: 'keywords', content: keywords }],
    ['meta', { name: 'description', content: description }],
    ['meta', { name: 'subject', content: 'Budgeting software' }],
    ['meta', { name: 'topic', content: 'Budgeting software' }],
    ['meta', { name: 'summary', content: description }],
    ['meta', { name: 'copyright', content: 'Simon Reinisch' }],
    ['meta', { name: 'owner', content: 'Simon Reinisch' }],
    ['meta', { name: 'author', content: 'Simon Reinisch' }],
    ['meta', { name: 'robots', content: 'index, follow' }],
    ['meta', { name: 'url', content: 'https://ocularbudget.org/' }],
    ['meta', { name: 'revisit-after', content: '7 days' }],

    // Open Graph
    ['meta', { property: 'og:url', content: 'https://ocularbudget.org/' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'Ocular' }],
    ['meta', { property: 'og:title', content: 'Ocular' }],
    [
      'meta',
      {
        property: 'og:image',
        content: 'https://github.com/simonwep/ocular/assets/30767528/2cbd76cd-adfb-4183-a69a-15784c4dccb6'
      }
    ],
    ['meta', { property: 'og:image:type', content: 'image/png' }],
    ['meta', { property: 'og:image:height', content: '150' }],
    ['meta', { property: 'og:image:width', content: '150' }],
    ['meta', { property: 'og:description', content: description }],
    ['meta', { property: 'og:image:alt', content: 'Ocular logo featuring the name and tagline.' }],

    // Analytics
    [
      'script',
      {
        defer: 'true',
        src: 'https://numai.reinisch.io/script.js',
        'data-website-id': 'efc379ab-744b-48d9-a1cd-72133f3f36e3'
      }
    ],

    // Icons
    ['link', { rel: 'icon', href: '/favicon.ico', sizes: '32x32' }],
    ['link', { rel: 'icon', href: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' }],
    ['link', { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' }]
  ],
  themeConfig: {
    nav: [
      { text: 'Home', link: '/' },
      { text: 'Quickstart', link: '/pages/quickstart' },
      { text: 'Deploy', link: '/pages/deploy' }
    ],
    sidebar: [
      {
        text: 'Introduction',
        items: [
          { text: 'Quickstart', link: '/pages/quickstart' },
          { text: 'How to Deploy', link: '/pages/deploy' },
          { text: 'Managed Deployment', link: '/pages/managed' },
          { text: 'Migrating from v1', link: '/pages/migrating' },
          { text: 'FAQs', link: '/pages/faq' }
        ]
      },
      {
        text: 'More',
        items: [
          {
            text: 'Release Notes',
            link: 'https://github.com/simonwep/ocular/releases/latest'
          },
          {
            text: 'Live Demo',
            link: 'https://ocularbudget.org/demo/index.html#demo'
          },
          {
            text: 'GitHub',
            link: 'https://github.com/simonwep/ocular'
          },
          {
            text: 'Support me',
            link: 'https://github.com/sponsors/simonwep'
          }
        ]
      }
    ],
    socialLinks: [{ icon: 'github', link: 'https://github.com/simonwep/ocular' }],
    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2022-present Simon Reinisch'
    }
  }
});
