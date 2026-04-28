<script lang="ts" setup>
import { onMounted, onUnmounted } from 'vue';

import AiChatArea from './components/ai-chat-area.vue';
import AiSidebar from './components/ai-sidebar.vue';
import SearchModal from './components/search-modal.vue';
import { useChat } from './hooks/use-chat';

const { openSearch } = useChat();

function handleGlobalKeyDown(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    openSearch();
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleGlobalKeyDown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleGlobalKeyDown);
});
</script>

<template>
  <div class="flex h-full w-full bg-white font-sans text-slate-900">
    <AiSidebar />
    <AiChatArea />
    <SearchModal />
  </div>
</template>
