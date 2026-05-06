import express from 'express'
import { asyncHandler } from '@/middleware/asyncHandler'
import * as commentsController from '@/controller/comments.controller'
import { verifyPermission } from '@/utils/permissionMiddleware'

const router = express.Router()

//获取所有评论列表
router.get('', verifyPermission('comment:list'), asyncHandler(commentsController.getComments))

//根据条件筛选评论
router.get('/filter', verifyPermission('comment:filter'), asyncHandler(commentsController.getFilteredComments))

//获取单个评论详情
router.get('/:id', verifyPermission('comment:view'), asyncHandler(commentsController.getCommentById))

// //批量审核评论
// router.post('/review', verifyPermission('comment:review'), asyncHandler(commentsController.reviewComments))

//删除评论（支持批量）
router.delete('', verifyPermission('comment:delete'), asyncHandler(commentsController.deleteComments))

export default router
