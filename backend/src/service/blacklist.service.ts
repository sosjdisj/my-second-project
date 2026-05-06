import Blacklist from '@/models/Blacklist';
import { prisma } from '@/config/db';
import { buildQuery } from '@/utils/queryBuilder';

/**
 * 获取所有黑名单列表
 * @param page - 页码
 * @param size - 每页条数
 * @returns 黑名单列表和总数
 */
export async function getBlacklist(page: number, size: number) {
    const skip = (page - 1) * size;

    // 1. 获取黑名单数据
    const [blacklist, total] = await Promise.all([
        Blacklist.find({ deleted: { $ne: true } }).skip(skip).limit(size).lean(),
        Blacklist.countDocuments({ deleted: { $ne: true } })
    ]);

    // 2. 提取所有用户 ID 并查询未删除的用户信息
    const userIds = [...new Set(blacklist.map(b => b.userId).filter(Boolean))];
    const users = await prisma.user.findMany({
        where: {
            user_id: { in: userIds },
            deleted: 0
        },
        select: { user_id: true, username: true }
    });
    const userMap = new Map(users.map(u => [u.user_id, u.username]));

    // 3. 过滤掉用户已删除的黑名单记录，并格式化结果
    const formattedBlacklist = blacklist
        .filter(item => userMap.has(item.userId))
        .map(item => ({
            ...item,
            username: userMap.get(item.userId) || ''
        }));

    return {
        blacklist: formattedBlacklist,
        total
    };
}

/**
 * 根据条件筛选黑名单（userName/reason 模糊匹配）
 * @param page - 页码
 * @param size - 每页条数
 * @param userName - 用户名（可选，模糊匹配）
 * @param reason - 封禁原因（可选，模糊匹配）
 * @returns 筛选后的黑名单列表和总数
 */
export async function getFilteredBlacklist(
    page: number,
    size: number,
    filter: { username?: string; reason?: string }
) {
    // 1. 预处理：将用户名转换为用户 ID 列表（支持模糊匹配）
    let userId: any = undefined;
    if (filter.username) {
        const users = await prisma.user.findMany({
            where: { username: { contains: filter.username } },
            select: { user_id: true }
        });
        // 如果搜不到人，直接构造一个不存在的 ID，确保后续查询结果为空
        userId = users.length > 0 ? { $in: users.map(u => u.user_id) } : -1;
    }

    // 2. 借助你的 buildQuery 构建核心条件
    // 剔除 filter 中的 userName，替换为处理好的 userId
    const { username, ...otherFilters } = filter;
    const query = buildQuery({
        ...otherFilters,
        ...(userId !== undefined && { userId })
    });

    // 3. 并行查询数据和总数
    const [blacklist, total] = await Promise.all([
        Blacklist.find(query).skip((page - 1) * size).limit(size).lean(),
        Blacklist.countDocuments(query),
    ]);

    // 4. 批量回填用户名（只查未删除的用户）
    const userIds = [...new Set(blacklist.map(b => b.userId).filter(Boolean))];
    const users = await prisma.user.findMany({
        where: {
            user_id: { in: userIds },
            deleted: 0
        },
        select: { user_id: true, username: true }
    });
    const userMap = new Map(users.map(u => [u.user_id, u.username]));

    // 5. 过滤掉用户已删除的黑名单记录，并格式化结果
    const formattedBlacklist = blacklist
        .filter(item => userMap.has(item.userId))
        .map(item => ({
            ...item,
            username: userMap.get(item.userId) || '未知用户'
        }));

    return {
        total,
        blacklist: formattedBlacklist
    };
}

/**
 * 根据 ID 查询黑名单
 * @param id - 黑名单 ID
 * @returns 黑名单详情
 */
export async function getBlacklistById(id: string) {
    // 1. 查询黑名单
    const item = await Blacklist.findById(
        {
            _id: id,
            deleted: { $ne: true }
        }
    ).lean();
    if (!item) return null;

    // 2. 查询未删除的用户信息
    const user = await prisma.user.findFirst({
        where: {
            user_id: item.userId,
            deleted: 0
        },
        select: { user_id: true, username: true }
    });

    // 如果用户已删除，返回 null
    if (!user) return null;

    // 3. 格式化结果
    return {
        ...item,
        username: user?.username || ''
    };
}

/**
 * 更新黑名单
 * @param id - 黑名单 ID
 * @param updateData - 更新的数据
 */
export async function updateBlacklist(
    id: string,
    updateData: {
        reason?: string
    }
) {
    await Blacklist.findByIdAndUpdate(
        { _id: id, deleted: { $ne: true } },
        updateData
    );
}

/**
 * 删除黑名单（软删除）
 * @param ids - 黑名单 ID 数组
 */
export async function deleteBlacklist(ids: Array<string>) {
    // 1. 获取要解除封禁的用户 ID 列表
    // 只取 userId 字段，提高 MongoDB 查询效率
    const records = await Blacklist.find(
        { _id: { $in: ids } },
        { userId: 1, _id: 0 }
    );

    const userIds = records.map(r => r.userId);

    // 如果没找到相关记录，直接返回
    if (!userIds.length) return;

    // 2. 并行执行：标记黑名单记录已删 + 恢复用户状态
    await Promise.all([
        Blacklist.updateMany(
            { _id: { $in: ids } },
            { $set: { deleted: true } }
        ),
        prisma.user.updateMany({
            where: {
                user_id: { in: userIds }
            },
            data: { account_status: 'ACTIVE' }
        })
    ]);
}

/**
 * 创建黑名单
 * @param username - 用户名
 * @param reason - 封禁原因
 */
export async function createBlacklist(username: string, reason: string) {
    // 1. 查找并核实用户（保持只查询 ID）
    const user = await prisma.user.findFirst({
        where: { username, deleted: 0 },
        select: { user_id: true }
    });

    if (!user) throw new Error('用户不存在');

    // 2. 检查黑名单是否已存在
    if (await Blacklist.exists({ userId: user.user_id, deleted: { $ne: true } })) {
        throw new Error('该用户已在黑名单中');
    }

    // 3. 关联操作：创建黑名单记录并更新用户状态
    // 使用 Promise.all 提高效率，或者用 Prisma 事务保证一致性
    await Promise.all([
        Blacklist.create({
            userId: user.user_id,
            reason,
            createTime: new Date(),
            deleted: false
        }),
        // 更新用户表：将状态改为禁用 (假设字段名为为禁用)
        prisma.user.update({
            where: { user_id: user.user_id },
            data: { account_status: 'BLACKLISTED' }
        })
    ]);
}
