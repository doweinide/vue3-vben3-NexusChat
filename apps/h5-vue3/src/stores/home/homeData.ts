import { defineStore } from 'pinia';

export const useHomeDataStore = defineStore('homeData', {
  state: () => ({
    stats: {
      pendingReview: 15,
      masteryRate: 85,
      learnedToday: 42,
      streakDays: 7,
    },
    lastPractice: {
      title: 'Vue3 响应式原理',
      completed: 5,
      total: 20,
      accuracy: 80,
      time: '15:30',
    },
    quickActions: [
      {
        icon: 'mdi:file-document-plus',
        title: '文档题库',
        desc: 'PDF/Word解析',
        color: 'text-[#3b82f6]',
        bg: 'bg-blue-50',
        path: '/note?action=doc',
      },
      {
        icon: 'mdi:camera-document',
        title: '拍照提取',
        desc: '智能识别OCR',
        color: 'text-[#8b5cf6]',
        bg: 'bg-purple-50',
        path: '/note?action=image',
      },
      {
        icon: 'mdi:text-box-plus',
        title: '文本生成',
        desc: '复制即生成',
        color: 'text-[#10b981]',
        bg: 'bg-emerald-50',
        path: '/note?action=text',
      },
      {
        icon: 'mdi:notebook-heart',
        title: '我的笔记',
        desc: '知识沉淀',
        color: 'text-[#f59e0b]',
        bg: 'bg-orange-50',
        path: '/note',
      },
    ],
  }),
  actions: {
    // 根据需要定义 actions
  },
});
