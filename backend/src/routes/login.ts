import express from 'express'
import { asyncHandler } from '@/middleware/asyncHandler'
import { loginRateLimiter } from '@/middleware/rateLimit'
import * as loginController from '@/controller/login.controller'

const router = express.Router()

//登录（限流防暴力破解）
router.post('', loginRateLimiter, asyncHandler(loginController.login))

// 退出登录：把 refreshToken 加入黑名单
router.post('/logout', asyncHandler(loginController.logout))

// 续签路由
router.post('/refresh-token', asyncHandler(loginController.refreshToken))

export default router