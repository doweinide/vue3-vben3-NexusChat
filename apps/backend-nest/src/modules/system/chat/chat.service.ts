import { PrismaService } from '@/prisma/prisma.service';
import {
  ConversationQuerySchema,
  ConversationTypingRequestSchema,
  CreateConversationRequestSchema,
  CreateMessageRequestSchema,
  MarkConversationReadRequestSchema,
  ResponseBuilder,
  UpdateConversationRequestSchema,
} from '@/schemas';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

/**
 * 聊天服务层：
 * 负责会话、消息、已读、输入状态与成员管理等核心业务逻辑。
 */
@Injectable()
export class ChatService {
  // 会话参与者缓存，降低频繁广播场景下的数据库查询压力
  private readonly participantCache = new Map<
    string,
    {
      expiresAt: number;
      userIds: string[];
    }
  >();

  private readonly participantCacheTtlMs = 30_000;

  constructor(private readonly prisma: PrismaService) {}

  // 公开参与者校验，供 Gateway 在入房前做权限控制
  async assertParticipant(userId: string, conversationId: string) {
    await this.ensureParticipant(conversationId, userId);
  }

  // 清空会话消息并重置会话游标/未读数
  async clearMessages(userId: string, id: string) {
    await this.ensureParticipant(id, userId);
    const [deleted] = await this.prisma.$transaction([
      this.prisma.message.deleteMany({
        where: { conversationId: id },
      }),
      this.prisma.conversation.update({
        where: { id },
        data: {
          lastMessageAt: null,
        },
      }),
      this.prisma.conversationParticipant.updateMany({
        where: { conversationId: id },
        data: {
          unreadCount: 0,
          lastReadMessageId: null,
        },
      }),
    ]);

    return ResponseBuilder.success(
      {
        conversationId: id,
        deletedCount: deleted.count,
      },
      '清空消息成功',
    );
  }

  // 创建会话：支持单聊与群聊，单聊场景做幂等复用
  async create(
    userId: string,
    body: typeof CreateConversationRequestSchema.Type,
  ) {
    const uniqueUserIds = [...new Set([userId, ...body.participantUserIds])];
    const scene =
      body.scene ??
      (body.type === 2 && body.participantUserIds.length === 0 ? 2 : 1);

    if (body.type === 1 && uniqueUserIds.length !== 2) {
      throw new BadRequestException('单聊必须只有两个用户');
    }

    const userCount = await this.prisma.user.count({
      where: { id: { in: uniqueUserIds } },
    });
    if (userCount !== uniqueUserIds.length) {
      throw new NotFoundException('存在无效的用户ID');
    }

    if (body.type === 1) {
      const existing = await this.prisma.conversation.findFirst({
        where: {
          type: 1,
          participants: {
            every: {
              userId: { in: uniqueUserIds },
            },
          },
          AND: uniqueUserIds.map((id) => ({
            participants: { some: { userId: id } },
          })),
        },
      });
      if (existing) {
        return ResponseBuilder.success(existing, '会话已存在');
      }
    }

    const created = await this.prisma.conversation.create({
      data: {
        type: body.type,
        scene,
        uniqueKey: body.uniqueKey ?? null,
        name: body.name ?? null,
        avatar: body.avatar ?? null,
        isStranger: body.isStranger ?? true,
        canChat: body.canChat ?? false,
        participants: {
          createMany: {
            data: uniqueUserIds.map((id) => {
              let role: null | number = null;
              if (body.type === 2) {
                role = id === userId ? 1 : 3;
              }
              return {
                userId: id,
                role,
              };
            }),
          },
        },
      },
    });

    this.invalidateParticipantCache(created.id);
    return ResponseBuilder.success(created, '创建会话成功');
  }

  // 发送消息：幂等处理 clientMsgId，事务内维护会话与未读计数
  async createMessage(
    userId: string,
    id: string,
    body: typeof CreateMessageRequestSchema.Type,
  ) {
    await this.ensureParticipant(id, userId);
    const sentAt = new Date();
    const trimmedClientMsgId = body.clientMsgId?.trim();

    if (trimmedClientMsgId) {
      const existing = await this.prisma.message.findFirst({
        where: {
          senderId: userId,
          clientMsgId: trimmedClientMsgId,
        },
      });
      if (existing) {
        return ResponseBuilder.success(existing, '消息已存在');
      }
    }

    const message = await this.prisma.$transaction(async (tx) => {
      const createdMessage = await tx.message.create({
        data: {
          conversationId: id,
          senderId: userId,
          clientMsgId: trimmedClientMsgId,
          type: body.type,
          content: body.content as any,
          replyToMessageId: body.replyToMessageId ?? null,
          sentAt,
        },
      });
      await tx.conversation.update({
        where: { id },
        data: {
          lastMessageAt: sentAt,
          lastMessageId: createdMessage.id,
        },
      });
      await tx.conversationParticipant.updateMany({
        where: {
          conversationId: id,
          userId: { not: userId },
        },
        data: {
          unreadCount: { increment: 1 },
        },
      });
      await tx.conversationParticipant.updateMany({
        where: { conversationId: id, userId },
        data: {
          unreadCount: 0,
          lastReadMessageId: createdMessage.id,
          hasSentFirstMessage: true,
        },
      });
      return createdMessage;
    });

    return ResponseBuilder.success(message, '发送消息成功');
  }

