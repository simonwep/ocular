<template>
  <div :class="$style.summaryTable">
    <div :class="$style.table">
      <slot />
    </div>
  </div>
</template>

<script lang="ts" setup>
defineProps<{
  title?: string;
}>();
</script>

<style lang="scss" module>
@use '@styles/globals.scss';

.summaryTable {
  min-width: 100%;

  @include globals.onMobileDevices {
    padding: 0 6px;
  }
}

.title {
  font-size: var(--font-size-s);
  font-weight: var(--font-weight-xl);
  margin-bottom: 5px;
  margin-left: 12px;
  position: sticky;
  left: 0;
}

.table {
  border-radius: var(--border-radius-xxl);
  overflow: auto;

  --grid-layout: 100px repeat(14, minmax(max-content, auto));

  @media print {
    overflow: visible;
  }
}
</style>
