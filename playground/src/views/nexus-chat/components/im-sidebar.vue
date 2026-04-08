<script lang="ts" setup>
import { onBeforeUnmount, ref, watch } from 'vue';

import { IconifyIcon } from '@vben/icons';

import { useImStore } from '#/store';

const imStore = useImStore();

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
        class="rounded-xl px-2 py-2 text-xs transition"
        :class="
          imStore.panelMode === 'chats'
            ? 'bg-white/10 text-white'
            : 'text-gray-400 hover:bg-white/5'
        "
        @click="imStore.switchMode('chats')"
      >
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
        class="rounded-xl px-2 py-2 text-xs transition"
        :class="
          imStore.panelMode === 'requests'
            ? 'bg-white/10 text-white'
            : 'text-gray-400 hover:bg-white/5'
        "
        @click="imStore.switchMode('requests')"
      >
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
      <div
        v-for="(item, index) in imStore.filteredSessions"
        :key="item.id"
        class="animate-fade-in flex cursor-pointer items-center gap-4 rounded-2xl border border-transparent p-3 transition-all"
        :class="[
          item.id === imStore.activeSessionId
            ? 'border border-white/5 bg-white/10'
            : 'group hover:bg-white/5',
          index === 1 ? 'delay-100' : '',
          index === 2 ? 'delay-200' : '',
        ]"
        @click="imStore.selectSession(item.id)"
      >
        <div class="relative">
          <img
            v-if="item.avatar"
            :src="item.avatar"
            :alt="item.name"
            class="size-12 rounded-full object-cover p-0.5 transition-all"
            :class="[
              item.id === imStore.activeSessionId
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
                item.id === imStore.activeSessionId
                  ? 'text-white'
                  : 'text-gray-300 group-hover:text-white',
              ]"
            >
              {{ item.name }}
            </h3>
            <span
              class="text-xs"
              :class="[
                item.id === imStore.activeSessionId
                  ? 'font-medium text-rose-400'
                  : 'text-gray-500',
              ]"
            >
              {{ item.time }}
            </span>
          </div>
          <p
            class="truncate text-xs transition-colors"
            :class="[
              item.id === imStore.activeSessionId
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

      <div
        v-for="request in imStore.filteredRequests"
        v-show="imStore.panelMode === 'requests'"
        :key="request.id"
        class="rounded-2xl border border-white/5 bg-white/5 p-3"
      >
        <div class="flex items-center gap-3">
          <img
            :src="request.fromUserAvatar || 'https://i.pravatar.cc/150?img=1'"
            class="size-9 rounded-full object-cover"
          />
          <div class="min-w-0 flex-1">
            <div class="truncate text-sm font-semibold text-white">
              {{ request.fromUserName }}
            </div>
            <div class="truncate text-xs text-gray-400">
              @{{ request.fromUsername }}
            </div>
          </div>
        </div>
        <div class="mt-2 text-xs text-gray-300">
          {{ request.message || '无附加留言' }}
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
        class="size-10 rounded-full object-cover"
      />
      <div class="flex-1">
        <div class="text-sm font-semibold text-white">
          {{ imStore.currentUserName }}
        </div>
        <div class="mt-0.5 flex items-center gap-1.5 text-xs text-emerald-400">
          <div
            class="size-1.5 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_5px_rgba(52,211,153,0.8)]"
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
  </aside>
</template>
