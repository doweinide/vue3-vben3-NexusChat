<script lang="ts" setup>
import { nextTick, ref, watch } from 'vue';

import { IconifyIcon } from '@vben/icons';

import { useImStore } from '#/store';

const imStore = useImStore();

const textareaRef = ref<HTMLTextAreaElement>();
const messageContainerRef = ref<HTMLDivElement>();

function resizeInput() {
  const textarea = textareaRef.value;
  if (!textarea) {
    return;
  }
  textarea.style.height = 'auto';
  textarea.style.height = `${textarea.scrollHeight}px`;
  if (!imStore.inputValue) {
    textarea.style.height = 'auto';
  }
}

async function scrollToBottom() {
  await nextTick();
  const container = messageContainerRef.value;
  if (!container) {
    return;
  }
  container.scrollTo({
    behavior: 'smooth',
    top: container.scrollHeight,
  });
}

async function onSendMessage() {
  await imStore.sendMessage();
  resizeInput();
  await scrollToBottom();
}

async function onSendAttachment() {
  await imStore.sendAttachment();
  await scrollToBottom();
}

function onInput() {
  resizeInput();
}

function onInputKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    void onSendMessage();
  }
}

watch(
  () => imStore.currentMessages.length,
  async () => {
    await scrollToBottom();
  },
);
</script>

