import './bootstrap';
import { createApp } from 'vue';
import App from './App.vue';

createApp(App, window.__APP_CONTEXT__ ?? {}).mount('#app');
