import { zPro as z } from '@/utils/zod/z-enhanced';

import { createResponseSchema, createSchema } from '../base/base.schema';

export const AiChatProjectSchema = createSchema(
  z.object({
    id: z.string().describe('项目ID'),
    userId: z.string().describe('所属用户ID'),
    name: z.string().describe('项目名称'),
    createdAt: z.date().describe('创建时间'),
    updatedAt: z.date().describe('更新时间'),
  }),
  'AiChatProject',
  'AI 对话项目',
);

export const AiChatProjectItemSchema = createSchema(
  z.object({
    id: z.string().describe('项目会话映射ID'),
    projectId: z.string().describe('项目ID'),
    conversationId: z.string().describe('会话ID'),
    userId: z.string().describe('所属用户ID'),
    createdAt: z.date().describe('创建时间'),
  }),
  'AiChatProjectItem',
  'AI 对话项目会话映射',
);

export const CreateAiChatProjectRequestSchema = createSchema(
  z.object({
    name: z
      .string()
      .trim()
      .min(1, '项目名称不能为空')
      .max(100, '项目名称最多100个字符')
      .describe('项目名称'),
  }),
  'CreateAiChatProjectRequest',
  '创建 AI 对话项目请求',
);

export const UpdateConversationPinRequestSchema = createSchema(
  z.object({
    isPinned: z.boolean().describe('是否置顶'),
  }),
  'UpdateConversationPinRequest',
  '更新会话置顶状态请求',
);

export const UpdateConversationFavoriteRequestSchema = createSchema(
  z.object({
    isFavorite: z.boolean().describe('是否收藏'),
  }),
  'UpdateConversationFavoriteRequest',
  '更新会话收藏状态请求',
);

export const AiChatConfigSchema = createSchema(
  z.object({
    apiKey: z.string().describe('API Key'),
    endpoint: z.string().describe('Endpoint'),
    model: z.string().describe('模型名称'),
    temperature: z.number().min(0).max(2).describe('温度参数'),
  }),
  'AiChatConfig',
  'AI 对话配置',
);

export const SaveAiChatConfigRequestSchema = createSchema(
  z.object({
    apiKey: z.string().trim().min(1, 'API Key 不能为空').describe('API Key'),
    endpoint: z
      .string()
      .trim()
      .url('Endpoint 必须是合法 URL')
      .describe('Endpoint'),
    model: z.string().trim().min(1, '模型名称不能为空').describe('模型名称'),
    temperature: z.number().min(0).max(2).describe('温度参数'),
  }),
  'SaveAiChatConfigRequest',
  '保存 AI 对话配置请求',
);

export const AiChatProjectIdParamSchema = createSchema(
  z.object({
    projectId: z.string().min(1, 'projectId 不能为空').describe('项目ID'),
  }),
  'AiChatProjectIdParam',
  'AI 项目路径参数',
);

export const AiChatProjectConversationParamSchema = createSchema(
  z.object({
    id: z.string().min(1, '会话ID不能为空').describe('会话ID'),
    projectId: z.string().min(1, '项目ID不能为空').describe('项目ID'),
  }),
  'AiChatProjectConversationParam',
  'AI 项目会话路径参数',
);

export const AiChatProjectListSchema = createSchema(
  z.array(
    AiChatProjectSchema.extend({
      conversationCount: z.number().int().min(0).describe('项目下会话数'),
      conversationIds: z.array(z.string()).describe('项目下会话ID列表'),
    }),
  ),
  'AiChatProjectList',
  'AI 对话项目列表',
);

export const AiChatActionResultSchema = createSchema(
  z.object({
    success: z.boolean().describe('是否成功'),
  }),
  'AiChatActionResult',
  'AI 对话动作结果',
);

export const CreateAiChatProjectResponseSchema = createResponseSchema(
  AiChatProjectSchema,
  'CreateAiChatProjectResponse',
  '创建 AI 对话项目响应',
);

export const AiChatProjectListResponseSchema = createResponseSchema(
  AiChatProjectListSchema,
  'AiChatProjectListResponse',
  'AI 对话项目列表响应',
);

export const AiChatActionResultResponseSchema = createResponseSchema(
  AiChatActionResultSchema,
  'AiChatActionResultResponse',
  'AI 对话动作响应',
);

export const AiChatProjectItemResponseSchema = createResponseSchema(
  AiChatProjectItemSchema,
  'AiChatProjectItemResponse',
  '添加会话到项目响应',
);

export const AiChatConfigResponseSchema = createResponseSchema(
  AiChatConfigSchema,
  'AiChatConfigResponse',
  'AI 对话配置响应',
);
