import dotenv from 'dotenv'

dotenv.config()

/**
 * CORS 允许的源。
 * 通过环境变量 CORS_ORIGIN 配置，多个用逗号分隔。
 * 默认指向本地开发前端地址。
 */
export const CORS_ORIGINS = (process.env.CORS_ORIGIN || 'http://localhost:5176')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean)

/** CORS 通用配置 */
export const corsOptions = {
    origin: CORS_ORIGINS,
    credentials: true
}
