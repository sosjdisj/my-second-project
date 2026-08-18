// 入口处一次性加载 .env，后续模块直接读 process.env，避免重复加载
import 'dotenv/config';
import express from 'express';
import cors from 'cors'
import helmet from 'helmet'
import { initRoutes } from '@/routes/index'
import { connectDB } from '@/config/db'
import { errorHandler } from '@/middleware/errorHandler'
import { expressjwt } from 'express-jwt';
import cookieParser from 'cookie-parser';
import { corsOptions } from '@/config/cors'
import { UPLOAD_DIR, LYRICS_DIR } from '@/config/upload'
import { ACCESS_JWT_SECRET } from '@/config/jwt'
import logger from '@/utils/logger'

// 2. 创建 Express 应用实例
const app = express();

// 安全 HTTP 头（CSP、X-Frame-Options、X-Content-Type-Options 等）
app.use(helmet())

app.use(cors(corsOptions))
app.use(express.json());
app.use(cookieParser());

// 静态资源：头像 / 封面图、歌词文件
app.use('/uploads', express.static(UPLOAD_DIR));
app.use('/lyrics', express.static(LYRICS_DIR));

// 3. 定义端口号（建议用 3000 以上，避免和前端端口冲突）
const port = 3002;

// 使用JWT解析中间件（仅校验 access token，refresh 走专用接口）
app.use(expressjwt({
    secret: ACCESS_JWT_SECRET,
    algorithms: ['HS256'],
}).unless({
    path: [
        '/api/login',
        '/api/login/logout',
        '/api/login/refresh-token',
    ]
}));

// 启动服务：先连库再挂路由再 listen，避免库没连上就接请求
const startServer = async () => {
    await connectDB()
    initRoutes(app)
    app.use(errorHandler)
    app.listen(port, () => {
        logger.info(`Express 服务已启动：http://localhost:${port}`)
    })
}

startServer()
