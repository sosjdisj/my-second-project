import dotenv from 'dotenv'
import logger from '@/utils/logger'

dotenv.config()

/**
 * Token 类型枚举，写入 JWT payload 的 tokenType 字段，
 * 用于在 verify 时区分 access / refresh，避免相互冒用。
 */
export type TokenType = 'access' | 'refresh'

/** Access Token 默认有效期 */
export const ACCESS_TOKEN_EXPIRES_IN = '2h'
/** Refresh Token 默认有效期 */
export const REFRESH_TOKEN_EXPIRES_IN = '7d'

/**
 * 启动期校验环境变量：必须存在且长度 ≥ 32，否则抛错拒绝启动。
 * 杜绝使用弱密钥 / 默认密钥签发 token。
 */
const resolveSecret = (name: string, devFallback: string): string => {
    const value = process.env[name]
    if (value) {
        if (value.length < 32) {
            throw new Error(`环境变量 ${name} 长度不足 32 位，请使用更强的密钥`)
        }
        return value
    }
    if (process.env.NODE_ENV === 'production') {
        throw new Error(`生产环境必须配置环境变量 ${name}`)
    }
    logger.warn(`未配置 ${name}，开发环境使用 fallback。生产环境必须显式配置！`)
    return devFallback
}

/** Access Token 签名密钥 */
export const ACCESS_JWT_SECRET = resolveSecret('ACCESS_JWT_SECRET', 'dev_access_secret_change_me_in_production_xxxx')
/** Refresh Token 签名密钥（与 access 隔离） */
export const REFRESH_JWT_SECRET = resolveSecret('REFRESH_JWT_SECRET', 'dev_refresh_secret_change_me_in_production_xxxx')
