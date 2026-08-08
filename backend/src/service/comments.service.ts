import Comments from '@/models/Comments'
import Article from '@/models/Article'
import { prisma } from '@/config/db'
import { buildQuery, escapeRegex } from '@/utils/queryBuilder';

/**
 * 获取评论列表（按文章）
 * @returns 评论列表
 */
export async function getComments(page: number, size: number) {
    const skip = (page - 1) * size;

    // 1. 获取评论数据
    const [comments, total] = await Promise.all([
        Comments.find({ deleted: { $ne: true } })
            .populate('articleId', 'title')
            .skip(skip)
            .limit(size)
            .lean(),
        Comments.countDocuments({ deleted: { $ne: true } })
    ]);

    // 2. 提取所有用户 ID 并查询未删除的用户信息
    const userIds = [...new Set(comments.map(c => c.userId).filter(Boolean))];
    const users = await prisma.user.findMany({
        where: {
            user_id: { in: userIds },
            deleted: 0
        },
        select: { user_id: true, username: true, cover: true }
    });
    const userMap = new Map(users.map(u => [u.user_id, u]));

    // 3. 过滤掉用户已删除的评论，并格式化结果
    const formattedComments = comments
        .filter(comment => userMap.has(comment.userId))
        .map(comment => {
            const user = userMap.get(comment.userId);
            return {
                ...comment,
                username: user?.username || '',
                avatar: user?.cover || '',
                title: (comment.articleId as any)?.title || '',
            };
        });

    return {
        comments: formattedComments,
        total
    }
}

/**
 * 根据条件筛选评论（username/content/articleTitle 模糊匹配）
 * @param page - 页码
 * @param size - 每页条数
 * @param username - 用户名（可选，模糊匹配）
 * @param content - 评论内容（可选，模糊匹配）
 * @param articleTitle - 文章标题（可选，模糊匹配）
 * @returns 筛选后的评论列表和总数
 */
export async function getFilteredComments(
    page: number,
    size: number,
    filter: {
        username?: string,
        content?: string,
        title?: string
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

    // 2. 预处理：将文章标题转换为文章 ID 列表（支持模糊匹配）
    let articleId: any = undefined;
    if (filter.title) {
        const articles = await Article.find({ title: { $regex: escapeRegex(filter.title), $options: 'i' } });
        // 如果搜不到文章，直接构造一个不存在的 ID，确保后续查询结果为空
        articleId = articles.length > 0 ? { $in: articles.map(a => a._id.toString()) } : -1;
    }

    // 3. 借助 buildQuery 构建核心条件
    // 剔除 filter 中的 username 和 articleTitle，替换为处理好的 userId 和 articleId
    const { username, title, ...otherFilters } = filter;
    const query = buildQuery({
        ...otherFilters,
        ...(userId !== undefined && { userId }),
        ...(articleId !== undefined && { articleId })
    });

    // 4. 并行查询数据和总数
    const [comments, total] = await Promise.all([
        Comments.find(query)
            .populate('articleId', 'title')
            .skip((page - 1) * size)
            .limit(size)
            .lean(),
        Comments.countDocuments(query)
    ]);

    // 5. 批量回填用户名（只查未删除的用户）
    const userIds = [...new Set(comments.map(c => c.userId).filter(Boolean))];
    const users = await prisma.user.findMany({
        where: {
            user_id: { in: userIds },
            deleted: 0
        },
        select: { user_id: true, username: true, cover: true }
    });
    const userMap = new Map(users.map(u => [u.user_id, u]));

    // 6. 过滤掉用户已删除的评论，并格式化结果
    const formattedComments = comments
        .filter(comment => userMap.has(comment.userId))
        .map(comment => {
            const user = userMap.get(comment.userId);
            return {
                ...comment,
                username: user?.username || '',
                avatar: user?.cover || '',
                title: (comment.articleId as any)?.title || '',
                articleId: (comment.articleId as any)?._id?.toString() || comment.articleId
            };
        });

    return {
        comments: formattedComments,
        total
    };
}

/**
 * 根据 ID 查询评论详情
 * @param id - 评论 ID
 * @returns 评论详情
 */
export async function getCommentById(id: string) {
    // 1. 查询评论并关联文章
    const comment = await Comments.findById({ _id: id, deleted: { $ne: true } })
        .populate('articleId', 'title')
        .lean();

    if (!comment) return null;

    // 2. 查询未删除的用户信息
    const user = await prisma.user.findFirst({
        where: {
            user_id: comment.userId,
            deleted: 0
        },
        select: { user_id: true, username: true, cover: true }
    });

    // 如果用户已删除，返回 null
    if (!user) return null;

    // 3. 格式化结果
    return {
        ...comment,
        username: user?.username || '',
        avatar: user?.cover || '',
        articleTitle: (comment.articleId as any)?.title || '',
        articleId: (comment.articleId as any)?._id?.toString() || comment.articleId
    };
}

/**
 * 删除评论（软删除）
 * @param ids - 评论 ID 数组
 */
export async function deleteComments(ids: Array<string>) {
    await Comments.updateMany(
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

/**
 * 批量审核评论
 * @param reviews - 审核数组 [{ id, status }]
 */
export async function reviewComments(
    reviews: Array<{ id: string; status: 'APPROVED' | 'REJECTED' }>
) {
    // 构建批量操作：每条评论独立更新，支持不同的审核状态
    //updateMany只能更新统一的一个状态
    const bulkOps = reviews.map(review => ({
        updateOne: {
            filter: { _id: review.id, deleted: { $ne: true } },
            update: { reviewStatus: review.status }
        }
    }));

    if (bulkOps.length > 0) {
        // bulkWrite：一次数据库连接执行多条操作，性能更好
        await Comments.bulkWrite(bulkOps);
    }
}


