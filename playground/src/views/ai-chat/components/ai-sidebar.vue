<script lang="ts" setup>
import type { Conversation } from '../hooks/use-chat';

import { computed, onMounted, onUnmounted, ref, watch } from 'vue';

import { IconifyIcon } from '@vben/icons';
import { useUserStore } from '@vben/stores';

import { Input, message, Select } from 'ant-design-vue';

import { useChat } from '../hooks/use-chat';
import ActionPopover from './action-popover.vue';

const userStore = useUserStore();
const {
  sidebarCollapsed,
  toggleSidebar,
  conversations,
  createConversation,
  createProject,
  renameConversation,
  recentConversations,
  activeConversationId,
  selectConversation,
  openSearch,
  projects,
  pinConversation,
  favoriteConversation,
  deleteConversation,
  addConversationToProject,
} = useChat();

const displayUserName = computed(() => {
  const user = userStore.userInfo as Record<string, any> | undefined;
  return (
    user?.realName ||
    user?.name ||
    user?.nickname ||
    user?.username ||
    user?.userName ||
    '未登录用户'
  );
});

const displayUserInitial = computed(() =>
  String(displayUserName.value).trim().slice(0, 1).toUpperCase(),
);

const projectName = ref('');
const selectedProjectId = ref('');
const expandedProjectIds = ref<string[]>([]);
const actionMenuOpen = ref(false);
const actionMenuX = ref(0);
const actionMenuY = ref(0);
const actionTarget = ref<
  | null
  | { conversation: Conversation; kind: 'conversation' }
  | { kind: 'project'; projectId: string }
>(null);
const showMovePanel = ref(false);
const showRenamePanel = ref(false);
const renameValue = ref('');
const isMobile = ref(
  typeof window === 'undefined' ? false : window.innerWidth < 768,
);

const projectOptions = computed(() =>
  projects.value.map((item) => ({
    label: item.name,
    value: item.id,
  })),
);

const projectConversationMap = computed(() => {
  const entries = projects.value.map((project) => {
    const items = conversations.value
      .filter((conversation) =>
        (conversation.projectIds ?? []).includes(project.id),
      )
      .toSorted((a, b) => Number(b.isPinned) - Number(a.isPinned));
    return [project.id, items] as const;
  });
  return Object.fromEntries(entries);
});

const conversationMenuActions = computed(() => {
  if (!actionTarget.value || actionTarget.value.kind !== 'conversation') {
    return [];
  }
  const item = actionTarget.value.conversation;
  return [
    { key: 'share', label: '分享', icon: 'lucide:share-2' },
    { key: 'group', label: '开启群聊', icon: 'lucide:users' },
    { key: 'rename', label: '重命名', icon: 'lucide:pencil' },
    { key: 'move', label: '移至项目', icon: 'lucide:folder-input' },
    {
      key: 'pin',
      label: item.isPinned ? '取消置顶' : '置顶聊天',
      icon: 'lucide:pin',
    },
    {
      key: 'favorite',
      label: item.isFavorite ? '取消收藏' : '收藏聊天',
      icon: 'lucide:star',
    },
    { key: 'archive', label: '归档', icon: 'lucide:archive' },
    {
      key: 'delete',
      label: '删除',
      icon: 'lucide:trash-2',
      danger: true,
    },
  ];
});

const projectMenuActions = computed(() => {
  if (!actionTarget.value || actionTarget.value.kind !== 'project') {
    return [];
  }
  const isExpanded = expandedProjectIds.value.includes(
    actionTarget.value.projectId,
  );
  return [
    {
      key: 'toggle-expand',
      label: isExpanded ? '收起项目' : '展开项目',
      icon: isExpanded ? 'lucide:chevron-up' : 'lucide:chevron-down',
    },
    { key: 'new-chat', label: '在此项目新建聊天', icon: 'lucide:plus' },
  ];
});

const actionMenuActions = computed(() =>
  actionTarget.value?.kind === 'conversation'
    ? conversationMenuActions.value
    : projectMenuActions.value,
);

