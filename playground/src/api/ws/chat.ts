import type { Socket } from 'socket.io-client';

import { useAppConfig } from '@vben/hooks';

import { io } from 'socket.io-client';

/**
 * 会话已读事件负载
 */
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

/**
 * 新消息事件负载
 */
type MessageNewEvent = {
  conversationId: string;
  message: any;
};

type ConversationTypingEvent = {
  conversationId: string;
  data?: {
    conversationId?: string;
    isTyping: boolean;
    sentAt: string;
    userId: string;
    userName: string;
  };
};

type PresenceSnapshotEvent = {
  userIds: string[];
};

type UserPresenceEvent = {
  online: boolean;
  userId: string;
};

/**
 * WebSocket 业务层确认回执响应
 */
type WsAckResponse = {
  [key: string]: any;
  messageId?: string;
  participantId?: string;
  success: boolean;
};

/**
 * WebSocket 连接状态枚举
 */
type WsConnectionState =
  | 'connected' // 已连接
  | 'connecting' // 连接中
  | 'disconnected' // 逻辑断开
  | 'error' // 发生错误
  | 'idle' // 空闲/初始状态
  | 'reconnecting'; // 自动重连中

/**
 * 状态变更事件负载
 */
type WsStatePayload = {
  attempts?: number; // 当前重试次数
  reason?: string; // 断开/错误原因
  state: WsConnectionState;
};

/**
 * 鉴权失败事件负载
 */
type WsAuthFailurePayload = {
  message: string;
};

/**
 * 离线待执行任务定义
 */
type QueuedTask = {
  createdAt: number; // 任务创建时间
  event: string; // 事件名称
  payload: any; // 发送数据
  reject?: (reason?: any) => void; // Promise 拒绝回调
  resolve?: (value: any) => void; // Promise 成功回调
  withAck: boolean; // 是否需要等待回执
};

/**
 * 企业级聊天 WebSocket 客户端封装
 * 功能清单：自动重连、状态监听、离线队列补发、任务 TTL、鉴权失效智能识别
 */
class ChatWsClient {
  /** 鉴权失败监听器集合 */
  private readonly authFailureListeners = new Set<
    (payload: WsAuthFailurePayload) => void
  >();

  /** 离线待发送任务队列 */
  private pendingQueue: QueuedTask[] = [];

  /** 队列最大长度限制，防止内存溢出 */
  private readonly queueLimit = 300;

  /** 离线任务生存时间 (1分钟)，超过此时间不再补发 */
  private readonly queueTaskTtlMs = 60_000;

  /** Socket.io 实例 */
  private socket: null | Socket = null;

  /** 当前客户端连接状态 */
  private state: WsConnectionState = 'idle';

  /** 状态变更监听器集合 */
  private readonly stateListeners = new Set<
    (payload: WsStatePayload) => void
  >();

  /**
   * 建立 WebSocket 连接
   * @param token 鉴权令牌
   */
  connect(token: null | string) {
    if (!token) return null;

    // 如果已存在 socket 实例，更新 token 并尝试重连
    if (this.socket) {
      this.socket.auth = { token: `Bearer ${token}` };
      if (!this.socket.connected) {
        this.setState('connecting');
        this.socket.connect();
      }
      return this.socket;
    }

    const namespaceUrl = this.getNamespaceUrl();
    this.socket = io(namespaceUrl, {
      auth: { token: `Bearer ${token}` },
      autoConnect: true,
      reconnection: true, // 开启自动重连
      reconnectionAttempts: 5, // 最大重试次数
      reconnectionDelay: 1000, // 基础重试延迟
      reconnectionDelayMax: 5000, // 最大延迟（指数退避上限）
    });

    this.bindSocketLifecycle();
    this.setState('connecting');
    return this.socket;
  }

  /**
   * 断开连接并清理资源
   */
  disconnect() {
    if (!this.socket) return;
    this.socket.disconnect();
    this.socket = null;
    this.pendingQueue = [];
    this.setState('idle');
  }

  /**
   * 消息已读反馈
   */
  emitReadConversation(payload: {
    conversationId: string;
    lastReadMessageId?: string;
  }) {
    return this.emitEvent('conversation:read', payload, {
      queueWhenOffline: true,
      withAck: true,
    });
  }

