import { useStorage } from '@vueuse/core';
import { defineStore } from 'pinia';

import { get_knowledge_tree } from '#/api/auto-api';

export type BrainTreeNode = {
  children?: BrainTreeNode[];
  id: number | string;
  level: number;
  practice?: number;
  title: string;
  total?: number;
};

export const useBrainKnowledgeStore = defineStore('brainKnowledge', {
  state: () => ({
    knowledgeTreeData: useStorage<BrainTreeNode[]>('brain_knowledge_tree', []),
    loading: false,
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
    async fetchKnowledgeTree() {
      this.loading = true;
      try {
        const tree = await get_knowledge_tree();
        this.knowledgeTreeData = normalizeTreeNodes(tree);
        return this.knowledgeTreeData;
      } finally {
        this.loading = false;
      }
    },
    setKnowledgeTreeData(data: BrainTreeNode[]) {
      this.knowledgeTreeData = data;
    },
    resetKnowledgeTreeData() {
      this.knowledgeTreeData = [];
    },
    findNodeById(id: number | string): BrainTreeNode | null {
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
  id: number | string,
): BrainTreeNode | null {
  for (const node of nodes) {
    if (String(node.id) === String(id)) return node;
    if (node.children?.length) {
      const found = findNodeByIdHelper(node.children, id);
      if (found) return found;
    }
  }
  return null;
}

function normalizeTreeNodes(nodes: any[]): BrainTreeNode[] {
  return nodes.map((node) => ({
    id: node.id,
    title: node.title,
    level: node.level,
    total: node.totalQuestions ?? 0,
    practice: node.practiceCount ?? 0,
    children: Array.isArray(node.children)
      ? normalizeTreeNodes(node.children)
      : [],
  }));
}
