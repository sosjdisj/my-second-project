import { Request, Response } from 'express';
import * as blacklistService from '@/service/blacklist.service';
import { validateParams } from '@/utils/validateQueryParams';
import {
    PageQuerySchema,
    idSchema,
    idStringArr,
    blacklistFilterSchema,
    updateBlacklistSchema,
    createBlacklistSchema
} from '@/utils/validationSchemas';

/**
 * 获取黑名单列表
 * @param req - 请求对象
 * @param res - 响应对象
 * @returns 黑名单列表
 */
export async function getBlacklist(req: Request, res: Response) {
    const validateResult = validateParams(req.query, res, PageQuerySchema);

    if (!validateResult.valid) return;

    const { page, size } = validateResult.data;

    const blacklist = await blacklistService.getBlacklist(page, size);

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            list: blacklist.blacklist,
            page,
            size,
            total: blacklist.total
        }
    });
}

/**
 * 根据条件筛选黑名单（userName/reason 模糊匹配）
 * @param req - 请求对象
 * @param res - 响应对象
 * @returns 筛选后的黑名单列表
 */
export async function getFilteredData(req: Request, res: Response) {
    const validateResult = validateParams(req.query, res, blacklistFilterSchema);

    if (!validateResult.valid) return;

    const { page, size, username, reason } = validateResult.data;

    const selected = await blacklistService.getFilteredBlacklist(
        page,
        size,
        { username, reason }
    );

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            list: selected.blacklist,
            page,
            size,
            total: selected.total,
        }
    });
}

/**
 * 根据 ID 获取黑名单详情
 * @param req - 请求对象，包含黑名单 ID
 * @param res - 响应对象
 * @returns 黑名单详情
 */
export async function getBlacklistById(req: Request, res: Response) {
    const validateResult = validateParams(req.params, res, idSchema);

    if (!validateResult.valid) return;

    const { id } = validateResult.data;

    const selectedDetail = await blacklistService.getBlacklistById(id);

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            detail: selectedDetail
        }
    });
}

/**
 * 更新黑名单
 * @param req - 请求对象，包含黑名单 ID 和更新信息
 * @param res - 响应对象
 * @returns 更新成功提示
 */
export async function updateBlacklist(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, updateBlacklistSchema);

    if (!validateResult.valid) return;

    const idValidateResult = validateParams(req.params, res, idSchema);

    if (!idValidateResult.valid) return;

    const { reason } = validateResult.data;
    const { id } = idValidateResult.data;

    await blacklistService.updateBlacklist(id, { reason });

    return res.status(200).json({
        code: 200,
        message: '修改成功',
        data: null
    });
}

/**
 * 删除黑名单
 * @param req - 请求对象，包含黑名单 ID 数组
 * @param res - 响应对象
 * @returns 删除成功提示
 */
export async function deleteBlacklist(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, idStringArr);

    if (!validateResult.valid) return;

    const { ids } = validateResult.data;

    await blacklistService.deleteBlacklist(ids);

    return res.status(200).json({
        code: 200,
        message: `成功删除${ids.length}条数据`,
        data: null
    });
}

/**
 * 创建黑名单
 * @param req - 请求对象，包含用户名和封禁原因
 * @param res - 响应对象
 * @returns 创建成功提示
 */
export async function createBlacklist(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, createBlacklistSchema);

    if (!validateResult.valid) return;

    const { username, reason } = validateResult.data;

    await blacklistService.createBlacklist(username, reason);

    return res.status(200).json({
        code: 200,
        message: '添加黑名单成功',
        data: null
    });
}
