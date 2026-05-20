import { createApp } from 'vue';
import App from './App.vue';
import './style.css';
import { useTenantApp } from './composables/useTenantApp';
import { createAppRouter } from './router';

const app = createApp(App);
const tenantApp = useTenantApp();
const router = createAppRouter(tenantApp);

app.provide('tenantApp', tenantApp);
app.use(router);
app.mount('#app');
