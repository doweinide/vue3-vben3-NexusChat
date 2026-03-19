import { computed } from 'vue';

import { useStorage } from '@vueuse/core';

export type BrainTreeNode = {
  children?: BrainTreeNode[];
  id: number;
  level: number;
  practice?: number;
  title: string;
  total?: number;
};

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

type BrainSettings = {
  aiKey: string;
  aiProvider: string;
  sound: boolean;
};

const defaultTreeData: BrainTreeNode[] = [
  {
    id: 1,
    title: '前端基础',
    level: 1,
    children: [
      {
        id: 11,
        title: 'HTML5',
        level: 2,
        total: 20,
        practice: 5,
        children: [
          { id: 111, title: '语义化标签', level: 3, total: 10, practice: 2 },
          { id: 112, title: '多媒体标签', level: 3, total: 5, practice: 1 },
          { id: 113, title: 'Web Storage', level: 3, total: 5, practice: 2 },
        ],
      },
      {
        id: 12,
        title: 'CSS3',
        level: 2,
        total: 30,
        practice: 12,
        children: [
          { id: 121, title: 'Flex布局', level: 3, total: 10, practice: 5 },
          { id: 122, title: 'Grid布局', level: 3, total: 10, practice: 3 },
          { id: 123, title: '动画与过渡', level: 3, total: 10, practice: 4 },
        ],
      },
    ],
  },
  {
    id: 2,
    title: 'JavaScript',
    level: 1,
    children: [
      {
        id: 21,
        title: 'ES6+',
        level: 2,
        total: 40,
        practice: 15,
        children: [
          { id: 211, title: 'Promise/Async', level: 3, total: 15, practice: 8 },
          { id: 212, title: 'Class类', level: 3, total: 10, practice: 2 },
          { id: 213, title: '模块化', level: 3, total: 15, practice: 5 },
        ],
      },
      {
        id: 22,
        title: '原型与继承',
        level: 2,
        total: 20,
        practice: 10,
        children: [
          { id: 221, title: '原型链', level: 3, total: 10, practice: 6 },
          { id: 222, title: '继承方式', level: 3, total: 10, practice: 4 },
        ],
      },
    ],
  },
  {
    id: 3,
    title: 'Vue.js',
    level: 1,
    children: [
      {
        id: 31,
        title: '基础核心',
        level: 2,
        total: 25,
        practice: 20,
        children: [
          { id: 311, title: '响应式原理', level: 3, total: 10, practice: 8 },
          { id: 312, title: '组件通信', level: 3, total: 8, practice: 8 },
          { id: 313, title: '生命周期', level: 3, total: 7, practice: 4 },
        ],
      },
      {
        id: 32,
        title: 'Vue Router',
        level: 2,
        total: 15,
        practice: 3,
        children: [
          { id: 321, title: '路由守卫', level: 3, total: 8, practice: 2 },
          { id: 322, title: '动态路由', level: 3, total: 7, practice: 1 },
        ],
      },
    ],
  },
];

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

const defaultSettings: BrainSettings = {
  aiProvider: 'openai',
  aiKey: '',
  sound: true,
};

function clone<T>(value: T) {
  return structuredClone(value);
}

const knowledgeTreeData = useStorage<BrainTreeNode[]>(
  'brain_knowledge_tree',
  clone(defaultTreeData),
);
const notes = useStorage<BrainNote[]>('brain_notes', clone(defaultNotes));
const settings = useStorage<BrainSettings>(
  'brain_settings',
  clone(defaultSettings),
);

function findNodeById(
  nodes: BrainTreeNode[],
  id: number,
): BrainTreeNode | null {
  for (const node of nodes) {
    if (node.id === id) return node;
    if (node.children?.length) {
      const found = findNodeById(node.children, id);
      if (found) return found;
    }
  }
  return null;
}

function countNodeStats(node: BrainTreeNode) {
  let total = node.total ?? 0;
  let practice = node.practice ?? 0;
  if (node.children?.length) {
    node.children.forEach((child) => {
      const stats = countNodeStats(child);
      total += stats.total;
      practice += stats.practice;
    });
  }
  return { total, practice };
}

const progressItems = computed(() =>
  knowledgeTreeData.value.map((node) => {
    const stats = countNodeStats(node);
    const percent = stats.total
      ? Math.round((stats.practice / stats.total) * 100)
      : 0;
    return {
      id: node.id,
      title: node.title,
      total: stats.total,
      practice: stats.practice,
      percent,
    };
  }),
);

function resetBrainData() {
  knowledgeTreeData.value = clone(defaultTreeData);
  notes.value = clone(defaultNotes);
  settings.value = clone(defaultSettings);
}

export {
  findNodeById,
  knowledgeTreeData,
  notes,
  progressItems,
  resetBrainData,
  settings,
};
