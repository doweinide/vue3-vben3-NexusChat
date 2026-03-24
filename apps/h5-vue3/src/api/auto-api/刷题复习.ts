import { request } from '#/api/request';
import type { get_quiz_favorites_request, get_quiz_favorites_response, get_quiz_generate_request, get_quiz_generate_response, get_quiz_history_request, get_quiz_history_response, get_quiz_wrong_book_request, get_quiz_wrong_book_response, post_quiz_favorite_request, post_quiz_favorite_response, post_quiz_finish_request, post_quiz_finish_response, post_quiz_submit_request, post_quiz_submit_response } from './types';

/**
 * 交卷
 * 提交整卷并生成报告
 */
export const post_quiz_finish = async (params: post_quiz_finish_request, config?: any): Promise<post_quiz_finish_response['data']> => {
  const response = await request<post_quiz_finish_response['data']>({
    url: '/api/quiz/finish',
    method: 'POST',
    data: params.body,
    ...config,
  });
  return response;
};

/**
 * 生成练习题卷
 * 根据策略生成题卷
 */
export const get_quiz_generate = async (params: get_quiz_generate_request, config?: any): Promise<get_quiz_generate_response['data']> => {
  const response = await request<get_quiz_generate_response['data']>({
    url: '/api/quiz/generate',
    method: 'GET',
    params: params.params,
    ...config,
  });
  return response;
};

/**
 * 获取收藏列表
 * 分页获取收藏题目列表
 */
export const get_quiz_favorites = async (params: get_quiz_favorites_request, config?: any): Promise<get_quiz_favorites_response['data']> => {
  const response = await request<get_quiz_favorites_response['data']>({
    url: '/api/quiz/favorites',
    method: 'GET',
    params: params.params,
    ...config,
  });
  return response;
};

/**
 * 获取练习历史
 * 分页获取历史练习记录
 */
export const get_quiz_history = async (params: get_quiz_history_request, config?: any): Promise<get_quiz_history_response['data']> => {
  const response = await request<get_quiz_history_response['data']>({
    url: '/api/quiz/history',
    method: 'GET',
    params: params.params,
    ...config,
  });
  return response;
};

/**
 * 获取错题本
 * 分页获取错题本列表
 */
export const get_quiz_wrong_book = async (params: get_quiz_wrong_book_request, config?: any): Promise<get_quiz_wrong_book_response['data']> => {
  const response = await request<get_quiz_wrong_book_response['data']>({
    url: '/api/quiz/wrong-book',
    method: 'GET',
    params: params.params,
    ...config,
  });
  return response;
};

/**
 * 提交单题答案
 * 提交单题答案用于实时反馈
 */
export const post_quiz_submit = async (params: post_quiz_submit_request, config?: any): Promise<post_quiz_submit_response['data']> => {
  const response = await request<post_quiz_submit_response['data']>({
    url: '/api/quiz/submit',
    method: 'POST',
    data: params.body,
    ...config,
  });
  return response;
};

/**
 * 收藏题目
 * 收藏或取消收藏题目
 */
export const post_quiz_favorite = async (params: post_quiz_favorite_request, config?: any): Promise<post_quiz_favorite_response['data']> => {
  const response = await request<post_quiz_favorite_response['data']>({
    url: '/api/quiz/favorite',
    method: 'POST',
    data: params.body,
    ...config,
  });
  return response;
};
