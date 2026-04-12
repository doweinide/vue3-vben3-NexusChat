<script lang="ts" setup>
import { onMounted, proxyRefs } from 'vue';

import { IconifyIcon } from '@vben/icons';

import { storeToRefs } from 'pinia';

import { useImConversationStore } from '#/store/im-conversation';
import { useImSocialStore } from '#/store/im-social';
import { useImUiStore } from '#/store/im-ui';

import ImChatPanel from './components/im-chat-panel.vue';
import ImSidebar from './components/im-sidebar.vue';

defineOptions({ name: 'NexusChatPrototype' });

const conversationStore = useImConversationStore();
const socialStore = useImSocialStore();
const uiStore = useImUiStore();
const conversationRefs = storeToRefs(conversationStore);
const uiRefs = storeToRefs(uiStore);

/**
 * 页面初始化流程：
 * 1) 确保当前用户信息可用
 * 2) 建立聊天 WS 连接
 * 3) 并发预加载会话/好友/申请/黑名单
 * 4) 默认选中首个会话并进入聊天面板
 */
async function initialize() {
  await conversationStore.ensureCurrentUserId();
  conversationStore.setupWs();
  await Promise.all([
    conversationStore.fetchSessions(),
    socialStore.loadFriends(),
    socialStore.loadFriendRequests(),
    socialStore.loadBlocklist(),
  ]);
  if (conversationRefs.sessions.value[0]?.id) {
    uiStore.setPanelMode('chats');
    uiStore.hideMobileSidebar();
    uiStore.closeMenus();
    await conversationStore.selectSession(
      conversationRefs.sessions.value[0].id,
    );
  }
}

// 组合页面用到的最小状态与行为，避免模板中直接耦合多个 store
const imStore = proxyRefs({
  closeImagePreview: uiStore.closeImagePreview,
  closeMenus: uiStore.closeMenus,
  initialize,
  previewImage: uiRefs.previewImage,
  showMobileSidebar: uiRefs.showMobileSidebar,
});

onMounted(async () => {
  await imStore.initialize();
});
</script>

<template>
  <div class="nexus-chat-page h-full w-full p-4 font-sans sm:p-8">
    <div
      class="blob left-[-10%] top-[-10%] size-96 rounded-full bg-rose-600"
    ></div>
    <div
      class="blob bottom-[-10%] right-[-10%] size-96 rounded-full bg-violet-600"
      style="animation-delay: -5s"
    ></div>

    <div
      class="glass-panel animate-fade-in relative z-10 flex h-full max-h-[900px] w-full max-w-6xl overflow-hidden rounded-[2.5rem] border border-white/10 shadow-2xl"
      @click="imStore.closeMenus()"
    >
      <div
        v-if="imStore.showMobileSidebar"
        class="absolute inset-0 z-20 bg-black/50 md:hidden"
        @click="imStore.showMobileSidebar = false"
      ></div>

      <ImSidebar />
      <ImChatPanel />
    </div>

    <div
      v-if="imStore.previewImage"
      class="absolute inset-0 z-50 flex items-center justify-center bg-black/75 p-5 backdrop-blur-sm"
      @click="imStore.closeImagePreview()"
    >
      <button
        class="absolute right-6 top-6 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20"
      >
        <IconifyIcon icon="lucide:x" class="size-5" />
      </button>
      <img
        :src="imStore.previewImage"
        alt="Preview"
        class="max-h-[85vh] w-auto max-w-[92vw] rounded-2xl border border-white/10 shadow-2xl"
      />
    </div>
  </div>
</template>

<style scoped>
.nexus-chat-page {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  color: #f9fafb;
  background-color: #030712;
  background-image:
    radial-gradient(at 0% 0%, rgb(244 63 94 / 15%) 0, transparent 50%),
    radial-gradient(at 100% 100%, rgb(139 92 246 / 15%) 0, transparent 50%);
}

.nexus-chat-page ::-webkit-scrollbar {
  width: 6px;
}

.nexus-chat-page ::-webkit-scrollbar-track {
  background: transparent;
}

.nexus-chat-page ::-webkit-scrollbar-thumb {
  background: rgb(255 255 255 / 10%);
  border-radius: 10px;
}

.nexus-chat-page ::-webkit-scrollbar-thumb:hover {
  background: rgb(255 255 255 / 20%);
}

.glass-panel {
  background: linear-gradient(
    145deg,
    rgb(255 255 255 / 4%) 0%,
    rgb(255 255 255 / 1%) 100%
  );
  box-shadow: 0 8px 32px 0 rgb(0 0 0 / 30%);
  backdrop-filter: blur(20px);
}

.glass-inner {
  background: rgb(0 0 0 / 20%);
  backdrop-filter: blur(10px);
}

@keyframes fade-in-up {
  from {
    opacity: 0;
    transform: translateY(10px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in {
  animation: fade-in-up 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.delay-100 {
  animation-delay: 100ms;
}

.delay-200 {
  animation-delay: 200ms;
}

@keyframes message-pop {
  0% {
    opacity: 0;
    transform: scale(0.9) translateY(10px);
  }

  100% {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.message-in {
  transform-origin: left bottom;
  animation: message-pop 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}

.message-out {
  transform-origin: right bottom;
  animation: message-pop 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}

.gradient-text {
  background: linear-gradient(to right, #f43f5e, #8b5cf6);
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

@keyframes float {
  0% {
    transform: translate(0, 0) scale(1);
  }

  100% {
    transform: translate(30px, -50px) scale(1.1);
  }
}

.blob {
  position: absolute;
  z-index: -1;
  opacity: 0.4;
  filter: blur(80px);
  animation: float 10s infinite alternate ease-in-out;
}

.nexus-textarea {
  scrollbar-width: none;
}

.nexus-textarea::-webkit-scrollbar {
  display: none;
}
</style>
