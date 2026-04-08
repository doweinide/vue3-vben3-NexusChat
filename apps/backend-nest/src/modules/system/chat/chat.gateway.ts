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

interface WsClientUser {
  id: string;
  sub?: string;
}

type ChatSocket = Socket & {
  data: {
    user?: WsClientUser;
  };
};

@WebSocketGateway({
  namespace: '/chat',
  cors: {
    origin: true,
    credentials: true,
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(ChatGateway.name);

  @WebSocketServer()
  private readonly server!: Server;

  constructor(
    private readonly chatService: ChatService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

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

  async handleConnection(client: ChatSocket) {
    try {
      const token = this.extractToken(client);
      if (!token) {
        client.disconnect(true);
        return;
      }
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
      client.data.user = { id: userId };
      client.join(this.getUserRoom(userId));
      this.logger.log(
        `chat ws connected: user=${userId}, socket=${client.id}`,
      );
    } catch {
      client.disconnect(true);
    }
  }

  handleDisconnect(client: ChatSocket) {
    const userId = client.data.user?.id;
    if (userId) {
      this.logger.log(
        `chat ws disconnected: user=${userId}, socket=${client.id}`,
      );
    }
  }

  @SubscribeMessage('conversation:join')
  async joinConversation(
    @ConnectedSocket() client: ChatSocket,
    @MessageBody() body: { conversationId: string },
  ) {
    const userId = client.data.user?.id;
    if (!userId || !body?.conversationId) {
      return { success: false };
    }
    await this.chatService.assertParticipant(userId, body.conversationId);
    client.join(this.getConversationRoom(body.conversationId));
    return { success: true, conversationId: body.conversationId };
  }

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
    const parsed = MarkConversationReadRequestSchema.parse({
      lastReadMessageId: body.lastReadMessageId,
    });
    const result = await this.chatService.markRead(
      userId,
      body.conversationId,
      parsed,
    );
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

  @SubscribeMessage('message:send')
  async sendMessage(
    @ConnectedSocket() client: ChatSocket,
    @MessageBody()
    body: {
      clientMsgId?: string;
      content: unknown;
      conversationId: string;
      type: number;
    },
  ) {
    const userId = client.data.user?.id;
    if (!userId || !body?.conversationId) {
      return { success: false };
    }
    const parsed = CreateMessageRequestSchema.parse({
      clientMsgId: body.clientMsgId,
      type: body.type,
      content: body.content,
    });
    const result = await this.chatService.createMessage(
      userId,
      body.conversationId,
      parsed,
    );
    const participantUserIds =
      await this.chatService.getConversationParticipantUserIds(
        body.conversationId,
      );
    this.emitMessageCreated(
      body.conversationId,
      participantUserIds,
      result.data,
    );
    return { success: true, messageId: result.data.id, data: result.data };
  }

  private broadcastToUsers(userIds: string[], event: string, payload: unknown) {
    for (const userId of userIds) {
      this.server.to(this.getUserRoom(userId)).emit(event, payload);
    }
  }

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

  private getConversationRoom(conversationId: string) {
    return `conversation:${conversationId}`;
  }

  private getUserRoom(userId: string) {
    return `user:${userId}`;
  }
}
