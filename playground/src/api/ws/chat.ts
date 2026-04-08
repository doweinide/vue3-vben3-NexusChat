import type { Socket } from 'socket.io-client';

import { useAppConfig } from '@vben/hooks';

import { io } from 'socket.io-client';

type ConversationReadEvent = {
  conversationId: string;
  data?: {
    id: string;
    lastReadMessageId?: string;
    unreadCount?: number;
    userId?: string;
  };
  userId?: string;
};

type MessageNewEvent = {
  conversationId: string;
  message: any;
};

class ChatWsClient {
  private socket: null | Socket = null;

  connect(token: null | string) {
    if (!token) {
      return null;
    }
    if (this.socket?.connected) {
      return this.socket;
    }
    const namespaceUrl = this.getNamespaceUrl();
    this.socket = io(namespaceUrl, {
      auth: {
        token: `Bearer ${token}`,
      },
      autoConnect: true,
      reconnection: true,
    });
    return this.socket;
  }

  disconnect() {
    if (!this.socket) {
      return;
    }
    this.socket.disconnect();
    this.socket = null;
  }

  emitReadConversation(payload: {
    conversationId: string;
    lastReadMessageId?: string;
  }) {
    this.socket?.emit('conversation:read', payload);
  }

  emitSendMessage(payload: {
    clientMsgId?: string;
    content: unknown;
    conversationId: string;
    type: number;
  }) {
    this.socket?.emit('message:send', payload);
  }

  joinConversation(conversationId: string) {
    this.socket?.emit('conversation:join', { conversationId });
  }

  leaveConversation(conversationId: string) {
    this.socket?.emit('conversation:leave', { conversationId });
  }

  offConversationRead(handler: (payload: ConversationReadEvent) => void) {
    this.socket?.off('conversation:read', handler);
  }

  offMessageNew(handler: (payload: MessageNewEvent) => void) {
    this.socket?.off('message:new', handler);
  }

  onConversationRead(handler: (payload: ConversationReadEvent) => void) {
    this.socket?.on('conversation:read', handler);
  }

  onMessageNew(handler: (payload: MessageNewEvent) => void) {
    this.socket?.on('message:new', handler);
  }

  private getNamespaceUrl() {
    const wsUrl = import.meta.env.VITE_GLOB_WS_URL?.trim();
    if (wsUrl) {
      return wsUrl.replace(/\/+$/, '');
    }
    const { apiURL } = useAppConfig(import.meta.env, import.meta.env.PROD);
    if (/^https?:\/\//i.test(apiURL)) {
      const parsed = new URL(apiURL, window.location.origin);
      return `${parsed.origin}/chat`;
    }
    if (import.meta.env.DEV) {
      return `${window.location.protocol}//${window.location.hostname}:4100/chat`;
    }
    const parsed = new URL(apiURL, window.location.origin);
    return `${parsed.origin}/chat`;
  }
}

export const chatWsClient = new ChatWsClient();
