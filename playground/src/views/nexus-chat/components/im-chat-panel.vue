<script lang="ts" setup>
import {
  computed,
  nextTick,
  onBeforeUnmount,
  proxyRefs,
  ref,
  watch,
} from 'vue';

import { IconifyIcon } from '@vben/icons';

import { message } from 'ant-design-vue';
import { storeToRefs } from 'pinia';

import { useImConversationStore } from '#/store/im-conversation';
import { useImSocialStore } from '#/store/im-social';
import { useImUiStore } from '#/store/im-ui';

import ImMessageBubble from './im-message-bubble.vue';
import ImUserAvatar from './im-user-avatar.vue';

/**
 * 聊天主面板组件：
 * 负责消息展示、消息发送、输入状态上报、群成员管理与头部操作菜单。
 */
const conversationStore = useImConversationStore();
const socialStore = useImSocialStore();
const uiStore = useImUiStore();
const conversationRefs = storeToRefs(conversationStore);
const socialRefs = storeToRefs(socialStore);
const uiRefs = storeToRefs(uiStore);

// 头部状态优先展示“正在输入”，否则展示在线状态
const headerStatusText = computed(() => {
  if (conversationRefs.typingHint.value) {
    return conversationRefs.typingHint.value;
  }
  if (!conversationRefs.activeSession.value) {
    return 'No Session';
  }
  return conversationRefs.isActiveSessionOnline.value ? 'Online' : 'Offline';
});
const groupNameDraft = ref('');
const selectedInviteFriendIds = ref<string[]>([]);
const addMembersSubmitting = ref(false);

// 会话切换时重置群管理草稿态，避免跨会话串数据
watch(
  () => conversationRefs.activeSession.value?.id,
  () => {
    groupNameDraft.value = conversationRefs.activeSession.value?.name || '';
    selectedInviteFriendIds.value = [];
  },
  { immediate: true },
);

// 过滤可邀请好友：排除已在群内成员与自己
const addableFriends = computed(() => {
  const currentMemberIds = new Set(
    conversationRefs.currentGroupMembers.value.map((item) => item.userId),
  );
  currentMemberIds.add(conversationRefs.currentUserId.value);
  return socialRefs.friends.value.filter(
    (friend) => !currentMemberIds.has(friend.friendId),
  );
});

// 发送文本消息并清空输入框
async function sendMessage() {
  const sent = await conversationStore.sendMessage(uiRefs.inputValue.value);
  if (sent) {
    uiStore.clearInputValue();
  }
}

// 发送附件并关闭菜单
async function sendAttachment() {
  const sent = await conversationStore.sendAttachment();
  if (sent) {
    uiStore.closeMenus();
  }
}

async function clearCurrentMessages() {
  await conversationStore.clearCurrentMessages();
  uiStore.clearHeaderMenu();
}

async function markCurrentRead() {
  if (!conversationRefs.activeSessionId.value) {
    return;
  }
  await conversationStore.markSessionRead(
    conversationRefs.activeSessionId.value,
  );
  uiStore.clearHeaderMenu();
}

async function removeCurrentChat() {
  await conversationStore.removeCurrentChat();
  uiStore.clearHeaderMenu();
  uiStore.closeGroupMembersPanel();
}

// 群成员角色文案映射
function getRoleLabel(role?: number) {
  if (role === 1) {
    return '群主';
  }
  if (role === 2) {
    return '管理员';
  }
  return '成员';
}

// 群聊场景打开成员面板，单聊场景打开头部菜单
async function onMemberButtonClick() {
  if (conversationRefs.isActiveGroup.value) {
    if (socialRefs.friends.value.length === 0) {
      await socialStore.loadFriends();
    }
    uiStore.toggleGroupMembersPanel();
    return;
  }
  uiStore.toggleHeaderMenu();
}

// 保存群名称
async function saveGroupName() {
  const sessionId = conversationRefs.activeSessionId.value;
  if (!sessionId) {
    return;
  }
  const nextName = groupNameDraft.value.trim();
  if (!nextName) {
    message.warning('群名称不能为空');
    return;
  }
  await conversationStore.updateGroupName(sessionId, nextName);
  message.success('群名称已更新');
}

// 邀请新成员入群
async function addGroupMembers() {
  const sessionId = conversationRefs.activeSessionId.value;
  if (!sessionId) {
    return;
  }
  if (selectedInviteFriendIds.value.length === 0) {
    message.warning('请选择要邀请的好友');
    return;
  }
  addMembersSubmitting.value = true;
  try {
    await conversationStore.addGroupMembers(
      sessionId,
      selectedInviteFriendIds.value,
    );
    selectedInviteFriendIds.value = [];
    message.success('已邀请成员入群');
  } finally {
    addMembersSubmitting.value = false;
  }
}

