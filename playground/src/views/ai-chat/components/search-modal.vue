<script lang="ts" setup>
import { computed, nextTick, onUnmounted, ref, watch } from 'vue';

import { IconifyIcon } from '@vben/icons';

import { Modal } from 'ant-design-vue';

import { useChat } from '../hooks/use-chat';

const {
  isSearchOpen,
  closeSearch,
  conversations,
  selectConversation,
  createConversation,
} = useChat();

const searchQuery = ref('');
const inputRef = ref<HTMLInputElement | null>(null);
const modalWidth = ref(640);

function syncModalWidth() {
  modalWidth.value = Math.min(640, Math.max(320, window.innerWidth - 24));
}

watch(isSearchOpen, async (val) => {
  if (val) {
    syncModalWidth();
    searchQuery.value = '';
    await nextTick();
    // Use a small delay to ensure modal is rendered and input is focusable
    setTimeout(() => {
      inputRef.value?.focus();
    }, 100);
  }
});

const filteredConversations = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();
  if (!query) return conversations.value;
  return conversations.value.filter((c) =>
    c.title.toLowerCase().includes(query),
  );
});

const recent7Days = computed(() => {
  return filteredConversations.value.filter((c) => c.category === 'recent');
});

const recent30Days = computed(() => {
  return filteredConversations.value.filter((c) => c.category === 'project');
});

function handleSelect(id: string) {
  selectConversation(id);
  closeSearch();
}

function handleCreate() {
  createConversation();
  closeSearch();
}

watch(isSearchOpen, (val) => {
  if (val) {
    window.addEventListener('resize', syncModalWidth);
    return;
  }
  window.removeEventListener('resize', syncModalWidth);
});

onUnmounted(() => {
  window.removeEventListener('resize', syncModalWidth);
});
</script>

<template>
  <Modal
    :open="isSearchOpen"
    :footer="null"
    :closable="false"
    :width="modalWidth"
    :body-style="{ padding: 0 }"
    @cancel="closeSearch"
    wrap-class-name="chat-search-modal"
  >
    <div
      class="flex h-[65vh] max-h-[650px] flex-col overflow-hidden rounded-xl bg-white"
    >
      <!-- Header / Search Input -->
      <div
        class="flex shrink-0 items-center border-b border-slate-200 px-5 py-4"
      >
        <input
          ref="inputRef"
          v-model="searchQuery"
          type="text"
          placeholder="搜索聊天..."
          class="flex-1 bg-transparent text-[15px] text-slate-800 outline-none placeholder:text-slate-400"
        />
        <button
          @click="closeSearch"
          class="ml-2 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
        >
          <IconifyIcon icon="lucide:x" class="h-5 w-5" />
        </button>
      </div>

      <!-- List -->
      <div class="custom-scrollbar flex-1 overflow-y-auto p-3">
        <button
          @click="handleCreate"
          class="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition hover:bg-slate-100"
        >
          <IconifyIcon icon="lucide:edit" class="h-5 w-5 text-slate-800" />
          <span class="text-[15px] font-medium text-slate-800">新聊天</span>
        </button>

        <div class="mt-6" v-if="recent7Days.length > 0">
          <div class="mb-2 px-3 text-xs font-medium text-slate-400">
            前 7 天
          </div>
          <button
            v-for="item in recent7Days"
            :key="item.id"
            @click="handleSelect(item.id)"
            class="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition hover:bg-slate-100"
          >
            <IconifyIcon
              icon="lucide:message-circle"
              class="h-5 w-5 text-slate-800"
            />
            <span class="truncate text-[15px] text-slate-800">{{
              item.title
            }}</span>
          </button>
        </div>

        <div class="mt-6" v-if="recent30Days.length > 0">
          <div class="mb-2 px-3 text-xs font-medium text-slate-400">
            前 30 天
          </div>
          <button
            v-for="item in recent30Days"
            :key="item.id"
            @click="handleSelect(item.id)"
            class="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition hover:bg-slate-100"
          >
            <IconifyIcon
              icon="lucide:message-circle"
              class="h-5 w-5 text-slate-800"
            />
            <span class="truncate text-[15px] text-slate-800">{{
              item.title
            }}</span>
          </button>
        </div>

        <div
          v-if="
            recent7Days.length === 0 && recent30Days.length === 0 && searchQuery
          "
          class="py-10 text-center text-slate-500"
        >
          没有找到匹配的聊天
        </div>
      </div>
    </div>
  </Modal>
</template>

<style>
.chat-search-modal .ant-modal-content {
  padding: 0 !important;
  overflow: hidden;
  border-radius: 12px !important;
  box-shadow:
    0 20px 25px -5px rgb(0 0 0 / 10%),
    0 8px 10px -6px rgb(0 0 0 / 10%);
}

.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #e2e8f0;
  border-radius: 10px;
}
</style>
