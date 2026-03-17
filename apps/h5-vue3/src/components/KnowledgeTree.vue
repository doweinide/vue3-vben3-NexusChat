<script setup lang="ts">
import { reactive, watchEffect } from 'vue';

import VbenIcon from './VbenIcon.vue';

type IdType = number | string;
export type KnowledgeTreeNode = {
  children?: KnowledgeTreeNode[];
  id: IdType;
  title: string;
  total?: number;
};

defineOptions({ name: 'KnowledgeTree' });

const props = withDefaults(
  defineProps<{
    defaultCollapsed?: boolean;
    mode?: 'manage' | 'select';
    nodes: KnowledgeTreeNode[];
  }>(),
  { mode: 'select', defaultCollapsed: true },
);

const emit = defineEmits<{
  (e: 'select', node: KnowledgeTreeNode): void;
  (e: 'add', node: KnowledgeTreeNode): void;
  (e: 'remove', node: KnowledgeTreeNode): void;
  (e: 'toggle', node: KnowledgeTreeNode, open: boolean): void;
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

function handleToggle(node: KnowledgeTreeNode, open: boolean): void {
  emit('toggle', node, open);
}
</script>

<template>
  <ul class="space-y-2">
    <li v-for="n in props.nodes" :key="n.id" @click.stop="toggle(n)">
      <div
        class="flex items-center justify-between rounded-lg border border-gray-100 bg-white p-3"
      >
        <div class="flex items-center gap-2">
          <VbenIcon
            :icon="
              n.children?.length ? 'mdi:folder-outline' : 'mdi:file-outline'
            "
            class="text-[16px] text-[#f59e0b]"
          />
          <div>
            <div class="text-[12px] text-[#111827]">{{ n.title }}</div>
            <div v-if="n.children?.length" class="text-[10px] text-[#9ca3af]">
              {{ n.children.length }} 子项
            </div>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <slot name="actions" :node="n" :mode="props.mode">
            <template v-if="props.mode === 'manage'">
              <button
                class="flex h-8 w-8 items-center justify-center rounded text-[#6b7280] active:scale-95"
                @click.stop="onAdd(n)"
              >
                <VbenIcon icon="mdi:plus" class="text-[16px]" />
              </button>
              <button
                class="flex h-8 w-8 items-center justify-center rounded text-[#ef4444] active:scale-95"
                @click.stop="onRemove(n)"
              >
                <VbenIcon icon="mdi:trash-can-outline" class="text-[16px]" />
              </button>
            </template>
            <template v-else>
              <button
                v-if="n.children?.length"
                class="flex h-8 w-8 items-center justify-center rounded text-[#9ca3af] active:scale-95"
              >
                <VbenIcon
                  icon="mdi:chevron-right"
                  class="text-[16px]"
                  :class="openMap[n.id] ? 'rotate-90' : ''"
                />
              </button>
              <button
                v-else
                class="flex h-8 w-8 items-center justify-center rounded text-[#1890ff] active:scale-95"
                @click.stop="onSelect(n)"
              >
                <VbenIcon
                  icon="mdi:checkbox-blank-circle-outline"
                  class="text-[12px]"
                />
              </button>
            </template>
          </slot>
        </div>
      </div>

      <div
        v-if="n.children?.length && openMap[n.id]"
        class="ml-4 mt-2 border-l pl-3"
      >
        <KnowledgeTree
          :nodes="n.children"
          :mode="props.mode"
          :default-collapsed="props.defaultCollapsed"
          @select="onSelect"
          @add="onAdd"
          @remove="onRemove"
          @toggle="handleToggle"
        />
      </div>
    </li>
  </ul>
</template>
