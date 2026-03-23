import type { KnowledgeTreeNode } from '../../components/KnowledgeTree.vue';

import { defineStore } from 'pinia';

export const useTreeDataStore = defineStore('treeData', {
  state: () => ({
    tree: [
      {
        id: 1,
        title: '前端基础',
        noteCount: 12,
        questionCount: 45,
        children: [
          {
            id: 11,
            title: 'HTML5',
            noteCount: 5,
            questionCount: 20,
            children: [],
          },
          {
            id: 12,
            title: 'CSS3',
            noteCount: 7,
            questionCount: 25,
            children: [],
          },
        ],
      },
      {
        id: 2,
        title: 'JavaScript',
        noteCount: 8,
        questionCount: 30,
        children: [
          {
            id: 21,
            title: 'ES6+',
            noteCount: 3,
            questionCount: 15,
            children: [],
          },
          {
            id: 22,
            title: '原型与继承',
            noteCount: 5,
            questionCount: 15,
            children: [],
          },
        ],
      },
      {
        id: 3,
        title: 'Vue.js',
        noteCount: 10,
        questionCount: 40,
        children: [
          { id: 31, title: '响应式原理', children: [] },
          { id: 32, title: '组件通信', children: [] },
        ],
      },
    ] as KnowledgeTreeNode[],
  }),
  actions: {
    setTree(newTree: KnowledgeTreeNode[]) {
      this.tree = newTree;
    },
  },
});
