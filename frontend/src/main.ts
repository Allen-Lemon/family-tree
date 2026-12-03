import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { ElLoading } from 'element-plus'
import 'element-plus/es/components/loading/style/css'
import './assets/main.css'
import App from './App.vue'
import router from './router'
import { installPermissionDirective } from './utils/permission'

const app = createApp(App)
// Element Plus components are resolved on demand by unplugin-vue-components;
// only the loading directive is registered globally here (used across views as v-loading).
app.use(createPinia()).use(router).use(ElLoading)
installPermissionDirective(app)
app.mount('#app')
