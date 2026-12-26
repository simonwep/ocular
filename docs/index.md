---
layout: home
title: "Ocular – Self-Hosted Annual Budget Planner"
description: >-
  Plan income and expenses month by month, carry budgets across years, and keep your data on your own server.
  Ocular is a free, open-source annual budget planner.

hero:
  name: Ocular
  text: Budgeting made easy
  tagline: Plan your year with a free, open-source budget app you can host yourself!
  actions:
    - theme: brand
      text: Live Demo ✨
      link: https://ocularbudget.org/demo/index.html#demo
    - theme: alt
      text: Quickstart
      link: /installation/quickstart.html
    - theme: alt
      text: Setup
      link: /installation/deploy.html

features:
  - icon: ❤️
    title: Handcrafted & Battle Tested
    details: I've been building and using Ocular since 2022.
  - icon: 🔒
    title: Self-hosted & Private
    details: >-
      One Docker container and you're good to go.
      Your data stays on your server.
  - icon: 📊
    title: Dashboards and Charts
    details: See where your money goes, month by month or across years.
  - icon: 🎇
    title: Multi-Year Budgets
    details: Copy your budget groups into the next year instead of starting from scratch.
  - icon: 💻
    title: Installable & Portable
    details: Use Ocular in your mobile browser or add it to your home screen.
  - icon: 📃
    title: Importer & Exporter
    details: Move budgets between Ocular installs with JSON, or print your yearly overview to PDF.
  - icon: 💪
    title: Power Features
    details: Zip around with your keyboard, fill whole rows, and do the math right in a cell.
  - icon: 🗺️
    title: Fully Localized
    details: Pick your currency and choose from 14 languages.
---

<a class="scroll-cue" href="#plan-your-yearly-budget-month-by-month" aria-label="See how Ocular works">
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 15.6315L20.9679 10.8838L20.0321 9.11619L12 13.3685L3.9679 9.11619L3.03212 10.8838L12 15.6315Z"></path></svg>
</a>

<main class="ocular-home">

## Plan your yearly budget, month by month

Start with what you know: your monthly pay, the rent, and that insurance bill that comes around once a year.
Give each one a row and pop the amounts into the right months.
Prefer to start your budget in April instead of January?
Just change the first month in Settings.

<ProductScreenshot link-to-demo name="ocular-annual-budget-planner" alt="Ocular annual budget planner showing monthly expenses, budget categories, and yearly totals" caption="Here's a year of sample expenses. Click the screenshot to play around with them in the demo." />

[Take a closer look at the planner](./showcase/annual-budget-planner.md) or [start with a household budget example](./showcase/annual-household-budget.md).

## Your budget doesn't end in December

Next year's rent going up?
Copy over the groups you want to keep, tweak the numbers, and leave this year's budget as it is.
You can carry over your net savings, too, if you want them included in the new plan.

<ProductScreenshot name="ocular-all-time-budget-overview" alt="Ocular all-time overview with income and expense trends across two years" caption="The all-time view lets you see what changed from one year to the next." />

[See how multi-year planning works](./showcase/multi-year-budget-planning.md).

## Understand your finances at a glance

Wondering why September looks a bit tight?
Check the yearly overview to see what's coming in, what's going out, and what you expect to have left.
Switch to the Sankey chart if you want to see which expenses take the biggest bite.

<ProductScreenshot name="ocular-yearly-budget-overview" alt="Yearly budget dashboard with monthly income, expense, and balance lines above the budget summary" caption="Spot a bump in the chart? Check that month's totals right below it." />

<ProductScreenshot name="ocular-budget-dashboard" alt="Ocular Sankey diagram showing planned income flowing into household expense categories" caption="Follow the bands from income to expenses. The wider the band, the bigger the amount." />

[Explore the dashboard and charts](./showcase/budget-dashboard.md).

## Keep your budget on your own server

Ocular ships as one Docker container with sign-in and user management built in.
You decide where it runs and who gets an account.
Budgeting somewhere public?
Privacy mode hides the numbers on screen.
And don't forget to [back up your data](./installation/backup-and-restore.md)!

It's free and [MIT-licensed](https://github.com/simonwep/ocular/blob/main/LICENSE).
If you'd rather leave the server stuff to someone else, take a look at [managed hosting](./installation/managed.md).

You can use Ocular in Arabic, Brazilian Portuguese, Czech, English, French, German, Hungarian, Indonesian, Italian, Japanese, Polish, Russian, Spanish, or Turkish.
These docs are in English.

[Get started with Docker](./installation/deploy.md) · [Explore GitHub](https://github.com/simonwep/ocular) · [Latest release](https://github.com/simonwep/ocular/releases/latest)

</main>

<style scoped>
.scroll-cue {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin: clamp(12px, 3vw, 24px) auto;
  color: var(--vp-c-text-2);
}

.scroll-cue svg {
  width: 32px;
}

@media (prefers-reduced-motion: no-preference) {
  .scroll-cue svg {
    animation: point-down 1.4s ease-in-out 3;
  }
}

@keyframes point-down {
  50% { transform: translateY(6px); }
}

.ocular-home :deep(h2:first-child) {
  margin-top: 0;
  padding-top: 0;
  border-top: 0;
}
</style>
