import { request } from '#/api/request';
import type { get_stats_overview_response, get_stats_radar_response, get_stats_trend_request, get_stats_trend_response, get_stats_weak_points_response } from './types';

/**
 * 统计总览
 * 获取学习总览统计数据
 */
export const get_stats_overview = async (config?: any): Promise<get_stats_overview_response['data']> => {
  const response = await request<get_stats_overview_response['data']>({
    url: '/api/stats/overview',
    method: 'GET',
    ...config,
  });
  return response;
};

/**
 * 雷达图统计
 * 获取知识点掌握度雷达图数据
 */
export const get_stats_radar = async (config?: any): Promise<get_stats_radar_response['data']> => {
  const response = await request<get_stats_radar_response['data']>({
    url: '/api/stats/radar',
    method: 'GET',
    ...config,
  });
  return response;
};

/**
 * 趋势统计
 * 获取近期学习趋势数据
 */
export const get_stats_trend = async (params: get_stats_trend_request, config?: any): Promise<get_stats_trend_response['data']> => {
  const response = await request<get_stats_trend_response['data']>({
    url: '/api/stats/trend',
    method: 'GET',
    params: params.params,
    ...config,
  });
  return response;
};

/**
 * 薄弱点统计
 * 获取薄弱知识点排行
 */
export const get_stats_weak_points = async (config?: any): Promise<get_stats_weak_points_response['data']> => {
  const response = await request<get_stats_weak_points_response['data']>({
    url: '/api/stats/weak-points',
    method: 'GET',
    ...config,
  });
  return response;
};
