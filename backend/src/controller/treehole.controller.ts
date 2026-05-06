import { Request, Response } from 'express';
import * as treeholeService from '@/service/treehole.service'
import { validateParams } from '@/utils/validateQueryParams';
import {
    PageQuerySchema, idSchema,
    idStringArr, treeholeReviewSchema, treeholeFilterSchema
} from '@/utils/validationSchemas';

/**
 * 获取树洞列表
 * @param req - 请求对象
 * @param res - 响应对象
 * @returns 树洞弹幕列表
 */
export async function getTreeholes(req: Request, res: Response) {
    const validateResult = validateParams(req.query, res, PageQuerySchema)

    if (!validateResult.valid) return

    const { page, size } = validateResult.data

    const treeholes = await treeholeService.getTreeholes(page, size)

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            list: treeholes.treeholes,
            page,
            size,
            total: treeholes.total
        }
    })
}

/**
 * 根据 ID 获取树洞弹幕详情
 * @param req - 请求对象，包含树洞 ID
 * @param res - 响应对象
 * @returns 树洞弹幕详情
 */
export async function getTreeholeById(req: Request, res: Response) {
    const validateResult = validateParams(req.params, res, idSchema)

    if (!validateResult.valid) return

    const { id } = validateResult.data

    const selectedDetail = await treeholeService.getTreeholeById(id)

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            detail: selectedDetail
        }
    })
}

/**
 * 根据条件筛选树洞弹幕
 */
export async function getFilteredData(req: Request, res: Response) {
    const validateResult = validateParams(req.query, res, treeholeFilterSchema)

    if (!validateResult.valid) return

    const { page, size, reviewStatus, username, content } = validateResult.data

    const selected = await treeholeService.getFilteredTreeholes(
        page,
        size,
        { reviewStatus, username, content }
    )

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            list: selected.treeholes,
            page,
            size,
            total: selected.total
        }
    })
}

/**
 * 审核树洞
 * @param req - 请求对象，包含树洞弹幕 ID 和审核状态
 * @param res - 响应对象
 * @returns 审核成功提示
 */
export async function reviewTreehole(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, treeholeReviewSchema)

    if (!validateResult.valid) return;

    const { id, reviewStatus } = validateResult.data as { id: string; reviewStatus: 'APPROVED' | 'REJECTED' }

    await treeholeService.reviewTreehole(id, reviewStatus)

    return res.status(200).json({
        code: 200,
        message: '审核成功',
        data: null
    })
}

/**
 * 删除树洞弹幕
 * @param req - 请求对象，包含树洞弹幕 ID
 * @param res - 响应对象
 * @returns 删除成功提示
 */
export async function deleteTreehole(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, idStringArr)

    if (!validateResult.valid) return;

    const { ids } = validateResult.data

    await treeholeService.deleteTreehole(ids)

    return res.status(200).json({
        code: 200,
        message: `成功删除${ids.length}条数据`,
        data: null
    })
}

