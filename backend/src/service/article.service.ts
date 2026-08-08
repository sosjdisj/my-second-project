import Article from '@/models/Article'
import Categories from '@/models/Categories'
import Tags from '@/models/Tags'
import { prisma } from '@/config/db'
import { buildQuery } from '@/utils/queryBuilder';
import { rebuildChunksForArticle } from '@/service/articleChunk.service'

/**
 * 获取所有文章列表
 * @param page - 页码
 * @param size - 每页条数
 * @returns 文章列表和总数
 */
export async function getArticles(page: number, size: number) {
    const query = { deleted: { $ne: true } };

    // 1. 并发获取文章数据与总数（不 populate，避免重复查询）
    const [articles, total] = await Promise.all([
        Article.find(query)
            .skip((page - 1) * size)
            .limit(size)
            .lean(),
        Article.countDocuments(query)
    ]);

    // 2. 提取所有作者、分类、标签 ID
    const authorIds = [...new Set(articles.map(a => a.author).filter(Boolean))];
    const categoryIds = [...new Set(articles.map(a => a.category).filter(Boolean))];
    const tagIds = [...new Set(articles.map(a => a.tag).filter(Boolean))];

    // 3. 并行查询所有未删除的关联数据
    const [authors, categories, tags] = await Promise.all([
        prisma.user.findMany({
            where: {
                user_id: { in: authorIds },
                deleted: 0
            },
            select: { user_id: true, username: true }
        }),
        Categories.find({ _id: { $in: categoryIds }, deleted: { $ne: true } }).select('_id name'),
        Tags.find({ _id: { $in: tagIds }, deleted: { $ne: true } }).select('_id name')
    ]);

    const authorMap = new Map(authors.map(u => [u.user_id, u.username]));
    const categoryMap = new Map(categories.map(c => [c._id.toString(), c.name]));
    const tagMap = new Map(tags.map(t => [t._id.toString(), t.name]));

    // 4. 过滤并格式化最终结果
    const formattedArticles = articles
        .filter(article => authorMap.has(article.author))
        .map(article => ({
            ...article,
            category: categoryMap.get(article.category?.toString()) || '',
            tag: tagMap.get(article.tag?.toString()) || '',
            author: authorMap.get(article.author) || '',
        }));

    return {
        articles: formattedArticles,
        total
    };
}

/**
 * 根据条件筛选文章（title/category/tag 模糊匹配，status 精确匹配）
 * @param page - 页码
 * @param size - 每页条数
 * @param title - 标题（可选，模糊匹配）
 * @param category - 分类（可选，模糊匹配）
 * @param tag - 标签（可选，模糊匹配）
 * @param status - 状态（可选，精确匹配）
 * @returns 筛选后的文章列表和总数
 */
export async function getFilteredArticles(
    page: number,
    size: number,
    filter: {
        title?: string,
        category?: string,
        tag?: string,
        status?: string
    }
) {
    const query = buildQuery(filter, ['status', 'category', 'tag']);

    if (filter.category) {
        const categoryId = await Categories.findOne({ name: query.category })
            .select('_id')
        query.category = categoryId?._id
    }

    if (filter.tag) {
        const tagId = await Tags.findOne({ name: query.tag })
            .select('_id')
        query.tag = tagId?._id
    }

    // 1. 并发获取文章数据与总数（不 populate，避免重复查询）
    const [articles, total] = await Promise.all([
        Article.find(query)
            .skip((page - 1) * size)
            .limit(size)
            .lean(),
        Article.countDocuments(query)
    ]);

    // 2. 提取所有作者、分类、标签 ID
    const authorIds = [...new Set(articles.map(a => a.author).filter(Boolean))];
    const categoryIds = [...new Set(articles.map(a => a.category).filter(Boolean))];
    const tagIds = [...new Set(articles.map(a => a.tag).filter(Boolean))];

    // 3. 并行查询所有未删除的关联数据
    const [authors, categories, tags] = await Promise.all([
        prisma.user.findMany({
            where: {
                user_id: { in: authorIds },
                deleted: 0
            },
            select: { user_id: true, username: true }
        }),
        Categories.find({ _id: { $in: categoryIds }, deleted: { $ne: true } }).select('_id name'),
        Tags.find({ _id: { $in: tagIds }, deleted: { $ne: true } }).select('_id name')
    ]);

    const authorMap = new Map(authors.map(u => [u.user_id, u.username]));
    const categoryMap = new Map(categories.map(c => [c._id.toString(), c.name]));
    const tagMap = new Map(tags.map(t => [t._id.toString(), t.name]));

    // 4. 过滤并格式化最终结果
    const formattedArticles = articles
        .filter(article => authorMap.has(article.author))
        .map(article => ({
            ...article,
            category: categoryMap.get(article.category?.toString()) || '',
            tag: tagMap.get(article.tag?.toString()) || '',
            author: authorMap.get(article.author) || ''
        }));

    return {
        articles: formattedArticles,
        total
    };
}

