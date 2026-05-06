import Tags from '@/models/Tags'
import Article from '@/models/Article'
import { buildQuery } from '@/utils/queryBuilder';

/**
 * 获取所有标签列表
 * @returns 标签列表
 */
export async function getTags(page: number, size: number) {
    const skip = (page - 1) * size;

    const [tags, total] = await Promise.all([
        Tags.find({ deleted: { $ne: true } }).skip(skip).limit(size),
        Tags.countDocuments({ deleted: { $ne: true } })
    ]);

    return {
        tags,
        total
    }
}

/**
 * 根据 ID 查询标签
 * @param id - 标签 ID
 * @returns 标签详情
 */
export async function getTagById(id: string) {
    return await Tags.findById({
        _id: id,
        deleted: { $ne: true }
    }).select({ articleCount: 0, delete: 0 })
}

/**
 * 根据条件筛选标签（name/desc 模糊匹配，status 精确匹配）
 */
export async function getFilteredTags(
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

    const [tags, total] = await Promise.all([
        Tags.find(query).skip(skip).limit(size),
        Tags.countDocuments(query),
    ]);

    return {
        tags,
        total
    };
}

/**
 * 创建标签
 * @param name - 标签名称
 * @param icon - 标签图标
 * @param path - 路由路径
 * @param desc - 标签描述
 */
export async function createTag(
    name: string,
    desc: string,
    icon: string,
    path: string,
    status?: string
) {
    await Tags.create({
        name,
        icon,
        path,
        desc,
        ...(status && { status }),
    })
}

/**
 * 更新标签
 * @param id - 标签 ID
 * @param updateData - 更新的数据
 */
export async function updateTag(
    id: string,
    updateData: {
        name?: string,
        icon?: string,
        path?: string,
        desc?: string,
        status?: string
    }
) {
    await Tags.findByIdAndUpdate(
        { _id: id, deleted: { $ne: true } },
        updateData
    )
}

export async function batchUpdateTags(body: any) {
    const updatePromises = body.map((item: Record<string, any>) => {
        return Tags.updateOne(
            { _id: item.id, deleted: { $ne: true } },
            { $set: { status: item.status } }
        );
    });

    await Promise.all(updatePromises);
}

/**
 * 删除标签（软删除）
 * @param ids - 标签 ID 数组
 */
export async function deleteTag(ids: Array<string>) {
    // 软删除标签
    // 关联文章在查询时会自动过滤掉已删除的标签（显示为空字符串）
    await Tags.updateMany(
        { _id: { $in: ids } },
        { $set: { deleted: true } }
    );
}

