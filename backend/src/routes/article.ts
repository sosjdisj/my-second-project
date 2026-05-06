import express from 'express'
import { asyncHandler } from '@/middleware/asyncHandler'
import * as articleController from '@/controller/article.controller'
import { verifyPermission } from '@/utils/permissionMiddleware'
import { uploadAvatar } from '@/utils/fileUpload'

const router = express.Router()

//获取所有文章列表
router.get('', verifyPermission('article:list'), asyncHandler(articleController.getArticles))

//筛选查询
router.get('/filter', verifyPermission('article:filter'), asyncHandler(articleController.getFilteredData))

//获取单个文章详情
router.get('/:id', verifyPermission('article:view'), asyncHandler(articleController.getArticleById))

//添加文章
router.post('', verifyPermission('article:create'), uploadAvatar, asyncHandler(articleController.createArticle))

// 批量修改（行内编辑用）
router.patch('/batch', verifyPermission('article:batch-update'), asyncHandler(articleController.batchUpdateArticles))

//修改文章
router.patch('/:id', verifyPermission('article:update'), uploadAvatar, asyncHandler(articleController.updateArticle))

//删除文章
router.delete('', verifyPermission('article:delete'), asyncHandler(articleController.deleteArticle))

export default router
