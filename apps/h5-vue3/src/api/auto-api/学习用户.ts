import { request } from '#/api/request';
import type { get_user_info_response, get_user_share_poster_response, post_user_check_in_response, put_user_profile_request, put_user_profile_response, put_user_settings_request, put_user_settings_response } from './types';

/**
 * 每日打卡
 * 记录用户每日学习签到
 */
export const post_user_check_in = async (config?: any): Promise<post_user_check_in_response['data']> => {
  const response = await request<post_user_check_in_response['data']>({
    url: '/api/user/check-in',
    method: 'POST',
    ...config,
  });
  return response;
};

/**
 * 获取分享海报
 * 生成用户学习成就海报信息
 */
export const get_user_share_poster = async (config?: any): Promise<get_user_share_poster_response['data']> => {
  const response = await request<get_user_share_poster_response['data']>({
    url: '/api/user/share-poster',
    method: 'GET',
    ...config,
  });
  return response;
};

/**
 * 获取当前用户信息
 * 获取当前登录用户及权限信息
 */
export const get_user_info = async (config?: any): Promise<get_user_info_response['data']> => {
  const response = await request<get_user_info_response['data']>({
    url: '/api/user/info',
    method: 'GET',
    ...config,
  });
  return response;
};

/**
 * 更新用户资料
 * 更新当前用户头像与昵称
 */
export const put_user_profile = async (params: put_user_profile_request, config?: any): Promise<put_user_profile_response['data']> => {
  const response = await request<put_user_profile_response['data']>({
    url: '/api/user/profile',
    method: 'PUT',
    data: params.body,
    ...config,
  });
  return response;
};

/**
 * 更新用户设置
 * 更新AI配置与偏好设置
 */
export const put_user_settings = async (params: put_user_settings_request, config?: any): Promise<put_user_settings_response['data']> => {
  const response = await request<put_user_settings_response['data']>({
    url: '/api/user/settings',
    method: 'PUT',
    data: params.body,
    ...config,
  });
  return response;
};
