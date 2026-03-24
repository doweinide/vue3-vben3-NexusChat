import type {
  delete_knowledge_node_id_request,
  delete_knowledge_node_id_response,
  get_knowledge_tree_response,
  post_knowledge_node_batch_move_request,
  post_knowledge_node_batch_move_response,
  post_knowledge_node_request,
  post_knowledge_node_response,
  put_knowledge_node_id_request,
  put_knowledge_node_id_response,
} from './types';

import { request } from '#/api/request';

/**
 * 批量移动知识节点
 * 批量更新知识树节点的父级与排序
 */
export const post_knowledge_node_batch_move = async (
  params: post_knowledge_node_batch_move_request,
  config?: any,
): Promise<post_knowledge_node_batch_move_response['data']> => {
  const response = await request<
    post_knowledge_node_batch_move_response['data']
  >({
    url: '/api/knowledge/node/batch-move',
    method: 'POST',
    data: params.body,
    ...config,
  });
  return response;
};

/**
 * 创建知识节点
 * 创建知识树节点
 */
export const post_knowledge_node = async (
  params: post_knowledge_node_request,
  config?: any,
): Promise<post_knowledge_node_response['data']> => {
  const response = await request<post_knowledge_node_response['data']>({
    url: '/api/knowledge/node',
    method: 'POST',
    data: params.body,
    ...config,
  });
  return response;
};

/**
 * 更新知识节点
 * 更新节点标题或父节点
 */
export const put_knowledge_node_id = async (
  params: put_knowledge_node_id_request,
  config?: any,
): Promise<put_knowledge_node_id_response['data']> => {
  const response = await request<put_knowledge_node_id_response['data']>({
    url: `/api/knowledge/node/${params.id}`,
    method: 'PUT',
    data: params.body,
    ...config,
  });
  return response;
};

/**
 * 删除知识节点
 * 删除知识树节点
 */
export const delete_knowledge_node_id = async (
  params: delete_knowledge_node_id_request,
  config?: any,
): Promise<delete_knowledge_node_id_response['data']> => {
  const response = await request<delete_knowledge_node_id_response['data']>({
    url: `/api/knowledge/node/${params.id}`,
    method: 'DELETE',
    ...config,
  });
  return response;
};

/**
 * 获取知识树
 * 获取当前用户知识树结构
 */
export const get_knowledge_tree = async (
  config?: any,
): Promise<get_knowledge_tree_response['data']> => {
  const response = await request<get_knowledge_tree_response['data']>({
    url: '/api/knowledge/tree',
    method: 'GET',
    ...config,
  });
  return response;
};
