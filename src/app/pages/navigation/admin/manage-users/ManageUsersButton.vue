<template>
  <ContextMenuButton
    :text="t('navigation.admin.manageUsers')"
    :icon="RiUserSettingsLine"
    :testId="testId"
    @click="showManageUserModal = !showManageUserModal"
  />
  <ManageUsersModal :open="showManageUserModal" @close="showManageUserModal = false" @changePassword="changePassword" />
  <ChangeUserPasswordModal
    :open="!!usernameToChangePassword"
    :username="usernameToChangePassword ?? ''"
    @close="usernameToChangePassword = undefined"
  />
</template>

<script lang="ts" setup>
import ChangeUserPasswordModal from './ChangeUserPasswordModal.vue';
import ManageUsersModal from './ManageUsersModal.vue';
import ContextMenuButton from '@components/base/context-menu/ContextMenuButton.vue';
import { RiUserSettingsLine } from '@remixicon/vue';
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';

defineProps<{
  testId?: string;
}>();

const { t } = useI18n();

const showManageUserModal = ref(false);
const usernameToChangePassword = ref<string>();

const changePassword = (username: string) => {
  showManageUserModal.value = false;
  usernameToChangePassword.value = username;
};
</script>
