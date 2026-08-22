import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import Antd from 'ant-design-vue';
import 'ant-design-vue/dist/reset.css';
// 项目仅用到 ElMessage，按需引入其样式，避免全量打包 element-plus
import 'element-plus/es/components/message/style/css';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import { permission } from '@/directives/permission';


dayjs.locale('zh-cn');

    const app = createApp(App)

    app.use(createPinia())
    app.use(router)
    app.use(Antd)
    // 注册按钮级权限指令 v-permission
    app.directive('permission', permission)

    app.mount('#app')