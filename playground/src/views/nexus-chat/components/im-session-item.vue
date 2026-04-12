<script lang="tsx" setup>
import { computed } from 'vue';

import { IconifyIcon } from '@vben/icons';

import { VbenContextMenu } from '@vben-core/shadcn-ui';

import { useImConversationStore } from '#/store/im-conversation';

/**
 * 会话列表项组件：
 * 负责展示单条会话摘要，并通过右键菜单暴露会话操作。
 */
interface SessionItem {
  avatar?: string;
  id: string;
  initial?: string;
  name: string;
  online?: boolean;
  preview: string;
  time: string;
  unreadCount: number;
}

const props = defineProps<{
  active: boolean;
  delayClass?: string;
  item: SessionItem;
}>();

const emit = defineEmits<{
  select: [sessionId: string];
}>();

const conversationStore = useImConversationStore();

// 根据是否激活生成差异化视觉样式
const itemClasses = computed(() => {
  return [
    props.active
      ? 'border border-white/5 bg-white/10'
      : 'group hover:bg-white/5',
    props.delayClass || '',
  ];
});

// 触发父组件选中会话
async function openSession() {
  emit('select', props.item.id);
}

// 标记当前会话已读
async function markRead() {
  await conversationStore.markSessionRead(props.item.id);
}

// 清空当前会话消息
async function clearMessages() {
  await conversationStore.clearSessionMessages(props.item.id);
}

// 删除当前会话
async function removeSession() {
  await conversationStore.removeSession(props.item.id);
}

// 会话右键菜单项定义
function menus() {
  return [
    {
      key: 'open',
      text: '打开会话',
      icon: <IconifyIcon icon="ion:chatbubble-outline" />,
      handler: () => {
        void openSession();
      },
    },
    {
      key: 'read',
      text: '标记已读',
      icon: <IconifyIcon icon="ion:checkmark-circle-outline" />,
      handler: () => {
        void markRead();
      },
    },
    {
      key: 'clear',
      text: '清空消息',
      icon: <IconifyIcon icon="lucide:trash" />,
      handler: () => {
        void clearMessages();
      },
    },
    {
      key: 'remove',
      text: '删除会话',
      icon: <IconifyIcon icon="lucide:delete" />,
      handler: () => {
        void removeSession();
      },
    },
  ];
}
</script>

<template>
  <VbenContextMenu :menus="menus">
    <div
      class="animate-fade-in flex cursor-pointer items-center gap-4 rounded-2xl border border-transparent p-3 transition-all"
      :class="itemClasses"
      @click="emit('select', item.id)"
    >
      <div class="relative">
        <img
          v-if="item.avatar"
          :src="item.avatar"
          :alt="item.name"
          class="size-12 rounded-full object-cover p-0.5 transition-all"
          :class="[
            active
              ? 'ring-2 ring-rose-500/50'
              : 'ring-white/20 group-hover:ring-2',
          ]"
        />
        <div
          v-else
          class="flex size-12 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 p-0.5 text-lg font-bold text-white shadow-lg ring-white/20 transition-all group-hover:ring-2"
        >
          {{ item.initial }}
        </div>
        <div
          v-if="item.online"
          class="absolute bottom-0 right-0 size-3 rounded-full border-2 border-[#111827] bg-emerald-500"
        ></div>
      </div>
      <div class="min-w-0 flex-1">
        <div class="mb-1 flex items-baseline justify-between">
          <h3
            class="truncate text-sm font-semibold transition-colors"
            :class="[
              active ? 'text-white' : 'text-gray-300 group-hover:text-white',
            ]"
          >
            {{ item.name }}
          </h3>
          <span
            class="text-xs"
            :class="[active ? 'font-medium text-rose-400' : 'text-gray-500']"
          >
            {{ item.time }}
          </span>
        </div>
        <p
          class="truncate text-xs transition-colors"
          :class="[
            active
              ? 'text-gray-300'
              : 'text-gray-500 group-hover:text-gray-400',
          ]"
        >
          {{ item.preview }}
        </p>
      </div>
      <div
        v-if="item.unreadCount > 0"
        class="size-2 shrink-0 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)]"
      ></div>
    </div>
  </VbenContextMenu>
</template>
