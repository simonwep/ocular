<template>
  <Dialog :title="t('navigation.admin.manageUsers')" :contentClass="$style.dialog" :open="open" @close="emit('close')">
    <ul v-if="users.length" :class="$style.list">
      <li v-for="usr of users" :key="usr.name" :class="$style.item">
        <span :class="$style.name">{{ usr.name }}</span>

        <div :class="$style.actions">
          <Button
            :testId="`change-password-${usr.name}`"
            :tooltip="t('navigation.tools.changePassword.change')"
            textual
            :icon="RiKey2Line"
            @click="changePassword(usr)"
          />
          <Button
            :color="usr.admin ? 'success' : 'dimmed'"
            :testId="`toggle-admin-${usr.name}`"
            textual
            :icon="RiShieldUserLine"
            @click="toggleAdmin(usr, !usr.admin)"
          />
          <Button
            color="danger"
            :testId="`remove-${usr.name}`"
            textual
            :icon="RiCloseCircleLine"
            @click="removeUser(usr)"
          />
        </div>
      </li>
    </ul>
    <p v-else :class="$style.placeholder">{{ t('navigation.admin.noUsersFound') }}</p>
  </Dialog>
</template>

<script lang="ts" setup>
import Button from '@components/base/button/Button.vue';
import Dialog from '@components/base/dialog/Dialog.vue';
import { useStorage } from '@store/storage/useStorage.ts';
import { RiCloseCircleLine, RiKey2Line, RiShieldUserLine } from '@remixicon/vue';
import { ref, toRef, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import type { GenesisUser } from '@store/genesis/genesis.sdk.ts';

const emit = defineEmits<{
  close: [];
  changePassword: [username: string];
}>();

const props = defineProps<{
  open: boolean;
}>();

const { t } = useI18n();
const { user, getAllUsers, updateUser, deleteUser } = useStorage();

const users = ref<GenesisUser[]>([]);

const toggleAdmin = async (user: GenesisUser, admin: boolean) => {
  await updateUser(user.name, { admin });
  await fetchUsers();
};

const removeUser = async (user: GenesisUser) => {
  if (window.confirm(t('navigation.admin.deleteUserConfirmation', { name: user.name }))) {
    await deleteUser(user.name);
    await fetchUsers();
  }
};

const changePassword = (user: GenesisUser) => emit('changePassword', user.name);

const fetchUsers = async () => (users.value = (await getAllUsers()).data ?? []);

watch(
  [user, toRef(props, 'open')],
  ([user]) => {
    if (user?.admin) {
      fetchUsers();
    }
  },
  { immediate: true }
);
</script>

<style lang="scss" module>
.list {
  display: flex;
  flex-direction: column;
  align-items: center;
  list-style: none outside none;
  gap: 2px;
  margin: 0;
  max-height: 225px;
  overflow-y: auto;
  overflow-x: hidden;
}

.item {
  width: 100%;
  display: flex;
  align-items: center;
  min-width: 175px;
  font-weight: var(--font-weight-l);
  font-size: var(--font-size-s);

  .name {
    display: inline-block;
    cursor: default;
    margin-right: 4px;
    max-width: 250px;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

.actions {
  display: flex;
  margin-left: auto;
}

.placeholder {
  text-align: center;
  font-weight: var(--font-weight-l);
  font-size: var(--font-size-xs);
  color: var(--c-dimmed);
}

.dialog {
  width: 300px;
}
</style>
