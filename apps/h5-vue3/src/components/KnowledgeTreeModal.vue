<script setup lang="ts">
import type { KnowledgeTreeNode } from './KnowledgeTree.vue';

import { computed, ref, watchEffect } from 'vue';

import KnowledgeTree from './KnowledgeTree.vue';

const props = withDefaults(
  defineProps<{
    mode?: 'manage' | 'select';
    modelValue: boolean;
    nodes: KnowledgeTreeNode[];
    title?: string;
  }>(),
  { title: '选择知识点', mode: 'select' },
);

const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void;
  (e: 'select', node: KnowledgeTreeNode): void;
  (e: 'add', node: KnowledgeTreeNode): void;
  (e: 'remove', node: KnowledgeTreeNode): void;
}>();

const visible = ref<boolean>(props.modelValue);
const keyword = ref<string>('');

const innerNodes = ref<KnowledgeTreeNode[]>(props.nodes);

function close(): void {
  emit('update:modelValue', false);
  visible.value = false;
}

function onSelect(node: KnowledgeTreeNode): void {
  emit('select', node);
  close();
}

function onAdd(node: KnowledgeTreeNode): void {
  emit('add', node);
}

function onRemove(node: KnowledgeTreeNode): void {
  emit('remove', node);
}

function onKeywordChange(v: string): void {
  keyword.value = v;
}

function match(node: KnowledgeTreeNode, k: string): boolean {
  if (!k) return true;
  const t = node.title.toLowerCase();
  if (t.includes(k.toLowerCase())) return true;
  return !!node.children?.some((c) => match(c, k));
}

const filtered = computed<KnowledgeTreeNode[]>(() => {
  const k = keyword.value.trim();
  const walk = (list: KnowledgeTreeNode[]): KnowledgeTreeNode[] =>
    list
      .filter((n) => match(n, k))
      .map((n) => ({
        ...n,
        children: n.children ? walk(n.children) : undefined,
      }));
  return walk(innerNodes.value);
});

watchEffect(() => {
  visible.value = props.modelValue;
  innerNodes.value = props.nodes;
});
</script>

<template>
  <t-popup v-model:visible="visible" placement="bottom">
    <div class="flex max-h-screen flex-col rounded-t-2xl bg-white">
      <div
        class="flex items-center justify-between border-b border-gray-100 p-4"
      >
        <h3 class="text-[14px] text-[#111827]">{{ props.title }}</h3>
        <span class="cursor-pointer text-[20px] text-[#9ca3af]" @click="close"
          >×</span
        >
      </div>
      <div class="border-b border-gray-50 p-3">
        <input
          class="w-full rounded border border-gray-200 p-2 text-[12px]"
          placeholder="搜索知识点..."
          :value="keyword"
          @input="onKeywordChange(($event.target as HTMLInputElement).value)"
        />
      </div>
      <div class="flex-1 overflow-y-auto p-4">
        <KnowledgeTree
          :nodes="filtered"
          :mode="props.mode"
          @select="onSelect"
          @add="onAdd"
          @remove="onRemove"
        />
      </div>
    </div>
  </t-popup>
</template>
