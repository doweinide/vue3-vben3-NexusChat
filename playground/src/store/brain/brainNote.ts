import { useStorage } from '@vueuse/core';
import { defineStore } from 'pinia';

export type BrainNoteQuestion = {
  id: number;
  options?: string[];
  title: string;
  type: string;
};

export type BrainNote = {
  content: string;
  count: number;
  date: string;
  id: number;
  questions: BrainNoteQuestion[];
  tag: string;
  title: string;
};

const defaultNotes: BrainNote[] = [
  {
    id: 1,
    title: 'Vue3 响应式原理笔记',
    date: '2023-10-24',
    count: 2,
    tag: 'Vue.js',
    content:
      'Vue3 使用 Proxy 来实现响应式...\n\n相比 Object.defineProperty，Proxy 可以...',
    questions: [
      {
        id: 101,
        title: 'Vue3 的响应式基础 API 是什么？',
        type: '单选题',
        options: ['A. ref', 'B. reactive', 'C. computed'],
      },
      {
        id: 102,
        title: 'Proxy 可以拦截哪些操作？',
        type: '多选题',
        options: ['A. 属性读取', 'B. 属性设置', 'C. 属性删除'],
      },
    ],
  },
  {
    id: 2,
    title: 'JS 原型链复习',
    date: '2023-10-22',
    count: 0,
    tag: 'JavaScript',
    content: '原型链是 JS 继承的基础...',
    questions: [],
  },
  {
    id: 3,
    title: 'HTTP 协议状态码',
    date: '2023-10-20',
    count: 0,
    tag: '网络',
    content: '200 OK\n404 Not Found\n500 Internal Server Error',
    questions: [],
  },
];

export const useBrainNoteStore = defineStore('brainNote', {
  state: () => ({
    notes: useStorage<BrainNote[]>(
      'brain_notes',
      structuredClone(defaultNotes),
    ),
  }),
  actions: {
    setNotes(notes: BrainNote[]) {
      this.notes = notes;
    },
    resetNotes() {
      this.notes = structuredClone(defaultNotes);
    },
  },
});
