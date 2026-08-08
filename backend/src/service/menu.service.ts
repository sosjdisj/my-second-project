import Menu from '@/models/Menu'
import { escapeRegex } from '@/utils/queryBuilder'

/**
 * 获取所有菜单列表
 * @param page - 页码
 * @param size - 每页条数
 * @returns 菜单列表和总数
 */
export async function getMenus(page: number, size: number) {
    const skip = (page - 1) * size;

    const [menus, total] = await Promise.all([
        Menu.find().skip(skip).limit(size),
        Menu.countDocuments()
    ]);

    return {
        menus,
        total
    }
}

/**
 * 根据条件筛选菜单（menuName/menuDesc/routePath/componentPath 模糊匹配，menuStatus/hidden 精确匹配）
 * 支持主菜单和子菜单的筛选，如果匹配到子菜单，返回父菜单和匹配的子菜单
 * @param page - 页码
 * @param size - 每页条数
 * @param menuName - 菜单名称（可选，模糊匹配）
 * @param menuDesc - 菜单描述（可选，模糊匹配）
 * @param menuStatus - 菜单状态（可选，精确匹配）
 * @param hidden - 是否隐藏（可选，精确匹配）
 * @param routePath - 路由路径（可选，模糊匹配）
 * @param componentPath - 组件路径（可选，模糊匹配）
 * @returns 筛选后的菜单列表和总数
 */
export async function getFilteredMenus(
    page: number,
    size: number,
    filter: {
        menuName?: string,
        menuDesc?: string,
        menuStatus?: string,
        hidden?: boolean,
        routePath?: string,
        componentPath?: string
    }
) {
    const skip = (page - 1) * size;

    // 1. 构建动态正则条件（用户输入已转义，防 NoSQL 注入）
    const regex = (val: string) => ({ $regex: escapeRegex(val), $options: 'i' });

    // 2. 核心逻辑：使用 $or 同时匹配父级字段或子级字段，并过滤已删除的数据
    const query: any = { $and: [{ deleted: { $ne: true } }] };

    Object.keys(filter).forEach(key => {
        const value = filter[key as keyof typeof filter];

        // 根据字段类型决定使用正则还是精确匹配
        if (typeof value === 'string') {
            // 字符串类型使用正则模糊匹配
            query.push({
                $or: [
                    { [key]: regex(value) },
                    { [`children.${key}`]: regex(value) }
                ]
            });
        } else if (typeof value === 'boolean') {
            // 布尔类型精确匹配
            query.push({
                $or: [
                    { [key]: value },
                    { [`children.${key}`]: value }
                ]
            });
        }
    })

    // 如果没有传入任何过滤条件，则清空查询对象
    const finalQuery = query.$and.length > 0 ? query : {};

    // 3. 数据库层面直接进行分页和统计
    const [menus, total] = await Promise.all([
        Menu.find(finalQuery).skip(skip).limit(size).lean(),
        Menu.countDocuments(finalQuery)
    ]);

    return { menus, total };
}


/**
 * 根据 ID 查询菜单（支持主菜单和子菜单）
 * @param id - 菜单 ID（主菜单或子菜单的 _id）
 * @returns 菜单详情
 */
export async function getMenuById(id: string) {
    // 先尝试查询主菜单
    const mainMenu = await Menu.findById(id);
    if (mainMenu) {
        return mainMenu;
    }

    // 如果主菜单不存在，尝试在 children 数组中查询子菜单
    const parentMenu = await Menu.findOne({ 'children._id': id });
    if (parentMenu) {
        // 在父菜单的 children 中找到对应的子菜单
        const childMenu = parentMenu.children.find(child => child._id.toString() === id);
        return childMenu;
    }

    return null;
}

/**
 * 创建菜单（支持一级菜单和二级菜单）
 * @param data - 菜单数据
 * @param parentId - 父级菜单 ID（可选）。为空则创建一级菜单，传值则作为对应父级的子菜单
 * @returns 父级菜单不存在或已删除时返回 false
 */
export async function createMenu(
    data: {
        menuName: string,
        routePath: string,
        componentPath: string,
        menuStatus: string,
        hidden: boolean,
        menuDesc: string,
    },
    parentId?: string
): Promise<boolean> {
    // 无父级 → 创建一级菜单
    if (!parentId) {
        await Menu.create(data)
        return true
    }

    // 有父级 → 作为子菜单 $push 进父级的 children（显式补全时间戳与软删除标记）
    const now = new Date()
    const child = { ...data, createTime: now, updateTime: now, deleted: false }
    const result = await Menu.updateOne(
        { _id: parentId, deleted: { $ne: true } },
        { $push: { children: child } }
    )

    return result.modifiedCount > 0
}

/**
 * 更新菜单（支持主菜单和子菜单）
 * @param id - 菜单 ID（主菜单或子菜单的 _id）
 * @param updateData - 更新的数据
 */
export async function updateMenu(
    id: string,
    updateData: {
        menuName?: string,
        routePath?: string,
        componentPath?: string,
        menuStatus?: string,
        hidden?: boolean,
        menuDesc?: string,
    }
) {

    // 1. 尝试更新主菜单
    const mainResult = await Menu.findOneAndUpdate(
        { _id: id, deleted: { $ne: true } },
        { $set: updateData }
    );

    if (mainResult) return

    // 2. 预处理：过滤掉 undefined，并将 key 转换为子文档路径（针对子菜单更新）
    const childUpdate: { [key: string]: any } = {};
    Object.entries(updateData).forEach(([key, value]) => {
        if (value !== undefined) {
            childUpdate[`children.$.${key}`] = value;
        }
    });

    // 3. 如果主菜单没匹配到，利用定位符 '$' 直接更新子菜单
    await Menu.updateOne(
        { "children._id": id, deleted: { $ne: true } },
        { $set: childUpdate }
    );

}

export async function batchUpdateMenus(body: any) {
    const updatePromises = body.map((item: Record<string, any>) => {
        return Menu.updateOne(
            { _id: item.id, deleted: { $ne: true } },
            { $set: { menuStatus: item.status } }
        );
    });

    await Promise.all(updatePromises);
}

/**
 * 删除菜单（软删除）
 * @param ids - 菜单 ID 数组
 */
export async function deleteMenu(ids: Array<string>) {
    // 1. 先尝试软删除主菜单
    await Menu.updateMany(
        {
            _id: { $in: ids },
        },
        {
            $set: {
                deleted: true
            }
        }
    )

    // 2. 再尝试软删除子菜单（嵌套在 children 数组中的菜单）
    for (const id of ids) {
        await Menu.updateOne(
            { 'children._id': id },
            { $set: { 'children.$.deleted': true } }
        )
    }
}
