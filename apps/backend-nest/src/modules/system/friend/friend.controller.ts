import {
  ApiDelete,
  ApiGet,
  ApiPatch,
  ApiPost,
} from '@/decorators/api.decorator';
import { ZodBody, ZodParam, ZodQuery } from '@/decorators/zod-param.decorator';
import {
  BlocklistQuerySchema,
  BlocklistResponseSchema,
  BlockUserResponseSchema,
  FriendIdParamSchema,
  FriendListQuerySchema,
  FriendListResponseSchema,
  FriendRequestListQuerySchema,
  FriendRequestListResponseSchema,
  FriendRequestResponseSchema,
  FriendshipResponseSchema,
  IdParamSchema,
  RemoveFriendResponseSchema,
  SendFriendRequestSchema,
  TargetUserIdParamSchema,
  UpdateFriendRemarkSchema,
} from '@/schemas';
import { Controller, Request, UseGuards } from '@nestjs/common';
import { AuthGuard as PassportAuthGuard } from '@nestjs/passport';

import { FriendService } from './friend.service';

/**
 * 好友控制器：
 * 提供好友关系、好友申请、黑名单相关 REST 接口。
 */
@Controller('im/friends')
export class FriendController {
  constructor(private readonly friendService: FriendService) {}

  @ApiPatch({
    path: 'requests/:id/approve',
    summary: '同意好友申请',
    description: '同意收到的好友申请并建立双向好友关系',
    tags: ['IM好友'],
    paramSchema: IdParamSchema,
    responseSchema: FriendRequestResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  approveRequest(@Request() req, @ZodParam('id') id: string) {
    return this.friendService.approveRequest(req.user.id, id);
  }

  @ApiPost({
    path: 'blocks/:targetUserId',
    summary: '拉黑用户',
    description: '拉黑目标用户并断开好友关系',
    tags: ['IM好友'],
    paramSchema: TargetUserIdParamSchema,
    responseSchema: BlockUserResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  blockUser(@Request() req, @ZodParam('targetUserId') targetUserId: string) {
    return this.friendService.blockUser(req.user.id, targetUserId);
  }

  @ApiGet({
    path: '',
    summary: '分页查询好友列表',
    description: '按关键词分页查询当前登录用户好友',
    tags: ['IM好友'],
    querySchema: FriendListQuerySchema,
    responseSchema: FriendListResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  findAll(
    @Request() req,
    @ZodQuery() query: typeof FriendListQuerySchema.Type,
  ) {
    return this.friendService.listFriends(req.user.id, query);
  }

  @ApiGet({
    path: 'blocks',
    summary: '分页查询黑名单',
    description: '查询当前用户拉黑列表',
    tags: ['IM好友'],
    querySchema: BlocklistQuerySchema,
    responseSchema: BlocklistResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  listBlocks(
    @Request() req,
    @ZodQuery() query: typeof BlocklistQuerySchema.Type,
  ) {
    return this.friendService.listBlocklist(req.user.id, query);
  }

  @ApiGet({
    path: 'requests',
    summary: '分页查询好友申请',
    description: '查询收到或发出的好友申请',
    tags: ['IM好友'],
    querySchema: FriendRequestListQuerySchema,
    responseSchema: FriendRequestListResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  listRequests(
    @Request() req,
    @ZodQuery() query: typeof FriendRequestListQuerySchema.Type,
  ) {
    return this.friendService.listRequests(req.user.id, query);
  }

  @ApiPatch({
    path: 'requests/:id/reject',
    summary: '拒绝好友申请',
    description: '拒绝收到的好友申请',
    tags: ['IM好友'],
    paramSchema: IdParamSchema,
    responseSchema: FriendRequestResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  rejectRequest(@Request() req, @ZodParam('id') id: string) {
    return this.friendService.rejectRequest(req.user.id, id);
  }

  @ApiDelete({
    path: ':friendId',
    summary: '删除好友',
    description: '双向解除好友关系',
    tags: ['IM好友'],
    paramSchema: FriendIdParamSchema,
    responseSchema: RemoveFriendResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  remove(@Request() req, @ZodParam('friendId') friendId: string) {
    return this.friendService.removeFriend(req.user.id, friendId);
  }

  @ApiPost({
    path: 'requests',
    summary: '发送好友申请',
    description: '向目标用户发起好友申请',
    tags: ['IM好友'],
    bodySchema: SendFriendRequestSchema,
    responseSchema: FriendRequestResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  sendRequest(
    @Request() req,
    @ZodBody() body: typeof SendFriendRequestSchema.Type,
  ) {
    return this.friendService.sendRequest(req.user.id, body);
  }

  @ApiDelete({
    path: 'blocks/:targetUserId',
    summary: '取消拉黑用户',
    description: '将目标用户从黑名单移除',
    tags: ['IM好友'],
    paramSchema: TargetUserIdParamSchema,
    responseSchema: BlockUserResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  unblockUser(@Request() req, @ZodParam('targetUserId') targetUserId: string) {
    return this.friendService.unblockUser(req.user.id, targetUserId);
  }

  @ApiPatch({
    path: ':friendId/remark',
    summary: '更新好友备注',
    description: '更新当前用户对好友的备注',
    tags: ['IM好友'],
    paramSchema: FriendIdParamSchema,
    bodySchema: UpdateFriendRemarkSchema,
    responseSchema: FriendshipResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  updateRemark(
    @Request() req,
    @ZodParam('friendId') friendId: string,
    @ZodBody() body: typeof UpdateFriendRemarkSchema.Type,
  ) {
    return this.friendService.updateRemark(req.user.id, friendId, body);
  }
}
