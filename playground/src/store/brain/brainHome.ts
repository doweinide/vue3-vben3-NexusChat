import { defineStore } from 'pinia';

export const useBrainHomeStore = defineStore('brainHome', {
  state: () => ({
    lineChartData: {
      xAxis: {
        data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
      },
      series: [
        {
          name: '完成数',
          data: [120, 132, 101, 134, 90, 230, 210],
          type: 'line',
          itemStyle: { color: '#3b82f6' },
        },
        {
          name: '目标数',
          data: [80, 90, 70, 100, 60, 150, 140],
          type: 'line',
          itemStyle: { color: '#10b981' },
        },
      ],
    },
    pieChartData: {
      series: [
        {
          type: 'pie',
          data: [
            { name: 'JS', value: 45, itemStyle: { color: '#3b82f6' } },
            { name: 'Vue', value: 25, itemStyle: { color: '#6366f1' } },
            { name: 'CSS', value: 20, itemStyle: { color: '#10b981' } },
            { name: 'HTML', value: 10, itemStyle: { color: '#fb923c' } },
          ],
        },
      ],
    },
  }),
  actions: {
    // Actions for home
  },
});
