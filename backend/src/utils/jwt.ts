import jwt from "jsonwebtoken";
import dotenv from 'dotenv';

// 加载环境变量
dotenv.config();

// 定义 Payload 的类型接口（明确可以存哪些字段）
interface JwtPayload {
    userId: number;       // 用户ID（MongoDB的_id是字符串）
    username: string;
    avatar: string | null  // 用户名
    [key: string]: any;   // 可选：允许扩展其他字段
}

// 从环境变量获取秘钥
const JWT_SECRET = process.env.JWT_SECRET || 'my_very_strong_secret_key';
//短token
const ACCESS_TOKEN_EXPIRES_IN = '2h'
//长token
const REFRESH_TOKEN_EXPIRES_IN = '7d';

/**
 * 生成 JWT Token（包含 accessToken 和 refreshToken）
 * @param payload - 要存入 Token 的用户信息
 * @returns accessToken 和 refreshToken
 */
export function generateToken(payload: JwtPayload) {
    const accessToken = jwt.sign(payload, JWT_SECRET, {
        expiresIn: ACCESS_TOKEN_EXPIRES_IN
    });
    const refreshToken = jwt.sign(payload, JWT_SECRET, {
        expiresIn: REFRESH_TOKEN_EXPIRES_IN
    })

    return {
        accessToken,
        refreshToken
    }
}

/**
 * 仅生成短时效的访问令牌 (Access Token)
 * * 用于“无感续签”场景：当客户端的长 Token (Refresh Token) 校验通过后，
 * 调用此函数生成一个新的短 Token 返回给前端，以维持用户的登录状态。
 * * @param payload - 包含用户核心信息的对象（如 userId, username 等）
 * @returns 返回一个经过签名的新 Access Token 字符串
 */
export function generateAccessToken(payload: JwtPayload) {
    return jwt.sign(payload, JWT_SECRET, {
        expiresIn: ACCESS_TOKEN_EXPIRES_IN // 比如 15m 或 2h
    });
}

/**
 * 验证并解析 JWT Token
 * @param token - 前端传入的 Token 字符串
 * @returns 解析后的用户信息，无效或过期返回 null
 */
export function verifyToken(token: string): JwtPayload | null {
    try {
        return jwt.verify(token, JWT_SECRET) as JwtPayload;
    } catch (err) {
        console.error('Token 校验失败:', err);
        return null;
    }
}

// 导出秘钥供 express-jwt 中间件使用
export { JWT_SECRET };