// 聚合模板所需状态，减少模板内多源 store 访问
const imStore = proxyRefs({
  activeSession: conversationRefs.activeSession,
  activeSessionDisplayAvatar: conversationRefs.activeSessionDisplayAvatar,
  activeSessionDisplayName: conversationRefs.activeSessionDisplayName,
  appendEmoji: uiStore.appendEmoji,
  clearCurrentMessages,
  closeGroupMembersPanel: uiStore.closeGroupMembersPanel,
  currentMessages: conversationRefs.currentMessages,
  currentGroupMembers: conversationRefs.currentGroupMembers,
  getRoleLabel,
  headerStatusText,
  inputValue: uiRefs.inputValue,
  isActiveGroup: conversationRefs.isActiveGroup,
  isActiveSessionOnline: conversationRefs.isActiveSessionOnline,
  markCurrentRead,
  onMemberButtonClick,
  removeCurrentChat,
  saveGroupName,
  addableFriends,
  addGroupMembers,
  addMembersSubmitting,
  sendAttachment,
  sendMessage,
  typingHint: conversationRefs.typingHint,
  showGroupMembersPanel: uiRefs.showGroupMembersPanel,
  showEmojiPicker: uiRefs.showEmojiPicker,
  showHeaderMenu: uiRefs.showHeaderMenu,
  toggleGroupMembersPanel: uiStore.toggleGroupMembersPanel,
  toggleEmojiPicker: uiStore.toggleEmojiPicker,
  toggleHeaderMenu: uiStore.toggleHeaderMenu,
  toggleSidebar: uiStore.toggleSidebar,
});

// 输入状态上报节流 + 停止输入延迟上报控制
const textareaRef = ref<HTMLTextAreaElement>();
const messageContainerRef = ref<HTMLDivElement>();
const autoScrollThreshold = 48;
const isPinnedToBottom = ref(true);
let stopTypingTimer: null | ReturnType<typeof setTimeout> = null;
let lastTypingNotifyTs = 0;

// 2.5 秒未继续输入则自动上报“停止输入”
function scheduleStopTyping() {
  if (stopTypingTimer) {
    clearTimeout(stopTypingTimer);
  }
  stopTypingTimer = setTimeout(() => {
    void conversationStore.notifyTyping(false);
  }, 2500);
}

// 根据输入内容与节流窗口决定是否上报 typing
function reportTypingIfNeeded() {
  if (!conversationRefs.activeSessionId.value) {
    return;
  }
  const content = uiRefs.inputValue.value.trim();
  if (!content) {
    void conversationStore.notifyTyping(false);
    if (stopTypingTimer) {
      clearTimeout(stopTypingTimer);
      stopTypingTimer = null;
    }
    return;
  }
  const now = Date.now();
  if (now - lastTypingNotifyTs > 1200) {
    lastTypingNotifyTs = now;
    void conversationStore.notifyTyping(true);
  }
  scheduleStopTyping();
}

// 文本域自适应高度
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

// 判断用户是否仍停留在消息底部附近，用于自动滚动决策
function updatePinnedState() {
  const container = messageContainerRef.value;
  if (!container) {
    return;
  }
  const distanceToBottom =
    container.scrollHeight - container.scrollTop - container.clientHeight;
  isPinnedToBottom.value = distanceToBottom <= autoScrollThreshold;
}

// 滚动到底部并更新“贴底”标记
async function scrollToBottom(behavior: ScrollBehavior = 'auto') {
  await nextTick();
  const container = messageContainerRef.value;
  if (!container) {
    return;
  }
  container.scrollTo({
    behavior,
    top: container.scrollHeight,
  });
  isPinnedToBottom.value = true;
}

// 发送时确保停止输入状态已上报，并重置输入框尺寸
async function onSendMessage() {
  if (stopTypingTimer) {
    clearTimeout(stopTypingTimer);
    stopTypingTimer = null;
  }
  await conversationStore.notifyTyping(false);
  await imStore.sendMessage();
  resizeInput();
  await scrollToBottom('auto');
}

async function onSendAttachment() {
  await imStore.sendAttachment();
  await scrollToBottom('auto');
}

function onInput() {
  resizeInput();
  reportTypingIfNeeded();
}

function onInputKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    void onSendMessage();
  }
}

// 会话切换时重置输入态并回到底部
watch(
  () => imStore.activeSession?.id,
  async () => {
    if (stopTypingTimer) {
      clearTimeout(stopTypingTimer);
      stopTypingTimer = null;
    }
    lastTypingNotifyTs = 0;
    await scrollToBottom('auto');
  },
  { immediate: true },
);

// 新消息到达时仅在“当前贴底”场景执行自动滚动
watch(
  () => imStore.currentMessages.length,
  async () => {
    if (isPinnedToBottom.value) {
      await scrollToBottom('auto');
    }
  },
);

