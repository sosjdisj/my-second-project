import Treehole from '@/models/Treehole'
import { prisma } from '@/config/db';
import { buildQuery } from '@/utils/queryBuilder';

/**
 * 获取所有树洞列表
 * @param page - 页码
 * @param size - 每页条数
 * @returns 树洞列表和总数
 */
export async function getTreeholes(page: number, size: number) {
    const skip = (page - 1) * size;

    // 1. 获取树洞数据
    const [treeholes, total] = await Promise.all([
        Treehole.find({ deleted: { $ne: true } }).skip(skip).limit(size).lean(),
        Treehole.countDocuments({ deleted: { $ne: true } })
    ]);

    // 2. 提取所有用户 ID 并查询未删除的用户信息
    const userIds = [...new Set(treeholes.map(t => t.userId).filter(Boolean))];
    const users = await prisma.user.findMany({
        where: {
            user_id: { in: userIds },
            deleted: 0
        },
        select: { user_id: true, username: true, cover: true }
    });
    const userMap = new Map(users.map(u => [u.user_id, u]));

    // 3. 过滤掉用户已删除的树洞，并格式化结果
    const formattedTreeholes = treeholes
        .filter(item => userMap.has(item.userId))
        .map(item => {
            const user = userMap.get(item.userId);
            return {
                ...item,
                username: user?.username || '',
                avatar: user?.cover || ''
            };
        });

    return {
        treeholes: formattedTreeholes,
        total
    };
}

/**
 * 根据条件筛选树洞（reviewStatus 精确匹配，nickname/content 模糊匹配）
 * @param page - 页码
 * @param size - 每页条数
 * @param reviewStatus - 审核状态（可选，精确匹配）
 * @param nickname - 用户昵称（可选，模糊匹配）
 * @param content - 内容（可选，模糊匹配）
 * @returns 筛选后的树洞列表和总数
 */
export async function getFilteredTreeholes(
    page: number,
    size: number,
    filter: {
        reviewStatus?: 'PENDING' | 'APPROVED' | 'REJECTED',
        username?: string,
        content?: string
    }
) {
    // 1. 预处理：将昵称转换为用户 ID 列表（支持模糊匹配）
    let userId: any = undefined;
    if (filter.username) {
        const users = await prisma.user.findMany({
            where: { username: { contains: filter.username } },
            select: { user_id: true }
        });
        // 如果搜不到人，直接构造一个不存在的 ID，确保后续查询结果为空
        userId = users.length > 0 ? { $in: users.map(u => u.user_id) } : -1;
    }

    // 2. 借助 buildQuery 构建核心条件
    // 剔除 filter 中的 nickname，替换为处理好的 userId
    const { username, ...otherFilters } = filter;
    const query = buildQuery({
        ...otherFilters,
        ...(userId !== undefined && { userId })
    });

    // 3. 并行查询数据和总数
    const [treeholes, total] = await Promise.all([
        Treehole.find(query).skip((page - 1) * size).limit(size).lean(),
        Treehole.countDocuments(query),
    ]);

    // 4. 批量回填用户名（只查未删除的用户）
    const userIds = [...new Set(treeholes.map(t => t.userId).filter(Boolean))];
    const users = await prisma.user.findMany({
        where: {
            user_id: { in: userIds },
            deleted: 0
        },
        select: { user_id: true, username: true, cover: true }
    });
    const userMap = new Map(users.map(u => [u.user_id, u]));

    // 5. 过滤掉用户已删除的树洞，并格式化结果
    const formattedTreeholes = treeholes
        .filter(item => userMap.has(item.userId))
        .map(item => {
            const user = userMap.get(item.userId);
            return {
                ...item,
                username: user?.username || '未知用户',
                avatar: user?.cover || ''
            };
        });

    return {
        treeholes: formattedTreeholes,
        total,
    };
}

/**
 * 根据 ID 查询树洞
 * @param id - 树洞 ID
 * @returns 树洞详情
 */
export async function getTreeholeById(id: string) {
    // 1. 查询树洞
    const item = await Treehole.findById({ _id: id, deleted: { $ne: true } }).lean();
    if (!item) return null;

    // 2. 查询未删除的用户信息
    const user = await prisma.user.findFirst({
        where: {
            user_id: item.userId,
            deleted: 0
        },
        select: { user_id: true, username: true, cover: true }
    });

    // 如果用户已删除，返回 null
    if (!user) return null;

    // 3. 格式化结果
    return {
        ...item,
        username: user?.username || '',
        avatar: user?.cover || ''
    };
}

/**
 * 审核树洞
 * @param id - 树洞 ID
 * @param reviewStatus - 审核状态
 */
export async function reviewTreehole(
    id: string,
    reviewStatus: 'APPROVED' | 'REJECTED'
) {
    await Treehole.findByIdAndUpdate(
        { _id: id, deleted: { $ne: true } },
        { reviewStatus }
    )
}

/**
 * 删除树洞（软删除）
 * @param ids - 树洞 ID 数组
 */
export async function deleteTreehole(ids: Array<string>) {
    await Treehole.updateMany(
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
