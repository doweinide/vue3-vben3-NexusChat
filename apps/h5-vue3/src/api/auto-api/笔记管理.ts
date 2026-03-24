import { request } from '#/api/request';
import type { delete_notes_id_request, delete_notes_id_response, get_notes_id_request, get_notes_id_response, get_notes_request, get_notes_response, post_notes_parse_doc_request, post_notes_parse_doc_response, post_notes_parse_image_request, post_notes_parse_image_response, post_notes_request, post_notes_response, put_notes_id_request, put_notes_id_response } from './types';

/**
 * 获取笔记列表
 * 按节点、标签、关键词分页查询笔记
 */
export const get_notes = async (params: get_notes_request, config?: any): Promise<get_notes_response['data']> => {
  const response = await request<get_notes_response['data']>({
    url: '/api/notes',
    method: 'GET',
    params: params.params,
    ...config,
  });
  return response;
};

/**
 * 创建笔记
 * 创建一条笔记
 */
export const post_notes = async (params: post_notes_request, config?: any): Promise<post_notes_response['data']> => {
  const response = await request<post_notes_response['data']>({
    url: '/api/notes',
    method: 'POST',
    data: params.body,
    ...config,
  });
  return response;
};

/**
 * 获取笔记详情
 * 根据ID获取笔记详情
 */
export const get_notes_id = async (params: get_notes_id_request, config?: any): Promise<get_notes_id_response['data']> => {
  const response = await request<get_notes_id_response['data']>({
    url: `/api/notes/${params.id}`,
    method: 'GET',
    ...config,
  });
  return response;
};

/**
 * 更新笔记
 * 根据ID更新笔记
 */
export const put_notes_id = async (params: put_notes_id_request, config?: any): Promise<put_notes_id_response['data']> => {
  const response = await request<put_notes_id_response['data']>({
    url: `/api/notes/${params.id}`,
    method: 'PUT',
    data: params.body,
    ...config,
  });
  return response;
};

/**
 * 删除笔记
 * 根据ID删除笔记
 */
export const delete_notes_id = async (params: delete_notes_id_request, config?: any): Promise<delete_notes_id_response['data']> => {
  const response = await request<delete_notes_id_response['data']>({
    url: `/api/notes/${params.id}`,
    method: 'DELETE',
    ...config,
  });
  return response;
};

/**
 * 文档解析
 * 上传文档解析为笔记文本
 */
export const post_notes_parse_doc = async (params: post_notes_parse_doc_request, config?: any): Promise<post_notes_parse_doc_response['data']> => {
  const response = await request<post_notes_parse_doc_response['data']>({
    url: '/api/notes/parse-doc',
    method: 'POST',
    data: params.body,
    ...config,
  });
  return response;
};

/**
 * 图片OCR解析
 * 上传图片解析为笔记文本
 */
export const post_notes_parse_image = async (params: post_notes_parse_image_request, config?: any): Promise<post_notes_parse_image_response['data']> => {
  const response = await request<post_notes_parse_image_response['data']>({
    url: '/api/notes/parse-image',
    method: 'POST',
    data: params.body,
    ...config,
  });
  return response;
};
