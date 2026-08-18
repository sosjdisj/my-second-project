import { redis } from '@/config/redis'

/**
 * refreshToken 黑名单 key 前缀。
 * 使用 jti 作为唯一标识（uuid，36 字符），相比用整串 token 作为 key
 * 显著缩短 Redis key 长度，且避免在日志 / 监控中泄露 token 明文。
 */
const BLACKLIST_KEY_PREFIX = 'user:refreshToken:blacklist:jti:'

/**
 * 将 refreshToken 加入黑名单（登出 / 旋转时调用）。
 * TTL 取 token 的剩余有效期（exp - now），过期后 Redis 自动清理，无需手动维护。
 *
 * @param jti - refresh token 的唯一 ID（payload.jti）
 * @param exp - refresh token 的过期时间（Unix 秒，payload.exp，jwt.sign 自动注入）
 */
export async function blacklistRefreshToken(jti: string, exp: number): Promise<void> {
    if (!jti || !exp) return
    const remainingSeconds = Math.max(1, Math.ceil(exp - Date.now() / 1000))
    await redis.set(
        BLACKLIST_KEY_PREFIX + jti,
        '1',
        'EX',
        remainingSeconds
    )
}

/**
 * 判断 refreshToken 是否已被列入黑名单。
 * 命中黑名单的两种场景：
 *   1. 用户主动登出（logout 拉黑当前 jti）
 *   2. 旋转后被替换的旧 jti（refreshToken 接口拉黑旧 jti）
 *
 * @param jti - refresh token 的唯一 ID
 * @returns true 表示在黑名单中（已失效），false 表示有效
 */
export async function isRefreshTokenBlacklisted(jti: string): Promise<boolean> {
    if (!jti) return false
    const result = await redis.exists(BLACKLIST_KEY_PREFIX + jti)
    return result === 1
}
