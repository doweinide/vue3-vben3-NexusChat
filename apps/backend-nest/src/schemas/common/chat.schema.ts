import { zPro as z } from '@/utils/zod/z-enhanced';

import {
  createPaginatedResponseSchema,
  createResponseSchema,
  createSchema,
} from '../base/base.schema';

export const ConversationTypeSchema = createSchema(
  z.number().int().min(1).max(2),
  'ConversationType',
  '会话类型',
);

export const ConversationSceneSchema = createSchema(
  z.number().int().min(1).max(2),
  'ConversationScene',
  '会话场景（1=真人聊天，2=AI聊天）',
);

export const ParticipantRoleSchema = createSchema(
  z.number().int().min(1).max(3),
  'ParticipantRole',
  '会话成员角色',
);

export const MessageTypeSchema = createSchema(
  z.number().int().min(1).max(5),
  'MessageType',
  '消息类型',
);

export const ConversationParticipantSchema = createSchema(
  z.object({
    id: z.string().describe('会话成员ID'),
    conversationId: z.string().describe('会话ID'),
    userId: z.string().describe('用户ID'),
    lastReadMessageId: z
      .string()
      .nullable()
      .optional()
      .describe('最后已读消息ID'),
    unreadCount: z.number().int().min(0).describe('未读消息数'),
    isPinned: z.boolean().describe('是否置顶'),
    mute: z.boolean().describe('是否免打扰'),
    isDeleted: z.boolean().describe('是否删除会话'),
    hasSentFirstMessage: z.boolean().describe('是否已发送首条消息'),
    role: z.number().int().nullable().optional().describe('成员角色'),
    createdAt: z.date().describe('创建时间'),
    updatedAt: z.date().describe('更新时间'),
    user: z
      .object({
        id: z.string().describe('用户ID'),
        username: z.string().describe('用户名'),
        name: z.string().nullable().optional().describe('昵称'),
        avatar: z.string().nullable().optional().describe('头像'),
      })
      .optional()
      .nullable()
      .describe('成员用户信息'),
  }),
  'ConversationParticipant',
  '会话成员',
);

export const MessageSchema = createSchema(
  z.object({
    id: z.string().describe('消息ID'),
    conversationId: z.string().describe('会话ID'),
    senderId: z.string().describe('发送者用户ID'),
    clientMsgId: z
      .string()
      .nullable()
      .optional()
      .describe('客户端消息ID（幂等键）'),
    type: z.number().int().min(1).max(5).describe('消息类型'),
    content: z.any().describe('消息内容'),
    status: z.number().int().describe('消息状态'),
    isRecalled: z.boolean().describe('是否撤回'),
    replyToMessageId: z.string().nullable().optional().describe('引用消息ID'),
    sentAt: z.date().describe('发送时间'),
    createdAt: z.date().describe('创建时间'),
    updatedAt: z.date().describe('更新时间'),
  }),
  'Message',
  '消息',
);

export const ConversationSchema = createSchema(
  z.object({
    id: z.string().describe('会话ID'),
    type: z.number().int().min(1).max(2).describe('会话类型'),
    scene: z
      .number()
      .int()
      .min(1)
      .max(2)
      .describe('会话场景（1=真人聊天，2=AI聊天）'),
    name: z.string().nullable().optional().describe('会话名称'),
    avatar: z.string().nullable().optional().describe('会话头像'),
    uniqueKey: z.string().nullable().optional().describe('私聊唯一键'),
    isStranger: z.boolean().describe('是否陌生人会话'),
    canChat: z.boolean().describe('是否可继续聊天'),
    lastMessageId: z.string().nullable().optional().describe('最后一条消息ID'),
    lastMessageAt: z.date().nullable().optional().describe('最后消息时间'),
    createdAt: z.date().describe('创建时间'),
    updatedAt: z.date().describe('更新时间'),
  }),
  'Conversation',
  '会话',
);

export const ConversationListItemSchema = createSchema(
  ConversationSchema.extend({
    preview: z.string().describe('会话预览'),
    unreadCount: z.number().int().min(0).describe('当前用户未读数'),
    participantId: z.string().describe('当前用户在会话中的成员ID'),
    lastReadMessageId: z
      .string()
      .nullable()
      .optional()
      .describe('当前用户最后已读消息ID'),
  }),
  'ConversationListItem',
  '会话列表项',
);

export const ConversationDetailSchema = createSchema(
  z.object({
    conversation: ConversationSchema.describe('会话信息'),
    participants: z.array(ConversationParticipantSchema).describe('会话成员'),
    messages: z.array(MessageSchema).describe('消息列表'),
  }),
  'ConversationDetail',
  '会话详情',
);

