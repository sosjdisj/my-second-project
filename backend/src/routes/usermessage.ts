import express from 'express'
import { asyncHandler } from '@/middleware/asyncHandler'
import * as userMessageController from '@/controller/usermessage.controller'
import { verifyPermission } from '@/utils/permissionMiddleware'

const router = express.Router()

// 筛选查询（需放在动态路由之前，避免与其它路径冲突）
router.get('/filter', verifyPermission('usermessage:filter'), asyncHandler(userMessageController.getFilteredData))

// 获取留言列表（分页）
router.get('', verifyPermission('usermessage:list'), asyncHandler(userMessageController.getUserMessages))

// 批量软删除
router.delete('', verifyPermission('usermessage:delete'), asyncHandler(userMessageController.softDeleteUserMessage))

export default router
