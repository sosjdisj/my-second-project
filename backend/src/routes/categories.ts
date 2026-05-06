import express from 'express'
import { asyncHandler } from '@/middleware/asyncHandler'
import * as categoriesController from '@/controller/categories.controller'
import { verifyPermission } from '@/utils/permissionMiddleware'

const router = express.Router()

//获取所有分类列表
router.get('', verifyPermission('category:list'), asyncHandler(categoriesController.getCategories))

//筛选查询
router.get('/filter', verifyPermission('category:filter'), asyncHandler(categoriesController.getFilteredData))

//获取单个分类详情
router.get('/:id', verifyPermission('category:view'), asyncHandler(categoriesController.getCategoryById))

//添加分类
router.post('', verifyPermission('category:create'), asyncHandler(categoriesController.createCategory))

//修改分类
router.patch('/:id', verifyPermission('category:update'), asyncHandler(categoriesController.updateCategory))

// 批量修改（行内编辑用）
router.patch('/batch', verifyPermission('category:batch-update'), asyncHandler(categoriesController.batchUpdateCategories))

//删除分类
router.delete('', verifyPermission('category:delete'), asyncHandler(categoriesController.deleteCategory))

export default router
