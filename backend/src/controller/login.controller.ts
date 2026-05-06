import { Request, Response } from 'express';
import * as loginService from '@/service/login.service'
import { generateAccessToken, generateToken } from '@/utils/jwt';
import { verifyToken } from '@/utils/jwt'

/**
 * 用户登录
 * @param req - 请求对象，包含用户名和密码
 * @param res - 响应对象
 * @returns 登录成功返回 accessToken，失败返回错误信息
 */
export async function login(req: Request, res: Response) {
    const { username, password } = req.body

    // 检验是否有这个人
    const user = await loginService.verifyLogin(username, password)

    if (user === null) {
        return res.status(404).json({
            code: 403,
            message: '用户不存在'
        })
    }

    if (user === false) {
        return res.status(404).json({
            code: 403,
            message: '密码错误'
        })
    }

    // 生成token
    const { accessToken, refreshToken } = generateToken(
        {
            userId: user.user_id,
            username: user.username,
            avatar: user.avatar
        }
    )

    // 关键：设置 refreshToken 到 HttpOnly Cookie
    res.cookie('refreshToken', refreshToken, {
        httpOnly: true, // 核心！禁止前端 JS 访问
        secure: process.env.NODE_ENV === 'production', // 生产环境仅 HTTPS 传输
        sameSite: 'strict', // 防止 CSRF 攻击
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 天有效期（和 refreshToken 一致）
        path: '/' // 全站可用
    })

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
 * 逻辑：校验 Cookie 中的长 Token，通过后提取 Payload 重新签发短 Token。
 * @param req - Request 对象，需配合 cookie-parser 获取 req.cookies
 * @param res - Response 对象
 */
export async function refreshToken(req: Request, res: Response) {
    // 1. 从 HttpOnly Cookie 中获取长 Token
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
        return res.status(401).json({ code: 401, message: '会话已过期，请重新登录' });
    }

    // 2. 校验长 Token 的合法性
    // verifyToken 内部会执行 jwt.verify，如果过期或被篡改会返回 null
    const decoded = verifyToken(refreshToken);

    if (!decoded) {
        return res.status(403).json({ code: 403, message: '刷新令牌无效或已过期' });
    }

    /**
     * 3. 关键点：从解析出来的 Payload 中提取用户信息
     * 此时 decoded 包含了登录时存入的 { userId, username }
     */
    const newAccessToken = generateAccessToken({
        userId: decoded.userId,
        username: decoded.username,
        avatar: decoded.avatar
    });

    // 4. 返回新的短 Token 给前端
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