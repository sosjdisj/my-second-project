import { createApp } from 'vue'
import { createPinia } from 'pinia'
// import { enableMocking } from './services/mock/index'
import App from './App.vue'
import router from './router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import Antd from 'ant-design-vue';
import 'ant-design-vue/dist/reset.css';
// import { ConfigProvider } from 'ant-design-vue';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';


dayjs.locale('zh-cn');

// enableMocking().then(() => {
    const app = createApp(App)

    app.use(createPinia())
    app.use(router)
    app.use(ElementPlus)
    app.use(Antd)
    // app.component('AConfigProvider', ConfigProvider);
    
    app.mount('#app')
// })