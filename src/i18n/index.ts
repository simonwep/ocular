import ar from './locales/ar.json?url';
import cze from './locales/cze.json?url';
import de from './locales/de.json?url';
import en from './locales/en.json?url';
import es from './locales/es.json?url';
import fr from './locales/fr.json?url';
import hu from './locales/hu.json?url';
import id from './locales/id.json?url';
import it from './locales/it.json?url';
import ja from './locales/ja.json?url';
import pl from './locales/pl.json?url';
import ptbr from './locales/pt-br.json?url';
import ru from './locales/ru.json?url';
import tr from './locales/tr.json?url';
import zhtw from './locales/zh-tw.json?url';

import { createI18n } from 'vue-i18n';
import type { IntlNumberFormat } from 'vue-i18n';

const localeUrls = {
  de,
  'de-ch': de,
  'de-at': de,
  en,
  tr,
  it,
  cze,
  hu,
  pl,
  ru,
  es,
  fr,
  id,
  ja,
  'pt-br': ptbr,
  ar,
  'zh-tw': zhtw
};

export const availableLocales = Object.keys(localeUrls);

export const initialLocale =
  (navigator.languages
    .flatMap((v) => [v, ...v.split('-')])
    .map((v) => v.toLowerCase())
    .find((locale) => availableLocales.includes(locale)) as AvailableLocale) ?? 'en';

export type AvailableLocale = keyof typeof localeUrls;

const numberFormats: IntlNumberFormat = {
  blank: {},
  currency: {
    minimumFractionDigits: 0,
    style: 'currency'
  },
  percent: {
    maximumFractionDigits: 0,
    style: 'percent'
  }
};

export const i18n = createI18n({
  legacy: false,
  locale: initialLocale,
  messages: {}
});

export const changeLocale = async (locale: AvailableLocale, currency?: Intl.NumberFormatOptions) => {
  if (!(locale in i18n.global.messages.value)) {
    const url = localeUrls[locale];
    const existing = Object.entries(localeUrls)
      .filter((value) => value[1] === url)
      .find((value) => value[0] in i18n.global.messages.value)?.[1];

    // Some localizations are aliased
    if (!existing) {
      const messages = await fetch(url).then((res) => res.json());
      i18n.global.setLocaleMessage(locale, messages);
    }
  }

  const numberFormat: IntlNumberFormat = {
    ...numberFormats,
    currency: { ...numberFormats.currency, ...currency }
  };

  i18n.global.setNumberFormat(locale, numberFormat);
  i18n.global.locale.value = locale;

  document.documentElement.lang = locale;
};

await changeLocale(initialLocale);
