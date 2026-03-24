import { defineStore } from 'pinia';

import {
  get_web_center_data_export,
  get_web_center_profile,
  post_web_center_data_clear,
  post_web_center_data_import,
} from '#/api/auto-api';

export const useBrainCenterStore = defineStore('brainCenter', {
  state: () => ({
    loading: false,
    profile: {
      avatar: undefined,
      email: '',
      id: '',
      name: undefined,
      roles: [] as string[],
      status: 1,
      username: '',
    } as {
      avatar?: string;
      email: string;
      id: string;
      name?: string;
      roles: string[];
      status: number;
      username: string;
    },
    radarChartData: {
      legend: { data: ['能力', '目标'] },
      radar: {
        indicator: [] as Array<{ name: string }>,
      },
      series: [
        {
          type: 'radar',
          data: [
            {
              itemStyle: { color: '#b6a2de' },
              name: '能力',
              value: [85, 90, 75, 60, 70, 65] as number[],
            },
            {
              itemStyle: { color: '#5ab1ef' },
              name: '目标',
              value: [90, 88, 82, 72, 76, 70] as number[],
            },
          ],
        },
      ],
    },
  }),
  actions: {
    async fetchCenterData() {
      this.loading = true;
      try {
        const response = await get_web_center_profile();
        this.profile = response.userInfo;
        const radar = response.radar ?? [];
        this.radarChartData.radar.indicator = radar.map((item) => ({
          name: item.nodeTitle,
        }));
        // 先判断存在，再赋值
        if (this.radarChartData.series?.[0]) {
          this.radarChartData.series[0].data = [
            {
              itemStyle: { color: '#b6a2de' },
              name: '能力',
              value: radar.map((item) => Number(item.masteryRate.toFixed(2))),
            },
            {
              itemStyle: { color: '#5ab1ef' },
              name: '目标',
              value: radar.map((item) =>
                Math.min(100, Number((item.masteryRate + 8).toFixed(2))),
              ),
            },
          ];
        }
      } finally {
        this.loading = false;
      }
    },
    async exportData() {
      const response = await get_web_center_data_export();
      return response.exportContent;
    },
    async importData(payload: string) {
      await post_web_center_data_import({ body: { payload } });
    },
    async clearData() {
      await post_web_center_data_clear();
    },
  },
});
