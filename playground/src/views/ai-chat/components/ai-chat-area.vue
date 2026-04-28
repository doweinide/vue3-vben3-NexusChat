<script lang="ts" setup>
import { nextTick, ref, watch } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { IconifyIcon } from '@vben/icons';

import { useChat } from '../hooks/use-chat';
import ConfigModal from '../modules/config-modal.vue';

const {
  activeTitle,
  activeMessages,
  inputValue,
  isLoading,
  canSend,
  errorText,
  sendMessage,
  stopGenerating,
  sidebarCollapsed,
  toggleSidebar,
  config,
  handleConfigSave,
} = useChat();

const messageContainerRef = ref<HTMLElement>();

const [ConfigModalView, configModalApi] = useVbenModal({
  connectedComponent: ConfigModal,
  destroyOnClose: true,
});

function openConfigModal() {
  configModalApi
    .setData({
      apiKey: config.apiKey,
      endpoint: config.endpoint,
      model: config.model,
      temperature: config.temperature,
    })
    .open();
}

function handleSave(payload: any) {
  handleConfigSave(payload);
}

function handleEnter(event: KeyboardEvent) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    void doSend();
  }
}

async function doSend() {
  await sendMessage(() => {
    scrollToBottom();
  });
}

async function scrollToBottom() {
  await nextTick();
  if (messageContainerRef.value) {
    messageContainerRef.value.scrollTop =
      messageContainerRef.value.scrollHeight;
  }
}

watch(() => activeMessages.value.length, scrollToBottom);
</script>

<template>
  <section class="flex h-full min-w-0 flex-1 flex-col bg-white">
    <ConfigModalView @save="handleSave" />

    <header class="flex h-14 items-center justify-between px-4">
      <div class="flex items-center gap-2">
        <button
          v-if="sidebarCollapsed"
          class="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition hover:bg-black/5"
          @click="toggleSidebar"
        >
          <IconifyIcon icon="lucide:panel-left" class="h-5 w-5" />
        </button>
        <button
          class="flex items-center gap-2 rounded-lg px-3 py-1.5 text-lg font-semibold text-slate-800 transition hover:bg-black/5"
        >
          {{ activeTitle === '新聊天' ? 'ChatGPT' : activeTitle }}
          <IconifyIcon
            icon="lucide:chevron-down"
            class="h-4 w-4 text-slate-400"
          />
        </button>
      </div>

      <div class="flex items-center gap-2">
        <button
          class="flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
        >
          <IconifyIcon icon="lucide:share" class="h-4 w-4" />
          <span>分享</span>
        </button>
        <button
          class="flex h-9 w-9 items-center justify-center rounded-full text-slate-600 transition hover:bg-black/5"
          @click="openConfigModal"
        >
          <IconifyIcon icon="lucide:more-horizontal" class="h-5 w-5" />
        </button>
      </div>
    </header>

    <div
      ref="messageContainerRef"
      class="flex-1 overflow-y-auto px-4 py-6 md:px-12 lg:px-24"
    >
      <div class="mx-auto max-w-3xl space-y-6">
        <article
          v-for="item in activeMessages"
          :key="item.id"
          class="flex gap-4"
          :class="item.role === 'user' ? 'justify-end' : 'justify-start'"
        >
          <div
            v-if="item.role === 'assistant'"
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white"
          >
            <IconifyIcon icon="lucide:bot" class="h-5 w-5" />
          </div>

          <div
            class="max-w-[85%] whitespace-pre-wrap px-4 py-3 text-base leading-7"
            :class="
              item.role === 'user'
                ? 'rounded-2xl bg-[#f4f4f4] text-slate-900'
                : 'text-slate-800'
            "
          >
            {{ item.content }}
          </div>
        </article>
      </div>
    </div>

    <footer class="mx-auto w-full max-w-3xl px-4 pb-6 pt-2">
      <p v-if="errorText" class="mb-2 text-center text-sm text-rose-500">
        {{ errorText }}
      </p>
      <div
        class="relative flex items-end gap-2 rounded-[24px] border border-slate-200 bg-[#f4f4f4] px-3 py-3 shadow-sm transition-colors focus-within:border-slate-300 focus-within:bg-white"
      >
        <button
          class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-black/5"
        >
          <IconifyIcon icon="lucide:plus" class="h-5 w-5" />
        </button>

        <textarea
          v-model="inputValue"
          class="max-h-[200px] min-h-[24px] w-full resize-none bg-transparent px-2 py-1 text-base outline-none placeholder:text-slate-400"
          placeholder="有问题，尽管问"
          rows="1"
          @keydown="handleEnter"
        ></textarea>

        <div class="flex shrink-0 items-center gap-1">
          <button
            v-if="!canSend && !isLoading"
            class="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition hover:bg-black/5"
          >
            <IconifyIcon icon="lucide:mic" class="h-5 w-5" />
          </button>

          <button
            v-if="isLoading"
            class="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-white transition hover:bg-slate-700"
            @click="stopGenerating"
          >
            <IconifyIcon icon="lucide:square" class="h-3 w-3 fill-current" />
          </button>

          <button
            v-else-if="canSend"
            class="flex h-8 w-8 items-center justify-center rounded-full bg-black text-white transition hover:bg-slate-800"
            @click="doSend"
          >
            <IconifyIcon icon="lucide:arrow-up" class="h-4 w-4" />
          </button>
        </div>
      </div>

      <div class="mt-3 text-center text-xs text-slate-400">
        ChatGPT 也可以犯错，请核查重要信息。
      </div>
    </footer>
  </section>
</template>

<style scoped>
textarea {
  scrollbar-width: none;
}

textarea::-webkit-scrollbar {
  display: none;
}
</style>