  // 分页查询当前用户可见会话，并生成预览字段
  async findAll(userId: string, query: typeof ConversationQuerySchema.Type) {
    const { page = 1, limit = 10, keyword, type } = query;
    const scene = query.scene ?? 1;
    const skip = (page - 1) * limit;

    const conversationWhere: any = {};
    conversationWhere.scene = scene;
    if (type) {
      conversationWhere.type = type;
    }
    if (keyword) {
      conversationWhere.OR = [
        { name: { contains: keyword, mode: 'insensitive' as const } },
        {
          messages: {
            some: {
              content: {
                string_contains: keyword,
              },
            },
          },
        },
      ];
    }

    const where = {
      userId,
      conversation: conversationWhere,
    };

    const [participants, total] = await Promise.all([
      this.prisma.conversationParticipant.findMany({
        where,
        skip,
        take: limit,
        orderBy: [
          { conversation: { lastMessageAt: 'desc' } },
          { conversation: { updatedAt: 'desc' } },
        ],
        include: {
          conversation: {
            include: {
              messages: {
                take: 1,
                orderBy: { sentAt: 'desc' },
              },
            },
          },
        },
      }),
      this.prisma.conversationParticipant.count({ where }),
    ]);

    const items = participants.map((participant) => {
      const lastMessage = participant.conversation.messages[0];
      return {
        id: participant.conversation.id,
        type: participant.conversation.type,
        scene: participant.conversation.scene,
        name: participant.conversation.name,
        avatar: participant.conversation.avatar,
        lastMessageAt: participant.conversation.lastMessageAt,
        createdAt: participant.conversation.createdAt,
        updatedAt: participant.conversation.updatedAt,
        participantId: participant.id,
        lastReadMessageId: participant.lastReadMessageId,
        unreadCount: participant.unreadCount,
        preview: this.getMessagePreview(lastMessage),
      };
    });

    return ResponseBuilder.paginated(items, total, page, limit, '查询成功');
  }

