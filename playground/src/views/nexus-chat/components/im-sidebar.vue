<script lang="ts" setup>
import type { SidebarMode } from '#/store/im-ui';

import { computed, onBeforeUnmount, proxyRefs, ref, watch } from 'vue';

import { IconifyIcon } from '@vben/icons';

import { message } from 'ant-design-vue';
import { storeToRefs } from 'pinia';

import { useImConversationStore } from '#/store/im-conversation';
import { useImSocialStore } from '#/store/im-social';
import { useImUiStore } from '#/store/im-ui';

import ImSessionItem from './im-session-item.vue';

const conversationStore = useImConversationStore();
const socialStore = useImSocialStore();
const uiStore = useImUiStore();
const conversationRefs = storeToRefs(conversationStore);
const socialRefs = storeToRefs(socialStore);
const uiRefs = storeToRefs(uiStore);
const newGroupName = ref('');
const selectedGroupFriendIds = ref<string[]>([]);

const filteredSessions = computed(() => {
  if (uiRefs.panelMode.value !== 'chats') {
    return [];
  }
  return conversationRefs.sessions.value;
});

const filteredFriends = computed(() => {
  if (uiRefs.panelMode.value !== 'friends') {
    return [];
  }
  const keyword = uiRefs.searchKeyword.value.trim().toLowerCase();
  if (!keyword) {
    return socialRefs.friends.value;
  }
  return socialRefs.friends.value.filter((item) => {
    return (
      item.name.toLowerCase().includes(keyword) ||
      item.username.toLowerCase().includes(keyword) ||
      (item.remark || '').toLowerCase().includes(keyword)
    );
  });
});

const filteredRequests = computed(() => {
  return uiRefs.panelMode.value === 'requests'
    ? socialRefs.friendRequests.value
    : [];
});

const pendingRequests = computed(() => {
  return filteredRequests.value.filter((item) => item.status === 0);
});

const processedRequests = computed(() => {
  return filteredRequests.value.filter((item) => item.status !== 0);
});

const filteredBlocks = computed(() => {
  if (uiRefs.panelMode.value !== 'blocks') {
    return [];
  }
  const keyword = uiRefs.searchKeyword.value.trim().toLowerCase();
  if (!keyword) {
    return socialRefs.blocklist.value;
  }
  return socialRefs.blocklist.value.filter((item) => {
    return (
      item.name.toLowerCase().includes(keyword) ||
      item.username.toLowerCase().includes(keyword)
    );
  });
});

const loadingSidebar = computed(() => {
  return (
    conversationRefs.loadingSessions.value || socialRefs.loadingSocial.value
  );
});

const availableFriends = computed(() => {
  return socialRefs.friends.value;
});

async function switchMode(mode: SidebarMode) {
  uiStore.setPanelMode(mode);
  uiStore.clearSearchKeyword();
  if (mode === 'friends') {
    await socialStore.loadFriends();
    return;
  }
  if (mode === 'requests') {
    await socialStore.loadFriendRequests();
    return;
  }
  if (mode === 'blocks') {
    await socialStore.loadBlocklist();
    return;
  }
  await conversationStore.fetchSessions();
}

async function reloadByMode() {
  if (uiRefs.panelMode.value === 'chats') {
    await conversationStore.fetchSessions(uiRefs.searchKeyword.value);
    return;
  }
  if (uiRefs.panelMode.value === 'friends') {
    await socialStore.loadFriends(uiRefs.searchKeyword.value);
    return;
  }
  if (uiRefs.panelMode.value === 'blocks') {
    await socialStore.loadBlocklist(uiRefs.searchKeyword.value);
    return;
  }
  if (uiRefs.panelMode.value === 'requests') {
    await socialStore.loadFriendRequests();
  }
}

async function selectSession(sessionId: string) {
  uiStore.setPanelMode('chats');
  uiStore.hideMobileSidebar();
  uiStore.closeGroupMembersPanel();
  uiStore.closeMenus();
  await conversationStore.selectSession(sessionId);
}

async function startChatWithFriend(friend: { friendId: string; name: string }) {
  const chatId = await conversationStore.createDirectChat(
    friend.friendId,
    friend.name,
  );
  if (!chatId) {
    message.error('当前登录信息缺失，请重新登录后重试');
    return;
  }
  await switchMode('chats');
  await conversationStore.fetchSessions();
  await selectSession(chatId);
}

