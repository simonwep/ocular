<template>
  <BudgetPane type="expenses">
    <template #title>
      <UndoButton />
      <PrintButton />
      <YearToggle keyPath="page.expenses.expensesFor" />
    </template>
  </BudgetPane>
</template>

<script lang="ts" setup>
import BudgetPane from '@components/feature/budget-pane/BudgetPane.vue';
import PrintButton from '@components/feature/print-button/PrintButton.vue';
import UndoButton from '@components/feature/undo-button/UndoButton.vue';
import YearToggle from '@components/feature/year-toggle/YearToggle.vue';
</script>
