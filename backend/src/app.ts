import express from 'express';
import cors from 'cors'
import dotenv from 'dotenv';
import { initRoutes } from '@/routes/index'
import { connectDB } from '@/config/db'
import { errorHandler } from '@/middleware/errorHandler'
import { expressjwt } from 'express-jwt';
import cookieParser from 'cookie-parser'; // 1. 引入

// 加载环境变量
dotenv.config();

// 2. 创建 Express 应用实例
const app = express();

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}))
app.use(express.json());
app.use(cookieParser()); // 2. 在路由和静态资源之前挂载

app.use('/uploads', express.static('D:/图片'));

// 3. 定义端口号（建议用 3000 以上，避免和前端端口冲突）
const port = 3002;

// 使用JWT解析中间件
app.use(expressjwt({
    secret: process.env.JWT_SECRET || 'your_fallback_secret', // 你的加密密钥
    algorithms: ['HS256'], // 指定算法，HS256 是最常用的
}).unless({
    path: [
        '/api/login',
        '/api/login/refresh-token',
    ]
}));

// 连接数据库
connectDB()
// 初始化所有路由
initRoutes(app)


app.use(errorHandler);

app.listen(port, () => {
    console.log(`Express 服务已启动：http://localhost:${port}`);
})
