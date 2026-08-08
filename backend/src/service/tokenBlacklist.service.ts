import { redis } from '@/config/redis'
import { REFRESH_TOKEN_EXPIRES_IN } from '@/config/jwt'

/** refreshToken 黑名单 key 前缀 */
const BLACKLIST_KEY_PREFIX = 'user:refreshToken:blacklist:'

/**
 * 把 ms 时长转成秒（ioredis 的 EXPIRE 入参是秒）。
 * 例如 '7d' 对应 7 * 24 * 3600 = 604800 秒。
 */
const msToSeconds = (ms: number): number => Math.ceil(ms / 1000)

/** refreshToken TTL（秒），与 token 有效期保持一致，过期后 Redis 自动清理 */
const REFRESH_TOKEN_TTL_SECONDS = msToSeconds(parseDurationToMs(REFRESH_TOKEN_EXPIRES_IN))

/**
 * 将字符串如 '7d' / '2h' / '15m' 解析成毫秒。
 * 仅支持本项目中实际使用的几种格式，避免引入额外依赖。
 */
function parseDurationToMs(input: string): number {
    const match = /^(\d+)([smhd])$/.exec(input)
    if (!match) return 7 * 24 * 60 * 60 * 1000 // 解析失败回退到 7 天
    const num = parseInt(match[1], 10)
    // 正则已保证 unit 是 s/m/h/d 之一
    const unit = match[2] as 's' | 'm' | 'h' | 'd'
    const multiplier = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 }[unit]
    return num * multiplier
}

/**
 * 将 refreshToken 加入黑名单（登出 / 改密时调用）。
 * TTL 与 token 有效期一致，过期自动清理，无需手动维护。
 */
export async function blacklistRefreshToken(token: string): Promise<void> {
    if (!token) return
    await redis.set(
        BLACKLIST_KEY_PREFIX + token,
        '1',
        'EX',
        REFRESH_TOKEN_TTL_SECONDS
    )
}

/**
 * 判断 refreshToken 是否已被列入黑名单（登出后无法续签）。
 * @returns true 表示在黑名单中（已登出），false 表示有效
 */
export async function isRefreshTokenBlacklisted(token: string): Promise<boolean> {
    if (!token) return false
    const result = await redis.exists(BLACKLIST_KEY_PREFIX + token)
    return result === 1
}
