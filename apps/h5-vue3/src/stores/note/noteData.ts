import { defineStore } from 'pinia';

export const useNoteDataStore = defineStore('noteData', {
  state: () => ({
    notes: [
      {
        id: 1,
        title: 'Vue3 响应式原理笔记',
        date: '2023-10-24',
        tag: 'Vue.js',
        content: 'Vue3 使用 Proxy 来实现响应式...',
        count: 2,
      },
      {
        id: 2,
        title: 'JS 原型链复习',
        date: '2023-10-22',
        tag: 'JavaScript',
        content: '原型链是 JS 继承的基础...',
        count: 0,
      },
    ],
    editQuestions: [
      { id: 1, type: '单选', content: 'Vue3 中实现响应式的核心 API 是什么？' },
      { id: 2, type: '多选', content: '以下哪些是 ES6 的新特性？' },
    ],
  }),
  actions: {
    // 可以在此添加 actions
  },
});
