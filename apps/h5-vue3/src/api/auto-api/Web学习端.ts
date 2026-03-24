import { request } from '#/api/request';
import type { get_web_center_data_export_response, get_web_center_profile_response, get_web_home_stats_response, get_web_knowledge_search_request, get_web_knowledge_search_response, post_web_center_data_clear_response, post_web_center_data_import_request, post_web_center_data_import_response, post_web_knowledge_questions_batch_request, post_web_knowledge_questions_batch_response, post_web_note_generate_questions_request, post_web_note_generate_questions_response, post_web_quiz_practice_request, post_web_quiz_practice_response } from './types';

/**
 * Web批量导入题目
 * 按知识节点批量导入题目
 */
export const post_web_knowledge_questions_batch = async (params: post_web_knowledge_questions_batch_request, config?: any): Promise<post_web_knowledge_questions_batch_response['data']> => {
  const response = await request<post_web_knowledge_questions_batch_response['data']>({
    url: '/api/web/knowledge/questions/batch',
    method: 'POST',
    data: params.body,
    ...config,
  });
  return response;
};

/**
 * Web清空数据
 * 清空当前用户学习数据
 */
export const post_web_center_data_clear = async (config?: any): Promise<post_web_center_data_clear_response['data']> => {
  const response = await request<post_web_center_data_clear_response['data']>({
    url: '/api/web/center/data/clear',
    method: 'POST',
    ...config,
  });
  return response;
};

/**
 * Web导出数据
 * 导出Web端备份数据
 */
export const get_web_center_data_export = async (config?: any): Promise<get_web_center_data_export_response['data']> => {
  const response = await request<get_web_center_data_export_response['data']>({
    url: '/api/web/center/data/export',
    method: 'GET',
    ...config,
  });
  return response;
};

/**
 * Web笔记生成题目
 * 为指定笔记触发AI生成题目
 */
export const post_web_note_generate_questions = async (params: post_web_note_generate_questions_request, config?: any): Promise<post_web_note_generate_questions_response['data']> => {
  const response = await request<post_web_note_generate_questions_response['data']>({
    url: '/api/web/note/generate-questions',
    method: 'POST',
    data: params.body,
    ...config,
  });
  return response;
};

/**
 * Web个人中心
 * 获取Web端个人中心资料与雷达数据
 */
export const get_web_center_profile = async (config?: any): Promise<get_web_center_profile_response['data']> => {
  const response = await request<get_web_center_profile_response['data']>({
    url: '/api/web/center/profile',
    method: 'GET',
    ...config,
  });
  return response;
};

/**
 * Web首页统计
 * 获取Web端首页统计数据
 */
export const get_web_home_stats = async (config?: any): Promise<get_web_home_stats_response['data']> => {
  const response = await request<get_web_home_stats_response['data']>({
    url: '/api/web/home/stats',
    method: 'GET',
    ...config,
  });
  return response;
};

/**
 * Web导入数据
 * 导入Web端备份数据
 */
export const post_web_center_data_import = async (params: post_web_center_data_import_request, config?: any): Promise<post_web_center_data_import_response['data']> => {
  const response = await request<post_web_center_data_import_response['data']>({
    url: '/api/web/center/data/import',
    method: 'POST',
    data: params.body,
    ...config,
  });
  return response;
};

/**
 * Web专项练习
 * 根据策略生成专项练习题卷
 */
export const post_web_quiz_practice = async (params: post_web_quiz_practice_request, config?: any): Promise<post_web_quiz_practice_response['data']> => {
  const response = await request<post_web_quiz_practice_response['data']>({
    url: '/api/web/quiz/practice',
    method: 'POST',
    data: params.body,
    ...config,
  });
  return response;
};

/**
 * Web搜索知识点
 * 按关键词搜索知识点
 */
export const get_web_knowledge_search = async (params: get_web_knowledge_search_request, config?: any): Promise<get_web_knowledge_search_response['data']> => {
  const response = await request<get_web_knowledge_search_response['data']>({
    url: '/api/web/knowledge/search',
    method: 'GET',
    params: params.params,
    ...config,
  });
  return response;
};
