import rateLimit from 'express-rate-limit'

/**
 * 登录接口限流：防暴力破解。
 * 同一 IP 15 分钟内最多 10 次请求。
 */
export const loginRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        code: 429,
        message: '请求过于频繁，请 15 分钟后再试'
    }
})
