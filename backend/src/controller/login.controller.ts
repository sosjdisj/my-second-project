import { Request, Response } from 'express';
import * as loginService from '@/service/login.service'
import { blacklistRefreshToken, isRefreshTokenBlacklisted } from '@/service/tokenBlacklist.service'
import { generateAccessToken, generateToken, verifyRefreshToken } from '@/utils/jwt';
import logger from '@/utils/logger'
import dotenv from 'dotenv'

dotenv.config()

/**
 * refreshToken Cookie 是否仅通过 HTTPS 传输。
 * - 生产环境必须为 true
 * - 开发环境如需在 HTTP 下调试 cookie，可显式设 ALLOW_INSECURE_COOKIE=true
 */
const COOKIE_SECURE = process.env.NODE_ENV === 'production' && process.env.ALLOW_INSECURE_COOKIE !== 'true'

/** refreshToken Cookie 公共配置 */
const refreshTokenCookieOptions = {
    httpOnly: true,                  // 禁止前端 JS 访问，防 XSS 偷取
    secure: COOKIE_SECURE,           // 生产环境仅 HTTPS 传输
    sameSite: 'strict' as const,    // 防 CSRF
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 天，与 refreshToken 有效期一致
    path: '/'
}

/**
 * 用户登录
 * @param req - 请求对象，包含用户名和密码
 * @param res - 响应对象
 * @returns 登录成功返回 accessToken，失败统一返回"用户名或密码错误"避免用户名枚举
 */
export async function login(req: Request, res: Response) {
    const { username, password } = req.body

    const user = await loginService.verifyLogin(username, password)

    // 不区分"用户不存在"与"密码错误"，避免用户名枚举
    if (!user) {
        return res.status(401).json({
            code: 401,
            message: '用户名或密码错误'
        })
    }

    const { accessToken, refreshToken } = generateToken(
        {
            userId: user.user_id,
            username: user.username,
            avatar: user.avatar
        }
    )

    res.cookie('refreshToken', refreshToken, refreshTokenCookieOptions)

    return res.status(200).json({
        code: 200,
        message: '登录成功',
        data: {
            token: accessToken,
            username: user.username,
            avatar: user.avatar
        }
    })
}

/**
 * 访问令牌续签 (无感刷新)
 * 校验 Cookie 中的 refreshToken（专用 secret + tokenType + 黑名单），
 * 通过后提取 Payload 重新签发 accessToken。
 */
export async function refreshToken(req: Request, res: Response) {
    const refreshTokenFromCookie = req.cookies.refreshToken;

    if (!refreshTokenFromCookie) {
        return res.status(401).json({ code: 401, message: '会话已过期，请重新登录' });
    }

    // 黑名单校验：登出后的 refreshToken 立即失效
    const isBlacklisted = await isRefreshTokenBlacklisted(refreshTokenFromCookie)
    if (isBlacklisted) {
        return res.status(403).json({ code: 403, message: '登录状态已失效，请重新登录' });
    }

    // 使用专用校验函数（REFRESH_JWT_SECRET + tokenType=refresh）
    const decoded = verifyRefreshToken(refreshTokenFromCookie);

    if (!decoded) {
        return res.status(403).json({ code: 403, message: '登录已过期，请重新登录' });
    }

    const newAccessToken = generateAccessToken({
        userId: decoded.userId,
        username: decoded.username,
        avatar: decoded.avatar
    });

    return res.status(200).json({
        code: 200,
        message: '续签成功',
        data: {
            token: newAccessToken,
            username: decoded.username,
            avatar: decoded.avatar
        }
    });
}

/**
 * 退出登录
 * 清除 refreshToken Cookie 并将 token 加入黑名单，
 * 后续调用 /refresh-token 时会校验失败，实现"立即下线"。
 */
export async function logout(req: Request, res: Response) {
    const refreshTokenFromCookie = req.cookies.refreshToken;

    // 无论是否有 token 都清 Cookie，保证客户端状态一致
    res.clearCookie('refreshToken', { path: '/' })

    if (refreshTokenFromCookie) {
        try {
            await blacklistRefreshToken(refreshTokenFromCookie)
        } catch (err) {
            // Redis 异常不应阻塞登出流程，仅打印日志
            logger.error('[logout] 加入黑名单失败:', (err as Error).message)
        }
    }

    return res.status(200).json({
        code: 200,
        message: '退出成功',
        data: null
    })
}
