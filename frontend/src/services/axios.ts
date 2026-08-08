import axios from "axios";
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'

const service = axios.create({
    baseURL: 'http://localhost:3002/api',
    timeout: 5000,
    withCredentials: true
})

let isRefreshing = false; // 标记是否正在刷新中

//请求之前干什么
service.interceptors.request.use(function (config) {
    // 1. 定义「无需携带 Token」的公开接口列表（可根据项目扩展）
    const publicApis = ['/login']

    // 2. 判断当前请求是否在公开接口列表中
    const isPublicApi = publicApis.some(api => config.url?.includes(api));

    // 3. 非公开接口，且存在 Token，则自动携带 Token 到 Header 中
    if (!isPublicApi) {
        const token = localStorage.getItem('adminToken'); // 从本地存储获取 Token（登录后存入）
        if (token) {
            // 规范格式：Bearer + 空格 + Token 字符串
            config.headers.Authorization = `Bearer ${token}`;
        }
    }

    return config
}, function (error) {
    return Promise.reject(error)
})

// 处理数据
service.interceptors.response.use(
    function (response) {
        // 如果后端返回的是标准格式，这里可以直接返回 response.data
        return response;
    },
    async (error) => {

        if (!error.response) {
            ElMessage.error('网络连接异常或跨域问题');
            return Promise.reject(error);
        }

        const { status, config } = error.response;

        // 1. 判断是否为 401 (Token 过期)
        // 并且要排除掉「登录接口」和「续签接口」本身，防止死循环
        if (status === 401 && !config.url.includes('/login')) {

            if (!isRefreshing) {

                isRefreshing = true

                try {
                    // 2. 尝试调用续签接口
                    // 注意：这里使用原生 axios 实例，避免触发当前 service 的拦截器
                    const res = await axios.post('http://localhost:3002/api/login/refresh-token', {}, {
                        withCredentials: true
                    });

                    if (res.data.code === 200) {
                        const Data = res.data.data
                        const newToken = Data.token;

                        // 3. 续签成功：更新本地存储
                        localStorage.setItem('adminToken', newToken);
                        const store = useUserStore();
                        store.setUserInfo(newToken, Data.username, Data.avatar)

                        // 4. 关键：修改原请求的 Header，并重新发起请求
                        config.headers.Authorization = `Bearer ${newToken}`;

                        isRefreshing = false; // 续签成功，释放锁

                        // 返回重新发起的请求结果，这样业务代码层完全感知不到过期
                        return service(config);
                    }
                } catch (refreshError) {
                    // 5. 续签失败：说明长 Token 也过期了，必须重新登录
                    localStorage.removeItem('adminToken');
                    const store = useUserStore();
                    store.clearUserInfo();
                    ElMessage.error('登录已过期，请重新登录');
                    // 用 hash 跳转避免在 axios 模块 import router 造成循环依赖
                    window.location.hash = '#/login';
                    return Promise.reject(refreshError);
                }
            } else {
                return Promise.reject(error);
            }

        }

        // 其他非 401 的错误处理
        ElMessage.error(error.response?.data?.message || '网络错误');
        return Promise.reject(error);
    }
);

export default service
