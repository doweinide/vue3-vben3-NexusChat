import { request } from '#/api/request';

export type BatchMoveKnowledgeItem = {
  id: string;
  parentId?: null | string;
  sortOrder: number;
};

export async function postKnowledgeNodeBatchMove(params: {
  items: BatchMoveKnowledgeItem[];
}) {
  return request<{ movedCount: number }>({
    url: '/api/knowledge/node/batch-move',
    method: 'POST',
    data: params,
  });
}
