<script setup lang="ts">
import { reactive, watchEffect } from 'vue';

import VbenIcon from './VbenIcon.vue';

type IdType = number | string;
export type KnowledgeTreeNode = {
  [key: string]: any;
  children?: KnowledgeTreeNode[];
  id: IdType;
  noteCount?: number;
  questionCount?: number;
  title: string;
  total?: number;
};

defineOptions({ name: 'KnowledgeTree' });

const props = withDefaults(
  defineProps<{
    defaultCollapsed?: boolean;
    mode?: 'display' | 'manage' | 'select';
    nodes: KnowledgeTreeNode[];
  }>(),
  { mode: 'select', defaultCollapsed: true },
);

const emit = defineEmits<{
  (e: 'select', node: KnowledgeTreeNode): void;
  (e: 'add', node: KnowledgeTreeNode): void;
  (e: 'remove', node: KnowledgeTreeNode): void;
  (e: 'toggle', node: KnowledgeTreeNode, open: boolean): void;
  (e: 'clickItem', node: KnowledgeTreeNode): void;
}>();

defineSlots<{
  actions(props: {
    mode: 'display' | 'manage' | 'select';
    node: KnowledgeTreeNode;
  }): any;
  icon(props: { node: KnowledgeTreeNode }): any;
  subtitle(props: { node: KnowledgeTreeNode }): any;
}>();

const openMap = reactive<Record<IdType, boolean>>({});

watchEffect(() => {
  const stack: KnowledgeTreeNode[] = [...props.nodes];
  while (stack.length > 0) {
    const n = stack.pop()!;
    if (openMap[n.id] === undefined) {
      openMap[n.id] = !props.defaultCollapsed;
    }
    if (n.children?.length) {
      stack.push(...n.children);
    }
  }
});

function toggle(node: KnowledgeTreeNode): void {
  const next = !openMap[node.id];
  openMap[node.id] = next;
  emit('toggle', node, next);
  emit('clickItem', node);
}

function onSelect(node: KnowledgeTreeNode): void {
  emit('select', node);
}

function onAdd(node: KnowledgeTreeNode): void {
  emit('add', node);
}

function onRemove(node: KnowledgeTreeNode): void {
  emit('remove', node);
}

function onClickItem(node: KnowledgeTreeNode): void {
  emit('clickItem', node);
}

function handleToggle(node: KnowledgeTreeNode, open: boolean): void {
  emit('toggle', node, open);
}
</script>

<template>
  <ul class="space-y-3">
    <li v-for="n in props.nodes" :key="n.id">
      <div
        class="flex items-center justify-between rounded-[12px] border border-gray-100 bg-[#ffffff] p-4 shadow-sm transition-all active:scale-[0.99]"
        @click.stop="toggle(n)"
      >
        <div class="flex flex-1 items-center gap-3 overflow-hidden">
          <slot name="icon" :node="n">
            <VbenIcon
              icon="mdi:folder"
              class="shrink-0 text-[24px] text-[#fbbf24]"
            />
          </slot>
          <div class="flex-1 overflow-hidden">
            <div class="truncate text-[15px] font-[500] text-[#1f2937]">
              {{ n.title }}
            </div>
            <slot name="subtitle" :node="n">
              <div class="text-[12px] text-[#9ca3af]">
                {{ n.children?.length || 0 }} 子项
              </div>
            </slot>
          </div>
        </div>

        <div class="ml-2 flex shrink-0 items-center gap-3">
          <slot name="actions" :node="n" :mode="props.mode">
            <template v-if="props.mode === 'manage'">
              <button
                class="flex h-8 w-8 items-center justify-center rounded-full text-[#9ca3af] hover:bg-gray-50 active:scale-90"
                @click.stop="onAdd(n)"
              >
                <VbenIcon icon="mdi:plus" class="text-[20px]" />
              </button>
              <button
                class="flex h-8 w-8 items-center justify-center rounded-full text-[#9ca3af] hover:bg-gray-50 active:scale-90"
                @click.stop="onRemove(n)"
              >
                <VbenIcon icon="mdi:trash-can-outline" class="text-[18px]" />
              </button>
            </template>
            <template v-else-if="props.mode === 'select'">
              <button
                class="flex h-8 w-8 items-center justify-center rounded-full text-[#9ca3af] transition-transform duration-200"
                :class="openMap[n.id] ? 'rotate-90' : ''"
              >
                <VbenIcon icon="mdi:chevron-right" class="text-[20px]" />
              </button>
            </template>
          </slot>
        </div>
      </div>

      <div
        v-if="n.children?.length && openMap[n.id]"
        class="ml-4 mt-3 border-l-2 border-gray-100 pl-3"
      >
        <KnowledgeTree
          :nodes="n.children"
          :mode="props.mode"
          :default-collapsed="props.defaultCollapsed"
          @select="onSelect"
          @add="onAdd"
          @remove="onRemove"
          @toggle="handleToggle"
          @click-item="onClickItem"
        >
          <template #icon="{ node }">
            <slot name="icon" :node="node"></slot>
          </template>
          <template #subtitle="{ node }">
            <slot name="subtitle" :node="node"></slot>
          </template>
          <template #actions="{ node, mode }">
            <slot name="actions" :node="node" :mode="mode"></slot>
          </template>
        </KnowledgeTree>
      </div>
    </li>
  </ul>
</template>
