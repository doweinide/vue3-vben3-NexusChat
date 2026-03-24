import { request } from '#/api/request';
import type { get_mobile_center_favorites_request, get_mobile_center_favorites_response, get_mobile_center_history_request, get_mobile_center_history_response, get_mobile_center_profile_response, get_mobile_center_statistics_response, get_mobile_center_wrong_book_request, get_mobile_center_wrong_book_response, get_mobile_home_dashboard_response, get_mobile_knowledge_review_response, get_mobile_note_feed_request, get_mobile_note_feed_response, get_mobile_quiz_daily_response, post_mobile_camera_upload_request, post_mobile_camera_upload_response, post_mobile_knowledge_edit_request, post_mobile_knowledge_edit_response, post_mobile_note_quick_add_request, post_mobile_note_quick_add_response } from './types';

/**
 * 移动端拍照上传
 * 移动端拍照上传并识别OCR文本
 */
export const post_mobile_camera_upload = async (params: post_mobile_camera_upload_request, config?: any): Promise<post_mobile_camera_upload_response['data']> => {
  const response = await request<post_mobile_camera_upload_response['data']>({
    url: '/api/mobile/camera-upload',
    method: 'POST',
    data: params.body,
    ...config,
  });
  return response;
};

/**
 * 移动端收藏夹
 * 获取移动端收藏题目列表
 */
export const get_mobile_center_favorites = async (params: get_mobile_center_favorites_request, config?: any): Promise<get_mobile_center_favorites_response['data']> => {
  const response = await request<get_mobile_center_favorites_response['data']>({
    url: '/api/mobile/center/favorites',
    method: 'GET',
    params: params.params,
    ...config,
  });
  return response;
};

/**
 * 移动端练习历史
 * 获取移动端练习历史列表
 */
export const get_mobile_center_history = async (params: get_mobile_center_history_request, config?: any): Promise<get_mobile_center_history_response['data']> => {
  const response = await request<get_mobile_center_history_response['data']>({
    url: '/api/mobile/center/history',
    method: 'GET',
    params: params.params,
    ...config,
  });
  return response;
};

/**
 * 移动端个人信息
 * 获取移动端个人信息与概览
 */
export const get_mobile_center_profile = async (config?: any): Promise<get_mobile_center_profile_response['data']> => {
  const response = await request<get_mobile_center_profile_response['data']>({
    url: '/api/mobile/center/profile',
    method: 'GET',
    ...config,
  });
  return response;
};

/**
 * 移动端统计图表
 * 获取移动端趋势与雷达统计数据
 */
export const get_mobile_center_statistics = async (config?: any): Promise<get_mobile_center_statistics_response['data']> => {
  const response = await request<get_mobile_center_statistics_response['data']>({
    url: '/api/mobile/center/statistics',
    method: 'GET',
    ...config,
  });
  return response;
};

/**
 * 移动端错题本
 * 获取移动端错题本列表
 */
export const get_mobile_center_wrong_book = async (params: get_mobile_center_wrong_book_request, config?: any): Promise<get_mobile_center_wrong_book_response['data']> => {
  const response = await request<get_mobile_center_wrong_book_response['data']>({
    url: '/api/mobile/center/wrong-book',
    method: 'GET',
    params: params.params,
    ...config,
  });
  return response;
};

/**
 * 移动端每日一练
 * 获取每日一练题卷
 */
export const get_mobile_quiz_daily = async (config?: any): Promise<get_mobile_quiz_daily_response['data']> => {
  const response = await request<get_mobile_quiz_daily_response['data']>({
    url: '/api/mobile/quiz/daily',
    method: 'GET',
    ...config,
  });
  return response;
};

/**
 * 移动端首页概览
 * 获取移动端学习概览信息
 */
export const get_mobile_home_dashboard = async (config?: any): Promise<get_mobile_home_dashboard_response['data']> => {
  const response = await request<get_mobile_home_dashboard_response['data']>({
    url: '/api/mobile/home/dashboard',
    method: 'GET',
    ...config,
  });
  return response;
};

/**
 * 移动端编辑知识点
 * 移动端快捷新增或更新知识点
 */
export const post_mobile_knowledge_edit = async (params: post_mobile_knowledge_edit_request, config?: any): Promise<post_mobile_knowledge_edit_response['data']> => {
  const response = await request<post_mobile_knowledge_edit_response['data']>({
    url: '/api/mobile/knowledge/edit',
    method: 'POST',
    data: params.body,
    ...config,
  });
  return response;
};

/**
 * 移动端知识复习
 * 获取移动端知识复习题流
 */
export const get_mobile_knowledge_review = async (config?: any): Promise<get_mobile_knowledge_review_response['data']> => {
  const response = await request<get_mobile_knowledge_review_response['data']>({
    url: '/api/mobile/knowledge/review',
    method: 'GET',
    ...config,
  });
  return response;
};

/**
 * 移动端笔记流
 * 分页获取移动端笔记流
 */
export const get_mobile_note_feed = async (params: get_mobile_note_feed_request, config?: any): Promise<get_mobile_note_feed_response['data']> => {
  const response = await request<get_mobile_note_feed_response['data']>({
    url: '/api/mobile/note/feed',
    method: 'GET',
    params: params.params,
    ...config,
  });
  return response;
};

/**
 * 移动端快速建笔记
 * 移动端快速创建笔记
 */
export const post_mobile_note_quick_add = async (params: post_mobile_note_quick_add_request, config?: any): Promise<post_mobile_note_quick_add_response['data']> => {
  const response = await request<post_mobile_note_quick_add_response['data']>({
    url: '/api/mobile/note/quick-add',
    method: 'POST',
    data: params.body,
    ...config,
  });
  return response;
};