/**
 * 根据 ID 查询文章
 * @param id - 文章 ID
 * @returns 文章详情
 */
export async function getArticleById(id: string) {
    // 1. 查询文章
    const article = await Article.findById({
        _id: id,
        deleted: { $ne: true }
    })
        .select({
            wordCount: 0,
            pageViews: 0,
            comments: 0,
            likes: 0,
            collects: 0
        })
        .lean();

    if (!article) return null;

    // 2. 并行查询所有未删除的关联数据
    const [author, category, tag] = await Promise.all([
        prisma.user.findFirst({
            where: {
                user_id: article.author,
                deleted: 0
            },
            select: { user_id: true, username: true }
        }),
        article.category ? Categories.findOne({ _id: article.category, deleted: { $ne: true } }).select('name') : null,
        article.tag ? Tags.findOne({ _id: article.tag, deleted: { $ne: true } }).select('name') : null
    ]);

    // 如果作者已删除，返回 null
    if (!author) return null;

    // 3. 格式化结果
    return {
        ...article,
        category: category?.name || '',
        tag: tag?.name || '',
        author: author?.username || ''
    };
}

/**
 * 创建文章
 * @param data - 文章数据
 */
export async function createArticle(data: {
    title: string,
    category: string,
    tag: string,
    userId: number,
    cover: string,
    content: string,
    status?: string
}) {
    const [categoryDoc, tagDoc] = await Promise.all([
        Categories.findOne({
            name: data.category,
            deleted: { $ne: true }
        }).select({ _id: 1 }),

        Tags.findOne({
            name: data.tag,
            deleted: { $ne: true }
        }).select({ _id: 1 }),
    ])

    if (!categoryDoc || !tagDoc) {
        throw new Error('分类或标签不存在');
    }
    if (!data.userId) {
        throw new Error('用户不存在');
    }

    const article = await Article.create({
        ...data,
        category: categoryDoc._id,
        tag: tagDoc._id,
        author: data.userId,
        published: new Date(),
        updated: new Date()
    })

    await rebuildChunksForArticle(article._id.toString())
}

/**
 * 更新文章
 * @param id - 文章 ID
 * @param updateData - 更新的数据
 */
export async function updateArticle(
    id: string,
    updateData: {
        title?: string,
        category?: string,
        tag?: string,
        cover?: string,
        status?: string
    }
) {
    const updatePayload: any = {
        ...updateData,
        updated: new Date()
    };

    // 1. 定义一个通用的 ID 转换工具（内部闭包）
    const getDocId = async (Model: any, name: string, errorMsg: string) => {
        const doc = await Model.findOne({ name, deleted: { $ne: true } }).select('_id');
        if (!doc) throw new Error(errorMsg);
        return doc._id;
    };

    // 2. 使用 Promise.all 并行处理分类和标签转换，提高响应速度
    const tasks: Promise<void>[] = [];

    if (updateData.category) {
        tasks.push(getDocId(Categories, updateData.category, '分类不存在')
            .then(id => { updatePayload.category = id; }));
    }

    if (updateData.tag) {
        tasks.push(getDocId(Tags, updateData.tag, '标签不存在')
            .then(id => { updatePayload.tag = id; }));
    }

    if (tasks.length > 0) await Promise.all(tasks);

    // 3. 执行更新
    await Article.findOneAndUpdate(
        { _id: id, deleted: { $ne: true } },
        updatePayload,
    );

    await rebuildChunksForArticle(id)
}

export async function batchUpdateArticles(body: any) {

    const updatePromises = body.map((item: Record<string, any>) => {
        return Article.updateOne(
            { _id: item.id, deleted: { $ne: true } }, // 查询条件：根据 id 查找
            { $set: { status: item.status } } // 更新内容：设置 status
        );
    });

    await Promise.all(updatePromises);

    await Promise.all(body.map((item: Record<string, any>) => rebuildChunksForArticle(item.id)))
}

/**
 * 删除文章（软删除）
 * @param ids - 文章 ID 数组
 */
export async function deleteArticle(ids: Array<string>) {
    await Article.updateMany(
        {
            _id: { $in: ids },
        },
        {
            $set: {
                deleted: true
            }
        }
    )

    await Promise.all(ids.map(id => rebuildChunksForArticle(id)))
}
