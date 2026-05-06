import express from 'express'
import { asyncHandler } from '@/middleware/asyncHandler'
import * as permissionController from '@/controller/permission.controller'
import { verifyPermission } from '@/utils/permissionMiddleware'

const router = express.Router()

//获取所有权限列表
router.get('', verifyPermission('permission:list'), asyncHandler(permissionController.getPermissions))

//筛选查询
router.get('/filter', verifyPermission('permission:filter'), asyncHandler(permissionController.getFilteredPermissions))

//获取单个权限详情
router.get('/:id', verifyPermission('permission:view'), asyncHandler(permissionController.getPermissionById))

//添加权限
router.post('', verifyPermission('permission:create'), asyncHandler(permissionController.createPermission))

//修改权限
router.patch('/:id', verifyPermission('permission:update'), asyncHandler(permissionController.updatePermission))

//删除权限
router.delete('', verifyPermission('permission:delete'), asyncHandler(permissionController.deletePermission))

export default router
