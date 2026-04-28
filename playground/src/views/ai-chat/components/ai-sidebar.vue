<script lang="ts" setup>
import { IconifyIcon } from '@vben/icons';

import { useChat } from '../hooks/use-chat';

const {
  sidebarCollapsed,
  toggleSidebar,
  createConversation,
  projectConversations,
  recentConversations,
  activeConversationId,
  selectConversation,
  openSearch,
} = useChat();
</script>

<template>
  <aside
    class="flex shrink-0 flex-col bg-[#f9f9f9] transition-all duration-300"
    :class="
      sidebarCollapsed
        ? 'w-0 overflow-hidden opacity-0'
        : 'w-[260px] opacity-100'
    "
  >
    <div class="flex h-14 items-center justify-between px-3">
      <div
        class="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 transition hover:bg-black/5"
      >
        <div
          class="flex h-7 w-7 items-center justify-center rounded-full bg-black text-white"
        >
          <IconifyIcon icon="lucide:bot" class="h-4 w-4" />
        </div>
        <span class="text-sm font-medium text-slate-800">ChatGPT</span>
        <IconifyIcon
          icon="lucide:chevron-down"
          class="h-3 w-3 text-slate-400"
        />
      </div>
      <button
        class="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition hover:bg-black/5"
        @click="toggleSidebar"
      >
        <IconifyIcon icon="lucide:panel-left-close" class="h-5 w-5" />
      </button>
    </div>

    <div class="space-y-1 px-3 py-2">
      <button
        class="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-700 transition hover:bg-black/5"
        @click="createConversation"
      >
        <IconifyIcon icon="lucide:edit" class="h-4 w-4" />
        <span class="font-medium">新聊天</span>
      </button>
      <button
        class="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-700 transition hover:bg-black/5"
        @click="openSearch"
      >
        <IconifyIcon icon="lucide:search" class="h-4 w-4" />
        <span>搜索聊天</span>
      </button>
      <button
        class="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-700 transition hover:bg-black/5"
      >
        <IconifyIcon icon="lucide:layout-grid" class="h-4 w-4" />
        <span>Codex</span>
      </button>
    </div>

    <div class="flex-1 overflow-y-auto px-3 pb-4">
      <div class="mt-4">
        <h3 class="mb-1 px-3 text-xs font-semibold text-slate-500">项目</h3>
        <button
          v-for="item in projectConversations"
          :key="item.id"
          class="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm transition"
          :class="
            item.id === activeConversationId
              ? 'bg-black/5 text-slate-900'
              : 'text-slate-700 hover:bg-black/5'
          "
          @click="selectConversation(item.id)"
        >
          <IconifyIcon
            icon="lucide:folder"
            class="h-4 w-4 shrink-0 opacity-70"
          />
          <span class="truncate">{{ item.title }}</span>
        </button>
      </div>

      <div class="mt-6">
        <h3 class="mb-1 px-3 text-xs font-semibold text-slate-500">最近</h3>
        <button
          v-for="item in recentConversations"
          :key="item.id"
          class="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm transition"
          :class="
            item.id === activeConversationId
              ? 'bg-black/5 font-medium text-slate-900'
              : 'text-slate-700 hover:bg-black/5'
          "
          @click="selectConversation(item.id)"
        >
          <span class="truncate">{{ item.title }}</span>
        </button>
      </div>
    </div>

    <!-- User Profile Area -->
    <div class="border-t border-slate-200/60 p-3">
      <button
        class="flex w-full items-center justify-between rounded-md px-2 py-2 transition hover:bg-black/5"
      >
        <div class="flex items-center gap-2">
          <div
            class="flex h-8 w-8 items-center justify-center rounded-full bg-rose-200 text-sm font-semibold text-rose-800"
          >
            hw
          </div>
          <div class="flex flex-col items-start">
            <span class="text-sm font-medium text-slate-800">hwx sjh</span>
            <span class="text-xs text-slate-500">免费版</span>
          </div>
        </div>
        <span
          class="rounded-full border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-600 shadow-sm"
        >
          升级
        </span>
      </button>
    </div>
  </aside>
</template>
