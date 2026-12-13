<template>
  <button
    ref="button"
    v-tooltip="t('feature.printButton.printAsPdf')"
    data-testid="print-button"
    :class="[$style.printButton, classes]"
    type="button"
    @click="print"
  >
    <RiPrinterFill />
  </button>
</template>

<script lang="ts" setup>
import { RiPrinterFill } from '@remixicon/vue';
import { computed, nextTick } from 'vue';
import { useI18n } from 'vue-i18n';
import type { ClassNames } from '@utils/types.ts';

const props = defineProps<{
  class?: ClassNames;
}>();

const { t } = useI18n();

const classes = computed(() => props.class);

const print = () => {
  // Some things have to be done in JS before printing
  // The browser-side beforeprint event doesn't give enough time for vue to re-render
  // For that emit a custom event and trigger print in the next tick
  window.dispatchEvent(new Event('beforeprint'));
  nextTick(() => window.print());
};
</script>

<style lang="scss" module>
.printButton {
  all: unset;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--c-primary);
  color: var(--c-primary-text);
  border-radius: 100px;
  height: 24px;
  width: 24px;
  padding: 0;
  transition: all var(--transition-s);
  cursor: pointer;

  &:hover {
    background: var(--c-primary-hover);
  }

  > svg {
    width: 16px;
    height: 16px;
  }

  @media print {
    display: none;
  }
}
</style>
