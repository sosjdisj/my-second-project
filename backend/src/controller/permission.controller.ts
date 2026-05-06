import { Request, Response } from 'express';
import * as permissionService from '@/service/permission.service'
import { validateParams } from '@/utils/validateQueryParams';
import {
    PageQuerySchema, idSchema, PermissionSchema,
    updatePermissionSchema, idStringArr, permissionFilterSchema
} from '@/utils/validationSchemas';

/**
 * 获取权限列表
 * @param req - 请求对象
 * @param res - 响应对象
 * @returns 权限列表
 */
export async function getPermissions(req: Request, res: Response) {
    const validateResult = validateParams(req.query, res, PageQuerySchema)

    if (!validateResult.valid) return

    const { page, size } = validateResult.data

    const permissions = await permissionService.getPermissions(page, size)

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            list: permissions.permissions,
            page,
            size,
            total: permissions.total
        }
    })
}

/**
 * 根据条件筛选权限（permissionName/moduleName/permissionCode 模糊匹配，permissionStatus 精确匹配）
 */
export async function getFilteredPermissions(req: Request, res: Response) {
    const validateResult = validateParams(req.query, res, permissionFilterSchema)

    if (!validateResult.valid) return

    const { page, size, permissionName, permissionCode, moduleName, permissionStatus } = validateResult.data

    const selected = await permissionService.getFilteredPermissions(
        page,
        size,
        {
            permissionName,
            permissionCode,
            moduleName,
            permissionStatus
        }
    )

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            list: selected.permissions,
            page,
            size,
            total: selected.total,
        }
    })
}

/**
 * 根据 ID 获取权限详情
 * @param req - 请求对象，包含权限 ID
 * @param res - 响应对象
 * @returns 权限详情
 */
export async function getPermissionById(req: Request, res: Response) {
    const validateResult = validateParams(req.params, res, idSchema)

    if (!validateResult.valid) return

    const { id } = validateResult.data

    const selectedDetail = await permissionService.getPermissionById(id)

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            detail: selectedDetail
        }
    })
}

/**
 * 创建权限
 * @param req - 请求对象，包含权限信息
 * @param res - 响应对象
 * @returns 创建成功提示
 */
export async function createPermission(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, PermissionSchema)

    if (!validateResult.valid) return;

    const { id, permissionName, permissionCode, moduleName, permissionStatus } = validateResult.data

    await permissionService.createPermission(id, permissionName, permissionCode, moduleName, permissionStatus)

    return res.status(200).json({
        code: 200,
        message: '添加权限成功',
        data: null
    })
}

/**
 * 更新权限
 * @param req - 请求对象，包含权限 ID 和更新信息
 * @param res - 响应对象
 * @returns 更新成功提示
 */
export async function updatePermission(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, updatePermissionSchema)

    if (!validateResult.valid) return;

    const { id, permissionName, permissionCode, moduleName, permissionStatus } = validateResult.data

    await permissionService.updatePermission(id, { permissionName, permissionCode, moduleName, permissionStatus })

    return res.status(200).json({
        code: 200,
        message: '修改成功',
        data: null
    })
}

/**
 * 删除权限
 * @param req - 请求对象，包含权限 ID
 * @param res - 响应对象
 * @returns 删除成功提示
 */
export async function deletePermission(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, idStringArr)

    if (!validateResult.valid) return;

    const { ids } = validateResult.data

    await permissionService.deletePermission(ids)

    return res.status(200).json({
        code: 200,
        message: `成功删除${ids.length}条数据`,
        data: null
    })
}
