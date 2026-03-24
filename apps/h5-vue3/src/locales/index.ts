import type { App } from 'vue';

import type { SupportedLanguagesType } from '@vben/locales';

import {
  $t,
  loadLocalesMapFromDir,
  setupI18n as vbenSetupI18n,
} from '@vben/locales';

const locales = loadLocalesMapFromDir(
  /\.\/langs\/([^/]+)\/(.*)\.json$/,
  import.meta.glob('./langs/**/*.json'),
);

async function loadMessages(lang: SupportedLanguagesType) {
  return locales[lang] ? await locales[lang]() : {};
}

async function setupI18n(app: App) {
  await vbenSetupI18n(app, {
    defaultLocale: 'zh-CN',
    loadMessages,
    missingWarn: !import.meta.env.PROD,
  });
}

export { $t, setupI18n };