<template>
  <main
    class="flex flex-1 flex-col bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMiIgY3k9IjIiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wMykiLz48L3N2Zz4=')]"
  >
    <header
      class="z-10 flex h-20 shrink-0 items-center justify-between border-b border-white/5 bg-black/20 px-6 backdrop-blur-md"
    >
      <div class="flex items-center gap-4">
        <button
          class="-ml-2 rounded-full p-2 transition-colors hover:bg-white/10 md:hidden"
          @click.stop="imStore.toggleSidebar()"
        >
          <IconifyIcon icon="lucide:menu" class="size-5 text-gray-300" />
        </button>
        <div class="relative">
          <img
            :src="
              imStore.activeSession?.avatar || 'https://i.pravatar.cc/150?img=1'
            "
            :alt="imStore.activeSession?.name || 'Chat'"
            class="size-10 rounded-full object-cover ring-1 ring-white/10"
          />
          <div
            class="absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-[#111827] bg-emerald-500"
            :class="[
              imStore.activeSession?.online ? 'bg-emerald-500' : 'bg-amber-400',
            ]"
          ></div>
        </div>
        <div>
          <h2 class="font-display text-lg font-bold leading-tight text-white">
            {{ imStore.activeSession?.name || 'No Chat Selected' }}
          </h2>
          <p class="mt-0.5 text-xs font-medium tracking-wide text-emerald-400">
            {{ imStore.headerStatusText }}
          </p>
        </div>
      </div>
      <div class="flex items-center gap-2 sm:gap-4">
        <button
          class="rounded-full bg-white/5 p-2.5 text-rose-400 transition-colors hover:bg-white/10 hover:text-rose-300"
        >
          <IconifyIcon icon="lucide:phone" class="size-4" />
        </button>
        <button
          class="rounded-full bg-white/5 p-2.5 text-violet-400 transition-colors hover:bg-white/10 hover:text-violet-300"
        >
          <IconifyIcon icon="lucide:video" class="size-4" />
        </button>
        <div class="mx-1 hidden h-6 w-px bg-white/10 sm:block"></div>
        <button
          class="hidden rounded-full p-2.5 text-gray-400 transition-colors hover:bg-white/10 hover:text-white sm:block"
          @click.stop="imStore.toggleHeaderMenu()"
        >
          <IconifyIcon icon="lucide:more-vertical" class="size-4" />
        </button>
        <div
          v-if="imStore.showHeaderMenu"
          class="absolute right-5 top-16 z-40 min-w-44 rounded-xl border border-white/10 bg-black/80 p-1.5 text-sm backdrop-blur"
        >
          <button
            class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-gray-200 transition hover:bg-white/10"
            @click="imStore.clearCurrentMessages()"
          >
            <IconifyIcon icon="lucide:trash-2" class="size-4" />
            Clear Messages
          </button>
          <button
            class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-gray-200 transition hover:bg-white/10"
            @click="imStore.markCurrentRead()"
          >
            <IconifyIcon icon="lucide:mail" class="size-4" />
            Mark Read
          </button>
          <button
            class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-gray-200 transition hover:bg-white/10"
            @click="imStore.removeCurrentChat()"
          >
            <IconifyIcon icon="lucide:user-minus" class="size-4" />
            Remove Chat
          </button>
        </div>
      </div>
    </header>

    <div
      ref="messageContainerRef"
      class="flex-1 space-y-6 overflow-y-auto p-4 sm:p-6"
    >
      <div
        v-if="imStore.currentMessages.length === 0"
        class="flex h-full items-center justify-center"
      >
        <div
          class="rounded-2xl border border-white/10 bg-white/5 px-6 py-4 text-sm text-gray-300"
        >
          No messages yet, start the conversation.
        </div>
      </div>
      <div class="animate-fade-in flex items-center justify-center">
        <span
          class="rounded-full border border-white/5 bg-black/40 px-4 py-1.5 text-xs font-medium text-gray-400 backdrop-blur-sm"
        >
          Today
        </span>
      </div>

      <div
        v-for="msg in imStore.currentMessages"
        :key="msg.id"
        class="flex max-w-[90%] gap-4 sm:max-w-[75%]"
        :class="[msg.sender === 'me' ? 'message-out ml-auto' : 'message-in']"
      >
        <img
          v-if="msg.sender === 'other' && msg.avatar"
          :src="msg.avatar"
          alt="Avatar"
          class="mb-1 hidden size-8 self-end rounded-full object-cover ring-1 ring-white/10 sm:block"
        />

        <div
          class="flex flex-col gap-1"
          :class="[msg.sender === 'me' ? 'w-full items-end' : '']"
        >
          <div
            v-if="msg.sender === 'other'"
            class="rounded-3xl rounded-bl-sm border border-white/10 bg-white/10 px-3 py-2 text-gray-100 shadow-sm backdrop-blur-md transition-colors hover:bg-white/15"
          >
            <div
              v-if="msg.image"
              class="group cursor-pointer"
              @click="imStore.openImagePreview(msg.image)"
            >
              <div class="relative overflow-hidden rounded-2xl">
                <img
                  :src="msg.image"
                  alt="Design Preview"
                  class="h-40 w-64 object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  class="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition-opacity group-hover:opacity-100"
                >
                  <IconifyIcon
                    icon="lucide:maximize-2"
                    class="size-6 text-white drop-shadow-lg"
                  />
                </div>
              </div>
              <p class="mt-2 px-2 pb-1 text-sm text-gray-100">
                {{ msg.text }}
              </p>
            </div>
            <p
              v-else
              class="whitespace-pre-wrap break-words text-sm leading-relaxed"
            >
              {{ msg.text }}
            </p>
          </div>

          <div
            v-else
            class="rounded-3xl rounded-br-sm border border-white/10 bg-gradient-to-br from-rose-500 to-violet-600 px-3 py-2 text-white shadow-lg shadow-rose-500/20 transition-shadow hover:shadow-rose-500/30"
          >
            <p class="whitespace-pre-wrap break-words text-sm leading-relaxed">
              {{ msg.text }}
            </p>
          </div>

          <div
            class="flex items-center gap-1.5 text-[10px] font-medium"
            :class="[
              msg.sender === 'me' ? 'mr-2 text-gray-400' : 'ml-2 text-gray-500',
            ]"
          >
            <span>{{ msg.time }}</span>
            <IconifyIcon
              v-if="msg.sender === 'me'"
              :icon="msg.delivered ? 'lucide:check-check' : 'lucide:check'"
              class="size-3.5"
              :class="[msg.delivered ? 'text-rose-400' : 'text-gray-400']"
            />
          </div>
        </div>
      </div>
    </div>

    <div
      class="shrink-0 border-t border-white/5 bg-black/20 p-4 backdrop-blur-md sm:p-6"
    >
      <div
        class="flex items-end gap-2 rounded-3xl border border-white/10 bg-white/5 p-2 pl-4 shadow-inner ring-rose-500/50 transition-all focus-within:bg-white/10 focus-within:ring-2 sm:gap-4"
        @click.stop
      >
        <button
          class="group mb-0.5 shrink-0 p-2 text-gray-400 transition-colors hover:text-white"
          @click="onSendAttachment"
        >
          <IconifyIcon
            icon="lucide:paperclip"
            class="size-5 transition-transform group-hover:scale-110"
          />
        </button>
        <textarea
          ref="textareaRef"
          v-model="imStore.inputValue"
          rows="1"
          placeholder="Type your message..."
          class="nexus-textarea max-h-32 w-full resize-none border-none bg-transparent py-3 text-sm text-gray-100 placeholder-gray-500 outline-none focus:ring-0"
          style="min-height: 44px"
          @input="onInput"
          @keydown="onInputKeydown"
        ></textarea>
        <button
          class="group mb-0.5 hidden shrink-0 p-2 text-gray-400 transition-colors hover:text-white sm:block"
          @click="imStore.toggleEmojiPicker()"
        >
          <IconifyIcon
            icon="lucide:smile"
            class="size-5 transition-transform group-hover:scale-110"
          />
        </button>
        <div
          v-if="imStore.showEmojiPicker"
          class="absolute bottom-20 right-20 z-40 grid grid-cols-5 gap-1 rounded-2xl border border-white/10 bg-black/80 p-2 backdrop-blur"
        >
          <button
            v-for="emoji in [
              '😀',
              '😍',
              '😎',
              '🤝',
              '✨',
              '🔥',
              '🎉',
              '🚀',
              '👍',
              '❤️',
            ]"
            :key="emoji"
            class="flex size-8 items-center justify-center rounded-lg text-base transition hover:bg-white/10"
            @click="imStore.appendEmoji(emoji)"
          >
            {{ emoji }}
          </button>
        </div>
        <button
          class="group shrink-0 rounded-2xl bg-gradient-to-r from-rose-500 to-violet-600 p-3 text-white shadow-lg shadow-rose-500/25 transition-all hover:scale-105 hover:from-rose-400 hover:to-violet-500 active:scale-95"
          @click="onSendMessage"
        >
          <IconifyIcon
            icon="lucide:send"
            class="ml-0.5 size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </button>
      </div>
    </div>
  </main>
</template>
