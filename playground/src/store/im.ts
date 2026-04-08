import { computed, ref } from 'vue';

import { useAccessStore, useUserStore } from '@vben/stores';

import { message } from 'ant-design-vue';
import { defineStore } from 'pinia';

import {
  delete_im_friends_blocks_target_user_id,
  delete_im_friends_friend_id,
  get_im_friends,
  get_im_friends_blocks,
  get_im_friends_requests,
  patch_im_friends_requests_id_approve,
  patch_im_friends_requests_id_reject,
  post_im_friends_blocks_target_user_id,
  post_im_friends_requests,
} from '#/api/auto-api/IM好友';
import {
  delete_chats_id,
  delete_chats_id_messages,
  get_chats,
  get_chats_id,
  patch_chats_id_read,
  post_chats,
  post_chats_id_messages,
} from '#/api/auto-api/聊天管理';
import { chatWsClient } from '#/api/ws';
import { useAuthStore } from '#/store/auth';

export type SidebarMode = 'blocks' | 'chats' | 'friends' | 'requests';

interface ChatMessage {
  avatar?: string;
  delivered?: boolean;
  id: string;
  image?: string;
  sender: 'me' | 'other';
  text?: string;
  time: string;
}

interface ChatSession {
  avatar?: string;
  id: string;
  initial?: string;
  lastReadMessageId?: string;
  name: string;
  online?: boolean;
  preview: string;
  time: string;
  unreadCount: number;
}

interface FriendListItem {
  avatar?: string;
  friendId: string;
  id: string;
  name: string;
  remark?: string;
  username: string;
}

interface FriendRequestItem {
  fromUserAvatar?: string;
  fromUserId: string;
  fromUserName: string;
  fromUsername: string;
  id: string;
  message?: string;
  status: number;
  toUserId: string;
}

interface BlockItem {
  blockedUserId: string;
  id: string;
  name: string;
  username: string;
}

const attachmentImages = [
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=2000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=2000&auto=format&fit=crop',
];

