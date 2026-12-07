<template>
  <span :class="classes">
    <input
      ref="input"
      :name="name"
      :data-testid="testId"
      :value="modelValue"
      :class="$style.input"
      autocomplete="off"
      type="text"
      @blur="focused = false"
      @focus="focus"
      @input="change"
      @keydown.enter="input?.blur"
    />
  </span>
</template>

<script lang="ts" setup>
import { computed, nextTick, ref, useCssModule, useTemplateRef } from 'vue';
import type { ClassNames } from '@utils/types.ts';

const modelValue = defineModel<string>();

const props = withDefaults(
  defineProps<{
    inline?: boolean;
    name?: string;
    testId?: string;
    class?: ClassNames;
  }>(),
  {
    inline: false
  }
);

const input = useTemplateRef('input');
const styles = useCssModule();
const focused = ref(false);

const classes = computed(() => [
  props.class,
  styles.textInput,
  {
    [styles.empty]: !modelValue.value,
    [styles.inline]: props.inline
  }
]);

const focus = () => {
  focused.value = true;
  nextTick(() => (input.value as HTMLInputElement).select());
};

const change = (e: Event) => {
  modelValue.value = (e.target as HTMLInputElement).value;
};
</script>

<style lang="scss" module>
.textInput {
  position: relative;
  display: inline-block;
  width: calc(100% - 2px);

  .input {
    all: unset;
    max-width: var(--input-field-max-width);
    overflow: hidden;
    text-overflow: ellipsis;
    width: 100%;
  }

  &:not(.inline) {
    border-radius: var(--border-radius-s);
    font-size: var(--input-field-font-size);
    transition: all var(--input-field-transition);
    padding: 2px 4px;

    .input {
      max-height: 100%;
      caret-color: var(--input-field-caret-color);

      &::-webkit-outer-spin-button,
      &::-webkit-inner-spin-button {
        -webkit-appearance: none;
        margin: 0;
      }
    }
  }
}
</style>
