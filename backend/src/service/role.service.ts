import Role from '@/models/Roles'
import { buildQuery } from '@/utils/queryBuilder';

/**
 * 获取所有角色列表
 * @param page - 页码
 * @param size - 每页条数
 * @returns 角色列表和总数
 */
export async function getRoles(page: number, size: number) {
    const skip = (page - 1) * size;

    const [roles, total] = await Promise.all([
        Role.find({ deleted: { $ne: true } }).skip(skip).limit(size),
        Role.countDocuments({ deleted: { $ne: true } })
    ]);

    return {
        roles,
        total
    }
}

/**
 * 根据条件筛选角色（roleName/roleCode/roleDesc 模糊匹配，roleStatus 精确匹配）
 */
export async function getFilteredRoles(
    page: number,
    size: number,
    filter: {
        roleName?: string,
        roleStatus?: string,
        roleCode?: string,
        roleDesc?: string
    }
) {
    const skip = (page - 1) * size;

    const query = buildQuery(filter);

    const [roles, total] = await Promise.all([
        Role.find(query).skip(skip).limit(size),
        Role.countDocuments(query),
    ]);

    return {
        roles,
        total,
    };
}

/**
 * 根据 ID 查询角色
 * @param id - 角色 ID
 * @returns 角色详情
 */
export async function getRoleById(id: string) {
    return await Role.findById({ _id: id, deleted: { $ne: true } })
}

/**
 * 创建角色
 * @param roleName - 角色名称
 * @param roleCode - 角色编码
 * @param roleStatus - 角色状态
 * @param roleDesc - 角色描述
 */
export async function createRole(
    roleName: string,
    roleCode: string,
    roleStatus: string,
    roleDesc: string
) {
    await Role.create({
        roleName,
        roleCode,
        roleStatus,
        roleDesc,
    })
}

/**
 * 更新角色
 * @param id - 角色 ID
 * @param updateData - 更新的数据
 */
export async function updateRole(
    id: string,
    updateData: {
        roleName?: string,
        roleCode?: string,
        roleStatus?: string,
        roleDesc?: string
    }
) {
    await Role.findByIdAndUpdate(
        { _id: id, deleted: { $ne: true } },
        updateData
    )
}

/**
 * 删除角色（软删除）
 * @param ids - 角色 ID 数组
 */
export async function deleteRole(ids: Array<string>) {
    await Role.updateMany(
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