  /**
   * 发送聊天消息
   */
  emitSendMessage(payload: {
    clientMsgId?: string;
    content: unknown;
    conversationId: string;
    type: number;
  }) {
    return this.emitEvent('message:send', payload, {
      queueWhenOffline: true,
      withAck: true,
    });
  }

  /** 获取当前连接状态 */
  getState() {
    return this.state;
  }

  /** 加入会话房间 */
  joinConversation(conversationId: string) {
    return this.emitEvent(
      'conversation:join',
      { conversationId },
      {
        queueWhenOffline: true,
        withAck: false,
      },
    );
  }

  /** 离开会话房间 */
  leaveConversation(conversationId: string) {
    return this.emitEvent(
      'conversation:leave',
      { conversationId },
      {
        queueWhenOffline: true,
        withAck: false,
      },
    );
  }

  /** 取消鉴权失败监听 */
  offAuthFailure(handler: (payload: WsAuthFailurePayload) => void) {
    this.authFailureListeners.delete(handler);
  }

  /** 取消已读事件监听 */
  offConversationRead(handler: (payload: ConversationReadEvent) => void) {
    this.socket?.off('conversation:read', handler);
  }

  offConversationTyping(handler: (payload: ConversationTypingEvent) => void) {
    this.socket?.off('conversation:typing', handler);
  }

  /** 取消新消息监听 */
  offMessageNew(handler: (payload: MessageNewEvent) => void) {
    this.socket?.off('message:new', handler);
  }

  offPresenceSnapshot(handler: (payload: PresenceSnapshotEvent) => void) {
    this.socket?.off('presence:snapshot', handler);
  }

  /** 取消状态变更监听 */
  offStateChange(handler: (payload: WsStatePayload) => void) {
    this.stateListeners.delete(handler);
  }

  offUserPresence(handler: (payload: UserPresenceEvent) => void) {
    this.socket?.off('user:presence', handler);
  }

  /** 注册鉴权失败监听 */
  onAuthFailure(handler: (payload: WsAuthFailurePayload) => void) {
    this.authFailureListeners.add(handler);
  }

  /** 注册已读事件监听 */
  onConversationRead(handler: (payload: ConversationReadEvent) => void) {
    this.socket?.on('conversation:read', handler);
  }

  onConversationTyping(handler: (payload: ConversationTypingEvent) => void) {
    this.socket?.on('conversation:typing', handler);
  }

  /** 注册新消息监听 */
  onMessageNew(handler: (payload: MessageNewEvent) => void) {
    this.socket?.on('message:new', handler);
  }

  onPresenceSnapshot(handler: (payload: PresenceSnapshotEvent) => void) {
    this.socket?.on('presence:snapshot', handler);
  }

  /** 注册状态变更监听 */
  onStateChange(handler: (payload: WsStatePayload) => void) {
    this.stateListeners.add(handler);
  }

  onUserPresence(handler: (payload: UserPresenceEvent) => void) {
    this.socket?.on('user:presence', handler);
  }

  /**
   * 绑定原生 Socket 生命周期事件
   */
  private bindSocketLifecycle() {
    if (!this.socket) return;

    // 连接成功
    this.socket.on('connect', () => {
      this.setState('connected');
      void this.flushQueue(); // 连接成功后立即清空离线队列
    });

    // 连接断开 (系统级/逻辑级)
    this.socket.on('disconnect', (reason) => {
      this.setState('disconnected', { reason });
    });

    // 连接错误处理
    this.socket.on('connect_error', (error: any) => {
      const reason = this.extractErrorMessage(error);
      // 特殊处理鉴权错误，防止死循环重连
      if (this.isAuthFailureError(reason)) {
        this.setState('error', { reason });
        this.notifyAuthFailure({ message: reason });
        this.socket?.disconnect(); // 主动断开
        return;
      }
      this.setState('error', { reason });
    });

    // 重连尝试中
    this.socket.io.on('reconnect_attempt', (attempts) => {
      this.setState('reconnecting', { attempts });
    });

    // 重连成功
    this.socket.io.on('reconnect', () => {
      this.setState('connected');
      void this.flushQueue();
    });
  }

