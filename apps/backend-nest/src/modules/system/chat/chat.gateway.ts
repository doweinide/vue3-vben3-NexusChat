import process from 'node:process';

import {
  CreateMessageRequestSchema,
  MarkConversationReadRequestSchema,
} from '@/schemas';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

import { ChatService } from './chat.service';

/**
 * 定义 WebSocket 客户端用户信息接口
 */
interface WsClientUser {
  id: string;
  sub?: string;
}

/**
 * 扩展 Socket 类型，以便在 socket.data 中存储用户信息
 */
type ChatSocket = Socket & {
  data: {
    user?: WsClientUser;
  };
};

@WebSocketGateway({
  namespace: '/chat', // 指定命名空间为 /chat
  cors: {
    origin: true, // 允许跨域
    credentials: true,
  },
  pingInterval: 5000,
  pingTimeout: 6000,
})
/**
 * 聊天 WebSocket 网关：
 * 负责连接鉴权、房间管理、实时消息分发、在线状态广播。
 */
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(ChatGateway.name);

  // 注入 Socket.io 的服务端实例
  @WebSocketServer()
  private readonly server!: Server;
  private readonly userSocketIds = new Map<string, Set<string>>();

  constructor(
    private readonly chatService: ChatService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * 推送“已读”事件给相关参与者
   */
  emitConversationRead(
    conversationId: string,
    actorUserId: string,
    participantUserIds: string[],
    payload: unknown,
  ) {
    this.broadcastToUsers(participantUserIds, 'conversation:read', {
      conversationId,
      userId: actorUserId,
      data: payload,
    });
  }

  /**
   * 推送“输入中”事件给同会话其他成员（排除触发者本人）。
   */
  emitConversationTyping(
    conversationId: string,
    actorUserId: string,
    participantUserIds: string[],
    payload: unknown,
  ) {
    this.broadcastToUsers(
      participantUserIds.filter((userId) => userId !== actorUserId),
      'conversation:typing',
      {
        conversationId,
        data: payload,
      },
    );
  }

  /**
   * 推送“新消息”事件给相关参与者
   */
  emitMessageCreated(
    conversationId: string,
    participantUserIds: string[],
    payload: unknown,
  ) {
    this.broadcastToUsers(participantUserIds, 'message:new', {
      conversationId,
      message: payload,
    });
  }

  /**
   * 广播用户在线/离线状态变化。
   */
  emitUserPresence(online: boolean, userId: string) {
    this.server.emit('user:presence', {
      online,
      userId,
    });
  }

  /**
   * 处理客户端连接逻辑（连接时的生命周期钩子）
   */
  async handleConnection(client: ChatSocket) {
    try {
      // 1. 提取并校验 JWT Token
      const token = this.extractToken(client);
      if (!token) {
        client.disconnect(true); // 无令牌则强制断开
        return;
      }

      // 2. 验证 Token 有效性
      const payload = await this.jwtService.verifyAsync<WsClientUser>(token, {
        secret:
          this.configService.get<string>('JWT_SECRET') ||
          process.env.JWT_SECRET ||
          'your-secret-key',
      });

      const userId = payload?.id || payload?.sub;
      if (!userId) {
        client.disconnect(true);
        return;
      }

      // 3. 将用户信息存入 socket 实例，方便后续方法使用
      client.data.user = { id: userId };

      // 4. 让当前连接加入对应的“用户房间”，方便针对单个用户推送消息
      client.join(this.getUserRoom(userId));
      this.registerUserSocket(userId, client.id);
      client.emit('presence:snapshot', {
        userIds: [...this.userSocketIds.keys()],
      });

      this.logger.log(`chat ws connected: user=${userId}, socket=${client.id}`);
    } catch {
      // 验证失败直接断开
      client.disconnect(true);
    }
  }

  /**
   * 处理客户端断开连接逻辑
   */
  handleDisconnect(client: ChatSocket) {
    const userId = client.data.user?.id;
    if (userId) {
      this.unregisterUserSocket(userId, client.id);
      this.logger.log(
        `chat ws disconnected: user=${userId}, socket=${client.id}`,
      );
    }
  }

  /**
   * 订阅事件：进入某个会话（房间）
   */
  @SubscribeMessage('conversation:join')
  async joinConversation(
    @ConnectedSocket() client: ChatSocket,
    @MessageBody() body: { conversationId: string },
  ) {
    const userId = client.data.user?.id;
    if (!userId || !body?.conversationId) {
      return { success: false };
    }

    // 鉴权：确认用户是否有权进入该会话
    await this.chatService.assertParticipant(userId, body.conversationId);

    // 加入 Socket.io 房间
    client.join(this.getConversationRoom(body.conversationId));
    return { success: true, conversationId: body.conversationId };
  }

  /**
   * 订阅事件：离开某个会话（房间）
   */
  @SubscribeMessage('conversation:leave')
  leaveConversation(
    @ConnectedSocket() client: ChatSocket,
    @MessageBody() body: { conversationId: string },
  ) {
    if (!body?.conversationId) {
      return { success: false };
    }
    client.leave(this.getConversationRoom(body.conversationId));
    return { success: true, conversationId: body.conversationId };
  }

  /**
   * 订阅事件：标记消息已读
   */
  @SubscribeMessage('conversation:read')
  async markConversationRead(
    @ConnectedSocket() client: ChatSocket,
    @MessageBody()
    body: {
      conversationId: string;
      lastReadMessageId?: string;
    },
  ) {
    const userId = client.data.user?.id;
    if (!userId || !body?.conversationId) {
      return { success: false };
    }

    // 校验输入数据
    const parsed = MarkConversationReadRequestSchema.parse({
      lastReadMessageId: body.lastReadMessageId,
    });

    // 调用服务层更新数据库状态
    const result = await this.chatService.markRead(
      userId,
      body.conversationId,
      parsed,
    );

    // 获取会话所有参与者，实时通知他们“我已读了消息”
    const participantUserIds =
      await this.chatService.getConversationParticipantUserIds(
        body.conversationId,
      );
    this.emitConversationRead(
      body.conversationId,
      userId,
      participantUserIds,
      result.data,
    );

    return { success: true, participantId: result.data.id, data: result.data };
  }

  /**
   * 订阅事件：发送消息
   */
  @SubscribeMessage('message:send')
  async sendMessage(
    @ConnectedSocket() client: ChatSocket,
    @MessageBody()
    body: {
      clientMsgId?: string; // 客户端生成的临时 ID，用于回执匹配
      content: unknown;
      conversationId: string;
      type: number;
    },
  ) {
    const userId = client.data.user?.id;
    if (!userId || !body?.conversationId) {
      return { success: false };
    }

    // 1. 校验消息格式
    const parsed = CreateMessageRequestSchema.parse({
      clientMsgId: body.clientMsgId,
      type: body.type,
      content: body.content,
    });

    // 2. 保存消息到数据库
    const result = await this.chatService.createMessage(
      userId,
      body.conversationId,
      parsed,
    );

    // 3. 找到会话中的所有用户，广播这条新消息
    const participantUserIds =
      await this.chatService.getConversationParticipantUserIds(
        body.conversationId,
      );
    this.emitMessageCreated(
      body.conversationId,
      participantUserIds,
      result.data,
    );

    // 4. 给发送者返回确认回执
    return { success: true, messageId: result.data.id, data: result.data };
  }

  /**
   * 辅助方法：循环向一组用户推送消息
   * 这里利用了 handleConnection 中让用户加入的个人房间（user:id）
   */
  private broadcastToUsers(userIds: string[], event: string, payload: unknown) {
    for (const userId of userIds) {
      this.server.to(this.getUserRoom(userId)).emit(event, payload);
    }
  }

  /**
   * 辅助方法：从握手信息（auth 或 headers）中提取 JWT Token
   */
  private extractToken(client: ChatSocket) {
    const authToken = client.handshake.auth?.token;
    if (typeof authToken === 'string' && authToken.trim()) {
      return authToken.replace(/^Bearer\s+/i, '').trim();
    }
    const authorization = client.handshake.headers.authorization;
    if (typeof authorization === 'string' && authorization.trim()) {
      return authorization.replace(/^Bearer\s+/i, '').trim();
    }
    return null;
  }

  /**
   * 辅助方法：生成会话房间名称
   */
  private getConversationRoom(conversationId: string) {
    return `conversation:${conversationId}`;
  }

  /**
   * 辅助方法：生成个人房间名称
   */
  private getUserRoom(userId: string) {
    return `user:${userId}`;
  }

  /**
   * 记录用户连接 socket，支持同一用户多端在线。
   */
  private registerUserSocket(userId: string, socketId: string) {
    const sockets = this.userSocketIds.get(userId) || new Set<string>();
    const wasOnline = sockets.size > 0;
    sockets.add(socketId);
    this.userSocketIds.set(userId, sockets);
    if (!wasOnline) {
      this.emitUserPresence(true, userId);
    }
  }

  /**
   * 注销用户连接 socket，仅当最后一个连接断开时才广播离线。
   */
  private unregisterUserSocket(userId: string, socketId: string) {
    const sockets = this.userSocketIds.get(userId);
    if (!sockets) {
      return;
    }
    sockets.delete(socketId);
    if (sockets.size === 0) {
      this.userSocketIds.delete(userId);
      this.emitUserPresence(false, userId);
      return;
    }
    this.userSocketIds.set(userId, sockets);
  }
}