  // 拉取会话详情（会话信息 + 成员 + 全量消息）
  async findOne(userId: string, id: string) {
    await this.ensureParticipant(id, userId);
    const conversation = await this.prisma.conversation.findUnique({
      where: { id },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                name: true,
                avatar: true,
              },
            },
          },
        },
        messages: {
          orderBy: {
            sentAt: 'asc',
          },
        },
      },
    });

    if (!conversation) {
      throw new NotFoundException('会话不存在');
    }

    return ResponseBuilder.success(
      {
        conversation,
        participants: conversation.participants,
        messages: conversation.messages,
      },
      '查询成功',
    );
  }

  // 获取会话参与者列表，带短 TTL 缓存
  async getConversationParticipantUserIds(conversationId: string) {
    const cached = this.participantCache.get(conversationId);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.userIds;
    }
    const participants = await this.prisma.conversationParticipant.findMany({
      where: { conversationId },
      select: { userId: true },
    });
    const userIds = participants.map((item) => item.userId);
    this.participantCache.set(conversationId, {
      userIds,
      expiresAt: Date.now() + this.participantCacheTtlMs,
    });
    return userIds;
  }

  // 标记已读：未传 lastReadMessageId 时自动定位最后一条消息
  async markRead(
    userId: string,
    id: string,
    body: typeof MarkConversationReadRequestSchema.Type,
  ) {
    const participant = await this.ensureParticipant(id, userId);
    let lastReadMessageId = body.lastReadMessageId ?? null;
    if (!lastReadMessageId) {
      const latestMessage = await this.prisma.message.findFirst({
        where: { conversationId: id },
        select: { id: true },
        orderBy: { sentAt: 'desc' },
      });
      lastReadMessageId = latestMessage?.id ?? null;
    }
    await this.prisma.conversationParticipant.update({
      where: { id: participant.id },
      data: {
        lastReadMessageId,
        unreadCount: 0,
      },
    });

    const updated = await this.prisma.conversationParticipant.findUniqueOrThrow(
      {
        where: { id: participant.id },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              name: true,
              avatar: true,
            },
          },
        },
      },
    );

    return ResponseBuilder.success(updated, '标记已读成功');
  }

  // 当前用户退出会话，若无剩余成员则删除会话实体
  async remove(userId: string, id: string) {
    const participant = await this.ensureParticipant(id, userId);

    await this.prisma.$transaction(async (tx) => {
      await tx.conversationParticipant.delete({
        where: { id: participant.id },
      });
      const remain = await tx.conversationParticipant.count({
        where: { conversationId: id },
      });
      if (remain === 0) {
        await tx.conversation.delete({
          where: { id },
        });
      }
    });

    this.invalidateParticipantCache(id);
    return ResponseBuilder.success(
      {
        id,
        message: '退出会话成功',
      },
      '退出会话成功',
    );
  }

  // 输入状态上报，仅产出 payload，广播由 Controller/Gateway 负责
  async reportTyping(
    userId: string,
    id: string,
    body: typeof ConversationTypingRequestSchema.Type,
  ) {
    await this.ensureParticipant(id, userId);
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        name: true,
        username: true,
      },
    });
    const payload = {
      conversationId: id,
      isTyping: body.isTyping,
      sentAt: new Date(),
      userId,
      userName: user?.name || user?.username || userId,
    };
    return ResponseBuilder.success(payload, '输入状态上报成功');
  }

  // 更新会话资料；群聊额外支持“拉人”
  async update(
    userId: string,
    id: string,
    body: typeof UpdateConversationRequestSchema.Type,
  ) {
    await this.ensureParticipant(id, userId);
    const conversation = await this.prisma.conversation.findUnique({
      where: { id },
      include: {
        participants: {
          select: { userId: true },
        },
      },
    });
    if (!conversation) {
      throw new NotFoundException('会话不存在');
    }
    if (body.participantUserIds && conversation.type !== 2) {
      throw new BadRequestException('仅群聊支持拉人');
    }

    const existingUserIds = new Set(
      conversation.participants.map((item) => item.userId),
    );
    const appendUserIds = [...new Set(body.participantUserIds || [])].filter(
      (targetUserId) => !existingUserIds.has(targetUserId),
    );
    if (appendUserIds.length > 0) {
      const userCount = await this.prisma.user.count({
        where: { id: { in: appendUserIds } },
      });
      if (userCount !== appendUserIds.length) {
        throw new NotFoundException('存在无效的用户ID');
      }
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const updatedConversation = await tx.conversation.update({
        where: { id },
        data: {
          name: body.name,
          avatar: body.avatar,
          canChat: body.canChat,
          isStranger: body.isStranger,
        },
      });
      if (appendUserIds.length > 0) {
        await tx.conversationParticipant.createMany({
          data: appendUserIds.map((targetUserId) => ({
            conversationId: id,
            role: 3,
            userId: targetUserId,
          })),
          skipDuplicates: true,
        });
      }
      return updatedConversation;
    });

    if (appendUserIds.length > 0) {
      this.invalidateParticipantCache(id);
    }

    return ResponseBuilder.success(updated, '更新会话成功');
  }

  // 统一会话参与权限校验
  private async ensureParticipant(conversationId: string, userId: string) {
    const participant = await this.prisma.conversationParticipant.findFirst({
      where: { conversationId, userId },
      select: { id: true },
    });
    if (!participant) {
      throw new NotFoundException('会话不存在或无访问权限');
    }
    return participant;
  }

  // 生成会话列表中的摘要文案
  private getMessagePreview(
    message?: null | {
      content: any;
      type: number;
    },
  ) {
    if (!message) {
      return 'Start a conversation...';
    }
    if (message.type === 1) {
      if (typeof message.content === 'string') {
        return message.content;
      }
      if (typeof message.content === 'object' && message.content?.text) {
        return String(message.content.text);
      }
    }
    if (message.type === 2) {
      return '[图片]';
    }
    if (message.type === 3) {
      return '[文件]';
    }
    if (message.type === 4) {
      return '[系统消息]';
    }
    if (message.type === 5) {
      return '[撤回消息]';
    }
    return 'New message';
  }

  // 会话成员变更时主动失效缓存
  private invalidateParticipantCache(conversationId: string) {
    this.participantCache.delete(conversationId);
  }
}
