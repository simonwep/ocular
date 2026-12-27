<template>
  <div v-if="status" :data-testid="status.testId" :class="[$style.statusBar, $style[status.color], classes]">
    <component :is="status.icon" size="16" />
    <h1 :class="$style.title">{{ status.title }}</h1>
    <a
      v-if="status.link"
      :data-testid="`${status.testId}-link`"
      :class="$style.button"
      :href="status.link"
      target="_blank"
      rel="noopener noreferrer noopener"
    >
      <span>{{ t('feature.statusBar.goToDocumentation') }}</span>
      <RiExternalLinkLine size="12" />
    </a>
    <button
      v-if="status.button && status.action"
      :data-testid="`${status.testId}-action`"
      type="button"
      :class="$style.button"
      @click="status.action"
    >
      {{ status.button }}
    </button>
  </div>
</template>

<script lang="ts" setup>
import { useStorage } from '@store/storage/useStorage.ts';
import { RiCloudOffFill, RiExternalLinkLine, RiGlobalOffFill, RiLoader2Fill, RiRefreshFill } from '@remixicon/vue';
import { useLocalStorage } from '@vueuse/core';
import { useRegisterSW } from 'virtual:pwa-register/vue';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import type { ClassNames } from '@utils/types.ts';
import type { Component } from 'vue';

type Status = {
  title: string;
  color: 'danger' | 'warning' | 'success' | 'primary';
  icon: Component;
  link?: string;
  testId?: string;
  button?: string;
  action?: () => unknown;
};

const props = defineProps<{
  class?: ClassNames;
}>();

const { t } = useI18n();
const { status: storageStatus, version, user, retry: retrySync } = useStorage();
const { needRefresh, updateServiceWorker } = useRegisterSW();

const demoDismissed = useLocalStorage('status-bar/demo-version-dismissed', false);
const dismissedVersion = useLocalStorage<string>('status-bar/version-dismissed', '');

const classes = computed(() => props.class);

const status = computed((): Status | undefined => {
  switch (storageStatus.value) {
    case 'session-expired':
      return {
        color: 'danger',
        icon: RiCloudOffFill,
        testId: 'session-expired-status',
        title: t('navigation.auth.sessionExpired', { user: user.value?.name })
      };
    case 'error':
      return {
        color: 'danger',
        icon: RiGlobalOffFill,
        testId: 'synchronization-error',
        title: t('feature.statusBar.synchronizationFailedDueToNetworkError'),
        button: t('feature.statusBar.retrySynchronization'),
        action: retrySync
      };
    case 'retrying': {
      return {
        color: 'danger',
        icon: RiLoader2Fill,
        testId: 'synchronization-retrying',
        title: t('feature.statusBar.retryingPleaseWait')
      };
    }
    case 'push-failed':
      return {
        color: 'danger',
        icon: RiRefreshFill,
        testId: 'push-failed',
        title: t('feature.statusBar.newVersionRequired'),
        ...(needRefresh.value && {
          button: t('navigation.update.updateApp'),
          action: () => updateServiceWorker(true)
        })
      };
  }

  if (needRefresh.value) {
    return {
      color: 'success',
      icon: RiRefreshFill,
      title: t('feature.statusBar.newVersionAvailable'),
      button: t('navigation.update.updateApp'),
      action: () => updateServiceWorker(true)
    };
  }

  if (
    version.value &&
    version.value.current.version !== version.value.latest.version &&
    dismissedVersion.value !== version.value.latest.version
  ) {
    return {
      color: 'success',
      icon: RiRefreshFill,
      testId: 'new-version-available',
      title: t('feature.statusBar.newVersionAvailable'),
      link: 'https://ocularbudget.org/installation/deploy.html?utm_source=ocular&utm_medium=app&utm_campaign=update-notification#updating-to-a-new-version',
      button: t('feature.statusBar.dismiss'),
      action: () => (dismissedVersion.value = version.value!.latest.version)
    };
  }

  if (!import.meta.env.OCULAR_GENESIS_HOST && !demoDismissed.value) {
    return {
      color: 'primary',
      icon: RiCloudOffFill,
      title: t('feature.statusBar.noBackendAttached'),
      button: t('feature.statusBar.dismiss'),
      action: () => (demoDismissed.value = true)
    };
  }

  return undefined;
});
</script>

<style lang="scss" module>
.statusBar {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px 6px;
  gap: 6px;
  text-shadow: 0 1px 1px rgba(black, 0.5);

  &.danger {
    color: var(--c-danger-text);
    background: repeating-linear-gradient(
      -45deg,
      var(--c-danger),
      var(--c-danger) 10px,
      var(--c-danger-hover) 10px,
      var(--c-danger-hover) 20px
    );
  }

  &.warning {
    color: var(--c-warning-text);
    background: repeating-linear-gradient(
      -45deg,
      var(--c-warning),
      var(--c-warning) 10px,
      var(--c-warning-hover) 10px,
      var(--c-warning-hover) 20px
    );
  }

  &.success {
    color: var(--c-success-text);
    background: repeating-linear-gradient(
      -45deg,
      var(--c-success),
      var(--c-success) 10px,
      var(--c-success-hover) 10px,
      var(--c-success-hover) 20px
    );
  }

  &.primary {
    color: var(--c-primary-text);
    background: repeating-linear-gradient(
      -45deg,
      var(--c-primary),
      var(--c-primary) 10px,
      var(--c-primary-hover) 10px,
      var(--c-primary-hover) 20px
    );
  }
}

.button {
  all: unset;
  align-items: center;
  text-decoration: underline;
  cursor: pointer;
  gap: 4px;
}

.title,
.button {
  display: inline-flex;
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-l);
}
</style>