async function submitFriendRequest() {
  const toUserId = uiRefs.requestTargetUserId.value.trim();
  if (!toUserId) {
    message.warning('请输入目标用户ID');
    return;
  }
  await socialStore.submitFriendRequest(toUserId, uiRefs.requestMessage.value);
  uiStore.resetRequestForm();
  message.success('申请已发送');
}

async function createAction() {
  if (availableFriends.value.length === 0) {
    await socialStore.loadFriends();
  }
  newGroupName.value = '';
  selectedGroupFriendIds.value = [];
  uiStore.openCreateGroupModal();
}

function closeCreateGroupModal() {
  uiStore.closeCreateGroupModal();
}

async function createGroupChat() {
  const groupName = newGroupName.value.trim();
  if (!groupName) {
    message.warning('请输入群聊名称');
    return;
  }
  const chatId = await conversationStore.createGroupChat(
    groupName,
    selectedGroupFriendIds.value,
  );
  if (!chatId) {
    message.error('创建群聊失败，请稍后重试');
    return;
  }
  closeCreateGroupModal();
  await switchMode('chats');
  await conversationStore.fetchSessions();
  await selectSession(chatId);
}

async function copyCurrentUserId() {
  const userId = conversationRefs.currentUserId.value;
  if (!userId) {
    message.warning('当前用户ID为空');
    return;
  }
  await navigator.clipboard.writeText(userId);
  message.success(`已复制用户ID：${userId}`);
}

function getRequestStatusText(status: number) {
  if (status === 1) {
    return '已同意';
  }
  if (status === 2) {
    return '已拒绝';
  }
  return '待处理';
}

const imStore = proxyRefs({
  activeSessionId: conversationRefs.activeSessionId,
  approveRequest: socialStore.approveRequest,
  blockFriend: socialStore.blockFriend,
  closeCreateGroupModal,
  createAction,
  createGroupChat,
  currentUserAvatar: conversationRefs.currentUserAvatar,
  currentUserId: conversationRefs.currentUserId,
  currentUserName: conversationRefs.currentUserName,
  copyCurrentUserId,
  newGroupName,
  selectedGroupFriendIds,
  availableFriends,
  filteredBlocks,
  filteredFriends,
  filteredRequests,
  pendingRequests,
  processedRequests,
  filteredSessions,
  hasPendingRequests: socialRefs.hasPendingRequests,
  hasUnreadSessions: conversationRefs.hasUnreadSessions,
  loadingSidebar,
  panelMode: uiRefs.panelMode,
  rejectRequest: socialStore.rejectRequest,
  reloadByMode,
  removeFriend: socialStore.removeFriend,
  requestMessage: uiRefs.requestMessage,
  requestTargetUserId: uiRefs.requestTargetUserId,
  searchKeyword: uiRefs.searchKeyword,
  selectSession,
  setStatus: uiStore.setStatus,
  showMobileSidebar: uiRefs.showMobileSidebar,
  showProfileMenu: uiRefs.showProfileMenu,
  showCreateGroupModal: uiRefs.showCreateGroupModal,
  sidebarSearchPlaceholder: uiRefs.sidebarSearchPlaceholder,
  startChatWithFriend,
  statusText: uiRefs.statusText,
  submitFriendRequest,
  switchMode,
  getRequestStatusText,
  toggleProfileMenu: uiStore.toggleProfileMenu,
  unblockUser: socialStore.unblockUser,
});

let searchTimer: null | ReturnType<typeof setTimeout> = null;
const searching = ref(false);

watch(
  () => imStore.searchKeyword,
  () => {
    if (searchTimer) {
      clearTimeout(searchTimer);
    }
    searching.value = true;
    searchTimer = setTimeout(async () => {
      await imStore.reloadByMode();
      searching.value = false;
    }, 250);
  },
);

onBeforeUnmount(() => {
  if (searchTimer) {
    clearTimeout(searchTimer);
  }
});
</script>

