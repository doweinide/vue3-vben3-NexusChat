import { useStorage } from '@vueuse/core';
import { defineStore } from 'pinia';

import { put_user_settings } from '#/api/auto-api';

export type BrainSettings = {
  aiKey: string;
  aiProvider: string;
  sound: boolean;
};

const defaultSettings: BrainSettings = {
  aiProvider: 'openai',
  aiKey: '',
  sound: true,
};

export const useBrainSettingsStore = defineStore('brainSettings', {
  state: () => ({
    settings: useStorage<BrainSettings>(
      'brain_settings',
      structuredClone(defaultSettings),
    ),
  }),
  actions: {
    async syncToServer() {
      await put_user_settings({
        body: {
          aiKey: this.settings.aiKey,
          aiProvider: this.settings.aiProvider,
          soundEnabled: this.settings.sound,
        },
      });
    },
    setSettings(settings: BrainSettings) {
      this.settings = settings;
    },
    async updateSettings(partial: Partial<BrainSettings>) {
      this.settings = { ...this.settings, ...partial };
      await this.syncToServer();
    },
    resetSettings() {
      this.settings = structuredClone(defaultSettings);
    },
  },
});