const sidebarClass = computed(() => {
  if (isMobile.value) {
    return sidebarCollapsed.value
      ? 'pointer-events-none fixed inset-y-0 left-0 z-[1100] w-[82vw] max-w-[320px] -translate-x-full opacity-0 shadow-none'
      : 'fixed inset-y-0 left-0 z-[1100] w-[82vw] max-w-[320px] translate-x-0 opacity-100 shadow-xl';
  }
  return sidebarCollapsed.value
    ? 'w-0 overflow-hidden opacity-0'
    : 'w-[260px] opacity-100';
});

function syncMobileState() {
  isMobile.value = window.innerWidth < 768;
  if (isMobile.value && !sidebarCollapsed.value) {
    sidebarCollapsed.value = true;
  }
}

function closeSidebarOnMobile() {
  if (isMobile.value && !sidebarCollapsed.value) {
    sidebarCollapsed.value = true;
  }
}

watch(
  () => projects.value.map((item) => item.id),
  (ids) => {
    const existed = new Set(expandedProjectIds.value);
    const next = ids.filter((id) => existed.has(id));
    for (const id of ids) {
      if (!existed.has(id)) {
        next.push(id);
      }
    }
    expandedProjectIds.value = next;
  },
  { immediate: true },
);

function openMenuAt(anchor: HTMLElement) {
  const panelWidth = 240;
  const panelHeight = 360;
  const rect = anchor.getBoundingClientRect();
  actionMenuX.value = Math.min(
    window.innerWidth - panelWidth - 12,
    Math.max(12, rect.right - panelWidth),
  );
  actionMenuY.value = Math.min(
    window.innerHeight - panelHeight - 12,
    Math.max(12, rect.bottom + 6),
  );
  actionMenuOpen.value = true;
}

function openConversationMenu(event: MouseEvent, item: Conversation) {
  const anchor = event.currentTarget as HTMLElement;
  actionTarget.value = { kind: 'conversation', conversation: item };
  selectedProjectId.value = item.projectIds?.[0] ?? projects.value[0]?.id ?? '';
  showMovePanel.value = false;
  showRenamePanel.value = false;
  renameValue.value = item.title;
  openMenuAt(anchor);
}

function openProjectMenu(event: MouseEvent, projectId: string) {
  const anchor = event.currentTarget as HTMLElement;
  actionTarget.value = { kind: 'project', projectId };
  showMovePanel.value = false;
  showRenamePanel.value = false;
  openMenuAt(anchor);
}

function closeActionMenu() {
  actionMenuOpen.value = false;
  showMovePanel.value = false;
  showRenamePanel.value = false;
  renameValue.value = '';
  actionTarget.value = null;
}

function projectHasActiveConversation(projectId: string) {
  return (projectConversationMap.value[projectId] ?? []).some(
    (item) => item.id === activeConversationId.value,
  );
}

function toggleProjectExpand(projectId: string) {
  if (expandedProjectIds.value.includes(projectId)) {
    expandedProjectIds.value = expandedProjectIds.value.filter(
      (id) => id !== projectId,
    );
    return;
  }
  expandedProjectIds.value = [...expandedProjectIds.value, projectId];
}

async function handleProjectClick(projectId: string) {
  if (!expandedProjectIds.value.includes(projectId)) {
    expandedProjectIds.value = [...expandedProjectIds.value, projectId];
  }
  const firstConversation = projectConversationMap.value[projectId]?.[0];
  if (firstConversation) {
    selectConversation(firstConversation.id);
    closeSidebarOnMobile();
  }
}

async function createConversationInProject(projectId: string) {
  const created = await createConversation();
  if (!created) {
    return;
  }
  await addConversationToProject(created.id, projectId);
  await handleProjectClick(projectId);
  closeSidebarOnMobile();
}

async function handleConfirmMoveToProject() {
  if (actionTarget.value?.kind !== 'conversation' || !selectedProjectId.value) {
    return;
  }
  await addConversationToProject(
    actionTarget.value.conversation.id,
    selectedProjectId.value,
  );
  closeActionMenu();
}

async function handleConfirmRename() {
  if (actionTarget.value?.kind !== 'conversation') {
    return;
  }
  await renameConversation(
    actionTarget.value.conversation.id,
    renameValue.value,
  );
  closeActionMenu();
}

