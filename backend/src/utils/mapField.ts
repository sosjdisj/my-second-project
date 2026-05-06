/**
 * 通用字段映射转换工具
 * @param {Object|Array} data - 需要转换的原始数据（对象或数组）
 * @param {string} field - 需要进行映射替换的字段名（如 'status'）
 * @param {Object} mapping - 映射规则对象 { 原始值: '中文名' }
 * @returns {Object|Array} - 转换后的新数据
 */
export function mapField<T extends object>(data: T, field: string, mapping: Record<string, any>): Record<string, any> {
    // 转换逻辑：如果值在映射表里则替换，否则保留原值
    const transform = (item: any) => ({
        ...item,
        [field]: mapping[item[field]] ?? item[field]
    });

    return Array.isArray(data) ? data.map(transform) : transform(data);
};