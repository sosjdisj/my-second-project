import Categories from '@/models/Categories'
import Article from '@/models/Article'
import { buildQuery } from '@/utils/queryBuilder';

/**
 * 获取所有分类列表
 * @returns 分类列表
 */
export async function getCategories(page: number, size: number) {
    const skip = (page - 1) * size;

    const [categories, total] = await Promise.all([
        Categories.find({ deleted: { $ne: true } }).skip(skip).limit(size),
        Categories.countDocuments({ deleted: { $ne: true } })
    ]);

    return {
        categories,
        total
    }
}

/**
 * 根据条件筛选分类（name/desc 模糊匹配，status 精确匹配）
 */
export async function getFilteredCategories(
    page: number,
    size: number,
    filter: {
        name?: string,
        desc?: string,
        status?: string
    }
) {
    const skip = (page - 1) * size;

    const query = buildQuery(filter);

    const [categories, total] = await Promise.all([
        Categories.find(query).skip(skip).limit(size),
        Categories.countDocuments(query),
    ]);

    return {
        categories,
        total,
    };
}

/**
 * 根据 ID 查询分类
 * @param id - 分类 ID
 * @returns 分类详情
 */
export async function getCategoryById(id: string) {
    return await Categories.findById({ _id: id, deleted: { $ne: true } })
}

/**
 * 创建分类
 * @param name - 分类名称
 * @param icon - 分类图标
 * @param path - 路由路径
 * @param desc - 分类描述
 */
export async function createCategory(
    name: string,
    icon: string,
    path: string,
    desc: string,
    status?: string
) {
    await Categories.create({
        name,
        icon,
        path,
        desc,
        ...(status && { status }),
    })
}

/**
 * 更新分类
 * @param id - 分类 ID
 * @param updateData - 更新的数据
 */
export async function updateCategory(
    id: string,
    updateData: {
        name?: string,
        icon?: string,
        path?: string,
        desc?: string,
        status?: string
    }
) {
    await Categories.findByIdAndUpdate(
        { _id: id, deleted: { $ne: true } },
        updateData
    )
}

export async function batchUpdateCategories(body: any) {
    const updatePromises = body.map((item: Record<string, any>) => {
        return Categories.updateOne(
            { _id: item.id, deleted: { $ne: true } },
            { $set: { status: item.status } }
        );
    });

    await Promise.all(updatePromises);
}

/**
 * 删除分类（软删除）
 * @param ids - 分类 ID 数组
 */
export async function deleteCategory(ids: Array<string>) {
    // 软删除分类
    // 关联文章在查询时会自动过滤掉已删除的分类（显示为空字符串）
    await Categories.updateMany(
        { _id: { $in: ids } },
        { $set: { deleted: true } }
    );
}
