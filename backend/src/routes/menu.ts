import express from 'express'
import { asyncHandler } from '@/middleware/asyncHandler'
import * as menuController from '@/controller/menu.controller'
import { verifyPermission } from '@/utils/permissionMiddleware'

const router = express.Router()

//获取所有菜单列表
router.get('', verifyPermission('menu:list'), asyncHandler(menuController.getMenus))

//筛选查询
router.get('/filter', verifyPermission('menu:filter'), asyncHandler(menuController.getFilteredData))

//获取单个菜单详情
router.get('/:id', verifyPermission('menu:view'), asyncHandler(menuController.getMenuById))

//添加菜单
router.post('', verifyPermission('menu:create'), asyncHandler(menuController.createMenu))

//修改菜单
router.patch('/:id', verifyPermission('menu:update'), asyncHandler(menuController.updateMenu))

// 批量修改（行内编辑用）
router.patch('/batch', verifyPermission('menu:batch-update'), asyncHandler(menuController.batchUpdateMenus))

//删除菜单
router.delete('', verifyPermission('menu:delete'), asyncHandler(menuController.deleteMenu))

export default router
