import Permission from '@/models/Permissions'
import { buildQuery } from '@/utils/queryBuilder';

/**
 * 获取所有权限列表
 * @returns 权限列表
 */
export async function getPermissions(page: number, size: number) {
    const skip = (page - 1) * size;

    const [permissions, total] = await Promise.all([
        Permission.find({ deleted: { $ne: true } }).skip(skip).limit(size),
        Permission.countDocuments({ deleted: { $ne: true } })
    ]);

    return {
        permissions,
        total
    }
}

/**
 * 根据条件筛选权限（permissionName/moduleName/permissionCode 模糊匹配，permissionStatus 精确匹配）
 */
export async function getFilteredPermissions(
    page: number,
    size: number,
    filter: {
        permissionName?: string,
        permissionCode?: string,
        moduleName?: string,
        permissionStatus?: string
    }
) {
    const skip = (page - 1) * size;

    const query = buildQuery(filter);

    const [permissions, total] = await Promise.all([
        Permission.find(query).skip(skip).limit(size),
        Permission.countDocuments(query),
    ]);

    return {
        permissions,
        total,
    };
}

/**
 * 根据 ID 查询权限
 * @param id - 权限 ID
 * @returns 权限详情
 */
export async function getPermissionById(id: string) {
    return await Permission.findById({ _id: id, deleted: { $ne: true } })
}

/**
 * 创建权限
 * @param id - 权限 ID
 * @param permissionName - 权限名称
 * @param permissionCode - 权限编码
 * @param moduleName - 模块名称
 * @param permissionStatus - 权限状态
 */
export async function createPermission(
    id: string,
    permissionName: string,
    permissionCode: string,
    moduleName: string,
    permissionStatus?: string
) {
    await Permission.create({
        permissionName,
        permissionCode,
        moduleName,
        ...(permissionStatus && { permissionStatus }),
    })
}

/**
 * 更新权限
 * @param id - 权限 ID
 * @param updateData - 更新的数据
 */
export async function updatePermission(
    id: string,
    updateData: {
        permissionName?: string,
        permissionCode?: string,
        moduleName?: string,
        permissionStatus?: string
    }
) {
    await Permission.findByIdAndUpdate(
        { _id: id, deleted: { $ne: true } },
        { ...updateData, updateTime: new Date() }
    )
}

/**
 * 删除权限
 * @param ids - 权限 ID 数组
 */
export async function deletePermission(ids: Array<string>) {
    await Permission.updateMany(
        {
            _id: { $in: ids },
        },
        {
            $set: {
                deleted: true
            }
        }
    )
}
