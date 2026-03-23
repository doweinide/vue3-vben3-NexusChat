import { useStorage } from '@vueuse/core';
import { defineStore } from 'pinia';

export type BrainTreeNode = {
  children?: BrainTreeNode[];
  id: number;
  level: number;
  practice?: number;
  title: string;
  total?: number;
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

export const useBrainKnowledgeStore = defineStore('brainKnowledge', {
  state: () => ({
    knowledgeTreeData: useStorage<BrainTreeNode[]>(
      'brain_knowledge_tree',
      structuredClone(defaultTreeData),
    ),
  }),
  getters: {
    progressItems(state) {
      // Need a way to call this.countNodeStats, but inside arrow function getters we don't have `this`.
      // So we write it as a normal function getter:
      const items = state.knowledgeTreeData.map((node) => {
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
      });
      return items;
    },
  },
  actions: {
    setKnowledgeTreeData(data: BrainTreeNode[]) {
      this.knowledgeTreeData = data;
    },
    resetKnowledgeTreeData() {
      this.knowledgeTreeData = structuredClone(defaultTreeData);
    },
    findNodeById(id: number): BrainTreeNode | null {
      return findNodeByIdHelper(this.knowledgeTreeData, id);
    },
  },
});

// Helper functions for internal use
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

function findNodeByIdHelper(
  nodes: BrainTreeNode[],
  id: number,
): BrainTreeNode | null {
  for (const node of nodes) {
    if (node.id === id) return node;
    if (node.children?.length) {
      const found = findNodeByIdHelper(node.children, id);
      if (found) return found;
    }
  }
  return null;
}
