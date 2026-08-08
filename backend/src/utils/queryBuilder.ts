/**
 * 转义字符串中的正则元字符，避免用户输入被当作正则解析（防 NoSQL 注入 / ReDoS）
 */
export const escapeRegex = (value: string) =>
    value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * 构建正则查询条件（输入已转义，仅做大小写不敏感的子串匹配）
 */
const buildRegexQuery = (value: string) => ({
    $regex: escapeRegex(value),
    $options: 'i'
});

/**
 * 通用查询条件构建器
 * @param filter - 筛选条件对象
 * @param exactMatchFields - 需要精确匹配的字段名数组（这些字段不会使用正则模糊匹配）
 * @returns 查询条件对象
 */
export const buildQuery = (filter: Record<string, any>, exactMatchFields: string[] = []) => {
    const query: any = { deleted: { $ne: true } };

    Object.keys(filter).forEach(key => {
        const value = filter[key];

        // 跳过空值
        if (value !== undefined && value !== '') {
            // 精确匹配字段直接赋值，不进行正则转换
            if (exactMatchFields.includes(key)) {
                query[key] = value;
            } else if (typeof value === 'string') {
                // 字符串字段使用正则模糊匹配
                query[key] = buildRegexQuery(value);
            } else {
                query[key] = value;
            }
        }
    });

    return query;
};