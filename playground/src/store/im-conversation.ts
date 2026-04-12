import { computed, ref } from 'vue';

import { useAccessStore, useUserStore } from '@vben/stores';

import { defineStore } from 'pinia';

import {
  delete_chats_id,
  delete_chats_id_messages,
  get_chats,
  get_chats_id,
  patch_chats_id,
  patch_chats_id_read,
  post_chats,
  post_chats_id_messages,
  post_chats_id_typing,
} from '#/api/auto-api/聊天管理';
import { chatWsClient } from '#/api/ws';
import { useAuthStore } from '#/store/auth';

export interface ChatMessage {
  avatar?: string;
  delivered?: boolean;
  id: string;
  image?: string;
  sender: 'me' | 'other';
  senderName?: string;
  senderRole?: number;
  text?: string;
  time: string;
}

export interface ChatSession {
  avatar?: string;
  id: string;
  initial?: string;
  lastReadMessageId?: string;
  name: string;
  online?: boolean;
  preview: string;
  time: string;
  type: number;
  unreadCount: number;
}

export interface GroupMember {
  avatar?: string;
  id: string;
  role?: number;
  userId: string;
  username: string;
}

interface TypingUsers {
  [conversationId: string]: {
    [userId: string]: string;
  };
}

interface UserPresence {
  [userId: string]: boolean;
}

const attachmentImages = [
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=2000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=2000&auto=format&fit=crop',
];

