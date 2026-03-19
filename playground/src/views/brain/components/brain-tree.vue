<script setup lang="ts">
import type { BrainTreeNode } from '../use-brain-store';

import { IconifyIcon } from '@vben/icons';

defineOptions({ name: 'BrainTree' });

const props = withDefaults(
  defineProps<{
    mode?: 'manage' | 'normal' | 'quiz';
    nodes: BrainTreeNode[];
    selectedId?: null | number;
  }>(),
  {
    mode: 'normal',
    selectedId: null,
  },
);

const emit = defineEmits<{
  select: [BrainTreeNode];
}>();
</script>

<template>
  <ul class="space-y-1.5">
    <li v-for="node in props.nodes" :key="node.id">
      <div
        class="group flex items-center justify-between rounded-md px-2.5 py-2 text-sm transition"
        :class="[
          props.selectedId === node.id
            ? 'bg-primary/10 text-primary'
            : 'text-slate-700 hover:bg-slate-50',
        ]"
        @click="emit('select', node)"
      >
        <span class="flex items-center gap-2.5">
          <IconifyIcon
            class="text-[15px]"
            :icon="
              node.children && node.children.length > 0
                ? 'lucide:folder-closed'
                : 'lucide:file-text'
            "
          />
          <span class="truncate">{{ node.title }}</span>
        </span>
        <span
          v-if="props.mode === 'manage'"
          class="flex items-center gap-2 text-[11px] text-slate-400 opacity-0 transition group-hover:opacity-100"
        >
          <IconifyIcon icon="lucide:plus" />
          <IconifyIcon icon="lucide:trash-2" class="text-red-400" />
        </span>
        <span
          v-else-if="props.mode === 'quiz'"
          class="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-500"
        >
          {{ node.practice ?? 0 }}/{{ node.total ?? 0 }}
        </span>
      </div>
      <div
        v-if="node.children && node.children.length > 0"
        class="ml-3 mt-1.5 border-l border-slate-100 pl-3"
      >
        <BrainTree
          :nodes="node.children"
          :selected-id="props.selectedId"
          :mode="props.mode"
          @select="emit('select', $event)"
        />
      </div>
    </li>
  </ul>
</template>
