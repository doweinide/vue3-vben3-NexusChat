import type { AxiosRequestConfig } from 'axios';

import type {
  delete_im_friends_blocks_target_user_id_request,
  delete_im_friends_blocks_target_user_id_response,
  delete_im_friends_friend_id_request,
  delete_im_friends_friend_id_response,
  get_im_friends_blocks_request,
  get_im_friends_blocks_response,
  get_im_friends_request,
  get_im_friends_requests_request,
  get_im_friends_requests_response,
  get_im_friends_response,
  patch_im_friends_friend_id_remark_request,
  patch_im_friends_friend_id_remark_response,
  patch_im_friends_requests_id_approve_request,
  patch_im_friends_requests_id_approve_response,
  patch_im_friends_requests_id_reject_request,
  patch_im_friends_requests_id_reject_response,
  post_im_friends_blocks_target_user_id_request,
  post_im_friends_blocks_target_user_id_response,
  post_im_friends_requests_request,
  post_im_friends_requests_response,
} from './types';

import { request } from '#/api/request';

/**
 * 同意好友申请
 * 同意收到的好友申请并建立双向好友关系
 */
export const patch_im_friends_requests_id_approve = async (
  params: patch_im_friends_requests_id_approve_request,
  config?: Partial<AxiosRequestConfig>,
): Promise<patch_im_friends_requests_id_approve_response['data']> => {
  const response = await request<
    patch_im_friends_requests_id_approve_response['data']
  >({
    url: `/api/im/friends/requests/${params.id}/approve`,
    method: 'PATCH',
    ...config,
  });
  return response;
};

/**
 * 拉黑用户
 * 拉黑目标用户并断开好友关系
 */
export const post_im_friends_blocks_target_user_id = async (
  params: post_im_friends_blocks_target_user_id_request,
  config?: Partial<AxiosRequestConfig>,
): Promise<post_im_friends_blocks_target_user_id_response['data']> => {
  const response = await request<
    post_im_friends_blocks_target_user_id_response['data']
  >({
    url: `/api/im/friends/blocks/${params.targetUserId}`,
    method: 'POST',
    ...config,
  });
  return response;
};

/**
 * 取消拉黑用户
 * 将目标用户从黑名单移除
 */
export const delete_im_friends_blocks_target_user_id = async (
  params: delete_im_friends_blocks_target_user_id_request,
  config?: Partial<AxiosRequestConfig>,
): Promise<delete_im_friends_blocks_target_user_id_response['data']> => {
  const response = await request<
    delete_im_friends_blocks_target_user_id_response['data']
  >({
    url: `/api/im/friends/blocks/${params.targetUserId}`,
    method: 'DELETE',
    ...config,
  });
  return response;
};

/**
 * 分页查询好友列表
 * 按关键词分页查询当前登录用户好友
 */
export const get_im_friends = async (
  params: get_im_friends_request,
  config?: Partial<AxiosRequestConfig>,
): Promise<get_im_friends_response['data']> => {
  const response = await request<get_im_friends_response['data']>({
    url: '/api/im/friends',
    method: 'GET',
    params: params.params,
    ...config,
  });
  return response;
};

/**
 * 分页查询黑名单
 * 查询当前用户拉黑列表
 */
export const get_im_friends_blocks = async (
  params: get_im_friends_blocks_request,
  config?: Partial<AxiosRequestConfig>,
): Promise<get_im_friends_blocks_response['data']> => {
  const response = await request<get_im_friends_blocks_response['data']>({
    url: '/api/im/friends/blocks',
    method: 'GET',
    params: params.params,
    ...config,
  });
  return response;
};

/**
 * 分页查询好友申请
 * 查询收到或发出的好友申请
 */
export const get_im_friends_requests = async (
  params: get_im_friends_requests_request,
  config?: Partial<AxiosRequestConfig>,
): Promise<get_im_friends_requests_response['data']> => {
  const response = await request<get_im_friends_requests_response['data']>({
    url: '/api/im/friends/requests',
    method: 'GET',
    params: params.params,
    ...config,
  });
  return response;
};

/**
 * 发送好友申请
 * 向目标用户发起好友申请
 */
export const post_im_friends_requests = async (
  params: post_im_friends_requests_request,
  config?: Partial<AxiosRequestConfig>,
): Promise<post_im_friends_requests_response['data']> => {
  const response = await request<post_im_friends_requests_response['data']>({
    url: '/api/im/friends/requests',
    method: 'POST',
    data: params.body,
    ...config,
  });
  return response;
};

/**
 * 拒绝好友申请
 * 拒绝收到的好友申请
 */
export const patch_im_friends_requests_id_reject = async (
  params: patch_im_friends_requests_id_reject_request,
  config?: Partial<AxiosRequestConfig>,
): Promise<patch_im_friends_requests_id_reject_response['data']> => {
  const response = await request<
    patch_im_friends_requests_id_reject_response['data']
  >({
    url: `/api/im/friends/requests/${params.id}/reject`,
    method: 'PATCH',
    ...config,
  });
  return response;
};

/**
 * 删除好友
 * 双向解除好友关系
 */
export const delete_im_friends_friend_id = async (
  params: delete_im_friends_friend_id_request,
  config?: Partial<AxiosRequestConfig>,
): Promise<delete_im_friends_friend_id_response['data']> => {
  const response = await request<delete_im_friends_friend_id_response['data']>({
    url: `/api/im/friends/${params.friendId}`,
    method: 'DELETE',
    ...config,
  });
  return response;
};

/**
 * 更新好友备注
 * 更新当前用户对好友的备注
 */
export const patch_im_friends_friend_id_remark = async (
  params: patch_im_friends_friend_id_remark_request,
  config?: Partial<AxiosRequestConfig>,
): Promise<patch_im_friends_friend_id_remark_response['data']> => {
  const response = await request<
    patch_im_friends_friend_id_remark_response['data']
  >({
    url: `/api/im/friends/${params.friendId}/remark`,
    method: 'PATCH',
    data: params.body,
    ...config,
  });
  return response;
};