export const useImConversationStore = defineStore(
  'im-conversation-store',
  () => {
    const accessStore = useAccessStore();
    const authStore = useAuthStore();
    const userStore = useUserStore();

    const sessions = ref<ChatSession[]>([]);
    const sessionMessages = ref<Record<string, ChatMessage[]>>({});
    const groupMembersMap = ref<Record<string, GroupMember[]>>({});
    const typingUsersMap = ref<TypingUsers>({});
    const userPresenceMap = ref<UserPresence>({});
    const activePeerUserId = ref('');
    const activeSessionId = ref('');
    const loadingSessions = ref(false);
    const loadingMessages = ref(false);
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
    const currentMessages = computed(() => {
      if (!activeSessionId.value) {
        return [];
      }
      return sessionMessages.value[activeSessionId.value] || [];
    });
    const hasUnreadSessions = computed(() => {
      return sessions.value.some((item) => item.unreadCount > 0);
    });
    const isActiveGroup = computed(() => {
      return activeSession.value?.type === 2;
    });
    const currentGroupMembers = computed(() => {
      if (!activeSessionId.value) {
        return [];
      }
      return groupMembersMap.value[activeSessionId.value] || [];
    });
    const activePeerMember = computed(() => {
      if (!activeSession.value || activeSession.value.type !== 1) {
        return undefined;
      }
      return currentGroupMembers.value.find(
        (item) => item.userId !== currentUserId.value,
      );
    });
    const activeSessionDisplayName = computed(() => {
      if (!activeSession.value) {
        return 'No Chat Selected';
      }
      if (activeSession.value.type === 1 && activePeerMember.value?.username) {
        return activePeerMember.value.username;
      }
      return activeSession.value.name;
    });
    const activeSessionDisplayAvatar = computed(() => {
      if (!activeSession.value) {
        return '';
      }
      if (activeSession.value.type === 1 && activePeerMember.value?.avatar) {
        return activePeerMember.value.avatar;
      }
      return activeSession.value.avatar || '';
    });
    const activeTypingNames = computed(() => {
      if (!activeSessionId.value) {
        return [];
      }
      return Object.values(typingUsersMap.value[activeSessionId.value] || {});
    });
    const typingHint = computed(() => {
      const names = activeTypingNames.value;
      if (names.length === 0) {
        return '';
      }
      if (activeSession.value?.type === 1) {
        return `${names[0]} 正在输入...`;
      }
      if (names.length === 1) {
        return `${names[0]} 正在输入...`;
      }
      return `${names[0]} 等${names.length}人正在输入...`;
    });
    const isActiveSessionOnline = computed(() => {
      if (!activeSession.value) {
        return false;
      }
      if (activeSession.value.type === 2) {
        return true;
      }
      if (!activePeerUserId.value) {
        return !!activeSession.value.online;
      }
      return !!userPresenceMap.value[activePeerUserId.value];
    });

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

    function resolveSenderMeta(conversationId: string, senderId: string) {
      const members = groupMembersMap.value[conversationId] || [];
      const member = members.find((item) => item.userId === senderId);
      const target = sessions.value.find((item) => item.id === conversationId);
      const isMe = senderId === currentUserId.value;
      if (isMe) {
        return {
          avatar: currentUserAvatar.value,
          senderName: currentUserName.value,
          senderRole: member?.role,
        };
      }
      if (member) {
        return {
          avatar: member.avatar,
          senderName: member.username,
          senderRole: member.role,
        };
      }
      return {
        avatar: target?.avatar,
        senderName: target?.type === 1 ? target?.name : senderId,
        senderRole: undefined,
      };
    }

    function mapMessage(messageRow: any, conversationId: string): ChatMessage {
      const isMe = messageRow.senderId === currentUserId.value;
      const senderMeta = resolveSenderMeta(conversationId, messageRow.senderId);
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
        avatar: senderMeta.avatar,
        delivered: messageRow.status === 2,
        id: messageRow.id,
        image: image || undefined,
        sender: isMe ? 'me' : 'other',
        senderName: senderMeta.senderName,
        senderRole: senderMeta.senderRole,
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
        online: false,
        preview: item.preview || 'Start a conversation...',
        time: item.lastMessageAt
          ? new Date(item.lastMessageAt).toLocaleDateString()
          : getCurrentTime(),
        type: item.type || 1,
        unreadCount: item.unreadCount || 0,
      };
    }

    function mapGroupMember(item: any): GroupMember {
      const user = item.user || {};
      return {
        avatar: user.avatar || undefined,
        id: item.id,
        role: item.role,
        userId: item.userId,
        username: user.name || user.username || item.userId,
      };
    }

    const typingExpireTimers = new Map<string, ReturnType<typeof setTimeout>>();

    function setTypingState(
      conversationId: string,
      userId: string,
      userName: string,
      isTyping: boolean,
    ) {
      if (!typingUsersMap.value[conversationId]) {
        typingUsersMap.value[conversationId] = {};
      }
      const timerKey = `${conversationId}:${userId}`;
      const existingTimer = typingExpireTimers.get(timerKey);
      if (existingTimer) {
        clearTimeout(existingTimer);
        typingExpireTimers.delete(timerKey);
      }
      if (isTyping) {
        typingUsersMap.value[conversationId][userId] = userName || '对方';
        const timer = setTimeout(() => {
          if (!typingUsersMap.value[conversationId]) {
            return;
          }
          const { [userId]: _removedUser, ...restUsers } =
            typingUsersMap.value[conversationId];
          if (Object.keys(restUsers).length === 0) {
            const { [conversationId]: _removedConversation, ...restMap } =
              typingUsersMap.value;
            typingUsersMap.value = restMap;
          } else {
            typingUsersMap.value[conversationId] = restUsers;
          }
          typingExpireTimers.delete(timerKey);
        }, 4000);
        typingExpireTimers.set(timerKey, timer);
        return;
      }
      const { [userId]: _removedUser, ...restUsers } =
        typingUsersMap.value[conversationId];
      if (Object.keys(restUsers).length === 0) {
        const { [conversationId]: _removedConversation, ...restMap } =
          typingUsersMap.value;
        typingUsersMap.value = restMap;
      } else {
        typingUsersMap.value[conversationId] = restUsers;
      }
    }

    function clearTypingState(conversationId: string) {
      const { [conversationId]: _removedConversation, ...restMap } =
        typingUsersMap.value;
      typingUsersMap.value = restMap;
      for (const [timerKey, timer] of typingExpireTimers) {
        if (timerKey.startsWith(`${conversationId}:`)) {
          clearTimeout(timer);
          typingExpireTimers.delete(timerKey);
        }
      }
    }

    function updateSessionOnlineByPeer(conversationId: string) {
      const target = sessions.value.find((item) => item.id === conversationId);
      if (!target || target.type !== 1) {
        return;
      }
      const participants = groupMembersMap.value[conversationId] || [];
      const peer = participants.find(
        (item) => item.userId !== currentUserId.value,
      );
      if (!peer) {
        return;
      }
      target.online = !!userPresenceMap.value[peer.userId];
      if (activeSessionId.value === conversationId) {
        activePeerUserId.value = peer.userId;
      }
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
      const mapped = mapMessage(messageRow, conversationId);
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
      chatWsClient.onConversationTyping((payload) => {
        const conversationId =
          payload.conversationId || payload.data?.conversationId;
        const userId = payload.data?.userId;
        if (!conversationId || !userId || userId === currentUserId.value) {
          return;
        }
        setTypingState(
          conversationId,
          userId,
          payload.data?.userName || '对方',
          !!payload.data?.isTyping,
        );
      });
      chatWsClient.onPresenceSnapshot((payload) => {
        const nextPresence: UserPresence = {};
        for (const userId of payload.userIds || []) {
          nextPresence[userId] = true;
        }
        userPresenceMap.value = nextPresence;
        for (const session of sessions.value) {
          updateSessionOnlineByPeer(session.id);
        }
      });
      chatWsClient.onUserPresence((payload) => {
        userPresenceMap.value[payload.userId] = payload.online;
        for (const session of sessions.value) {
          updateSessionOnlineByPeer(session.id);
        }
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

    async function fetchSessions(keyword = '') {
      loadingSessions.value = true;
      try {
        const data = await get_chats({
          params: {
            keyword: keyword || undefined,
            limit: 50,
            page: 1,
          },
        });
        sessions.value = (data.items || []).map((item) => mapSession(item));
      } finally {
        loadingSessions.value = false;
      }
    }

    async function fetchConversationDetail(conversationId: string) {
      await ensureCurrentUserId();
      loadingMessages.value = true;
      try {
        const data = await get_chats_id({ id: conversationId });
        groupMembersMap.value[conversationId] = (data.participants || []).map(
          (item) => mapGroupMember(item),
        );
        sessionMessages.value[conversationId] = (data.messages || []).map(
          (item) => mapMessage(item, conversationId),
        );
        const target = sessions.value.find(
          (item) => item.id === conversationId,
        );
        if (target) {
          target.type = data.conversation.type || target.type;
          target.name = data.conversation.name || target.name;
          target.avatar = data.conversation.avatar || target.avatar;
          target.preview =
            sessionMessages.value[conversationId].at(-1)?.text ||
            target.preview;
          target.time = data.conversation.lastMessageAt
            ? new Date(data.conversation.lastMessageAt).toLocaleDateString()
            : target.time;
        }
        updateSessionOnlineByPeer(conversationId);
      } finally {
        loadingMessages.value = false;
      }
    }

    async function markSessionRead(sessionId: string) {
      const messages = sessionMessages.value[sessionId] || [];
      const latest = messages.at(-1);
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

    async function selectSession(sessionId: string) {
      const previousId = activeSessionId.value;
      if (previousId && previousId !== sessionId) {
        chatWsClient.leaveConversation(previousId);
      }
      activeSessionId.value = sessionId;
      activePeerUserId.value = '';
      chatWsClient.joinConversation(sessionId);
      await fetchConversationDetail(sessionId);
      await markSessionRead(sessionId);
    }

    async function sendMessage(content: string) {
      const textContent = content.trim();
      if (!textContent || !activeSessionId.value) {
        return false;
      }
      await ensureCurrentUserId();
      const payload = {
        clientMsgId: generateClientMsgId(),
        content: { text: textContent },
        type: 1,
      };
      const data = await post_chats_id_messages({
        id: activeSessionId.value,
        body: payload,
      });
      appendIncomingMessage(activeSessionId.value, data);
      return true;
    }

    async function sendAttachment() {
      if (!activeSessionId.value) {
        return false;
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
      return true;
    }

    async function clearSessionMessages(sessionId: string) {
      await delete_chats_id_messages({ id: sessionId });
      sessionMessages.value[sessionId] = [];
      const target = sessions.value.find((item) => item.id === sessionId);
      if (target) {
        target.preview = 'No messages yet';
      }
    }

    async function clearCurrentMessages() {
      if (!activeSessionId.value) {
        return;
      }
      await clearSessionMessages(activeSessionId.value);
    }

    async function removeSession(sessionId: string) {
      chatWsClient.leaveConversation(sessionId);
      await delete_chats_id({ id: sessionId });
      sessions.value = sessions.value.filter((item) => item.id !== sessionId);
      clearTypingState(sessionId);
      const { [sessionId]: _removed, ...restMessages } = sessionMessages.value;
      const { [sessionId]: _removedMembers, ...restMembers } =
        groupMembersMap.value;
      sessionMessages.value = restMessages;
      groupMembersMap.value = restMembers;
      if (activeSessionId.value === sessionId) {
        activeSessionId.value = sessions.value[0]?.id || '';
        if (activeSessionId.value) {
          await fetchConversationDetail(activeSessionId.value);
        }
      }
    }

    async function removeCurrentChat() {
      if (!activeSessionId.value) {
        return;
      }
      const removedId = activeSessionId.value;
      await removeSession(removedId);
    }

    async function createDirectChat(friendId: string, friendName: string) {
      const selfUserId = await ensureCurrentUserId();
      if (!selfUserId) {
        return '';
      }
      const uniqueKey = [selfUserId, friendId].toSorted().join('_');
      const data = await post_chats({
        body: {
          canChat: true,
          isStranger: false,
          name: friendName,
          participantUserIds: [friendId],
          type: 1,
          uniqueKey,
        },
      });
      return data.id;
    }

    async function createGroupChat(
      groupName: string,
      participantUserIds: string[],
    ) {
      const name = groupName.trim();
      const members = [...new Set(participantUserIds)].filter(Boolean);
      if (!name) {
        return '';
      }
      const data = await post_chats({
        body: {
          canChat: true,
          isStranger: false,
          name,
          participantUserIds: members,
          type: 2,
        },
      });
      return data.id;
    }

    async function addGroupMembers(
      conversationId: string,
      participantUserIds: string[],
    ) {
      const members = [...new Set(participantUserIds)].filter(Boolean);
      if (members.length === 0) {
        return;
      }
      await patch_chats_id({
        id: conversationId,
        body: {
          participantUserIds: members,
        },
      });
      await fetchConversationDetail(conversationId);
    }

    async function notifyTyping(isTyping: boolean) {
      if (!activeSessionId.value) {
        return;
      }
      try {
        await post_chats_id_typing({
          id: activeSessionId.value,
          body: {
            isTyping,
          },
        });
      } catch {}
    }

    async function updateGroupName(conversationId: string, name: string) {
      const nextName = name.trim();
      if (!nextName) {
        return;
      }
      const data = await patch_chats_id({
        id: conversationId,
        body: {
          name: nextName,
        },
      });
      const target = sessions.value.find((item) => item.id === conversationId);
      if (target) {
        target.name = data.name || nextName;
      }
    }

    return {
      activeSession,
      activeSessionId,
      clearCurrentMessages,
      clearSessionMessages,
      createDirectChat,
      createGroupChat,
      addGroupMembers,
      currentMessages,
      currentGroupMembers,
      activeTypingNames,
      activeSessionDisplayAvatar,
      activeSessionDisplayName,
      isActiveSessionOnline,
      typingHint,
      currentUserAvatar,
      currentUserId,
      currentUserName,
      ensureCurrentUserId,
      fetchConversationDetail,
      fetchSessions,
      groupMembersMap,
      hasUnreadSessions,
      isActiveGroup,
      loadingMessages,
      loadingSessions,
      markSessionRead,
      removeCurrentChat,
      removeSession,
      selectSession,
      sendAttachment,
      sendMessage,
      notifyTyping,
      sessionMessages,
      sessions,
      setupWs,
      updateGroupName,
    };
  },
);
