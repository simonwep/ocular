<template>
  <Dialog :title="`${t('navigation.tools.changePassword.change')}: ${username}`" :open="open" @close="close">
    <Form
      :submitLabel="t('navigation.tools.changePassword.change')"
      submitTestId="save-user-password"
      :disabled="isLoading"
      @submit="submit"
    >
      <TextField
        v-model="password"
        :minLength="8"
        :maxLength="64"
        testId="user-password"
        required
        :label="t('navigation.tools.changePassword.new')"
        type="password"
        showPasswordStrength
      />
      <Alert v-if="state?.error || error" :text="t('navigation.tools.changePassword.unknownError')" type="error" />
    </Form>
  </Dialog>
</template>

<script lang="ts" setup>
import Alert from '@components/base/alert/Alert.vue';
import Dialog from '@components/base/dialog/Dialog.vue';
import Form from '@components/base/form/Form.vue';
import TextField from '@components/base/text-field/TextField.vue';
import { useStorage } from '@store/storage/useStorage.ts';
import { useAsyncState } from '@vueuse/core';
import { ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';

const emit = defineEmits<{
  close: [];
}>();

const props = defineProps<{
  open: boolean;
  username: string;
}>();

const { t } = useI18n();
const { updateUser } = useStorage();

const password = ref('');
const { state, isLoading, error, executeImmediate } = useAsyncState(
  () => updateUser(props.username, { password: password.value }),
  undefined,
  { immediate: false }
);

const close = () => {
  password.value = '';
  state.value = undefined;
  error.value = undefined;
  emit('close');
};

watch(state, (response) => {
  if (response && !response.error) {
    close();
  }
});

const submit = () => {
  if (!isLoading.value) {
    executeImmediate();
  }
};
</script>
