<template>
  <AsyncComponent
    v-if="
      !maximized &&
      appSize === 'normal' &&
      reducedMotion !== 'reduce' &&
      settings.appearance.animations &&
      showWinterFeatures
    "
    :class="$style.snowFlakes"
    :properties="{ testId: 'snow-flakes' }"
    hideLoader
    :import="() => import('./components/base/snow-flakes/SnowFlakes.vue')"
  />

  <div :class="$style.container">
    <LoadingScreen
      ref="root"
      :class="[$style.app, { [$style.maximized]: maximized && appSize === 'normal' }]"
      :import="() => import('./pages/Frame.vue')"
    >
      <MaximizeButton v-if="appSize === 'normal'" v-model="maximized" :class="$style.expandButton" />
    </LoadingScreen>
  </div>
</template>

<script lang="ts" setup>
import MaximizeButton from '@components/feature/maximize-button/MaximizeButton.vue';
import AsyncComponent from '@components/misc/async-component/AsyncComponent.vue';
import LoadingScreen from '@components/misc/loading-screen/LoadingScreen.vue';
import { useAppElement } from '@composables/app-element/useAppElement.ts';
import { useAppSize } from '@composables/app-size/useAppSize.ts';
import { useShowWinterFeatures } from '@composables/winter-features/useShowWinterFeatures.ts';
import { useSettingsStore } from '@store/settings';
import { useDemoData } from '@store/state/template/useDemoData.ts';
import { useStorage } from '@store/storage/useStorage.ts';
import { useLocalStorage, usePreferredReducedMotion } from '@vueuse/core';
import { nextTick, onMounted, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';

const { OCULAR_GENESIS_HOST, OCULAR_HYBRID_MODE } = import.meta.env;

const { status } = useStorage();
const { state: settings } = useSettingsStore();
const { loadDemoData } = useDemoData();
const { t } = useI18n();
const showWinterFeatures = useShowWinterFeatures();
const router = useRouter();
const reducedMotion = usePreferredReducedMotion();
const maximized = useLocalStorage('app/maximized', false);
const appSize = useAppSize();
const app = useAppElement();

const preventDefault = (event: Event) => event.preventDefault();

watch(
  () => settings.appearance.theme,
  (newTheme, oldTheme) => {
    app.classList.add(newTheme);

    if (oldTheme) {
      app.classList.remove(oldTheme);
    }

    nextTick(() => {
      const appColor = getComputedStyle(app).getPropertyValue('--app-background').trim();
      document
        .querySelectorAll('[data-meta="theme-color"]')
        .forEach((el) => ((el as HTMLMetaElement).content = appColor));
    });
  },
  { immediate: true }
);

watch(
  () => settings.appearance.animations,
  (enabled) => app.classList[enabled ? 'remove' : 'add']('reducedMotion'),
  { immediate: true }
);

watch(status, (v) => {
  if (v === 'authenticated' || v === 'idle' || v === 'push-failed') {
    window.removeEventListener('beforeunload', preventDefault);
  } else {
    window.addEventListener('beforeunload', preventDefault);
  }
});

watch(router.currentRoute, (route) => {
  if (route) {
    // eslint-disable-next-line @intlify/vue-i18n/no-dynamic-keys
    document.title = t(`page.${route.name as string}.title`);
  }
});

onMounted(() => {
  if ((!OCULAR_GENESIS_HOST || OCULAR_HYBRID_MODE) && location.hash === '#demo') {
    loadDemoData();
  }
});
</script>

<style lang="scss" module>
@use '@styles/globals.scss';
@use 'sass:math';

.container {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  filter: drop-shadow(var(--app-drop-shadow));

  @media print {
    display: block;
    height: auto;
    filter: none;
  }
}

.app {
  position: relative;
  display: flex;
  flex-grow: 1;
  width: 100%;
  height: 100%;
  max-width: var(--app-max-width);
  max-height: var(--app-max-height);

  &.maximized {
    max-width: calc(100% - 20px);
    max-height: calc(100% - 20px);

    .expandButton {
      transform: rotateY(-180deg) rotateX(180deg);
    }
  }

  &:not(.maximized) .expandButton:hover {
    transform: translate(2px, -2px) scale(1.1);
  }

  @include globals.onAppMinSizeReached {
    max-width: 100%;
    max-height: 100%;
  }

  @media print {
    width: 100%;
    height: auto;
    max-width: none;
    max-height: none;
    overflow: visible;

    &.maximized {
      max-width: none;
      max-height: none;
    }

    .expandButton {
      display: none;
    }
  }
}

.expandButton {
  position: absolute;
  z-index: 1;
  top: -4px;
  right: -4px;
}

.snowFlakes {
  position: fixed;
  inset: 0 0 0 0;

  @media print {
    display: none;
  }
}

.root {
  display: flex;

  @include globals.onMobileDevices {
    flex-direction: column-reverse;
  }
}
</style>
