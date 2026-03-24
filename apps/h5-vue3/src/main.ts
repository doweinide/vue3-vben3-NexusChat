import { createApp } from 'vue';

import ElementPlus from 'element-plus';
import { createPinia } from 'pinia';

import App from './App.vue';
import { setupI18n } from './locales';
import router from './router';

import 'element-plus/dist/index.css';
import './assets/main.css';

async function bootstrap() {
  const app = createApp(App);

  app.use(createPinia());
  app.use(router);
  app.use(ElementPlus);
  await setupI18n(app);

  app.mount('#app');
}

bootstrap();
