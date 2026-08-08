import { prisma } from '@/config/db'
import type { user_account_status } from '@prisma/client'
import Role from '@/models/Roles'
import bcrypt from 'bcryptjs'
import { escapeRegex } from '@/utils/queryBuilder'

/**
 * 分页获取用户列表
 * @param page - 当前页码
 * @param take - 每页数量
 * @returns 用户列表及总数
 */
export async function getUsers(page: number, take: number) {
    const skip = (page - 1) * take;

    // 1. 获取用户数据
    const [users, total] = await prisma.$transaction([
        prisma.user.findMany({
            where: {
                deleted: 0
            },
            skip,
            take,
            select: {
                user_id: true,
                username: true,
                role_id: true,
                signature: true,
                account_status: true,
                phone: true,
                cover: true,
                publish_time: true,
                update_time: true
            }
        }),
        prisma.user.count()  // 统计总数
    ]);
    // 2. 获取所有角色 ID 并查询角色名称
    const roleIds = [...new Set(users.map(u => u.role_id).filter(Boolean))];
    const roles = await Role.find({ _id: { $in: roleIds } });
    const roleMap = new Map(roles.map(r => [r._id.toString(), r.roleName]));

    // 3. 格式化结果，将 role_id 转换为 roleName
    const formattedUsers = users.map(user => ({
        ...user,
        roleName: roleMap.get(user.role_id) || ''
    }));

    return {
        users: formattedUsers,
        total
    }
}

/**
 * 根据 ID 查询用户
 * @param userId - 用户 ID
 * @returns 用户详情
 */
export async function getUserById(userId: number) {
    // 1. 查询用户
    const user = await prisma.user.findFirst({
        where: {
            user_id: userId,
            deleted: 0
        },
        select: {
            user_id: true,
            username: true,
            role_id: true,
            signature: true,
            account_status: true,
            phone: true,
            cover: true,
            publish_time: true,
            update_time: true
        }
    });

    if (!user) return null;

    // 2. 查询角色名称
    const role = await Role.findOne({ _id: user.role_id as any });
    // 3. 格式化结果
    return {
        ...user,
        roleName: role?.roleName || ''
    };
}

/**
 * 检查手机号是否已注册
 * @param phone - 手机号
 * @returns 已存在返回 true，否则返回 false
 */
export async function checkPhoneExists(phone: string) {
    const userPhone = await prisma.user.findFirst({
        where: {
            phone,
            deleted: 0
        },
        select: {
            phone: true
        }
    })
    return userPhone !== null
}

/**
 * 创建用户（密码自动加密）
 * @param username - 用户名
 * @param password - 明文密码
 * @param signature - 个性签名
 * @param accountStatus - 账号状态
 * @param role_id - 角色ID
 * @param phone - 手机号
 * @param avatarUrl - 头像地址
 */
export async function createUser(
    username: string, password: string,
    signature: string, accountStatus: user_account_status,
    role: string, phone: string,
    avatarUrl: string,
) {

    const roleData = await Role.findOne({
        roleName: role
    }).select({ _id: 1 })

    if (!roleData) return null

    const encryptedPwd = await bcrypt.hash(password, 10)
    await prisma.user.create({
        data: {
            username,
            password_hash: encryptedPwd,
            phone,
            cover: avatarUrl,
            role_id: roleData._id.toString(),
            signature,
            account_status: accountStatus
        }
    })
}

/**
 * 条件筛选查询用户
 * @param username - 用户名
 * @param roleName - 角色名称
 * @param accountStatus - 账号状态
 * @param page - 当前页码
 * @param take - 每页数量
 * @returns 筛选后的用户列表及总数
 */
export async function getFilteredData(
    username: string,
    roleName: string,
    account_status: user_account_status,
    page: number,
    take: number
) {
    const skip = (page - 1) * take;

    // 1. 根据角色名称模糊查询角色ID列表
    let roleIdFilter: string[] | undefined;
    if (roleName) {
        const roles = await Role.find({ roleName: { $regex: escapeRegex(roleName), $options: 'i' } });
        roleIdFilter = roles.map(r => r.id.toString());
    }

    // 2. 构建查询条件
    const where: any = { deleted: 0 };
    if (username) where.username = { contains: username };
    if (roleIdFilter && roleIdFilter.length > 0) where.role_id = { in: roleIdFilter };
    if (account_status) where.account_status = account_status;

    // 3. 获取用户数据
    const [users, total] = await prisma.$transaction([
        prisma.user.findMany({
            where,
            skip,
            take,
            select: {
                user_id: true,
                username: true,
                role_id: true,
                signature: true,
                account_status: true,
                phone: true,
                cover: true,
                publish_time: true,
                update_time: true
            }
        }),
        prisma.user.count({ where })  // 统计总数
    ]);

    // 4. 获取所有角色 ID 并查询角色名称
    const roleIds = [...new Set(users.map(u => u.role_id).filter(Boolean))];
    const roles = await Role.find({ role_id: { $in: roleIds } });
    const roleMap = new Map(roles.map(r => [r.id.toString(), r.roleName]));

    // 5. 格式化结果，将 role_id 转换为 roleName
    const formattedUsers = users.map(user => ({
        ...user,
        roleName: roleMap.get(user.role_id) || ''
    }));

    return {
        users: formattedUsers,
        total
    }
}

/**
 * 批量软删除用户
 * @param ids - 用户 ID 数组
 */
export async function softDeleteUser(ids: Array<number>) {
    // 软删除用户（MySQL）
    // 关联数据（评论、树洞、黑名单、留言）在查询时会自动排除已删除用户的数据
    await prisma.user.updateMany({
        where: {
            user_id: {
                in: ids
            }
        },
        data: {
            deleted: 1,
            update_time: new Date()
        }
    });
}

export async function updateUser(
    id: number,
    updateData: {
        username?: string,
        roleName?: string,
        signature?: string,
        account_status?: user_account_status,
    }
) {
    if (updateData.roleName) {
        const roleId = await Role.findOne({
            roleName: updateData.roleName
        }).select({ _id: 1 })
        updateData.roleName = roleId?._id.toString() || ''
    }

    // 字段名映射表
    const fieldMapping: Record<string, string> = {
        username: 'username',
        roleName: 'role_id',
        signature: 'signature',
        accountStatus: 'account_status'
    };

    const data: any = {};

    Object.entries(updateData).forEach(([key, value]) => {
        // 只处理有值的字段（排除 undefined）
        if (value !== undefined) {
            const dbField = fieldMapping[key];
            if (dbField) {
                data[dbField] = value;
            }
        }
    });

    await prisma.user.update({
        where: {
            user_id: id,
        },
        data
    })
}

export async function batchUpdateUsers(body: any) {
    const updatePromises = body.map((item: Record<string, any>) => {
        return prisma.user.update({
            where: { user_id: item.id, deleted: 0 },
            data: { account_status: item.status }
        });
    });

    await Promise.all(updatePromises);
}