import { request } from '#/api/request';
import type { post_ai_generate_questions_request, post_ai_generate_questions_response } from './types';

/**
 * AI生成题目
 * 根据笔记内容或节点调用AI生成题目
 */
export const post_ai_generate_questions = async (params: post_ai_generate_questions_request, config?: any): Promise<post_ai_generate_questions_response['data']> => {
  const response = await request<post_ai_generate_questions_response['data']>({
    url: '/api/ai/generate-questions',
    method: 'POST',
    data: params.body,
    ...config,
  });
  return response;
};