async function handleActionSelect(actionKey: string) {
  const target = actionTarget.value;
  if (!target) {
    return;
  }
  if (target.kind === 'project') {
    if (actionKey === 'toggle-expand') {
      toggleProjectExpand(target.projectId);
    } else if (actionKey === 'new-chat') {
      await createConversationInProject(target.projectId);
    }
    closeActionMenu();
    return;
  }
  const conversation = target.conversation;
  switch (actionKey) {
    case 'delete': {
      await deleteConversation(conversation.id);
      closeActionMenu();
      return;
    }
    case 'favorite': {
      await favoriteConversation(conversation.id, !conversation.isFavorite);
      closeActionMenu();
      return;
    }
    case 'move': {
      showMovePanel.value = true;
      showRenamePanel.value = false;
      return;
    }
    case 'pin': {
      await pinConversation(conversation.id, !conversation.isPinned);
      closeActionMenu();
      return;
    }
    case 'rename': {
      renameValue.value = conversation.title;
      showRenamePanel.value = true;
      showMovePanel.value = false;
      return;
    }
    default: {
      message.info('该功能即将上线');
      closeActionMenu();
    }
  }
}

async function handleCreateProject() {
  await createProject(projectName.value);
  projectName.value = '';
}

onMounted(() => {
  syncMobileState();
  window.addEventListener('resize', syncMobileState);
});

onUnmounted(() => {
  window.removeEventListener('resize', syncMobileState);
});
</script>

