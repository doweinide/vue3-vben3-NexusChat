import type { AxiosRequestConfig } from 'axios';

import type {
  delete_chats_id_messages_request,
  delete_chats_id_messages_response,
  delete_chats_id_request,
  delete_chats_id_response,
  get_chats_id_request,
  get_chats_id_response,
  get_chats_request,
  get_chats_response,
  patch_chats_id_read_request,
  patch_chats_id_read_response,
  patch_chats_id_request,
  patch_chats_id_response,
  post_chats_id_messages_request,
  post_chats_id_messages_response,
  post_chats_id_typing_request,
  post_chats_id_typing_response,
  post_chats_request,
  post_chats_response,
} from './types';

import { request } from '#/api/request';

/**
 * 发送消息
 * 向指定会话发送文本/图片/文件/系统消息
 */
export const post_chats_id_messages = async (
  params: post_chats_id_messages_request,
  config?: Partial<AxiosRequestConfig>,
): Promise<post_chats_id_messages_response['data']> => {
  const response = await request<post_chats_id_messages_response['data']>({
    url: `/api/chats/${params.id}/messages`,
    method: 'POST',
    data: params.body,
    ...config,
  });
  return response;
};

/**
 * 清空会话消息
 * 删除指定会话下的全部消息
 */
export const delete_chats_id_messages = async (
  params: delete_chats_id_messages_request,
  config?: Partial<AxiosRequestConfig>,
): Promise<delete_chats_id_messages_response['data']> => {
  const response = await request<delete_chats_id_messages_response['data']>({
    url: `/api/chats/${params.id}/messages`,
    method: 'DELETE',
    ...config,
  });
  return response;
};

/**
 * 分页查询会话列表
 * 支持按会话类型与关键词筛选当前用户可见会话
 */
export const get_chats = async (
  params: get_chats_request,
  config?: Partial<AxiosRequestConfig>,
): Promise<get_chats_response['data']> => {
  const response = await request<get_chats_response['data']>({
    url: '/api/chats',
    method: 'GET',
    params: params.params,
    ...config,
  });
  return response;
};

/**
 * 创建会话
 * 支持创建单聊和群聊
 */
export const post_chats = async (
  params: post_chats_request,
  config?: Partial<AxiosRequestConfig>,
): Promise<post_chats_response['data']> => {
  const response = await request<post_chats_response['data']>({
    url: '/api/chats',
    method: 'POST',
    data: params.body,
    ...config,
  });
  return response;
};

/**
 * 获取会话详情
 * 根据会话ID获取会话信息和消息列表
 */
export const get_chats_id = async (
  params: get_chats_id_request,
  config?: Partial<AxiosRequestConfig>,
): Promise<get_chats_id_response['data']> => {
  const response = await request<get_chats_id_response['data']>({
    url: `/api/chats/${params.id}`,
    method: 'GET',
    ...config,
  });
  return response;
};

/**
 * 删除会话
 * 当前用户退出会话；若会话无成员则自动删除
 */
export const delete_chats_id = async (
  params: delete_chats_id_request,
  config?: Partial<AxiosRequestConfig>,
): Promise<delete_chats_id_response['data']> => {
  const response = await request<delete_chats_id_response['data']>({
    url: `/api/chats/${params.id}`,
    method: 'DELETE',
    ...config,
  });
  return response;
};

/**
 * 更新会话
 * 更新会话基础信息（名称、头像）
 */
export const patch_chats_id = async (
  params: patch_chats_id_request,
  config?: Partial<AxiosRequestConfig>,
): Promise<patch_chats_id_response['data']> => {
  const response = await request<patch_chats_id_response['data']>({
    url: `/api/chats/${params.id}`,
    method: 'PATCH',
    data: params.body,
    ...config,
  });
  return response;
};

/**
 * 标记会话已读
 * 更新当前用户在会话中的最后已读游标
 */
export const patch_chats_id_read = async (
  params: patch_chats_id_read_request,
  config?: Partial<AxiosRequestConfig>,
): Promise<patch_chats_id_read_response['data']> => {
  const response = await request<patch_chats_id_read_response['data']>({
    url: `/api/chats/${params.id}/read`,
    method: 'PATCH',
    data: params.body,
    ...config,
  });
  return response;
};

/**
 * 上报会话输入状态
 * 客户端通过HTTP上报正在输入状态，并通过WS广播给会话成员
 */
export const post_chats_id_typing = async (
  params: post_chats_id_typing_request,
  config?: Partial<AxiosRequestConfig>,
): Promise<post_chats_id_typing_response['data']> => {
  const response = await request<post_chats_id_typing_response['data']>({
    url: `/api/chats/${params.id}/typing`,
    method: 'POST',
    data: params.body,
    ...config,
  });
  return response;
};
