import express from 'express'
import { asyncHandler } from '@/middleware/asyncHandler'
import * as treeholeController from '@/controller/treehole.controller'
import { verifyPermission } from '@/utils/permissionMiddleware'

const router = express.Router()

//获取所有树洞弹幕列表
router.get('', verifyPermission('treehole:list'), asyncHandler(treeholeController.getTreeholes))

// 筛选查询
router.get('/filter', verifyPermission('treehole:filter'), asyncHandler(treeholeController.getFilteredData))

//获取单个树洞弹幕详情
router.get('/:id', verifyPermission('treehole:view'), asyncHandler(treeholeController.getTreeholeById))

//审核树洞（前端传 id 和 reviewStatus，POST 请求）
router.post('/review', verifyPermission('treehole:review'), asyncHandler(treeholeController.reviewTreehole))

//删除树洞弹幕
router.delete('', verifyPermission('treehole:delete'), asyncHandler(treeholeController.deleteTreehole))

export default router
