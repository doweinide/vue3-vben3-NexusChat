import { defineStore } from 'pinia';

export const useBrainCenterStore = defineStore('brainCenter', {
  state: () => ({
    radarChartData: {
      legend: { data: ['能力', '目标'] },
      radar: {
        indicator: [
          { name: '基础' },
          { name: '框架' },
          { name: '工程化' },
          { name: '算法' },
          { name: '网络' },
          { name: '设计' },
        ],
      },
      series: [
        {
          type: 'radar',
          data: [
            {
              itemStyle: { color: '#b6a2de' },
              name: '能力',
              value: [85, 90, 75, 60, 70, 65],
            },
            {
              itemStyle: { color: '#5ab1ef' },
              name: '目标',
              value: [90, 88, 82, 72, 76, 70],
            },
          ],
        },
      ],
    },
  }),
  actions: {
    // Sync or async methods for center
  },
});
