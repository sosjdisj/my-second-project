import * as usersService from '@/service/users.service'
import { validateParams, safeJsonParse } from '@/utils/validateQueryParams'
import { Request, Response } from 'express';
import { userValidationSchem } from '@/utils/validationSchemas'
import { userFilterSchema } from '@/utils/validationSchemas'
import { selectedUserId, PageQuerySchema, idArrSchema, updateUserSchema, batchUpdateArticleSchema } from '@/utils/validationSchemas'

/**
 * 获取用户列表（分页）
 * @param req - 请求对象，包含分页参数 page 和 size
 * @param res - 响应对象
 * @returns 用户列表及分页信息
 */
export async function getUsers(req: Request, res: Response) {
    const validateResult = validateParams(req.query, res, PageQuerySchema)

    if (!validateResult.valid) return

    const { page, size } = validateResult.data
    const users = await usersService.getUsers(page, size)

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            list: users.users,
            page,
            size,
            total: users.total
        }
    })
}

/**
 * 根据 ID 获取用户详情
 * @param req - 请求对象，包含用户 ID
 * @param res - 响应对象
 * @returns 用户详情信息
 */
export async function getUserById(req: Request, res: Response) {
    const validateResult = validateParams(req.params, res, selectedUserId)

    if (!validateResult.valid) return

    const { id } = validateResult.data

    const selectedDetail = await usersService.getUserById(id)

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            detail: selectedDetail
        }
    })
}

/**
 * 创建新用户
 * @param req - 请求对象，包含用户信息和头像文件
 * @param res - 响应对象
 * @returns 创建成功提示
 */
export async function createUser(req: Request, res: Response) {
    const parsedData = safeJsonParse(req.body.data, res)
    if (!parsedData) return

    const validateResult = validateParams(parsedData, res, userValidationSchem)

    if (!validateResult.valid) return;

    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    const avatarFile = files?.avatar?.[0];
    let avatarUrl = '';
    if (avatarFile) {
        avatarUrl = `${process.env.BASE_URL}/uploads/${avatarFile.filename}`;
    }

    const { username, password, accountStatus, status, role, phone } = validateResult.data

    // 检查手机号是否已注册
    const phoneExists = await usersService.checkPhoneExists(phone)
    if (phoneExists) {
        return res.status(400).json({
            code: 400,
            message: '该手机号已注册'
        })
    }

    const result = await usersService.createUser(username, password, accountStatus,
        status, role, phone, avatarUrl)

    if (!result) return res.status(404).json({
        code: 404,
        message: '角色不存在',
        data: null
    })

    return res.status(200).json({
        code: 200,
        message: '添加用户成功',
        data: null
    })
}

/**
 * 根据条件筛选用户
 * @param req - 请求对象，包含筛选条件和分页参数
 * @param res - 响应对象
 * @returns 筛选后的用户列表
 */
export async function getFilteredData(req: Request, res: Response) {
    const validateResult = validateParams(req.query, res, userFilterSchema)

    if (!validateResult.valid) return;

    const { username, roleName, account_status, page, size } = validateResult.data

    const selected = await usersService.getFilteredData(
        username, roleName, account_status, page, size
    )

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            list: selected.users,
            page,
            size,
            total: selected.total
        }
    })
}

/**
 * 批量软删除用户
 * @param req - 请求对象，包含用户 ID 数组
 * @param res - 响应对象
 * @returns 删除成功提示及删除数量
 */
export async function softDeleteUser(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, idArrSchema)

    if (!validateResult.valid) return;

    const { ids } = validateResult.data

    await usersService.softDeleteUser(ids)

    return res.status(200).json({
        code: 200,
        message: `成功删除${ids.length}条数据`,
        data: null
    })
}

export async function updateUser(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, updateUserSchema)

    if (!validateResult.valid) return;

    const idValidateResult = validateParams(req.params, res, selectedUserId)

    if (!idValidateResult.valid) return;

    const { username, roleName, signature, account_status }
        = validateResult.data
    const { id } = idValidateResult.data
    await usersService.updateUser(id, { username, roleName, signature, account_status })

    return res.status(200).json({
        code: 200,
        message: '修改成功',
        data: null
    })
}

export async function batchUpdateUsers(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, batchUpdateArticleSchema)

    if (!validateResult.valid) return;

    const body = validateResult.data

    await usersService.batchUpdateUsers(body)

    return res.status(200).json({
        code: 200,
        message: `成功修改${body.length}条数据`,
        data: null
    })
}