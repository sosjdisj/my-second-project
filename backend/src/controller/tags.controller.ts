import { Request, Response } from 'express';
import * as tagsService from '@/service/tags.service'
import { validateParams } from '@/utils/validateQueryParams';
import {
    PageQuerySchema, idSchema, TagsSchema,
    updateTagsSchema, idStringArr, tagsFilterSchema,
    batchUpdateArticleSchema
} from '@/utils/validationSchemas';

/**
 * 获取标签列表
 * @param req - 请求对象
 * @param res - 响应对象
 * @returns 标签列表
 */
export async function getTags(req: Request, res: Response) {
    const validateResult = validateParams(req.query, res, PageQuerySchema)

    if (!validateResult.valid) return

    const { page, size } = validateResult.data

    const tags = await tagsService.getTags(page, size)

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            list: tags.tags,
            page,
            size,
            total: tags.total
        }
    })
}

/**
 * 根据条件筛选标签（name/desc 模糊匹配，status 精确匹配）
 */
export async function getFilteredTags(req: Request, res: Response) {

    const validateResult = validateParams(req.query, res, tagsFilterSchema)

    if (!validateResult.valid) return

    const { page, size, name, desc, status } = validateResult.data

    const selected = await tagsService.getFilteredTags(
        page,
        size,
        {
            name,
            desc,
            status
        }
    )

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            list: selected.tags,
            page,
            size,
            total: selected.total,
        }
    })
}

/**
 * 根据 ID 获取标签详情
 * @param req - 请求对象，包含标签 ID
 * @param res - 响应对象
 * @returns 标签详情
 */
export async function getTagById(req: Request, res: Response) {
    const validateResult = validateParams(req.params, res, idSchema)

    if (!validateResult.valid) return

    const { id } = validateResult.data

    const selectedDetail = await tagsService.getTagById(id)

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            detail: selectedDetail
        }
    })
}

/**
 * 创建标签
 * @param req - 请求对象，包含标签信息
 * @param res - 响应对象
 * @returns 创建成功提示
 */
export async function createTag(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, TagsSchema)

    if (!validateResult.valid) return;

    const { name, desc, icon, path, status } = validateResult.data

    await tagsService.createTag(name, desc, icon, path, status)

    return res.status(200).json({
        code: 200,
        message: '添加标签成功',
        data: null
    })
}

/**
 * 更新标签
 * @param req - 请求对象，包含标签 ID 和更新信息
 * @param res - 响应对象
 * @returns 更新成功提示
 */
export async function updateTag(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, updateTagsSchema)

    if (!validateResult.valid) return;

    const { id, name, desc, icon, path, status } = validateResult.data

    await tagsService.updateTag(id, { name, desc, icon, path, status })

    return res.status(200).json({
        code: 200,
        message: '修改成功',
        data: null
    })
}

export async function batchUpdateTags(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, batchUpdateArticleSchema)

    if (!validateResult.valid) return;

    const body = validateResult.data

    await tagsService.batchUpdateTags(body)

    return res.status(200).json({
        code: 200,
        message: `成功修改${body.length}条数据`,
        data: null
    })
}

/**
 * 删除标签
 * @param req - 请求对象，包含标签 ID
 * @param res - 响应对象
 * @returns 删除成功提示
 */
export async function deleteTag(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, idStringArr)

    if (!validateResult.valid) return;

    const { ids } = validateResult.data

    await tagsService.deleteTag(ids)

    return res.status(200).json({
        code: 200,
        message: `成功删除${ids.length}条数据`,
        data: null
    })
}

