import {
  ApiDelete,
  ApiGet,
  ApiPatch,
  ApiPost,
  ApiPut,
} from '@/decorators/api.decorator';
import { ZodBody, ZodParam } from '@/decorators/zod-param.decorator';
import {
  AiChatActionResultResponseSchema,
  AiChatConfigResponseSchema,
  AiChatProjectConversationParamSchema,
  AiChatProjectItemResponseSchema,
  AiChatProjectListResponseSchema,
  CreateAiChatProjectRequestSchema,
  CreateAiChatProjectResponseSchema,
  IdParamSchema,
  SaveAiChatConfigRequestSchema,
  UpdateConversationFavoriteRequestSchema,
  UpdateConversationPinRequestSchema,
} from '@/schemas';
import { Controller, Request, UseGuards } from '@nestjs/common';
import { AuthGuard as PassportAuthGuard } from '@nestjs/passport';

import { AiChartService } from './ai-chart.service';

@Controller('ai-charts')
export class AiChartController {
  constructor(private readonly aiChartService: AiChartService) {}

  @ApiPost({
    path: 'projects/:projectId/conversations/:id',
    summary: '添加会话进项目',
    description: '右键菜单将会话加入指定项目',
    tags: ['AI 对话管理'],
    paramSchema: AiChatProjectConversationParamSchema,
    responseSchema: AiChatProjectItemResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  addConversationToProject(
    @Request() req,
    @ZodParam() params: typeof AiChatProjectConversationParamSchema.Type,
  ) {
    return this.aiChartService.addConversationToProject(
      req.user.id,
      params.projectId,
      params.id,
    );
  }

  @ApiPost({
    path: 'projects',
    summary: '创建 AI 对话项目',
    description: '用于左侧菜单新增项目',
    tags: ['AI 对话管理'],
    bodySchema: CreateAiChatProjectRequestSchema,
    responseSchema: CreateAiChatProjectResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  createProject(
    @Request() req,
    @ZodBody() body: typeof CreateAiChatProjectRequestSchema.Type,
  ) {
    return this.aiChartService.createProject(req.user.id, body);
  }

  @ApiGet({
    path: 'projects',
    summary: '查询 AI 对话项目列表',
    description: '用于左侧菜单展示项目分组',
    tags: ['AI 对话管理'],
    responseSchema: AiChatProjectListResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  findProjects(@Request() req) {
    return this.aiChartService.findProjects(req.user.id);
  }

  @ApiGet({
    path: 'config',
    summary: '查询 AI 配置',
    description: '读取当前用户的 AI 对话配置',
    tags: ['AI 对话管理'],
    responseSchema: AiChatConfigResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  getConfig(@Request() req) {
    return this.aiChartService.getConfig(req.user.id);
  }

  @ApiDelete({
    path: 'conversations/:id',
    summary: '删除会话',
    description: '右键菜单删除会话',
    tags: ['AI 对话管理'],
    paramSchema: IdParamSchema,
    responseSchema: AiChatActionResultResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  removeConversation(@Request() req, @ZodParam('id') id: string) {
    return this.aiChartService.removeConversation(req.user.id, id);
  }

  @ApiPut({
    path: 'config',
    summary: '保存 AI 配置',
    description: '保存当前用户的 AI 对话配置',
    tags: ['AI 对话管理'],
    bodySchema: SaveAiChatConfigRequestSchema,
    responseSchema: AiChatConfigResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  saveConfig(
    @Request() req,
    @ZodBody() body: typeof SaveAiChatConfigRequestSchema.Type,
  ) {
    return this.aiChartService.saveConfig(req.user.id, body);
  }

  @ApiPatch({
    path: 'conversations/:id/favorite',
    summary: '更新会话收藏状态',
    description: '右键菜单收藏/取消收藏会话',
    tags: ['AI 对话管理'],
    paramSchema: IdParamSchema,
    bodySchema: UpdateConversationFavoriteRequestSchema,
    responseSchema: AiChatActionResultResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  updateFavorite(
    @Request() req,
    @ZodParam('id') id: string,
    @ZodBody() body: typeof UpdateConversationFavoriteRequestSchema.Type,
  ) {
    return this.aiChartService.updateFavorite(req.user.id, id, body);
  }

  @ApiPatch({
    path: 'conversations/:id/pin',
    summary: '更新会话置顶状态',
    description: '右键菜单置顶/取消置顶会话',
    tags: ['AI 对话管理'],
    paramSchema: IdParamSchema,
    bodySchema: UpdateConversationPinRequestSchema,
    responseSchema: AiChatActionResultResponseSchema,
    requireAuth: true,
  })
  @UseGuards(PassportAuthGuard('jwt'))
  updatePin(
    @Request() req,
    @ZodParam('id') id: string,
    @ZodBody() body: typeof UpdateConversationPinRequestSchema.Type,
  ) {
    return this.aiChartService.updatePin(req.user.id, id, body);
  }
}
