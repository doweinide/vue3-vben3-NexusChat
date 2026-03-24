import { request } from '#/api/request';
import type { delete_questions_id_request, delete_questions_id_response, get_questions_id_request, get_questions_id_response, get_questions_request, get_questions_response, post_questions_request, post_questions_response, put_questions_id_request, put_questions_id_response } from './types';

/**
 * 获取题目列表
 * 按条件分页查询题目
 */
export const get_questions = async (params: get_questions_request, config?: any): Promise<get_questions_response['data']> => {
  const response = await request<get_questions_response['data']>({
    url: '/api/questions',
    method: 'GET',
    params: params.params,
    ...config,
  });
  return response;
};

/**
 * 创建题目
 * 手动创建题目
 */
export const post_questions = async (params: post_questions_request, config?: any): Promise<post_questions_response['data']> => {
  const response = await request<post_questions_response['data']>({
    url: '/api/questions',
    method: 'POST',
    data: params.body,
    ...config,
  });
  return response;
};

/**
 * 获取题目详情
 * 根据ID获取题目详情
 */
export const get_questions_id = async (params: get_questions_id_request, config?: any): Promise<get_questions_id_response['data']> => {
  const response = await request<get_questions_id_response['data']>({
    url: `/api/questions/${params.id}`,
    method: 'GET',
    ...config,
  });
  return response;
};

/**
 * 更新题目
 * 根据ID更新题目
 */
export const put_questions_id = async (params: put_questions_id_request, config?: any): Promise<put_questions_id_response['data']> => {
  const response = await request<put_questions_id_response['data']>({
    url: `/api/questions/${params.id}`,
    method: 'PUT',
    data: params.body,
    ...config,
  });
  return response;
};

/**
 * 删除题目
 * 根据ID删除题目
 */
export const delete_questions_id = async (params: delete_questions_id_request, config?: any): Promise<delete_questions_id_response['data']> => {
  const response = await request<delete_questions_id_response['data']>({
    url: `/api/questions/${params.id}`,
    method: 'DELETE',
    ...config,
  });
  return response;
};