  /**
   * 统一事件发射层，处理离线队列逻辑
   */
  private emitEvent(
    event: string,
    payload: any,
    options: { queueWhenOffline: boolean; withAck: boolean },
  ) {
    const socket = this.socket;

    // 连接不可用时的离线入队处理
    if (!socket || !socket.connected) {
      if (!options.queueWhenOffline) return Promise.resolve(undefined);

      return new Promise((resolve, reject) => {
        this.enqueueTask({
          createdAt: Date.now(),
          event,
          payload,
          reject,
          resolve,
          withAck: options.withAck,
        });
      });
    }

    // 无需回执的普通发送
    if (!options.withAck) {
      socket.emit(event, payload);
      return Promise.resolve(undefined);
    }

    // 需要 ACK 回执的发送
    return this.emitWithAck(event, payload);
  }

  /**
   * 带回执确认的消息发射 (Promise 化)
   * @param event 事件名称
   * @param payload 事件负载
   * @param timeout 超时时间，默认 8s
   */
  private emitWithAck(event: string, payload: any, timeout = 8000) {
    return new Promise<WsAckResponse>((resolve, reject) => {
      if (!this.socket) {
        reject(new Error('ws socket is not initialized'));
        return;
      }
      // 利用 socket.io 底层的 timeout 机制
      this.socket
        .timeout(timeout)
        .emit(event, payload, (err: any, res: any) => {
          if (err) {
            reject(err);
            return;
          }
          resolve((res || { success: true }) as WsAckResponse);
        });
    });
  }

  /**
   * 任务入队
   */
  private enqueueTask(task: QueuedTask) {
    this.pendingQueue.push(task);
    // 超过长度限制，移除最老的消息并抛错
    if (this.pendingQueue.length > this.queueLimit) {
      const dropped = this.pendingQueue.shift();
      dropped?.reject?.(new Error('ws queue overflow'));
    }
  }

  /**
   * 多维度提取 Socket.io 错误信息
   */
  private extractErrorMessage(error: any) {
    if (typeof error?.message === 'string' && error.message)
      return error.message;
    if (typeof error?.description === 'string' && error.description)
      return error.description;
    if (typeof error?.data?.message === 'string' && error.data.message)
      return error.data.message;
    return 'unknown ws error';
  }

  /**
   * 执行并清空任务队列
   */
  private async flushQueue() {
    if (!this.socket?.connected || this.pendingQueue.length === 0) return;

    const queue = [...this.pendingQueue];
    this.pendingQueue = [];

    for (const task of queue) {
      // 检查任务是否过期
      if (Date.now() - task.createdAt > this.queueTaskTtlMs) {
        task.reject?.(new Error('ws queued task expired'));
        continue;
      }

      try {
        if (task.withAck) {
          const res = await this.emitWithAck(task.event, task.payload);
          task.resolve?.(res);
        } else {
          this.socket.emit(task.event, task.payload);
          task.resolve?.(undefined);
        }
      } catch (error) {
        task.reject?.(error);
      }
    }
  }

  /**
   * 根据环境变量构建 WebSocket URL
   */
  private getNamespaceUrl() {
    const wsUrl = import.meta.env.VITE_GLOB_WS_URL?.trim();
    if (wsUrl) return wsUrl.replace(/\/+$/, '');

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

  /**
   * 关键字识别鉴权失败
   */
  private isAuthFailureError(message: string) {
    const normalized = message.toLowerCase();
    return (
      normalized.includes('unauthorized') ||
      normalized.includes('forbidden') ||
      normalized.includes('jwt') ||
      normalized.includes('token') ||
      normalized.includes('401')
    );
  }

  /** 广播鉴权失败事件 */
  private notifyAuthFailure(payload: WsAuthFailurePayload) {
    for (const listener of this.authFailureListeners) {
      listener(payload);
    }
  }

  /** 更新状态并通知所有订阅者 */
  private setState(
    state: WsConnectionState,
    meta?: { attempts?: number; reason?: string },
  ) {
    this.state = state;
    const payload: WsStatePayload = {
      attempts: meta?.attempts,
      reason: meta?.reason,
      state,
    };
    for (const listener of this.stateListeners) {
      listener(payload);
    }
  }
}

/** 导出全局单例客户端 */
export const chatWsClient = new ChatWsClient();
