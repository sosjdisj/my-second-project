import express from 'express'
import { asyncHandler } from '@/middleware/asyncHandler'
import * as blacklistController from '@/controller/blacklist.controller'
import { verifyPermission } from '@/utils/permissionMiddleware'

const router = express.Router()

//获取所有黑名单列表
router.get('', verifyPermission('blacklist:list'), asyncHandler(blacklistController.getBlacklist))

//筛选查询
router.get('/filter', verifyPermission('blacklist:filter'), asyncHandler(blacklistController.getFilteredData))

//获取单个黑名单详情
router.get('/:id', verifyPermission('blacklist:view'), asyncHandler(blacklistController.getBlacklistById))

//添加黑名单
router.post('', verifyPermission('blacklist:create'), asyncHandler(blacklistController.createBlacklist))

//修改黑名单
router.patch('/:id', verifyPermission('blacklist:update'), asyncHandler(blacklistController.updateBlacklist))

//删除黑名单
router.delete('', verifyPermission('blacklist:delete'), asyncHandler(blacklistController.deleteBlacklist))

export default router
