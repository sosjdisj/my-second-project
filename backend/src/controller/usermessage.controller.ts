import { Request, Response } from 'express'
import * as userMessageService from '@/service/usermessage.service'
import { validateParams } from '@/utils/validateQueryParams'
import {
    PageQuerySchema,
    idStringArr,
    userMessageFilterSchema,
} from '@/utils/validationSchemas'

/**
 * 获取用户留言列表（分页）
 */
export async function getUserMessages(req: Request, res: Response) {
    const validateResult = validateParams(req.query, res, PageQuerySchema)

    if (!validateResult.valid) return

    const { page, size } = validateResult.data
    const result = await userMessageService.getUserMessages(page, size)

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            list: result.list,
            page,
            size,
            total: result.total,
        },
    })
}

/**
 * 按条件筛选用户留言
 */
export async function getFilteredData(req: Request, res: Response) {
    const validateResult = validateParams(req.query, res, userMessageFilterSchema)

    if (!validateResult.valid) return

    const { username, page, size } = validateResult.data

    const result = await userMessageService.getFilteredUserMessages(
        page,
        size,
        { username }
    )

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            list: result.list,
            page,
            size,
            total: result.total,
        },
    })
}

/**
 * 批量软删除用户留言
 */
export async function softDeleteUserMessage(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, idStringArr)

    if (!validateResult.valid) return

    const { ids } = validateResult.data

    await userMessageService.softDeleteUserMessages(ids)

    return res.status(200).json({
        code: 200,
        message: `成功删除${ids.length}条数据`,
        data: null,
    })
}
