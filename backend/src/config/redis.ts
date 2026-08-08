import Redis from 'ioredis'
import dotenv from 'dotenv'
import logger from '@/utils/logger'

dotenv.config()

/**
 * Redis 客户端单例。
 * 用于 refreshToken 黑名单、登录失败计数等短期状态。
 * 默认连接本地 Redis，可通过 REDIS_URL 配置完整连接串。
 */
const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379'

export const redis = new Redis(redisUrl, {
    // 连接失败时不抛错（避免开发环境没起 Redis 时阻塞服务启动）
    retryStrategy: (times) => {
        if (times > 5) {
            logger.error('[Redis] 多次重连失败，已放弃')
            return null
        }
        return Math.min(times * 200, 1000)
    },
    maxRetriesPerRequest: 1
})

redis.on('connect', () => {
    logger.info('Redis 连接成功')
})

redis.on('error', (err) => {
    // 仅打印日志，不抛错；业务层需自行处理 redis 不可用的降级
    logger.error('[Redis] 错误:', (err as Error).message)
})
