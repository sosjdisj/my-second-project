import express from 'express'
import { asyncHandler } from '@/middleware/asyncHandler'
import * as usersController from '@/controller/users.controller'
import { uploadAvatar } from '@/utils/fileUpload'
import { verifyPermission } from '@/utils/permissionMiddleware'


const router = express.Router()

//获取所有用户列表
router.get('', verifyPermission('user:list'), asyncHandler(usersController.getUsers))

//筛选查询用户
router.get('/filter', verifyPermission('user:filter'), asyncHandler(usersController.getFilteredData))

//回显当前选中的用户数据
router.get('/:id', verifyPermission('user:view'), asyncHandler(usersController.getUserById))

//添加用户
router.post('', verifyPermission('user:create'), uploadAvatar, asyncHandler(usersController.createUser))

//删除用户
router.delete('', verifyPermission('user:delete'), asyncHandler(usersController.softDeleteUser))

router.patch('/:id', verifyPermission('user:update'), asyncHandler(usersController.updateUser))

// 批量修改（行内编辑用）
router.patch('/batch', verifyPermission('user:batch-update'), asyncHandler(usersController.batchUpdateUsers))

export default router
