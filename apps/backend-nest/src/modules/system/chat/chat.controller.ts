import {
  ApiDelete,
  ApiGet,
  ApiPatch,
  ApiPost,
} from '@/decorators/api.decorator';
import { ZodBody, ZodParam, ZodQuery } from '@/decorators/zod-param.decorator';
import {
  ClearConversationMessagesResponseSchema,
  ConversationDetailResponseSchema,
  ConversationQuerySchema,
  ConversationResponseSchema,
  ConversationTypingRequestSchema,
  ConversationTypingResponseSchema,
  CreateConversationRequestSchema,
  CreateMessageRequestSchema,
  CreateMessageResponseSchema,
  DeleteConversationResponseSchema,
  IdParamSchema,
  MarkConversationReadRequestSchema,
  MarkConversationReadResponseSchema,
  PaginatedConversationsResponseSchema,
  UpdateConversationRequestSchema,
} from '@/schemas';
import { Controller, Request, UseGuards } from '@nestjs/common';
import { AuthGuard as PassportAuthGuard } from '@nestjs/passport';

import { ChatGateway } from './chat.gateway';
import { ChatService } from './chat.service';

/**
 * 聊天控制器：
 * 提供会话与消息相关 REST API，并在关键写操作后触发 WS 广播。
 */
@Controller('chats')
export class ChatController {
  constructor(
    private readonly chatGateway: ChatGateway,
    private readonly chatService: ChatService,
  ) {}

  @ApiDelete({
    path: ':id/messages',
    summary: '清空会话消息',
    description: '删除指定会话下的全部消息',
    tags: ['聊天管理'],
    paramSchema: IdParamSchema,
    responseSchema: ClearConversationMessagesResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  async clearMessages(@Request() req, @ZodParam('id') id: string) {
    // 清空后通过系统消息事件通知会话成员刷新消息区
    const result = await this.chatService.clearMessages(req.user.id, id);
    const participantUserIds =
      await this.chatService.getConversationParticipantUserIds(id);
    this.chatGateway.emitMessageCreated(id, participantUserIds, {
      type: 4,
      content: { text: 'messages_cleared' },
    });
    return result;
  }

  @ApiPost({
    path: '',
    summary: '创建会话',
    description: '支持创建单聊和群聊',
    tags: ['聊天管理'],
    bodySchema: CreateConversationRequestSchema,
    responseSchema: ConversationResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  create(
    @Request() req,
    @ZodBody() body: typeof CreateConversationRequestSchema.Type,
  ) {
    return this.chatService.create(req.user.id, body);
  }

  @ApiPost({
    path: ':id/messages',
    summary: '发送消息',
    description: '向指定会话发送文本/图片/文件/系统消息',
    tags: ['聊天管理'],
    paramSchema: IdParamSchema,
    bodySchema: CreateMessageRequestSchema,
    responseSchema: CreateMessageResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  async createMessage(
    @Request() req,
    @ZodParam('id') id: string,
    @ZodBody() body: typeof CreateMessageRequestSchema.Type,
  ) {
    // 写库成功后广播新消息，保证在线用户实时可见
    const result = await this.chatService.createMessage(req.user.id, id, body);
    const participantUserIds =
      await this.chatService.getConversationParticipantUserIds(id);
    this.chatGateway.emitMessageCreated(id, participantUserIds, result.data);
    return result;
  }

  @ApiGet({
    path: '',
    summary: '分页查询会话列表',
    description: '支持按会话类型与关键词筛选当前用户可见会话',
    tags: ['聊天管理'],
    querySchema: ConversationQuerySchema,
    responseSchema: PaginatedConversationsResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  findAll(
    @Request() req,
    @ZodQuery() query: typeof ConversationQuerySchema.Type,
  ) {
    return this.chatService.findAll(req.user.id, query);
  }

  @ApiGet({
    path: ':id',
    summary: '获取会话详情',
    description: '根据会话ID获取会话信息和消息列表',
    tags: ['聊天管理'],
    paramSchema: IdParamSchema,
    responseSchema: ConversationDetailResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  findOne(@Request() req, @ZodParam('id') id: string) {
    return this.chatService.findOne(req.user.id, id);
  }

  @ApiPatch({
    path: ':id/read',
    summary: '标记会话已读',
    description: '更新当前用户在会话中的最后已读游标',
    tags: ['聊天管理'],
    paramSchema: IdParamSchema,
    bodySchema: MarkConversationReadRequestSchema,
    responseSchema: MarkConversationReadResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  async markRead(
    @Request() req,
    @ZodParam('id') id: string,
    @ZodBody() body: typeof MarkConversationReadRequestSchema.Type,
  ) {
    // 标记已读后推送 read 事件，驱动对端同步已读状态
    const result = await this.chatService.markRead(req.user.id, id, body);
    const participantUserIds =
      await this.chatService.getConversationParticipantUserIds(id);
    this.chatGateway.emitConversationRead(
      id,
      req.user.id,
      participantUserIds,
      result.data,
    );
    return result;
  }

  @ApiDelete({
    path: ':id',
    summary: '删除会话',
    description: '当前用户退出会话；若会话无成员则自动删除',
    tags: ['聊天管理'],
    paramSchema: IdParamSchema,
    responseSchema: DeleteConversationResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  remove(@Request() req, @ZodParam('id') id: string) {
    return this.chatService.remove(req.user.id, id);
  }

  @ApiPost({
    path: ':id/typing',
    summary: '上报会话输入状态',
    description: '客户端通过HTTP上报正在输入状态，并通过WS广播给会话成员',
    tags: ['聊天管理'],
    paramSchema: IdParamSchema,
    bodySchema: ConversationTypingRequestSchema,
    responseSchema: ConversationTypingResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  async typing(
    @Request() req,
    @ZodParam('id') id: string,
    @ZodBody() body: typeof ConversationTypingRequestSchema.Type,
  ) {
    // 输入状态走 HTTP 上报，实际实时同步仍通过 WS 事件分发
    const result = await this.chatService.reportTyping(req.user.id, id, body);
    const participantUserIds =
      await this.chatService.getConversationParticipantUserIds(id);
    this.chatGateway.emitConversationTyping(
      id,
      req.user.id,
      participantUserIds,
      result.data,
    );
    return result;
  }

  @ApiPatch({
    path: ':id',
    summary: '更新会话',
    description: '更新会话基础信息（名称、头像）',
    tags: ['聊天管理'],
    paramSchema: IdParamSchema,
    bodySchema: UpdateConversationRequestSchema,
    responseSchema: ConversationResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  update(
    @Request() req,
    @ZodParam('id') id: string,
    @ZodBody() body: typeof UpdateConversationRequestSchema.Type,
  ) {
    return this.chatService.update(req.user.id, id, body);
  }
}
