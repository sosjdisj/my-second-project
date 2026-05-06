import express from 'express'
import { asyncHandler } from '@/middleware/asyncHandler'
import * as roleController from '@/controller/role.controller'
import { verifyPermission } from '@/utils/permissionMiddleware'

const router = express.Router()

//获取所有角色列表
router.get('', verifyPermission('role:list'), asyncHandler(roleController.getRoles))

//筛选查询
router.get('/filter', verifyPermission('role:filter'), asyncHandler(roleController.getFilteredData))

//获取单个角色详情
router.get('/:id', verifyPermission('role:view'), asyncHandler(roleController.getRoleById))

//添加角色
router.post('', verifyPermission('role:create'), asyncHandler(roleController.createRole))

//修改角色
router.patch('/:id', verifyPermission('role:update'), asyncHandler(roleController.updateRole))

//删除角色
router.delete('', verifyPermission('role:delete'), asyncHandler(roleController.deleteRole))

export default router
