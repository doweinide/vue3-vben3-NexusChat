import { defineStore } from 'pinia';

export type Question = {
  correct: string;
  id: number;
  options: string[];
  title: string;
  type: string;
};

export const useQuizDataStore = defineStore('quizData', {
  state: () => ({
    questions: [
      {
        id: 1,
        title: 'HTML5 中哪个标签用于定义导航链接？',
        type: '单选题',
        options: ['A. <nav>', 'B. <header>', 'C. <footer>', 'D. <section>'],
        correct: 'A',
      },
      {
        id: 2,
        title: 'CSS3 中 flex-direction 的默认值是？',
        type: '单选题',
        options: ['A. column', 'B. row', 'C. row-reverse', 'D. column-reverse'],
        correct: 'B',
      },
      {
        id: 3,
        title: 'ES6 中用于声明常量的关键字是？',
        type: '单选题',
        options: ['A. var', 'B. let', 'C. const', 'D. final'],
        correct: 'C',
      },
    ] as Question[],
  }),
  actions: {
    // 可以在此添加 actions
  },
});