onBeforeUnmount(() => {
  if (stopTypingTimer) {
    clearTimeout(stopTypingTimer);
  }
  void conversationStore.notifyTyping(false);
});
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
          <ImUserAvatar
            :avatar="imStore.activeSessionDisplayAvatar"
            :name="imStore.activeSessionDisplayName"
            :alt="imStore.activeSessionDisplayName || 'Chat'"
            wrapper-class="size-10 overflow-hidden rounded-full ring-1 ring-white/10"
            fallback-class="flex size-full items-center justify-center bg-white/10 text-xs font-semibold text-gray-200"
          />
          <div
            class="absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-[#111827]"
            :class="[
              imStore.isActiveSessionOnline ? 'bg-emerald-500' : 'bg-amber-400',
            ]"
          ></div>
        </div>
        <div>
          <h2 class="font-display text-lg font-bold leading-tight text-white">
            {{ imStore.activeSessionDisplayName || 'No Chat Selected' }}
          </h2>
          <p
            class="mt-0.5 text-xs font-medium tracking-wide"
            :class="[
              imStore.typingHint
                ? 'text-violet-300'
                : imStore.isActiveSessionOnline
                  ? 'text-emerald-400'
                  : 'text-gray-400',
            ]"
          >
            {{ imStore.headerStatusText }}
          </p>
        </div>
      </div>
      <div class="flex items-center gap-2 sm:gap-4">
        <div
          v-if="imStore.typingHint"
          class="hidden items-center gap-1.5 rounded-full border border-violet-400/30 bg-violet-500/10 px-2.5 py-1 text-[11px] text-violet-300 sm:flex"
        >
          <span
            class="size-1.5 animate-pulse rounded-full bg-violet-300 shadow-[0_0_6px_rgba(196,181,253,0.9)]"
          ></span>
          <span>{{ imStore.typingHint }}</span>
        </div>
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
          @click.stop="imStore.onMemberButtonClick()"
        >
          <IconifyIcon
            :icon="
              imStore.isActiveGroup ? 'lucide:users' : 'lucide:more-vertical'
            "
            class="size-4"
          />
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
    <aside
      v-if="imStore.showGroupMembersPanel && imStore.isActiveGroup"
      class="absolute right-4 top-24 z-40 hidden w-72 rounded-2xl border border-white/10 bg-[#0b1220]/95 p-3 backdrop-blur-md sm:block"
    >
      <div class="mb-2 flex items-center justify-between">
        <div class="text-sm font-semibold text-white">群成员管理</div>
        <button
          class="rounded-lg p-1.5 text-gray-400 transition hover:bg-white/10 hover:text-white"
          @click="imStore.closeGroupMembersPanel()"
        >
          <IconifyIcon icon="lucide:x" class="size-4" />
        </button>
      </div>
      <div class="mb-3">
        <div class="mb-1 text-[11px] text-gray-400">群名称</div>
        <div class="flex gap-2">
          <input
            v-model="groupNameDraft"
            type="text"
            class="w-full rounded-lg border border-white/10 bg-white/5 px-2 py-1.5 text-xs text-gray-200 outline-none"
          />
          <button
            class="rounded-lg bg-rose-500/20 px-2 py-1.5 text-[11px] text-rose-300 transition hover:bg-rose-500/30"
            @click="imStore.saveGroupName()"
          >
            保存
          </button>
        </div>
      </div>
      <div class="mb-3">
        <div class="mb-1 text-[11px] text-gray-400">邀请成员</div>
        <div
          class="mb-2 max-h-32 space-y-1 overflow-y-auto rounded-lg border border-white/10 bg-white/5 p-2"
        >
          <label
            v-for="friend in imStore.addableFriends"
            :key="friend.id"
            class="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 hover:bg-white/5"
          >
            <input
              v-model="selectedInviteFriendIds"
              type="checkbox"
              :value="friend.friendId"
              class="size-3.5 rounded border-white/20 bg-white/5 text-rose-500"
            />
            <span class="truncate text-[11px] text-gray-200">
              {{ friend.remark || friend.name }}
            </span>
          </label>
          <div
            v-if="imStore.addableFriends.length === 0"
            class="text-[11px] text-gray-500"
          >
            暂无可邀请好友
          </div>
        </div>
        <button
          class="w-full rounded-lg bg-violet-500/20 px-2 py-1.5 text-[11px] text-violet-300 transition hover:bg-violet-500/30 disabled:cursor-not-allowed disabled:opacity-60"
          :disabled="imStore.addMembersSubmitting"
          @click="imStore.addGroupMembers()"
        >
          邀请加入群聊
        </button>
      </div>
      <div class="max-h-60 space-y-1 overflow-y-auto">
        <div
          v-for="member in imStore.currentGroupMembers"
          :key="member.id"
          class="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-white/5"
        >
          <ImUserAvatar
            :avatar="member.avatar"
            :name="member.username"
            :alt="member.username"
            wrapper-class="size-7 overflow-hidden rounded-full"
            fallback-class="flex size-full items-center justify-center bg-white/10 text-[10px] font-semibold text-gray-200"
          />
          <div class="min-w-0 flex-1">
            <div class="truncate text-xs text-gray-200">
              {{ member.username }}
            </div>
            <div class="text-[10px] text-gray-500">
              {{ imStore.getRoleLabel(member.role) }}
            </div>
          </div>
        </div>
      </div>
    </aside>

    <div
      ref="messageContainerRef"
      class="flex-1 space-y-6 overflow-y-auto p-4 sm:p-6"
      @scroll.passive="updatePinnedState"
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

      <ImMessageBubble
        v-for="msg in imStore.currentMessages"
        :key="msg.id"
        :msg="msg"
        :show-sender-meta="imStore.isActiveGroup"
      />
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
