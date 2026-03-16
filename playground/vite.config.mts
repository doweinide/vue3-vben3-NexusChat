import type { UserConfigExport } from 'vite';

import { defineConfig } from '@vben/vite-config';

const config = defineConfig(async () => {
  return {
    application: {},
    vite: {
      server: {
        proxy: {
          '/api': {
            changeOrigin: true,
            rewrite: (path) => {
              // eslint-disable-next-line no-console
              console.log('target', path.replace(/^\/api/, ''));
              return path.replace(/^\/api/, '');
            },
            // mock代理目标地址
            target: 'http://localhost:4100',
            ws: true,
          },
        },
      },
    },
  };
});

export default config as unknown as UserConfigExport;
