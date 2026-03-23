import { defineStore } from 'pinia';

export const useProfileDataStore = defineStore('profileData', {
  state: () => ({
    userStats: [
      { label: '坚持天数', value: '12' },
      { label: '累计错题', value: '24' },
      { label: '正确率', value: '85%' },
      { label: '掌握知识', value: '102' },
    ],
  }),
});
