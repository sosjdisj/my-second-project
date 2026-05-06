import express from 'express'
import { asyncHandler } from '@/middleware/asyncHandler'
import * as loginController from '@/controller/login.controller'

const router = express.Router()

//登录
router.post('', asyncHandler(loginController.login))

// 3. 编写刷新的路由
router.post('/refresh-token', asyncHandler(loginController.refreshToken))

export default router