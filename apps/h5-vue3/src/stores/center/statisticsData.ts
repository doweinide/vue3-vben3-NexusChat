import { defineStore } from 'pinia';

export const useStatisticsDataStore = defineStore('statisticsData', {
  state: () => ({
    overviewStats: {
      totalQuestions: 128,
      correctRate: '85%',
      studyDays: 12,
      todayQuestions: 15,
    },
    weakPoints: [
      { id: 1, name: '闭包与作用域', errorRate: '65%' },
      { id: 2, name: 'Vue3 响应式', errorRate: '50%' },
      { id: 3, name: 'Flexbox 布局', errorRate: '45%' },
    ],
    chartData: {
      radar: {
        indicator: [
          { name: '前端基础', max: 100 },
          { name: 'JavaScript', max: 100 },
          { name: 'Vue.js', max: 100 },
          { name: 'CSS3', max: 100 },
          { name: '计算机网络', max: 100 },
          { name: '工程化', max: 100 },
        ],
        series: [
          {
            type: 'radar',
            data: [
              {
                value: [90, 75, 60, 85, 45, 70],
                name: '掌握度',
                itemStyle: { color: '#1890ff' },
                areaStyle: { color: 'rgba(24, 144, 255, 0.3)' },
              },
            ],
          },
        ],
      },
      line: {
        xAxis: {
          data: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
        },
        series: [
          {
            data: [15, 25, 10, 30, 45, 20, 15],
            type: 'line',
            name: '做题数',
          },
        ],
      },
    },
  }),
});
