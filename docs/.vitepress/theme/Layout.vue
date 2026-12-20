<template>
  <DefaultTheme.Layout>
    <template #home-hero-image>
      <svg
        class="VPImage image-src"
        width="512"
        height="512"
        viewBox="0 0 1000 1000"
        role="img"
        aria-label="Ocular app icon"
      >
        <circle cx="500" cy="500" r="500" fill="#3f5df3" />
        <path
          fill="#fff"
          d="M382.4 294.4h235c17.5 0 34 8.5 44.5 23.5l78 110c15.5 21 12.5 51.5-6 71L538.4 692.4c-21 21-56 21-78 0l-195-195.5c-18-18.5-20.5-48-5.5-71l78-110c10.5-13 27-21.5 44.5-21.5z"
        />
      </svg>
    </template>
  </DefaultTheme.Layout>
</template>

<script setup lang="ts">
import DefaultTheme from 'vitepress/theme';
</script>