<template>
  <div
    v-if="isMobile && !sidebarCollapsed"
    class="fixed inset-0 z-[1090] bg-black/35"
    @click="toggleSidebar"
  ></div>
  <aside
    class="flex shrink-0 flex-col bg-[#f9f9f9] transition-all duration-300"
    :class="sidebarClass"
  >
    <ActionPopover
      :open="actionMenuOpen"
      :x="actionMenuX"
      :y="actionMenuY"
      :actions="actionMenuActions"
      @close="closeActionMenu"
      @select="handleActionSelect"
    >
      <div
        v-if="showMovePanel && actionTarget?.kind === 'conversation'"
        class="mt-2 rounded-xl border border-slate-200 p-2"
      >
        <p class="mb-2 text-xs text-slate-500">选择目标项目</p>
        <Select
          v-model:value="selectedProjectId"
          :options="projectOptions"
          placeholder="选择项目"
          class="w-full"
        />
        <button
          class="mt-2 w-full rounded-lg bg-slate-900 px-3 py-1.5 text-sm text-white transition hover:bg-slate-800"
          @click="handleConfirmMoveToProject"
        >
          确认移动
        </button>
      </div>
      <div
        v-if="showRenamePanel && actionTarget?.kind === 'conversation'"
        class="mt-2 rounded-xl border border-slate-200 p-2"
      >
        <p class="mb-2 text-xs text-slate-500">新的会话名称</p>
        <Input v-model:value="renameValue" placeholder="请输入会话名称" />
        <button
          class="mt-2 w-full rounded-lg bg-slate-900 px-3 py-1.5 text-sm text-white transition hover:bg-slate-800"
          @click="handleConfirmRename"
        >
          确认重命名
        </button>
      </div>
    </ActionPopover>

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
        @click="
          () => {
            createConversation();
            closeSidebarOnMobile();
          }
        "
      >
        <IconifyIcon icon="lucide:edit" class="h-4 w-4" />
        <span class="font-medium">新聊天</span>
      </button>
      <button
        class="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-700 transition hover:bg-black/5"
        @click="
          () => {
            openSearch();
            closeSidebarOnMobile();
          }
        "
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
    <div class="px-3 pb-2">
      <div
        class="flex items-center gap-2 rounded-lg border border-slate-200 px-2 py-1.5"
      >
        <Input
          v-model:value="projectName"
          placeholder="新项目名称"
          size="small"
          class="flex-1"
        />
        <button
          class="rounded-md p-1 text-slate-600 transition hover:bg-black/5"
          @click="handleCreateProject"
        >
          <IconifyIcon icon="lucide:plus" class="h-4 w-4" />
        </button>
      </div>
    </div>

    <div class="flex-1 overflow-y-auto px-3 pb-4">
      <div class="mt-4">
        <div class="mb-1 flex items-center justify-between px-3">
          <h3 class="text-xs font-semibold text-slate-500">项目</h3>
          <span class="text-xs text-slate-400">{{ projects.length }}</span>
        </div>
        <div
          v-if="projects.length === 0"
          class="px-3 py-2 text-xs text-slate-400"
        >
          暂无项目
        </div>
        <div v-for="project in projects" :key="project.id" class="mb-1">
          <div
            class="group flex items-center justify-between rounded-md px-2 py-1.5 transition hover:bg-black/5"
            :class="
              projectHasActiveConversation(project.id)
                ? 'bg-black/5 text-slate-900'
                : 'text-slate-700'
            "
          >
            <button
              class="flex min-w-0 flex-1 items-center gap-2 text-left text-sm"
              @click="handleProjectClick(project.id)"
            >
              <IconifyIcon
                :icon="
                  expandedProjectIds.includes(project.id)
                    ? 'lucide:chevron-down'
                    : 'lucide:chevron-right'
                "
                class="h-3.5 w-3.5 shrink-0 text-slate-500"
                @click.stop="toggleProjectExpand(project.id)"
              />
              <IconifyIcon
                icon="lucide:folder"
                class="h-4 w-4 shrink-0 opacity-80"
              />
              <span class="truncate">{{ project.name }}</span>
              <span class="text-xs text-slate-400">
                {{ projectConversationMap[project.id]?.length ?? 0 }}
              </span>
            </button>
            <button
              class="ml-1 rounded-md p-1 text-slate-500 transition hover:bg-black/10 md:invisible md:group-hover:visible"
              @click.stop="openProjectMenu($event, project.id)"
            >
              <IconifyIcon icon="lucide:more-horizontal" class="h-4 w-4" />
            </button>
          </div>
          <Transition name="project-collapse">
            <div
              v-if="expandedProjectIds.includes(project.id)"
              class="ml-8 mt-1 space-y-0.5"
            >
              <div
                v-for="item in projectConversationMap[project.id] ?? []"
                :key="item.id"
                class="group flex items-center justify-between rounded-md px-2 py-1.5 text-sm transition"
                :class="
                  item.id === activeConversationId
                    ? 'bg-black/5 text-slate-900'
                    : 'text-slate-700 hover:bg-black/5'
                "
              >
                <button
                  class="min-w-0 flex-1 truncate text-left"
                  @click="
                    () => {
                      selectConversation(item.id);
                      closeSidebarOnMobile();
                    }
                  "
                >
                  {{ item.title }}
                </button>
                <button
                  class="ml-1 rounded-md p-1 text-slate-500 transition hover:bg-black/10 md:invisible md:group-hover:visible"
                  @click.stop="openConversationMenu($event, item)"
                >
                  <IconifyIcon icon="lucide:more-horizontal" class="h-4 w-4" />
                </button>
              </div>
            </div>
          </Transition>
        </div>
      </div>

      <div class="mt-6">
        <h3 class="mb-1 px-3 text-xs font-semibold text-slate-500">最近</h3>
        <div
          v-for="item in recentConversations"
          :key="item.id"
          class="group flex items-center justify-between rounded-md px-2 py-1.5 text-sm transition"
          :class="
            item.id === activeConversationId
              ? 'bg-black/5 font-medium text-slate-900'
              : 'text-slate-700 hover:bg-black/5'
          "
        >
          <button
            class="min-w-0 flex-1 truncate text-left"
            @click="
              () => {
                selectConversation(item.id);
                closeSidebarOnMobile();
              }
            "
          >
            {{ item.title }}
          </button>
          <button
            class="ml-1 rounded-md p-1 text-slate-500 transition hover:bg-black/10 md:invisible md:group-hover:visible"
            @click.stop="openConversationMenu($event, item)"
          >
            <IconifyIcon icon="lucide:more-horizontal" class="h-4 w-4" />
          </button>
        </div>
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
            {{ displayUserInitial }}
          </div>
          <div class="flex flex-col items-start">
            <span class="text-sm font-medium text-slate-800">{{
              displayUserName
            }}</span>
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

<style scoped>
.project-collapse-enter-active,
.project-collapse-leave-active {
  transition: all 0.18s ease;
}

.project-collapse-enter-from,
.project-collapse-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