export const useImStore = defineStore('im-store', () => {
  const accessStore = useAccessStore();
  const authStore = useAuthStore();
  const userStore = useUserStore();

  const sessions = ref<ChatSession[]>([]);
  const sessionMessages = ref<Record<string, ChatMessage[]>>({});
  const friends = ref<FriendListItem[]>([]);
  const friendRequests = ref<FriendRequestItem[]>([]);
  const blocklist = ref<BlockItem[]>([]);

  const panelMode = ref<SidebarMode>('chats');
  const activeSessionId = ref('');
  const searchKeyword = ref('');
  const inputValue = ref('');
  const statusText = ref('Online');
  const showMobileSidebar = ref(false);
  const showHeaderMenu = ref(false);
  const showProfileMenu = ref(false);
  const showEmojiPicker = ref(false);
  const previewImage = ref<string>();
  const isContactTyping = ref(false);
  const loadingSidebar = ref(false);
  const loadingMessages = ref(false);
  const requestTargetUserId = ref('');
  const requestMessage = ref('');
  const wsListenersBound = ref(false);

  const currentUserId = computed(() => userStore.userInfo?.userId || '');
  const currentUserName = computed(
    () =>
      userStore.userInfo?.realName ||
      userStore.userInfo?.username ||
      'Unknown User',
  );
  const currentUserAvatar = computed(
    () => userStore.userInfo?.avatar || 'https://i.pravatar.cc/150?img=68',
  );

  const activeSession = computed(() =>
    sessions.value.find((item) => item.id === activeSessionId.value),
  );

  const filteredSessions = computed(() => {
    return panelMode.value === 'chats' ? sessions.value : [];
  });

  const filteredFriends = computed(() => {
    if (panelMode.value !== 'friends') {
      return [];
    }
    const keyword = searchKeyword.value.trim().toLowerCase();
    if (!keyword) {
      return friends.value;
    }
    return friends.value.filter((item) => {
      return (
        item.name.toLowerCase().includes(keyword) ||
        item.username.toLowerCase().includes(keyword) ||
        (item.remark || '').toLowerCase().includes(keyword)
      );
    });
  });

  const filteredRequests = computed(() => {
    return panelMode.value === 'requests' ? friendRequests.value : [];
  });

  const filteredBlocks = computed(() => {
    if (panelMode.value !== 'blocks') {
      return [];
    }
    const keyword = searchKeyword.value.trim().toLowerCase();
    if (!keyword) {
      return blocklist.value;
    }
    return blocklist.value.filter((item) => {
      return (
        item.name.toLowerCase().includes(keyword) ||
        item.username.toLowerCase().includes(keyword)
      );
    });
  });

  const currentMessages = computed(() => {
    if (!activeSessionId.value) {
      return [];
    }
    return sessionMessages.value[activeSessionId.value] || [];
  });

  const headerStatusText = computed(() => {
    if (isContactTyping.value) {
      return 'Typing...';
    }
    return activeSession.value ? 'Online' : 'No Session';
  });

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

  function getInitial(name?: string) {
    if (!name) {
      return 'U';
    }
    return name.slice(0, 1).toUpperCase();
  }

  function getCurrentTime() {
    return new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  function mapMessage(messageRow: any): ChatMessage {
    const isMe = messageRow.senderId === currentUserId.value;
    let text = '';
    let image = '';
    const content = messageRow.content;
    if (typeof content === 'string') {
      text = content;
    } else if (content && typeof content === 'object') {
      text = content.text || '';
      image = content.url || '';
    }
    if (messageRow.type === 2 && !image && text) {
      image = text;
      text = '';
    }
    return {
      delivered: messageRow.status === 2,
      id: messageRow.id,
      image: image || undefined,
      sender: isMe ? 'me' : 'other',
      text: text || (messageRow.type === 4 ? '[系统消息]' : ''),
      time: new Date(
        messageRow.sentAt || messageRow.createdAt,
      ).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
  }

  function mapSession(item: any): ChatSession {
    return {
      avatar: item.avatar || undefined,
      id: item.id,
      initial: getInitial(item.name),
      lastReadMessageId: item.lastReadMessageId,
      name: item.name || 'Unnamed Conversation',
      online: true,
      preview: item.preview || 'Start a conversation...',
      time: item.lastMessageAt
        ? new Date(item.lastMessageAt).toLocaleDateString()
        : getCurrentTime(),
      unreadCount: item.unreadCount || 0,
    };
  }

  function generateClientMsgId() {
    return `${currentUserId.value}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }

  async function ensureCurrentUserId() {
    let selfUserId = currentUserId.value;
    if (!selfUserId) {
      const profile = await authStore.fetchUserInfo();
      selfUserId = profile?.userId || '';
    }
    return selfUserId;
  }

  function appendIncomingMessage(conversationId: string, messageRow: any) {
    const mapped = mapMessage(messageRow);
    const existed = (sessionMessages.value[conversationId] || []).some(
      (item) => item.id === mapped.id,
    );
    if (!existed) {
      sessionMessages.value[conversationId] = [
        ...(sessionMessages.value[conversationId] || []),
        mapped,
      ];
    }
    const target = sessions.value.find((item) => item.id === conversationId);
    if (target) {
      target.preview = mapped.text || '[消息]';
      target.time = getCurrentTime();
      const isMyMessage = messageRow.senderId === currentUserId.value;
      if (!isMyMessage && conversationId !== activeSessionId.value) {
        target.unreadCount += 1;
      }
      if (conversationId === activeSessionId.value) {
        target.lastReadMessageId = mapped.id;
      }
    }
  }

  function bindWsListeners() {
    if (wsListenersBound.value) {
      return;
    }
    chatWsClient.onMessageNew(async (payload) => {
      await ensureCurrentUserId();
      appendIncomingMessage(payload.conversationId, payload.message);
      if (payload.conversationId === activeSessionId.value) {
        await patch_chats_id_read({
          id: payload.conversationId,
          body: {
            lastReadMessageId: payload.message?.id,
          },
        });
      }
    });
    chatWsClient.onConversationRead((payload) => {
      if (payload.userId !== currentUserId.value) {
        return;
      }
      const target = sessions.value.find(
        (item) => item.id === payload.conversationId,
      );
      if (!target) {
        return;
      }
      target.unreadCount = 0;
      target.lastReadMessageId = payload.data?.lastReadMessageId;
    });
    wsListenersBound.value = true;
  }

  function setupWs() {
    const token = accessStore.accessToken;
    const socket = chatWsClient.connect(token);
    if (!socket) {
      return;
    }
    bindWsListeners();
    if (activeSessionId.value) {
      chatWsClient.joinConversation(activeSessionId.value);
    }
  }

  async function fetchSessions() {
    loadingSidebar.value = true;
    try {
      const data = await get_chats({
        params: {
          keyword: searchKeyword.value || undefined,
          limit: 50,
          page: 1,
        },
      });
      sessions.value = (data.items || []).map((item) => mapSession(item));
    } finally {
      loadingSidebar.value = false;
    }
  }

  async function fetchConversationDetail(conversationId: string) {
    await ensureCurrentUserId();
    loadingMessages.value = true;
    try {
      const data = await get_chats_id({ id: conversationId });
      sessionMessages.value[conversationId] = (data.messages || []).map(
        (item) => mapMessage(item),
      );
      const target = sessions.value.find((item) => item.id === conversationId);
      if (target) {
        target.name = data.conversation.name || target.name;
        target.avatar = data.conversation.avatar || target.avatar;
        target.preview =
          sessionMessages.value[conversationId].at(-1)?.text || target.preview;
        target.time = data.conversation.lastMessageAt
          ? new Date(data.conversation.lastMessageAt).toLocaleDateString()
          : target.time;
      }
    } finally {
      loadingMessages.value = false;
    }
  }

  async function selectSession(sessionId: string) {
    const previousId = activeSessionId.value;
    if (previousId && previousId !== sessionId) {
      chatWsClient.leaveConversation(previousId);
    }
    activeSessionId.value = sessionId;
    panelMode.value = 'chats';
    showMobileSidebar.value = false;
    closeMenus();
    chatWsClient.joinConversation(sessionId);
    await fetchConversationDetail(sessionId);
    const latest = currentMessages.value.at(-1);
    await patch_chats_id_read({
      id: sessionId,
      body: {
        lastReadMessageId: latest?.id,
      },
    });
    const session = sessions.value.find((item) => item.id === sessionId);
    if (session) {
      session.unreadCount = 0;
      session.lastReadMessageId = latest?.id;
    }
  }

  async function sendMessage() {
    const content = inputValue.value.trim();
    if (!content || !activeSessionId.value) {
      return;
    }
    await ensureCurrentUserId();
    const payload = {
      clientMsgId: generateClientMsgId(),
      content: { text: content },
      type: 1,
    };
    const data = await post_chats_id_messages({
      id: activeSessionId.value,
      body: payload,
    });
    appendIncomingMessage(activeSessionId.value, data);
    inputValue.value = '';
  }

  async function sendAttachment() {
    if (!activeSessionId.value) {
      return;
    }
    await ensureCurrentUserId();
    const image =
      attachmentImages[Math.floor(Math.random() * attachmentImages.length)];
    const payload = {
      clientMsgId: generateClientMsgId(),
      content: { text: 'Shared an attachment', url: image },
      type: 2,
    };
    const data = await post_chats_id_messages({
      id: activeSessionId.value,
      body: payload,
    });
    appendIncomingMessage(activeSessionId.value, data);
    closeMenus();
  }

  async function clearCurrentMessages() {
    if (!activeSessionId.value) {
      return;
    }
    await delete_chats_id_messages({ id: activeSessionId.value });
    sessionMessages.value[activeSessionId.value] = [];
    const target = sessions.value.find(
      (item) => item.id === activeSessionId.value,
    );
    if (target) {
      target.preview = 'No messages yet';
    }
    showHeaderMenu.value = false;
  }

  async function markCurrentRead() {
    if (!activeSessionId.value) {
      return;
    }
    const latest = currentMessages.value.at(-1);
    await patch_chats_id_read({
      id: activeSessionId.value,
      body: {
        lastReadMessageId: latest?.id,
      },
    });
    const session = sessions.value.find(
      (item) => item.id === activeSessionId.value,
    );
    if (session) {
      session.unreadCount = 0;
      session.lastReadMessageId = latest?.id;
    }
    showHeaderMenu.value = false;
  }

  async function removeCurrentChat() {
    if (!activeSessionId.value) {
      return;
    }
    const removedId = activeSessionId.value;
    chatWsClient.leaveConversation(removedId);
    await delete_chats_id({ id: removedId });
    sessions.value = sessions.value.filter((item) => item.id !== removedId);
    const { [removedId]: _removed, ...restMessages } = sessionMessages.value;
    sessionMessages.value = restMessages;
    activeSessionId.value = sessions.value[0]?.id || '';
    if (activeSessionId.value) {
      await fetchConversationDetail(activeSessionId.value);
    }
    showHeaderMenu.value = false;
  }

  async function loadFriends() {
    loadingSidebar.value = true;
    try {
      const data = await get_im_friends({
        params: {
          keyword: searchKeyword.value || undefined,
          limit: 100,
          page: 1,
        },
      });
      friends.value = (data.items || []).map((item) => ({
        avatar: item.friend.avatar,
        friendId: item.friendId,
        id: item.id,
        name: item.friend.name || item.friend.username,
        remark: item.remark,
        username: item.friend.username,
      }));
    } finally {
      loadingSidebar.value = false;
    }
  }

  async function loadFriendRequests() {
    loadingSidebar.value = true;
    try {
      const data = await get_im_friends_requests({
        params: {
          direction: 'received',
          limit: 100,
          page: 1,
        },
      });
      friendRequests.value = (data.items || []).map((item) => ({
        fromUserAvatar: item.fromUser.avatar,
        fromUserId: item.fromUserId,
        fromUserName: item.fromUser.name || item.fromUser.username,
        fromUsername: item.fromUser.username,
        id: item.id,
        message: item.message,
        status: item.status,
        toUserId: item.toUserId,
      }));
    } finally {
      loadingSidebar.value = false;
    }
  }

  async function loadBlocklist() {
    loadingSidebar.value = true;
    try {
      const data = await get_im_friends_blocks({
        params: {
          keyword: searchKeyword.value || undefined,
          limit: 100,
          page: 1,
        },
      });
      blocklist.value = (data.items || []).map((item) => ({
        blockedUserId: item.blockedUserId,
        id: item.id,
        name: item.blockedUser.name || item.blockedUser.username,
        username: item.blockedUser.username,
      }));
    } finally {
      loadingSidebar.value = false;
    }
  }

  async function switchMode(mode: SidebarMode) {
    panelMode.value = mode;
    searchKeyword.value = '';
    if (mode === 'friends') {
      await loadFriends();
      return;
    }
    if (mode === 'requests') {
      await loadFriendRequests();
      return;
    }
    if (mode === 'blocks') {
      await loadBlocklist();
      return;
    }
    await fetchSessions();
  }

  async function startChatWithFriend(friend: FriendListItem) {
    const selfUserId = await ensureCurrentUserId();
    if (!selfUserId) {
      message.error('当前登录信息缺失，请重新登录后重试');
      return;
    }
    const uniqueKey = [selfUserId, friend.friendId].toSorted().join('_');
    const data = await post_chats({
      body: {
        canChat: true,
        isStranger: false,
        name: friend.name,
        participantUserIds: [friend.friendId],
        type: 1,
        uniqueKey,
      },
    });
    await switchMode('chats');
    await fetchSessions();
    await selectSession(data.id);
  }

  async function approveRequest(requestId: string) {
    await patch_im_friends_requests_id_approve({ id: requestId });
    await Promise.all([loadFriendRequests(), loadFriends()]);
  }

  async function rejectRequest(requestId: string) {
    await patch_im_friends_requests_id_reject({ id: requestId });
    await loadFriendRequests();
  }

  async function blockFriend(targetUserId: string) {
    await post_im_friends_blocks_target_user_id({ targetUserId });
    await Promise.all([loadFriends(), loadBlocklist()]);
  }

  async function unblockUser(targetUserId: string) {
    await delete_im_friends_blocks_target_user_id({ targetUserId });
    await loadBlocklist();
  }

  async function removeFriend(friendId: string) {
    await delete_im_friends_friend_id({ friendId });
    await loadFriends();
  }

  async function submitFriendRequest() {
    const toUserId = requestTargetUserId.value.trim();
    if (!toUserId) {
      message.warning('请输入目标用户ID');
      return;
    }
    await post_im_friends_requests({
      body: {
        message: requestMessage.value || undefined,
        toUserId,
      },
    });
    requestTargetUserId.value = '';
    requestMessage.value = '';
    await loadFriendRequests();
    message.success('申请已发送');
  }

  async function createAction() {
    if (panelMode.value === 'chats') {
      await switchMode('friends');
      message.info('请在好友列表中选择联系人发起会话');
      return;
    }
    if (panelMode.value === 'requests') {
      await submitFriendRequest();
      return;
    }
    await switchMode('requests');
  }

  async function reloadByMode() {
    if (panelMode.value === 'chats') {
      await fetchSessions();
      return;
    }
    if (panelMode.value === 'friends') {
      await loadFriends();
      return;
    }
    if (panelMode.value === 'blocks') {
      await loadBlocklist();
      return;
    }
    if (panelMode.value === 'requests') {
      await loadFriendRequests();
    }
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

  async function initialize() {
    await ensureCurrentUserId();
    setupWs();
    await Promise.all([
      fetchSessions(),
      loadFriends(),
      loadFriendRequests(),
      loadBlocklist(),
    ]);
    if (sessions.value[0]?.id) {
      await selectSession(sessions.value[0].id);
    }
  }

  return {
    activeSession,
    activeSessionId,
    appendEmoji,
    approveRequest,
    blockFriend,
    blocklist,
    clearCurrentMessages,
    closeImagePreview,
    closeMenus,
    createAction,
    currentMessages,
    currentUserAvatar,
    currentUserName,
    fetchConversationDetail,
    fetchSessions,
    filteredBlocks,
    filteredFriends,
    filteredRequests,
    filteredSessions,
    friendRequests,
    friends,
    headerStatusText,
    initialize,
    inputValue,
    isContactTyping,
    loadBlocklist,
    loadFriendRequests,
    loadFriends,
    loadingMessages,
    loadingSidebar,
    markCurrentRead,
    openImagePreview,
    panelMode,
    previewImage,
    rejectRequest,
    reloadByMode,
    removeCurrentChat,
    removeFriend,
    requestMessage,
    requestTargetUserId,
    searchKeyword,
    selectSession,
    sendAttachment,
    sendMessage,
    sessions,
    sessionMessages,
    setStatus,
    showEmojiPicker,
    showHeaderMenu,
    showMobileSidebar,
    showProfileMenu,
    sidebarSearchPlaceholder,
    startChatWithFriend,
    statusText,
    submitFriendRequest,
    switchMode,
    toggleEmojiPicker,
    toggleHeaderMenu,
    toggleProfileMenu,
    toggleSidebar,
    unblockUser,
  };
});
