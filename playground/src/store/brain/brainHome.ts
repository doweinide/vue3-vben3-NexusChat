import { defineStore } from 'pinia';

import {
  get_stats_trend,
  get_stats_weak_points,
  get_web_home_stats,
} from '#/api/auto-api';

export const useBrainHomeStore = defineStore('brainHome', {
  state: () => ({
    overview: {
      masteryRate: 0,
      todayReviewCount: 0,
      totalNotes: 0,
      totalQuestions: 0,
    },
    loading: false,
    lineChartData: {
      xAxis: {
        data: [] as string[],
      },
      series: [
        {
          name: '完成数',
          data: [] as number[],
          type: 'line',
          itemStyle: { color: '#3b82f6' },
        },
        {
          name: '目标数',
          data: [] as number[],
          type: 'line',
          itemStyle: { color: '#10b981' },
        },
      ],
    },
    pieChartData: {
      series: [
        {
          type: 'pie',
          data: [] as Array<{ name: string; value: number }>,
        },
      ],
    },
  }),
  actions: {
    async fetchHomeData() {
      this.loading = true;
      try {
        const [overview, trend, weakPoints] = await Promise.all([
          get_web_home_stats(),
          get_stats_trend({ params: { days: 7 } }),
          get_stats_weak_points(),
        ]);
        this.overview = overview;
        this.lineChartData.xAxis.data = trend.map((item) => item.date.slice(5));
        // 修复后的 3 行
        if (this.lineChartData.series?.[0]) {
          this.lineChartData.series[0].data = trend.map((item) => item.total);
        }
        if (this.lineChartData.series?.[1]) {
          this.lineChartData.series[1].data = trend.map((item) => item.correct);
        }
        if (this.pieChartData.series?.[0]) {
          this.pieChartData.series[0].data = weakPoints
            .slice(0, 6)
            .map((item) => ({
              name: item.nodeTitle,
              value: item.wrongCount,
            }));
        }
      } finally {
        this.loading = false;
      }
    },
  },
});
