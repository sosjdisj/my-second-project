import UserMessage from '@/models/UserMessage'
import { prisma } from '@/config/db';
import { buildQuery } from '@/utils/queryBuilder';

/**
 * 分页获取用户留言列表
 * @param page - 页码
 * @param size - 每页条数
 * @returns 留言列表和总数
 */
export async function getUserMessages(page: number, size: number) {
    const skip = (page - 1) * size;

    // 1. 获取留言数据
    const [list, total] = await Promise.all([
        UserMessage.find({ deleted: { $ne: true } }).skip(skip).limit(size).lean(),
        UserMessage.countDocuments({ deleted: { $ne: true } }),
    ]);

    // 2. 提取所有用户 ID 并查询未删除的用户信息
    const userIds = [...new Set(list.map(item => item.userId).filter(Boolean))];
    const users = await prisma.user.findMany({
        where: {
            user_id: { in: userIds },
            deleted: 0
        },
        select: { user_id: true, username: true, cover: true }
    });
    const userMap = new Map(users.map(u => [u.user_id, u]));

    // 3. 过滤掉用户已删除的留言，并格式化结果
    const formattedList = list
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
        list: formattedList,
        total
    };
}

/**
 * 按条件筛选用户留言（用户名模糊匹配）
 * @param page - 页码
 * @param size - 每页条数
 * @param userName - 用户名（可选，模糊匹配）
 * @returns 筛选后的留言列表和总数
 */
export async function getFilteredUserMessages(
    page: number,
    size: number,
    filter: {
        username?: string
    }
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

    // 剔除 filter 中的 username，替换为处理好的 userId
    const { username, ...otherFilters } = filter;
    const query = buildQuery({
        ...otherFilters,
        ...(userId !== undefined && { userId })
    });

    // 3. 并行查询数据和总数
    const [list, total] = await Promise.all([
        UserMessage.find(query).skip((page - 1) * size).limit(size).lean(),
        UserMessage.countDocuments(query),
    ]);

    // 4. 批量回填用户名（只查未删除的用户）
    const userIds = [...new Set(list.map(item => item.userId).filter(Boolean))];
    const users = await prisma.user.findMany({
        where: {
            user_id: { in: userIds },
            deleted: 0
        },
        select: { user_id: true, username: true, cover: true }
    });
    const userMap = new Map(users.map(u => [u.user_id, u]));

    // 5. 过滤掉用户已删除的留言，并格式化结果
    const formattedList = list
        .filter(item => userMap.has(item.userId))
        .map(item => {
            const user = userMap.get(item.userId);
            return {
                ...item,
                username: user?.username || '未知用户',
                avatar: user?.cover || ''
            };
        });
    console.log(formattedList)
    return {
        list: formattedList,
        total
    };
}

/**
 * 批量软删除用户留言
 * @param ids - 留言 ID 数组
 */
export async function softDeleteUserMessages(ids: string[]) {
    await UserMessage.updateMany(
        { _id: { $in: ids } },
        { $set: { deleted: true } }
    );
}
