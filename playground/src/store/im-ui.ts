import { computed, ref } from 'vue';

import { defineStore } from 'pinia';

export type SidebarMode = 'blocks' | 'chats' | 'friends' | 'requests';

/**
 * IM UI 域 Store
 * 只存放展示状态与交互状态，不承载业务实体数据。
 */
export const useImUiStore = defineStore('im-ui-store', () => {
  // 侧栏模式与通用输入状态
  const panelMode = ref<SidebarMode>('chats');
  const searchKeyword = ref('');
  const inputValue = ref('');
  const statusText = ref('Online');
  // 各类浮层 / 菜单可见性状态
  const showMobileSidebar = ref(false);
  const showHeaderMenu = ref(false);
  const showProfileMenu = ref(false);
  const showEmojiPicker = ref(false);
  const showCreateGroupModal = ref(false);
  const showGroupMembersPanel = ref(false);
  const previewImage = ref<string>();
  const isContactTyping = ref(false);
  const requestTargetUserId = ref('');
  const requestMessage = ref('');

  // 根据当前侧栏模式生成搜索占位文案
  const sidebarSearchPlaceholder = computed(() => {
    if (panelMode.value === 'friends') {
      return 'Search friends...';
    }
    if (panelMode.value === 'requests') {
      return 'Search requests...';
    }
    if (panelMode.value === 'blocks') {
      return 'Search blocked users...';
    }
    return 'Search messages...';
  });

  // 统一关闭所有顶部菜单，避免多菜单叠开
  function closeMenus() {
    showHeaderMenu.value = false;
    showProfileMenu.value = false;
    showEmojiPicker.value = false;
  }

  // 移动端侧栏开关，并在切换时关闭其他菜单
  function toggleSidebar() {
    showMobileSidebar.value = !showMobileSidebar.value;
    closeMenus();
  }

  // 头部更多菜单开关
  function toggleHeaderMenu() {
    showHeaderMenu.value = !showHeaderMenu.value;
    showProfileMenu.value = false;
    showEmojiPicker.value = false;
  }

  // 底部个人状态菜单开关
  function toggleProfileMenu() {
    showProfileMenu.value = !showProfileMenu.value;
    showHeaderMenu.value = false;
    showEmojiPicker.value = false;
  }

  // 表情选择面板开关
  function toggleEmojiPicker() {
    showEmojiPicker.value = !showEmojiPicker.value;
    showHeaderMenu.value = false;
    showProfileMenu.value = false;
  }

  // 将选中表情插入输入框
  function appendEmoji(emoji: string) {
    inputValue.value += emoji;
    showEmojiPicker.value = false;
  }

  // 设置在线状态展示文本
  function setStatus(nextStatus: string) {
    statusText.value = nextStatus;
    showProfileMenu.value = false;
  }

  // 图片预览控制
  function openImagePreview(url: string) {
    previewImage.value = url;
  }

  function closeImagePreview() {
    previewImage.value = undefined;
  }

  // 好友申请表单重置
  function resetRequestForm() {
    requestTargetUserId.value = '';
    requestMessage.value = '';
  }

  // 切换侧栏标签
  function setPanelMode(mode: SidebarMode) {
    panelMode.value = mode;
  }

  // 统一收口工具函数，减少组件侧重复状态处理
  function clearSearchKeyword() {
    searchKeyword.value = '';
  }

  function hideMobileSidebar() {
    showMobileSidebar.value = false;
  }

  function clearHeaderMenu() {
    showHeaderMenu.value = false;
  }

  function clearInputValue() {
    inputValue.value = '';
  }

  function openCreateGroupModal() {
    showCreateGroupModal.value = true;
  }

  function closeCreateGroupModal() {
    showCreateGroupModal.value = false;
  }

  function toggleGroupMembersPanel() {
    showGroupMembersPanel.value = !showGroupMembersPanel.value;
  }

  function closeGroupMembersPanel() {
    showGroupMembersPanel.value = false;
  }

  return {
    appendEmoji,
    clearHeaderMenu,
    clearInputValue,
    clearSearchKeyword,
    closeImagePreview,
    closeCreateGroupModal,
    closeGroupMembersPanel,
    closeMenus,
    hideMobileSidebar,
    inputValue,
    isContactTyping,
    openImagePreview,
    panelMode,
    previewImage,
    requestMessage,
    requestTargetUserId,
    resetRequestForm,
    searchKeyword,
    setPanelMode,
    setStatus,
    showCreateGroupModal,
    showEmojiPicker,
    showGroupMembersPanel,
    showHeaderMenu,
    showMobileSidebar,
    showProfileMenu,
    sidebarSearchPlaceholder,
    openCreateGroupModal,
    statusText,
    toggleEmojiPicker,
    toggleGroupMembersPanel,
    toggleHeaderMenu,
    toggleProfileMenu,
    toggleSidebar,
  };
});
