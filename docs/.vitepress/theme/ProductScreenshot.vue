<template>
  <figure class="product-screenshot">
    <component
      :is="linkToDemo ? 'a' : 'div'"
      :href="linkToDemo ? withBase('/demo/index.html#demo') : undefined"
      :target="linkToDemo ? '_blank' : undefined"
      :rel="linkToDemo ? 'noopener' : undefined"
    >
      <img
        v-for="{ name: theme, suffix } in themes"
        :key="theme"
        :class="`screenshot-${theme}`"
        :src="`${asset(suffix)}.webp`"
        :srcset="`${asset(suffix)}-830.webp 830w, ${asset(suffix)}.webp 1660w`"
        :sizes
        :alt
        width="1660"
        height="1070"
        loading="lazy"
        decoding="async"
      />
    </component>
    <figcaption>{{ caption }}</figcaption>
  </figure>
</template>

<script setup lang="ts">
import { useData, withBase } from 'vitepress';
import { computed } from 'vue';

const props = defineProps<{
  name: string;
  alt: string;
  caption: string;
  linkToDemo?: boolean;
}>();

const { frontmatter } = useData();

const themes = [
  { name: 'light', suffix: '-light' },
  { name: 'dark', suffix: '' }
];

const asset = (suffix: string) => withBase(`/screenshots/${props.name}${suffix}`);

const sizes = computed(() =>
  frontmatter.value.layout === 'home'
    ? '(min-width: 1280px) 1152px, (min-width: 960px) calc(100vw - 128px), (min-width: 640px) calc(100vw - 96px), calc(100vw - 48px)'
    : '(min-width: 768px) 688px, calc(100vw - 48px)'
);
</script>

<style scoped>
.product-screenshot {
  margin: 24px 0;
}

.product-screenshot img {
  width: 100%;
  height: auto;
  border-radius: 12px;
}

.screenshot-dark,
:global(.dark .product-screenshot .screenshot-light) {
  display: none;
}

.screenshot-light,
:global(.dark .product-screenshot .screenshot-dark) {
  display: block;
}

figcaption {
  margin-top: 8px;
  color: var(--vp-c-text-2);
  font-size: 0.875rem;
}
</style>
