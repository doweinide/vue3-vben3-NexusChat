import { zPro as z } from '@/utils/zod/z-enhanced';

import {
  createPaginatedResponseSchema,
  createResponseSchema,
  createSchema,
} from '../base/base.schema';

const FriendProfileSchema = createSchema(
  z.object({
    id: z.string().describe('用户ID'),
    username: z.string().describe('用户名'),
    name: z.string().nullable().optional().describe('昵称'),
    avatar: z.string().nullable().optional().describe('头像'),
    status: z.number().int().describe('用户状态'),
  }),
  'FriendProfile',
  '好友用户信息',
);

export const FriendshipSchema = createSchema(
  z.object({
    id: z.string().describe('好友关系ID'),
    userId: z.string().describe('用户ID'),
    friendId: z.string().describe('好友用户ID'),
    requesterId: z.string().describe('申请发起用户ID'),
    status: z.number().int().describe('关系状态'),
    remark: z.string().nullable().optional().describe('好友备注'),
    createdAt: z.date().describe('创建时间'),
    updatedAt: z.date().describe('更新时间'),
  }),
  'Friendship',
  '好友关系',
);

export const FriendListItemSchema = createSchema(
  FriendshipSchema.extend({
    friend: FriendProfileSchema.describe('好友用户信息'),
  }),
  'FriendListItem',
  '好友列表项',
);

export const FriendRequestSchema = createSchema(
  z.object({
    id: z.string().describe('好友申请ID'),
    fromUserId: z.string().describe('申请发起用户ID'),
    toUserId: z.string().describe('申请接收用户ID'),
    message: z.string().nullable().optional().describe('申请留言'),
    status: z.number().int().describe('申请状态'),
    createdAt: z.date().describe('创建时间'),
    updatedAt: z.date().describe('更新时间'),
  }),
  'FriendRequest',
  '好友申请',
);

export const FriendRequestItemSchema = createSchema(
  FriendRequestSchema.extend({
    fromUser: FriendProfileSchema.describe('申请人信息'),
    toUser: FriendProfileSchema.describe('接收人信息'),
  }),
  'FriendRequestItem',
  '好友申请列表项',
);

export const BlocklistItemSchema = createSchema(
  z.object({
    id: z.string().describe('黑名单记录ID'),
    userId: z.string().describe('用户ID'),
    blockedUserId: z.string().describe('被拉黑用户ID'),
    createdAt: z.date().describe('创建时间'),
    blockedUser: FriendProfileSchema.describe('被拉黑用户信息'),
  }),
  'BlocklistItem',
  '黑名单列表项',
);

export const FriendListQuerySchema = createSchema(
  z.object({
    page: z.coerce.number().min(1).default(1).describe('页码'),
    limit: z.coerce.number().min(1).max(100).default(20).describe('每页数量'),
    keyword: z.string().optional().describe('关键词搜索（用户名/昵称）'),
  }),
  'FriendListQuery',
  '好友列表查询参数',
);

export const FriendRequestListQuerySchema = createSchema(
  z.object({
    page: z.coerce.number().min(1).default(1).describe('页码'),
    limit: z.coerce.number().min(1).max(100).default(20).describe('每页数量'),
    direction: z
      .enum(['received', 'sent'])
      .default('received')
      .describe('查看收到或发出的申请'),
    status: z.coerce
      .number()
      .int()
      .min(0)
      .max(2)
      .optional()
      .describe('申请状态筛选'),
  }),
  'FriendRequestListQuery',
  '好友申请列表查询参数',
);

export const BlocklistQuerySchema = createSchema(
  z.object({
    page: z.coerce.number().min(1).default(1).describe('页码'),
    limit: z.coerce.number().min(1).max(100).default(20).describe('每页数量'),
    keyword: z.string().optional().describe('关键词搜索（用户名/昵称）'),
  }),
  'BlocklistQuery',
  '黑名单查询参数',
);

export const FriendIdParamSchema = createSchema(
  z.object({
    friendId: z.string().min(1).describe('好友用户ID'),
  }),
  'FriendIdParam',
  '好友ID路径参数',
);

export const TargetUserIdParamSchema = createSchema(
  z.object({
    targetUserId: z.string().min(1).describe('目标用户ID'),
  }),
  'TargetUserIdParam',
  '目标用户ID路径参数',
);

export const SendFriendRequestSchema = createSchema(
  z.object({
    toUserId: z.string().min(1).describe('申请目标用户ID'),
    message: z.string().max(500).optional().describe('申请留言'),
  }),
  'SendFriendRequest',
  '发送好友申请请求',
);

export const UpdateFriendRemarkSchema = createSchema(
  z.object({
    remark: z.string().max(100).optional().describe('好友备注'),
  }),
  'UpdateFriendRemark',
  '更新好友备注请求',
);

export const FriendRequestResponseSchema = createResponseSchema(
  FriendRequestSchema,
  'FriendRequestResponse',
  '好友申请响应',
);

export const FriendshipResponseSchema = createResponseSchema(
  FriendshipSchema,
  'FriendshipResponse',
  '好友关系响应',
);

export const FriendListResponseSchema = createPaginatedResponseSchema(
  FriendListItemSchema,
  'FriendListResponse',
  '好友列表响应',
);

export const FriendRequestListResponseSchema = createPaginatedResponseSchema(
  FriendRequestItemSchema,
  'FriendRequestListResponse',
  '好友申请列表响应',
);

export const BlocklistResponseSchema = createPaginatedResponseSchema(
  BlocklistItemSchema,
  'BlocklistResponse',
  '黑名单列表响应',
);

export const RemoveFriendResponseSchema = createResponseSchema(
  z.object({
    friendId: z.string().describe('好友用户ID'),
    removedCount: z.number().describe('删除关系数量'),
  }),
  'RemoveFriendResponse',
  '删除好友响应',
);

export const BlockUserResponseSchema = createResponseSchema(
  z.object({
    targetUserId: z.string().describe('目标用户ID'),
    blocked: z.boolean().describe('是否已拉黑'),
  }),
  'BlockUserResponse',
  '拉黑用户响应',
);
