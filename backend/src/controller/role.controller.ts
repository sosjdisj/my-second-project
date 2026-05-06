import { Request, Response } from 'express';
import * as roleService from '@/service/role.service'
import { validateParams } from '@/utils/validateQueryParams';
import {
    PageQuerySchema, idSchema, RoleSchema,
    updateRoleSchema, idStringArr, roleFilterSchema
} from '@/utils/validationSchemas';

/**
 * 获取角色列表
 * @param req - 请求对象
 * @param res - 响应对象
 * @returns 角色列表
 */
export async function getRoles(req: Request, res: Response) {
    const validateResult = validateParams(req.query, res, PageQuerySchema)

    if (!validateResult.valid) return

    const { page, size } = validateResult.data

    const roles = await roleService.getRoles(page, size)

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            list: roles.roles,
            page,
            size,
            total: roles.total
        }
    })
}

/**
 * 根据条件筛选角色（roleName/roleCode/roleDesc 模糊匹配，roleStatus 精确匹配）
 */
export async function getFilteredData(req: Request, res: Response) {
    const validateResult = validateParams(req.query, res, roleFilterSchema)

    if (!validateResult.valid) return

    const { page, size, roleName, roleStatus, roleCode, roleDesc } = validateResult.data

    const selected = await roleService.getFilteredRoles(
        page,
        size,
        {
            roleName,
            roleStatus,
            roleCode,
            roleDesc
        }
    )

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            list: selected.roles,
            page,
            size,
            total: selected.total,
        }
    })
}

/**
 * 根据 ID 获取角色详情
 * @param req - 请求对象，包含角色 ID
 * @param res - 响应对象
 * @returns 角色详情
 */
export async function getRoleById(req: Request, res: Response) {
    const validateResult = validateParams(req.params, res, idSchema)

    if (!validateResult.valid) return

    const { id } = validateResult.data

    const selectedDetail = await roleService.getRoleById(id)

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            detail: selectedDetail
        }
    })
}

/**
 * 创建角色
 * @param req - 请求对象，包含角色信息
 * @param res - 响应对象
 * @returns 创建成功提示
 */
export async function createRole(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, RoleSchema)

    if (!validateResult.valid) return;

    const { roleName, roleCode, roleStatus, roleDesc } = validateResult.data

    await roleService.createRole(roleName, roleCode, roleStatus, roleDesc)

    return res.status(200).json({
        code: 200,
        message: '添加角色成功',
        data: null
    })
}

/**
 * 更新角色
 * @param req - 请求对象，包含角色 ID 和更新信息
 * @param res - 响应对象
 * @returns 更新成功提示
 */
export async function updateRole(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, updateRoleSchema)

    if (!validateResult.valid) return;

    const { id, roleName, roleCode, roleStatus, roleDesc } = validateResult.data

    await roleService.updateRole(id, { roleName, roleCode, roleStatus, roleDesc })

    return res.status(200).json({
        code: 200,
        message: '修改成功',
        data: null
    })
}

/**
 * 删除角色
 * @param req - 请求对象，包含角色 ID
 * @param res - 响应对象
 * @returns 删除成功提示
 */
export async function deleteRole(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, idStringArr)

    if (!validateResult.valid) return;

    const { ids } = validateResult.data

    await roleService.deleteRole(ids)

    return res.status(200).json({
        code: 200,
        message: `成功删除${ids.length}条数据`,
        data: null
    })
}
