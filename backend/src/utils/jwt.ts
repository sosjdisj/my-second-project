import jwt from "jsonwebtoken";
import crypto from "crypto";
import {
    ACCESS_JWT_SECRET,
    REFRESH_JWT_SECRET,
    ACCESS_TOKEN_EXPIRES_IN,
    REFRESH_TOKEN_EXPIRES_IN,
    TokenType
} from '@/config/jwt'
import logger from '@/utils/logger'

/**
 * JWT Payload 类型
 * - tokenType：标记 token 用途，verify 时校验，避免 access / refresh 相互冒用
 * - jti：仅 refresh token 携带，作为 Redis 黑名单的唯一键（短且固定长度）
 *   access token 不需要拉黑，故不带 jti
 *   [key: string]: any 兼容 iat / exp 等 jwt 标准字段
 */
export interface JwtPayload {
    userId: number
    username: string
    avatar: string | null
    tokenType: TokenType
    jti?: string
    [key: string]: any
}

/**
 * 生成 JWT Token（包含 accessToken 和 refreshToken）
 * - accessToken 用 ACCESS_JWT_SECRET 签发，有效期短
 * - refreshToken 用 REFRESH_JWT_SECRET 签发，有效期长，并注入 jti 作为唯一标识
 * 两者 secret 隔离，且 payload 中带 tokenType 区分用途。
 */
export function generateToken(payload: Omit<JwtPayload, 'tokenType'>) {
    const accessToken = jwt.sign(
        { ...payload, tokenType: 'access' } as JwtPayload,
        ACCESS_JWT_SECRET,
        { expiresIn: ACCESS_TOKEN_EXPIRES_IN }
    );
    const refreshToken = jwt.sign(
        { ...payload, tokenType: 'refresh', jti: crypto.randomUUID() } as JwtPayload,
        REFRESH_JWT_SECRET,
        { expiresIn: REFRESH_TOKEN_EXPIRES_IN }
    )

    return { accessToken, refreshToken }
}

/**
 * 仅生成短时效的访问令牌 (Access Token)
 * 用于“无感续签”场景：refreshToken 校验通过后调用此函数签发新的 accessToken。
 */
export function generateAccessToken(payload: Omit<JwtPayload, 'tokenType'>) {
    return jwt.sign(
        { ...payload, tokenType: 'access' } as JwtPayload,
        ACCESS_JWT_SECRET,
        { expiresIn: ACCESS_TOKEN_EXPIRES_IN }
    );
}

/**
 * 仅生成刷新令牌 (Refresh Token)
 * 用于 Refresh Token 旋转：每次续签都签发一个新的 refresh token，
 * 并将旧的拉黑，实现“一次性使用”语义。
 */
export function generateRefreshToken(payload: Omit<JwtPayload, 'tokenType'>) {
    return jwt.sign(
        { ...payload, tokenType: 'refresh', jti: crypto.randomUUID() } as JwtPayload,
        REFRESH_JWT_SECRET,
        { expiresIn: REFRESH_TOKEN_EXPIRES_IN }
    )
}

/**
 * 校验并解析 token，附带 tokenType 校验，类型不匹配视为无效。
 * @param token - token 字符串
 * @param expectedType - 期望的 token 类型
 * @returns 解析后的 payload，无效或过期返回 null
 */
function verifyTypedToken(token: string, expectedType: TokenType): JwtPayload | null {
    try {
        const secret = expectedType === 'access' ? ACCESS_JWT_SECRET : REFRESH_JWT_SECRET
        const decoded = jwt.verify(token, secret) as JwtPayload
        if (decoded.tokenType !== expectedType) return null
        return decoded
    } catch (err) {
        logger.error(`[${expectedType} token] 校验失败:`, (err as Error).message)
        return null
    }
}

/** 校验 access token */
export function verifyToken(token: string): JwtPayload | null {
    return verifyTypedToken(token, 'access')
}

/** 校验 refresh token */
export function verifyRefreshToken(token: string): JwtPayload | null {
    return verifyTypedToken(token, 'refresh')
}

// 导出 access secret 供 express-jwt 中间件使用
export { ACCESS_JWT_SECRET }
