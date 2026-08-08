import { Request, Response } from 'express';
import * as menuService from '@/service/menu.service'
import { validateParams } from '@/utils/validateQueryParams';
import {
    PageQuerySchema, idSchema, MenuSchema,
    updateMenuSchema, idStringArr, menuFilterSchema,
    batchUpdateArticleSchema
} from '@/utils/validationSchemas';

/**
 * 获取菜单列表
 * @param req - 请求对象
 * @param res - 响应对象
 * @returns 菜单列表
 */
export async function getMenus(req: Request, res: Response) {
    const validateResult = validateParams(req.query, res, PageQuerySchema)

    if (!validateResult.valid) return

    const { page, size } = validateResult.data

    const menus = await menuService.getMenus(page, size)

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            list: menus.menus,
            page,
            size,
            total: menus.total
        }
    })
}

/**
 * 根据条件筛选菜单（menuName/menuDesc 模糊匹配，menuStatus 精确匹配）
 * @param req - 请求对象
 * @param res - 响应对象
 * @returns 筛选后的菜单列表
 */
export async function getFilteredData(req: Request, res: Response) {
    const validateResult = validateParams(req.query, res, menuFilterSchema)

    if (!validateResult.valid) return

    const { page, size, menuName, menuDesc, menuStatus,
        hidden, routePath, componentPath } = validateResult.data

    const selected = await menuService.getFilteredMenus(
        page,
        size,
        {
            menuName,
            menuDesc,
            menuStatus,
            hidden,
            routePath,
            componentPath
        }
    )

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            list: selected.menus,
            page,
            size,
            total: selected.total,
        }
    })
}

/**
 * 根据 ID 获取菜单详情
 * @param req - 请求对象，包含菜单 ID
 * @param res - 响应对象
 * @returns 菜单详情
 */
export async function getMenuById(req: Request, res: Response) {
    const validateResult = validateParams(req.params, res, idSchema)

    if (!validateResult.valid) return

    const { id } = validateResult.data

    const selectedDetail = await menuService.getMenuById(id)

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            detail: selectedDetail
        }
    })
}

/**
 * 创建菜单
 * @param req - 请求对象，包含菜单信息
 * @param res - 响应对象
 * @returns 创建成功提示
 */
export async function createMenu(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, MenuSchema)

    if (!validateResult.valid) return;

    const { menuName, routePath, componentPath, menuStatus, hidden, menuDesc, parentId } = validateResult.data

    const ok = await menuService.createMenu(
        { menuName, routePath, componentPath, menuStatus, hidden, menuDesc },
        parentId
    )

    if (!ok) {
        return res.status(400).json({
            code: 400,
            message: '父级菜单不存在或已删除',
            data: null
        })
    }

    return res.status(200).json({
        code: 200,
        message: '添加菜单成功',
        data: null
    })
}

/**
 * 更新菜单
 * @param req - 请求对象，包含菜单 ID 和更新信息
 * @param res - 响应对象
 * @returns 更新成功提示
 */
export async function updateMenu(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, updateMenuSchema)

    if (!validateResult.valid) return;

    const { id, menuName, routePath, componentPath, menuStatus, hidden, menuDesc } = validateResult.data

    await menuService.updateMenu(id, { menuName, routePath, componentPath, menuStatus, hidden, menuDesc })

    return res.status(200).json({
        code: 200,
        message: '修改成功',
        data: null
    })
}

export async function batchUpdateMenus(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, batchUpdateArticleSchema)

    if (!validateResult.valid) return;

    const body = validateResult.data

    await menuService.batchUpdateMenus(body)

    return res.status(200).json({
        code: 200,
        message: `成功修改条${body.length}数据`,
        data: null
    })
}

/**
 * 删除菜单
 * @param req - 请求对象，包含菜单 ID 数组
 * @param res - 响应对象
 * @returns 删除成功提示
 */
export async function deleteMenu(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, idStringArr)

    if (!validateResult.valid) return;

    const { ids } = validateResult.data

    await menuService.deleteMenu(ids)

    return res.status(200).json({
        code: 200,
        message: `成功删除${ids.length}条数据`,
        data: null
    })
}