<template>
  <aside
    class="glass-inner z-30 w-80 shrink-0 flex-col border-r border-white/5"
    :class="[
      imStore.showMobileSidebar
        ? 'absolute bottom-0 left-0 top-0 flex max-w-[85vw]'
        : 'hidden md:flex',
    ]"
    @click.stop
  >
    <div
      class="flex h-[80px] items-center justify-between border-b border-white/5 px-5"
    >
      <h1 class="font-display text-2xl font-bold tracking-tight">
        Nexus<span class="gradient-text">Chat</span>
      </h1>
      <button
        class="group cursor-pointer rounded-full p-2 transition-colors hover:bg-white/10"
        @click="imStore.createAction()"
      >
        <IconifyIcon
          icon="lucide:edit"
          class="size-5 text-gray-400 transition-colors group-hover:text-white"
        />
      </button>
    </div>

    <div class="grid grid-cols-4 gap-1 p-2">
      <button
        class="relative rounded-xl px-2 py-2 text-xs transition"
        :class="
          imStore.panelMode === 'chats'
            ? 'bg-white/10 text-white'
            : 'text-gray-400 hover:bg-white/5'
        "
        @click="imStore.switchMode('chats')"
      >
        <span
          v-if="imStore.hasUnreadSessions"
          class="absolute left-1.5 top-1.5 size-2 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)]"
        ></span>
        会话
      </button>
      <button
        class="rounded-xl px-2 py-2 text-xs transition"
        :class="
          imStore.panelMode === 'friends'
            ? 'bg-white/10 text-white'
            : 'text-gray-400 hover:bg-white/5'
        "
        @click="imStore.switchMode('friends')"
      >
        好友
      </button>
      <button
        class="relative rounded-xl px-2 py-2 text-xs transition"
        :class="
          imStore.panelMode === 'requests'
            ? 'bg-white/10 text-white'
            : 'text-gray-400 hover:bg-white/5'
        "
        @click="imStore.switchMode('requests')"
      >
        <span
          v-if="imStore.hasPendingRequests"
          class="absolute left-1.5 top-1.5 size-2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]"
        ></span>
        申请
      </button>
      <button
        class="rounded-xl px-2 py-2 text-xs transition"
        :class="
          imStore.panelMode === 'blocks'
            ? 'bg-white/10 text-white'
            : 'text-gray-400 hover:bg-white/5'
        "
        @click="imStore.switchMode('blocks')"
      >
        黑名单
      </button>
    </div>

    <div class="p-4">
      <div class="group relative">
        <IconifyIcon
          icon="lucide:search"
          class="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-gray-500 transition-colors group-focus-within:text-rose-400"
        />
        <input
          v-model="imStore.searchKeyword"
          type="text"
          :placeholder="imStore.sidebarSearchPlaceholder"
          class="w-full rounded-2xl border border-white/10 bg-white/5 py-3 pl-11 pr-4 text-sm text-gray-200 placeholder-gray-500 transition-all focus:border-transparent focus:outline-none focus:ring-2 focus:ring-rose-500/50"
        />
      </div>
    </div>

    <div class="flex-1 space-y-1 overflow-y-auto p-2">
      <div
        v-if="imStore.loadingSidebar || searching"
        class="flex items-center justify-center py-8 text-xs text-gray-400"
      >
        加载中...
      </div>
      <ImSessionItem
        v-for="(item, index) in imStore.filteredSessions"
        :key="item.id"
        :item="item"
        :active="item.id === imStore.activeSessionId"
        :delay-class="
          index === 1 ? 'delay-100' : index === 2 ? 'delay-200' : ''
        "
        @select="imStore.selectSession"
      />

      <div
        v-for="friend in imStore.filteredFriends"
        v-show="imStore.panelMode === 'friends'"
        :key="friend.id"
        class="flex items-center gap-3 rounded-2xl border border-white/5 bg-white/5 p-3"
      >
        <img
          :src="friend.avatar || 'https://i.pravatar.cc/150?img=1'"
          class="size-10 rounded-full object-cover"
        />
        <div class="min-w-0 flex-1">
          <div class="truncate text-sm font-semibold text-white">
            {{ friend.remark || friend.name }}
          </div>
          <div class="truncate text-xs text-gray-400">
            @{{ friend.username }}
          </div>
        </div>
        <button
          class="rounded-lg bg-emerald-500/20 px-2 py-1 text-[11px] text-emerald-300"
          @click="imStore.startChatWithFriend(friend)"
        >
          聊天
        </button>
        <button
          class="rounded-lg bg-rose-500/20 px-2 py-1 text-[11px] text-rose-300"
          @click="imStore.blockFriend(friend.friendId)"
        >
          拉黑
        </button>
        <button
          class="rounded-lg bg-gray-500/20 px-2 py-1 text-[11px] text-gray-300"
          @click="imStore.removeFriend(friend.friendId)"
        >
          删除
        </button>
      </div>

      <div v-show="imStore.panelMode === 'requests'" class="space-y-3">
        <div>
          <div class="mb-2 px-1 text-[11px] font-semibold text-amber-300">
            待处理申请（{{ imStore.pendingRequests.length }}）
          </div>
          <div
            v-if="imStore.pendingRequests.length === 0"
            class="rounded-2xl border border-white/5 bg-white/5 p-3 text-xs text-gray-500"
          >
            暂无待处理申请
          </div>
          <div
            v-for="request in imStore.pendingRequests"
            :key="request.id"
            class="rounded-2xl border border-white/5 bg-white/5 p-3"
          >
            <div class="flex items-center gap-3">
              <img
                :src="
                  request.fromUserAvatar || 'https://i.pravatar.cc/150?img=1'
                "
                class="size-9 rounded-full object-cover"
              />
              <div class="min-w-0 flex-1">
                <div class="truncate text-sm font-semibold text-white">
                  {{ request.fromUserName }}
                </div>
                <div class="text-xs text-gray-300">
                  {{ request.message ? `${request.message}` : '无附加留言' }}
                </div>
              </div>
            </div>
            <div class="mt-2 flex gap-2">
              <button
                class="rounded-lg bg-emerald-500/20 px-2 py-1 text-[11px] text-emerald-300"
                @click="imStore.approveRequest(request.id)"
              >
                同意
              </button>
              <button
                class="rounded-lg bg-rose-500/20 px-2 py-1 text-[11px] text-rose-300"
                @click="imStore.rejectRequest(request.id)"
              >
                拒绝
              </button>
            </div>
          </div>
        </div>
        <div>
          <div class="mb-2 px-1 text-[11px] font-semibold text-gray-400">
            已处理申请（{{ imStore.processedRequests.length }}）
          </div>
          <div
            v-if="imStore.processedRequests.length === 0"
            class="rounded-2xl border border-white/5 bg-white/5 p-3 text-xs text-gray-500"
          >
            暂无已处理申请
          </div>
          <div
            v-for="request in imStore.processedRequests"
            :key="request.id"
            class="rounded-2xl border border-white/5 bg-white/5 p-3 opacity-85"
          >
            <div class="flex items-center gap-3">
              <img
                :src="
                  request.fromUserAvatar || 'https://i.pravatar.cc/150?img=1'
                "
                class="size-9 rounded-full object-cover"
              />
              <div class="min-w-0 flex-1">
                <div class="truncate text-sm font-semibold text-white">
                  {{ request.fromUserName }}
                </div>
                <div class="text-xs text-gray-300">
                  {{ request.message ? `${request.message}` : '无附加留言' }}
                </div>
              </div>
              <span
                class="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[10px] text-gray-300"
              >
                {{ imStore.getRequestStatusText(request.status) }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div
        v-for="blocked in imStore.filteredBlocks"
        v-show="imStore.panelMode === 'blocks'"
        :key="blocked.id"
        class="flex items-center gap-3 rounded-2xl border border-white/5 bg-white/5 p-3"
      >
        <div class="min-w-0 flex-1">
          <div class="truncate text-sm font-semibold text-white">
            {{ blocked.name }}
          </div>
          <div class="truncate text-xs text-gray-400">
            @{{ blocked.username }}
          </div>
        </div>
        <button
          class="rounded-lg bg-amber-500/20 px-2 py-1 text-[11px] text-amber-300"
          @click="imStore.unblockUser(blocked.blockedUserId)"
        >
          取消拉黑
        </button>
      </div>
    </div>

    <div
      v-if="imStore.panelMode === 'requests'"
      class="border-t border-white/5 px-3 py-3"
    >
      <input
        v-model="imStore.requestTargetUserId"
        type="text"
        placeholder="目标用户ID"
        class="mb-2 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-gray-200 placeholder-gray-500 outline-none"
      />
      <input
        v-model="imStore.requestMessage"
        type="text"
        placeholder="申请留言（可选）"
        class="mb-2 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-gray-200 placeholder-gray-500 outline-none"
      />
      <button
        class="w-full rounded-xl bg-rose-500/20 px-3 py-2 text-xs text-rose-300 transition hover:bg-rose-500/30"
        @click="imStore.submitFriendRequest()"
      >
        发送申请
      </button>
    </div>

    <div
      class="mt-auto flex items-center gap-3 border-t border-white/5 bg-black/20 p-4"
    >
      <img
        :src="imStore.currentUserAvatar"
        alt="My Profile"
        class="size-10 cursor-pointer rounded-full object-cover"
        title="点击复制用户ID"
        @click="imStore.copyCurrentUserId()"
      />
      <div class="flex-1">
        <div class="text-sm font-semibold text-white">
          {{ imStore.currentUserName }}
        </div>
        <div
          class="mt-0.5 flex items-center gap-1.5 text-xs"
          :class="[
            imStore.statusText !== 'Online'
              ? 'text-amber-400'
              : 'text-emerald-400',
          ]"
        >
          <div
            class="size-1.5 animate-pulse rounded-full shadow-[0_0_5px_rgba(52,211,153,0.8)]"
            :class="[
              imStore.statusText !== 'Online'
                ? 'bg-amber-400'
                : 'bg-emerald-400',
            ]"
          ></div>
          <span class="font-medium tracking-wide">{{
            imStore.statusText
          }}</span>
        </div>
      </div>
      <button
        class="group rounded-full p-2 transition-colors hover:bg-white/10"
        @click.stop="imStore.toggleProfileMenu()"
      >
        <IconifyIcon
          icon="lucide:settings"
          class="size-4 text-gray-400 transition-colors group-hover:text-white"
        />
      </button>
      <div
        v-if="imStore.showProfileMenu"
        class="absolute bottom-16 right-3 z-40 min-w-40 rounded-xl border border-white/10 bg-black/80 p-1.5 text-sm backdrop-blur"
      >
        <button
          class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-gray-200 transition hover:bg-white/10"
          @click="imStore.setStatus('Online')"
        >
          <IconifyIcon icon="lucide:circle" class="size-3.5 text-emerald-400" />
          Online
        </button>
        <button
          class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-gray-200 transition hover:bg-white/10"
          @click="imStore.setStatus('Away')"
        >
          <IconifyIcon icon="lucide:moon" class="size-3.5 text-amber-400" />
          Away
        </button>
      </div>
    </div>

    <div
      v-if="imStore.showCreateGroupModal"
      class="absolute inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div
        class="w-full max-w-md rounded-2xl border border-white/10 bg-[#0b1220] p-4"
      >
        <div class="mb-3 flex items-center justify-between">
          <h3 class="text-base font-semibold text-white">新建群聊</h3>
          <button
            class="rounded-lg p-1.5 text-gray-400 transition hover:bg-white/10 hover:text-white"
            @click="imStore.closeCreateGroupModal()"
          >
            <IconifyIcon icon="lucide:x" class="size-4" />
          </button>
        </div>
        <input
          v-model="imStore.newGroupName"
          type="text"
          placeholder="群聊名称"
          class="mb-3 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-gray-200 placeholder-gray-500 outline-none"
        />
        <div class="mb-2 text-[11px] text-gray-500">
          可直接创建空群，后续在群成员管理中继续拉人
        </div>
        <div
          class="mb-3 max-h-56 space-y-2 overflow-y-auto rounded-xl border border-white/10 bg-black/20 p-2"
        >
          <label
            v-for="friend in imStore.availableFriends"
            :key="friend.id"
            class="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-white/5"
          >
            <input
              v-model="imStore.selectedGroupFriendIds"
              type="checkbox"
              :value="friend.friendId"
              class="size-4 rounded border-white/20 bg-white/5 text-rose-500"
            />
            <img
              :src="friend.avatar || 'https://i.pravatar.cc/150?img=1'"
              class="size-7 rounded-full object-cover"
            />
            <span class="truncate text-xs text-gray-200">
              {{ friend.remark || friend.name }}
            </span>
          </label>
        </div>
        <div class="flex gap-2">
          <button
            class="flex-1 rounded-xl border border-white/10 px-3 py-2 text-xs text-gray-300 transition hover:bg-white/10"
            @click="imStore.closeCreateGroupModal()"
          >
            取消
          </button>
          <button
            class="flex-1 rounded-xl bg-rose-500/20 px-3 py-2 text-xs text-rose-300 transition hover:bg-rose-500/30"
            @click="imStore.createGroupChat()"
          >
            创建群聊
          </button>
        </div>
      </div>
    </div>
  </aside>
</template>
