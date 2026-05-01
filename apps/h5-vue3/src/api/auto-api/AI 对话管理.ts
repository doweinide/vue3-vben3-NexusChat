import type { AxiosRequestConfig } from 'axios';

import type {
  delete_ai_charts_conversations_id_request,
  delete_ai_charts_conversations_id_response,
  get_ai_charts_config_response,
  get_ai_charts_projects_response,
  patch_ai_charts_conversations_id_favorite_request,
  patch_ai_charts_conversations_id_favorite_response,
  patch_ai_charts_conversations_id_pin_request,
  patch_ai_charts_conversations_id_pin_response,
  post_ai_charts_projects_project_id_conversations_id_request,
  post_ai_charts_projects_project_id_conversations_id_response,
  post_ai_charts_projects_request,
  post_ai_charts_projects_response,
  put_ai_charts_config_request,
  put_ai_charts_config_response,
} from './types';

import { request } from '#/api/request';

/**
 * 添加会话进项目
 * 右键菜单将会话加入指定项目
 */
export const post_ai_charts_projects_project_id_conversations_id = async (
  params: post_ai_charts_projects_project_id_conversations_id_request,
  config?: Partial<AxiosRequestConfig>,
): Promise<
  post_ai_charts_projects_project_id_conversations_id_response['data']
> => {
  const response = await request<
    post_ai_charts_projects_project_id_conversations_id_response['data']
  >({
    url: `/api/ai-charts/projects/${params.projectId}/conversations/${params.id}`,
    method: 'POST',
    ...config,
  });
  return response;
};

/**
 * 查询 AI 对话项目列表
 * 用于左侧菜单展示项目分组
 */
export const get_ai_charts_projects = async (
  config?: Partial<AxiosRequestConfig>,
): Promise<get_ai_charts_projects_response['data']> => {
  const response = await request<get_ai_charts_projects_response['data']>({
    url: '/api/ai-charts/projects',
    method: 'GET',
    ...config,
  });
  return response;
};

/**
 * 创建 AI 对话项目
 * 用于左侧菜单新增项目
 */
export const post_ai_charts_projects = async (
  params: post_ai_charts_projects_request,
  config?: Partial<AxiosRequestConfig>,
): Promise<post_ai_charts_projects_response['data']> => {
  const response = await request<post_ai_charts_projects_response['data']>({
    url: '/api/ai-charts/projects',
    method: 'POST',
    data: params.body,
    ...config,
  });
  return response;
};

/**
 * 查询 AI 配置
 * 读取当前用户的 AI 对话配置
 */
export const get_ai_charts_config = async (
  config?: Partial<AxiosRequestConfig>,
): Promise<get_ai_charts_config_response['data']> => {
  const response = await request<get_ai_charts_config_response['data']>({
    url: '/api/ai-charts/config',
    method: 'GET',
    ...config,
  });
  return response;
};

/**
 * 保存 AI 配置
 * 保存当前用户的 AI 对话配置
 */
export const put_ai_charts_config = async (
  params: put_ai_charts_config_request,
  config?: Partial<AxiosRequestConfig>,
): Promise<put_ai_charts_config_response['data']> => {
  const response = await request<put_ai_charts_config_response['data']>({
    url: '/api/ai-charts/config',
    method: 'PUT',
    data: params.body,
    ...config,
  });
  return response;
};

/**
 * 删除会话
 * 右键菜单删除会话
 */
export const delete_ai_charts_conversations_id = async (
  params: delete_ai_charts_conversations_id_request,
  config?: Partial<AxiosRequestConfig>,
): Promise<delete_ai_charts_conversations_id_response['data']> => {
  const response = await request<
    delete_ai_charts_conversations_id_response['data']
  >({
    url: `/api/ai-charts/conversations/${params.id}`,
    method: 'DELETE',
    ...config,
  });
  return response;
};

/**
 * 更新会话收藏状态
 * 右键菜单收藏/取消收藏会话
 */
export const patch_ai_charts_conversations_id_favorite = async (
  params: patch_ai_charts_conversations_id_favorite_request,
  config?: Partial<AxiosRequestConfig>,
): Promise<patch_ai_charts_conversations_id_favorite_response['data']> => {
  const response = await request<
    patch_ai_charts_conversations_id_favorite_response['data']
  >({
    url: `/api/ai-charts/conversations/${params.id}/favorite`,
    method: 'PATCH',
    data: params.body,
    ...config,
  });
  return response;
};

/**
 * 更新会话置顶状态
 * 右键菜单置顶/取消置顶会话
 */
export const patch_ai_charts_conversations_id_pin = async (
  params: patch_ai_charts_conversations_id_pin_request,
  config?: Partial<AxiosRequestConfig>,
): Promise<patch_ai_charts_conversations_id_pin_response['data']> => {
  const response = await request<
    patch_ai_charts_conversations_id_pin_response['data']
  >({
    url: `/api/ai-charts/conversations/${params.id}/pin`,
    method: 'PATCH',
    data: params.body,
    ...config,
  });
  return response;
};
