import { Request, Response } from 'express';
import * as commentsService from '@/service/comments.service'
import { validateParams } from '@/utils/validateQueryParams';
import {
    PageQuerySchema, idSchema,
    idStringArr, commentsReviewSchema, commentsFilterSchema
} from '@/utils/validationSchemas';

/**
 * 获取评论列表
 * @param req - 请求对象
 * @param res - 响应对象
 * @returns 评论列表
 */
export async function getComments(req: Request, res: Response) {
    const validateResult = validateParams(req.query, res, PageQuerySchema)

    if (!validateResult.valid) return

    const { page, size } = validateResult.data

    const comments = await commentsService.getComments(page, size)

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            list: comments.comments,
            page,
            size,
            total: comments.total
        }
    })
}

/**
 * 根据 ID 获取评论详情
 * @param req - 请求对象，包含评论 ID
 * @param res - 响应对象
 * @returns 评论详情
 */
export async function getCommentById(req: Request, res: Response) {
    const validateResult = validateParams(req.params, res, idSchema)

    if (!validateResult.valid) return

    const { id } = validateResult.data

    const selectedDetail = await commentsService.getCommentById(id)

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            detail: selectedDetail
        }
    })
}

/**
 * 删除评论
 * @param req - 请求对象，包含评论 ID
 * @param res - 响应对象
 * @returns 删除成功提示
 */
export async function deleteComments(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, idStringArr)

    if (!validateResult.valid) return;

    const { ids } = validateResult.data

    await commentsService.deleteComments(ids)

    return res.status(200).json({
        code: 200,
        message: `成功删除${ids.length}条数据`,
        data: null
    })
}

/**
 * 根据条件筛选评论
 * @param req - 请求对象
 * @param res - 响应对象
 * @returns 筛选后的评论列表
 */
export async function getFilteredComments(req: Request, res: Response) {
    const validateResult = validateParams(req.query, res, commentsFilterSchema)

    if (!validateResult.valid) return

    const { page, size, username, content, title } = validateResult.data

    const comments = await commentsService.getFilteredComments(
        page,
        size,
        { username, content, title }
    )

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            list: comments.comments,
            page,
            size,
            total: comments.total
        }
    })
}

/**
 * 批量审核评论
 * @param req - 请求对象，包含审核数组
 * @param res - 响应对象
 * @returns 审核成功提示
 */
export async function reviewComments(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, commentsReviewSchema)

    if (!validateResult.valid) return;

    const reviews = validateResult.data as Array<{ id: string; status: 'APPROVED' | 'REJECTED' }>

    await commentsService.reviewComments(reviews)

    return res.status(200).json({
        code: 200,
        message: '审核成功',
        data: null
    })
}


