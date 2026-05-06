import { Request, Response } from 'express';
import * as categoriesService from '@/service/categories.service'
import { validateParams } from '@/utils/validateQueryParams';
import {
    PageQuerySchema, idSchema, CategoriesSchema,
    updateCategoriesSchema, idStringArr, categoriesFilterSchema,
    batchUpdateArticleSchema
} from '@/utils/validationSchemas';

/**
 * 获取分类列表
 * @param req - 请求对象
 * @param res - 响应对象
 * @returns 分类列表
 */
export async function getCategories(req: Request, res: Response) {
    const validateResult = validateParams(req.query, res, PageQuerySchema)

    if (!validateResult.valid) return

    const { page, size } = validateResult.data

    const categories = await categoriesService.getCategories(page, size)

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            list: categories.categories,
            page,
            size,
            total: categories.total
        }
    })
}

/**
 * 根据条件筛选分类（name/desc 模糊匹配，status 精确匹配）
 */
export async function getFilteredData(req: Request, res: Response) {
    const validateResult = validateParams(req.query, res, categoriesFilterSchema)

    if (!validateResult.valid) return

    const { page, size, name, desc, status } = validateResult.data

    const selected = await categoriesService.getFilteredCategories(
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
            list: selected.categories,
            page,
            size,
            total: selected.total,
        }
    })
}

/**
 * 根据 ID 获取分类详情
 * @param req - 请求对象，包含分类 ID
 * @param res - 响应对象
 * @returns 分类详情
 */
export async function getCategoryById(req: Request, res: Response) {
    const validateResult = validateParams(req.params, res, idSchema)

    if (!validateResult.valid) return

    const { id } = validateResult.data

    const selectedDetail = await categoriesService.getCategoryById(id)

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            detail: selectedDetail
        }
    })
}

/**
 * 创建分类
 * @param req - 请求对象，包含分类信息
 * @param res - 响应对象
 * @returns 创建成功提示
 */
export async function createCategory(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, CategoriesSchema)

    if (!validateResult.valid) return;

    const { name, desc, icon, path, status } = validateResult.data

    await categoriesService.createCategory(name, desc, icon, path, status)

    return res.status(200).json({
        code: 200,
        message: '添加分类成功',
        data: null
    })
}

/**
 * 更新分类
 * @param req - 请求对象，包含分类 ID 和更新信息
 * @param res - 响应对象
 * @returns 更新成功提示
 */
export async function updateCategory(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, updateCategoriesSchema)

    if (!validateResult.valid) return;

    const { id, name, desc, icon, path, status } = validateResult.data

    await categoriesService.updateCategory(id, { name, desc, icon, path, status })

    return res.status(200).json({
        code: 200,
        message: '修改成功',
        data: null
    })
}

export async function batchUpdateCategories(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, batchUpdateArticleSchema)

    if (!validateResult.valid) return;

    const body = validateResult.data

    await categoriesService.batchUpdateCategories(body)

    return res.status(200).json({
        code: 200,
        message: `成功修改${body.length}条数据`,
        data: null
    })
}

/**
 * 删除分类
 * @param req - 请求对象，包含分类 ID
 * @param res - 响应对象
 * @returns 删除成功提示
 */
export async function deleteCategory(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, idStringArr)

    if (!validateResult.valid) return;

    const { ids } = validateResult.data

    await categoriesService.deleteCategory(ids)

    return res.status(200).json({
        code: 200,
        message: `成功删除${ids.length}条数据`,
        data: null
    })
}
