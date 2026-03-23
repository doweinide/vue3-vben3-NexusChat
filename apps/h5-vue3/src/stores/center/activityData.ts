import { defineStore } from 'pinia';

export interface WrongQuestion {
  id: number;
  subject: string;
  date: string;
  question: string;
  wrongAnswer: string;
}

export interface HistoryRecord {
  id: number;
  title: string;
  date: string;
  score: string;
  scoreColor: string;
  totalQuestions: number;
  duration: string;
}

export interface FavoriteItem {
  id: number;
  subject: string;
  title: string;
  desc: string;
  date: string;
}

export const useActivityDataStore = defineStore('activityData', {
  state: () => ({
    wrongQuestions: [
      {
        id: 1,
        subject: '前端基础',
        date: '2026-03-17',
        question: 'HTML5 中哪个标签用于定义导航链接？',
        wrongAnswer: 'B',
      },
      {
        id: 2,
        subject: 'JavaScript',
        date: '2026-03-16',
        question: 'ES6 中用于声明常量的关键字是？',
        wrongAnswer: 'A',
      },
      {
        id: 3,
        subject: 'Vue3',
        date: '2026-03-15',
        question: 'Vue3 中用于创建响应式对象的 API 是？',
        wrongAnswer: 'C',
      },
      {
        id: 4,
        subject: 'CSS3',
        date: '2026-03-14',
        question: 'CSS3 中用于实现弹性布局的属性是？',
        wrongAnswer: 'D',
      },
      {
        id: 5,
        subject: '网络协议',
        date: '2026-03-13',
        question: 'HTTP 状态码 404 表示什么？',
        wrongAnswer: 'A',
      },
    ] as WrongQuestion[],
    historyList: [
      {
        id: 1,
        title: '前端基础随机练习',
        date: '2026-03-17 10:30',
        score: '100分',
        scoreColor: 'text-[#10b981]',
        totalQuestions: 10,
        duration: '15分20秒',
      },
      {
        id: 2,
        title: 'JavaScript 专项突击',
        date: '2026-03-16 15:45',
        score: '80分',
        scoreColor: 'text-[#f59e0b]',
        totalQuestions: 20,
        duration: '28分10秒',
      },
      {
        id: 3,
        title: 'Vue3 核心原理测试',
        date: '2026-03-15 09:20',
        score: '60分',
        scoreColor: 'text-[#ef4444]',
        totalQuestions: 15,
        duration: '20分05秒',
      },
    ] as HistoryRecord[],
    favoriteItems: [
      {
        id: 1,
        subject: 'JavaScript',
        title: 'Vue3 响应式原理解析',
        desc: 'Vue3 使用 Proxy 来实现响应式，解决了 Vue2 中 Object.defineProperty 的一些局限性，例如无法监听数组下标变化等。',
        date: '2026-03-10',
      },
      {
        id: 2,
        subject: 'CSS',
        title: 'Flexbox 布局完全指南',
        desc: 'Flexbox 是一种一维布局模型，可以轻松实现各种复杂的页面布局，包括垂直居中、等分布局等。',
        date: '2026-03-08',
      },
      {
        id: 3,
        subject: 'Browser',
        title: '浏览器渲染原理',
        desc: '从输入 URL 到页面展示，经历了 DNS 解析、TCP 连接、HTTP 请求、解析 HTML/CSS、构建 DOM/Render 树、布局、绘制等过程。',
        date: '2026-03-05',
      },
      {
        id: 4,
        subject: 'Network',
        title: 'HTTP 缓存机制',
        desc: '强缓存（Expires, Cache-Control）与协商缓存（Last-Modified, ETag）的区别与联系。',
        date: '2026-03-01',
      },
    ] as FavoriteItem[],
  }),
});
