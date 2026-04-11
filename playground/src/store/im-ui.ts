import { computed, ref } from 'vue';

import { defineStore } from 'pinia';

export type SidebarMode = 'blocks' | 'chats' | 'friends' | 'requests';

export const useImUiStore = defineStore('im-ui-store', () => {
  const panelMode = ref<SidebarMode>('chats');
  const searchKeyword = ref('');
  const inputValue = ref('');
  const statusText = ref('Online');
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

  function closeMenus() {
    showHeaderMenu.value = false;
    showProfileMenu.value = false;
    showEmojiPicker.value = false;
  }

  function toggleSidebar() {
    showMobileSidebar.value = !showMobileSidebar.value;
    closeMenus();
  }

  function toggleHeaderMenu() {
    showHeaderMenu.value = !showHeaderMenu.value;
    showProfileMenu.value = false;
    showEmojiPicker.value = false;
  }

  function toggleProfileMenu() {
    showProfileMenu.value = !showProfileMenu.value;
    showHeaderMenu.value = false;
    showEmojiPicker.value = false;
  }

  function toggleEmojiPicker() {
    showEmojiPicker.value = !showEmojiPicker.value;
    showHeaderMenu.value = false;
    showProfileMenu.value = false;
  }

  function appendEmoji(emoji: string) {
    inputValue.value += emoji;
    showEmojiPicker.value = false;
  }

  function setStatus(nextStatus: string) {
    statusText.value = nextStatus;
    showProfileMenu.value = false;
  }

  function openImagePreview(url: string) {
    previewImage.value = url;
  }

  function closeImagePreview() {
    previewImage.value = undefined;
  }

  function resetRequestForm() {
    requestTargetUserId.value = '';
    requestMessage.value = '';
  }

  function setPanelMode(mode: SidebarMode) {
    panelMode.value = mode;
  }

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
