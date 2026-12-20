import Layout from './Layout.vue';
import ProductScreenshot from './ProductScreenshot.vue';
import DefaultTheme from 'vitepress/theme';
import './custom.scss';
import type { Theme } from 'vitepress';

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp: ({ app }) => {
    app.component('ProductScreenshot', ProductScreenshot);
  }
} satisfies Theme;
