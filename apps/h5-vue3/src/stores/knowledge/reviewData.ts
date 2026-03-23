import { defineStore } from 'pinia';

export const useReviewDataStore = defineStore('reviewData', {
  state: () => ({
    allQuestions: [
      {
        id: 1,
        type: '单选题',
        content: 'Vue3 中响应式系统的核心是基于什么实现的？',
        options: ['Object.defineProperty', 'Proxy', 'Observer', 'Watcher'],
        answer: ['B'],
        analysis: 'Vue3 使用 Proxy 来实现响应式数据拦截。',
        accuracy: 85,
        count: 12,
        lastTime: '2023-10-24 10:00',
      },
      {
        id: 2,
        type: '多选题',
        content: '以下哪些是 HTML5 新增的标签？',
        options: ['nav', 'header', 'div', 'span'],
        answer: ['A', 'B'],
        analysis: 'nav 和 header 是 HTML5 新增的语义化标签。',
        accuracy: 60,
        count: 8,
        lastTime: '2023-10-23 15:30',
      },
      {
        id: 3,
        type: '判断题',
        content: 'CSS3 中的 flexbox 布局可以轻松实现垂直居中。',
        options: ['正确', '错误'],
        answer: ['正确'],
        analysis: 'flex 布局可以通过 align-items: center 实现垂直居中。',
        accuracy: 92,
        count: 20,
        lastTime: '2023-10-22 09:15',
      },
      {
        id: 4,
        type: '单选题',
        content: 'JavaScript 中判断数据类型最准确的方法是？',
        options: [
          'typeof',
          'instanceof',
          'Object.prototype.toString.call()',
          'constructor',
        ],
        answer: ['C'],
        analysis:
          'Object.prototype.toString.call() 是最准确的数据类型判断方法。',
        accuracy: 75,
        count: 5,
        lastTime: '2023-10-21 14:20',
      },
    ],
  }),
  actions: {
    getQuestionById(id: number | string) {
      return this.allQuestions.find((q) => q.id === Number(id));
    },
  },
});
