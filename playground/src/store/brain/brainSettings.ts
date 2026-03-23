import { useStorage } from '@vueuse/core';
import { defineStore } from 'pinia';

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
    setSettings(settings: BrainSettings) {
      this.settings = settings;
    },
    updateSettings(partial: Partial<BrainSettings>) {
      this.settings = { ...this.settings, ...partial };
    },
    resetSettings() {
      this.settings = structuredClone(defaultSettings);
    },
  },
});