export const ConversationQuerySchema = createSchema(
  z.object({
    page: z.coerce.number().min(1).default(1).describe('页码，从1开始'),
    limit: z.coerce
      .number()
      .min(1)
      .max(100)
      .default(10)
      .describe('每页数量，最大100条'),
    keyword: z.string().optional().describe('关键词搜索'),
    type: z.coerce
      .number()
      .int()
      .min(1)
      .max(2)
      .optional()
      .describe('按会话类型筛选'),
    scene: z.coerce
      .number()
      .int()
      .min(1)
      .max(2)
      .optional()
      .describe('按会话场景筛选（1=真人聊天，2=AI聊天）'),
  }),
  'ConversationQuery',
  '会话查询参数',
);

export const CreateConversationRequestSchema = createSchema(
  z
    .object({
      type: z.coerce.number().int().min(1).max(2).describe('会话类型'),
      scene: z.coerce
        .number()
        .int()
        .min(1)
        .max(2)
        .optional()
        .default(1)
        .describe('会话场景（1=真人聊天，2=AI聊天）'),
      uniqueKey: z.string().max(255).optional().describe('私聊唯一键'),
      name: z.string().max(100).nullable().optional().describe('会话名称'),
      avatar: z.string().max(500).nullable().optional().describe('会话头像'),
      isStranger: z
        .boolean()
        .optional()
        .default(true)
        .describe('是否陌生人会话'),
      canChat: z.boolean().optional().default(false).describe('是否可继续聊天'),
      participantUserIds: z
        .array(z.string())
        .default([])
        .describe('参与会话的用户ID列表（不包含当前用户也可）'),
    })
    .superRefine((value, ctx) => {
      if (value.type === 1 && value.participantUserIds.length !== 1) {
        ctx.addIssue({
          code: 'custom',
          message: '单聊必须且只能指定一个对方用户',
          path: ['participantUserIds'],
        });
      }
    }),
  'CreateConversationRequest',
  '创建会话请求',
);

export const UpdateConversationRequestSchema = createSchema(
  z.object({
    name: z.string().max(100).nullable().optional().describe('会话名称'),
    avatar: z.string().max(500).nullable().optional().describe('会话头像'),
    canChat: z.boolean().optional().describe('是否允许继续聊天'),
    isStranger: z.boolean().optional().describe('是否陌生人会话'),
    participantUserIds: z
      .array(z.string())
      .min(1)
      .optional()
      .describe('新增群成员用户ID列表'),
  }),
  'UpdateConversationRequest',
  '更新会话请求',
);

export const CreateMessageRequestSchema = createSchema(
  z.object({
    clientMsgId: z
      .string()
      .min(8)
      .max(64)
      .optional()
      .describe('客户端消息ID，建议前端生成用于幂等'),
    type: z.coerce.number().int().min(1).max(5).describe('消息类型'),
    content: z.any().describe('消息内容'),
    replyToMessageId: z.string().optional().describe('引用消息ID'),
  }),
  'CreateMessageRequest',
  '发送消息请求',
);

export const MarkConversationReadRequestSchema = createSchema(
  z.object({
    lastReadMessageId: z.string().optional().describe('已读到的消息ID'),
  }),
  'MarkConversationReadRequest',
  '标记会话已读请求',
);

export const ConversationTypingRequestSchema = createSchema(
  z.object({
    isTyping: z.boolean().default(true).describe('是否正在输入'),
  }),
  'ConversationTypingRequest',
  '会话输入状态上报请求',
);

export const ConversationResponseSchema = createResponseSchema(
  ConversationSchema,
  'ConversationResponse',
  '会话响应',
);

export const ConversationDetailResponseSchema = createResponseSchema(
  ConversationDetailSchema,
  'ConversationDetailResponse',
  '会话详情响应',
);

export const CreateMessageResponseSchema = createResponseSchema(
  MessageSchema,
  'CreateMessageResponse',
  '发送消息响应',
);

export const MarkConversationReadResponseSchema = createResponseSchema(
  ConversationParticipantSchema,
  'MarkConversationReadResponse',
  '标记已读响应',
);

export const ConversationTypingResponseSchema = createResponseSchema(
  z.object({
    conversationId: z.string().describe('会话ID'),
    isTyping: z.boolean().describe('是否正在输入'),
    sentAt: z.date().describe('上报时间'),
    userId: z.string().describe('用户ID'),
    userName: z.string().describe('用户名称'),
  }),
  'ConversationTypingResponse',
  '会话输入状态响应',
);

export const ClearConversationMessagesResponseSchema = createResponseSchema(
  z.object({
    conversationId: z.string().describe('会话ID'),
    deletedCount: z.number().describe('删除消息数量'),
  }),
  'ClearConversationMessagesResponse',
  '清空消息响应',
);

export const DeleteConversationResponseSchema = createResponseSchema(
  z.object({
    id: z.string().describe('会话ID'),
    message: z.string().describe('删除结果说明'),
  }),
  'DeleteConversationResponse',
  '删除会话响应',
);

export const PaginatedConversationsResponseSchema =
  createPaginatedResponseSchema(
    ConversationListItemSchema,
    'PaginatedConversationsResponse',
    '分页会话列表响应',
  );
