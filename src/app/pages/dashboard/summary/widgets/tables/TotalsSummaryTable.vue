<template>
  <SummaryTable>
    <div :class="$style.table">
      <!-- Header -->
      <span :class="$style.title">
        <span :class="$style.text">{{ t('feature.budgetPane.totals') }}</span>
      </span>
      <span
        v-for="(month, index) of months"
        :key="month"
        :class="[$style.bold, $style.top, { [$style.currentMonth]: isCurrentMonth(index) }]"
      >
        <span>{{ month }}</span>
      </span>
      <span :class="[$style.bold, $style.top]">{{ t('feature.budgetPane.total') }}</span>
      <span :class="[$style.bold, $style.top, $style.right]">{{ t('feature.budgetPane.average') }}</span>

      <!-- Income -->
      <span :class="[$style.bold, $style.top, $style.firstGroup, $style.muted]">{{ t('page.income.title') }}</span>
      <span
        v-for="(amount, index) of income"
        :key="index"
        :class="[$style.muted, $style.first, $style.income, { [$style.current]: isCurrentMonth(index) }]"
      >
        {{ n(amount) }}
      </span>
      <span :class="$style.muted">{{ n(sum(income)) }}</span>
      <span :class="[$style.muted, $style.right]">{{ n(average(income)) }}</span>

      <!-- Expenses -->
      <span :class="[$style.bold, $style.muted]">{{ t('page.expenses.title') }}</span>
      <span
        v-for="(amount, index) of expenses"
        :key="index"
        :class="[$style.muted, $style.expense, { [$style.current]: isCurrentMonth(index) }]"
      >
        {{ n(amount) }}
      </span>
      <span :class="$style.muted">{{ n(sum(expenses)) }}</span>
      <span :class="[$style.muted, $style.right]">{{ n(average(expenses)) }}</span>

      <!-- Net savings  -->
      <span :class="[$style.bold, $style.muted]">{{ t('page.dashboard.summary.netSavings') }}</span>
      <span
        v-for="(amount, index) of netSavings"
        :key="index"
        :class="[$style.muted, { [$style.current]: isCurrentMonth(index), [$style.overdrawn]: amount < 0 }]"
      >
        {{ n(amount) }}
      </span>
      <span :class="$style.muted">{{ n(sum(netSavings)) }}</span>
      <span :class="[$style.muted, $style.right]">{{ n(average(netSavings)) }}</span>

      <!-- Ending balance  -->
      <span :class="$style.bold">{{ t('page.dashboard.endingBalance') }}</span>
      <span
        v-for="(amount, index) of endingBalance"
        :key="index"
        :class="[
          $style.bold,
          $style.bottom,
          $style.last,
          { [$style.current]: isCurrentMonth(index), [$style.overdrawn]: amount < 0 }
        ]"
      >
        {{ n(amount) }}
      </span>
      <span />
      <span />
    </div>
  </SummaryTable>
</template>

<script lang="ts" setup>
import SummaryTable from './SummaryTable.vue';
import { useNumberFormatter } from '@composables/number-formatter/useNumberFormatter.ts';
import { useStateUtils } from '@composables/state-utils/useStateUtils.ts';
import { useMonthNames } from '@composables/time/useMonthNames.ts';
import { useSettingsStore } from '@store/settings';
import { aggregate, average, subtract, sum } from '@utils/array/array.ts';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

const props = defineProps<{
  income: number[];
  expenses: number[];
}>();

const { t } = useI18n();
const { n } = useNumberFormatter();
const { isCurrentMonth } = useStateUtils();
const { state: settings } = useSettingsStore();
const months = useMonthNames('long', () => settings.general.monthOffset);

const netSavings = computed(() => subtract(props.income, props.expenses));
const endingBalance = computed(() => aggregate(netSavings.value));
</script>

<style lang="scss" module>
@use 'shared';

.table {
  display: grid;
  grid-template: auto / var(--grid-layout);
  font-size: var(--font-size-xs);
}

.overdrawn {
  color: var(--c-danger-pure);
}
</style>
