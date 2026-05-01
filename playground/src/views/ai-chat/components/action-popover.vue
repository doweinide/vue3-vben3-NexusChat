<script lang="ts" setup>
import { computed } from 'vue';

import { IconifyIcon } from '@vben/icons';

type ActionItem = {
  danger?: boolean;
  icon?: string;
  key: string;
  label: string;
};

const props = defineProps<{
  actions: ActionItem[];
  open: boolean;
  x: number;
  y: number;
}>();

const emit = defineEmits<{
  close: [];
  select: [string];
}>();

const panelStyle = computed(() => ({
  left: `${props.x}px`,
  top: `${props.y}px`,
}));

function handleSelect(actionKey: string) {
  emit('select', actionKey);
}
</script>

<template>
  <Teleport to="body">
    <Transition name="chat-action-popover">
      <div
        v-if="open"
        class="fixed inset-0 z-[1200]"
        @mousedown.self="emit('close')"
      >
        <div
          class="absolute min-w-[220px] rounded-2xl border border-slate-200 bg-white p-2 shadow-xl"
          :style="panelStyle"
          @mousedown.stop
          @click.stop
        >
          <button
            v-for="action in actions"
            :key="action.key"
            class="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm transition hover:bg-slate-100"
            :class="action.danger ? 'text-rose-500' : 'text-slate-800'"
            @click="handleSelect(action.key)"
          >
            <IconifyIcon
              v-if="action.icon"
              :icon="action.icon"
              class="h-4 w-4"
            />
            <span>{{ action.label }}</span>
          </button>
          <slot></slot>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.chat-action-popover-enter-active,
.chat-action-popover-leave-active {
  transition: all 0.18s ease;
}

.chat-action-popover-enter-from,
.chat-action-popover-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(0.97);
}
</style>
