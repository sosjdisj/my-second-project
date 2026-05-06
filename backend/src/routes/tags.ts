import express from 'express'
import { asyncHandler } from '@/middleware/asyncHandler'
import * as tagsController from '@/controller/tags.controller'
import { verifyPermission } from '@/utils/permissionMiddleware'

const router = express.Router()

//获取所有标签列表
router.get('', verifyPermission('tag:list'), asyncHandler(tagsController.getTags))

//筛选查询
router.get('/filter', verifyPermission('tag:filter'), asyncHandler(tagsController.getFilteredTags))

//获取单个标签详情
router.get('/:id', verifyPermission('tag:view'), asyncHandler(tagsController.getTagById))

//添加标签
router.post('', verifyPermission('tag:create'), asyncHandler(tagsController.createTag))

//修改标签
router.patch('/:id', verifyPermission('tag:update'), asyncHandler(tagsController.updateTag))

// 批量修改（行内编辑用）
router.patch('/batch', verifyPermission('tag:batch-update'), asyncHandler(tagsController.batchUpdateTags))

//删除标签
router.delete('', verifyPermission('tag:delete'), asyncHandler(tagsController.deleteTag))

export default router
