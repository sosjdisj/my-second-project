//表格刷新函数
export function refresh(filters: Record<string, any>) {
    Object.keys(filters).forEach(item => {
        if (filters[item] !== null) {
            filters[item] = null
        }
    })
}

/**
 * 过滤对象中为 null、undefined 或空字符串的字段
 * @param obj - 需要过滤的对象
 * @returns 过滤后的新对象（不包含 null、undefined 和空字符串的字段）
 */
export function filterNullFields<T extends Record<string, any>>(obj: T): Partial<T> {
    return Object.entries(obj).reduce((acc, [key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
            acc[key as keyof T] = value;
        }
        return acc;
    }, {} as Partial<T>);
}

//判断填写的表单数据是否完整
export function isFormDataComplete(
    obj: Record<string, any>,
    optionalFields?: string[]
) {
    // 如果没有传入可选字段数组，则所有字段都必须填写
    if (!optionalFields) {
        return Object.keys(obj).every(item => obj[item] !== '' && obj[item]);
    }

    // 如果有可选字段，则跳过这些字段的验证
    return Object.keys(obj).every(item => {
        if (optionalFields.includes(item)) {
            return true;
        }
        return obj[item] !== '' && obj[item];
    });
}

//筛选出修改了的字段，可选排除某些字段
export function getModifiedFields(
    objA: Record<string, any>,
    objB: Record<string, any>,
    options?: {
        exclude?: string[];  // 要排除的字段
        include?: string[];  // 只包含这些字段（白名单）
    }
) {
    return Object.keys(objB).reduce((modified, key) => {
        // 如果指定了白名单，只处理白名单内的字段
        if (options?.include && !options.include.includes(key)) {
            return modified;
        }

        // 如果字段在排除列表中，跳过
        if (options?.exclude?.includes(key)) {
            return modified;
        }

        // 如果值不同，添加到结果中
        if (objA[key] !== objB[key]) {
            modified[key] = objA[key];
        }
        return modified;
    }, {} as Record<string, any>);
}

/**
 * 通用字段映射转换工具
 * @param {Object|Array} data - 需要转换的原始数据（对象或数组）
 * @param {string} field - 需要进行映射替换的字段名（如 'status'）
 * @param {Object} mapping - 映射规则对象 { 原始值: '中文名' }
 * @returns {Array} - 转换后的新数据
 */
export function mapField<T extends object>(data: T, field: string, mapping: Record<string, any>): Array<any> {
    // 定义内部转换逻辑（包含递归）
    const transform = (item: any): any => {
        // 1. 处理当前层级的字段映射
        const newItem = {
            ...item,
            [field]: mapping[item[field]] ?? item[field]
        };

        // 2. 检查是否有 children 且为数组，如果有则递归处理
        if (newItem.children && Array.isArray(newItem.children)) {
            newItem.children = newItem.children.map((child: T) => transform(child));
        }

        return newItem;
    };

    // 统一转为数组处理
    const dataArray = Array.isArray(data) ? data : [data];

    return dataArray.map(transform);

};

/**
 * 格式化列表数据
 * @param list 原始数据数组 (从后端获取的)
 * @param page 当前页码 (默认1)
 * @param pageSize 每页条数 (默认10)
 */
export const formatListData = (list: any[], page: number, pageSize: number = 10) => {
    if (!Array.isArray(list)) return [];

    // 内部递归处理函数，增加一个 parentId 记录父级序号
    const processItem = (data: any[], currentPage: number, isRoot: boolean, parentId: string | number = ''): any[] => {
        return data.map((item, i) => {
            // 1. 计算当前层级的序号
            // 如果是根层级(isRoot)，使用分页公式；如果是子层级，从1开始
            const currentNum = isRoot
                ? (currentPage - 2) * pageSize + i + 1
                : i + 1;

            // 2. 拼接层级 ID (如 "1-1")
            const serialId = parentId ? `${parentId}-${currentNum}` : `${currentNum}`;

            const newItem = {
                ...item,
                id: serialId, // 映射到 id
                serialNumber: serialId // 方便查看的顺序序号
            };

            // 3. 递归处理嵌套的 children
            if (newItem.children && Array.isArray(newItem.children)) {
                // 子节点不再参与分页逻辑，isRoot 设为 false，并传入当前的 serialId 作为父级前缀
                newItem.children = processItem(newItem.children, 1, false, serialId);
            }

            return newItem;
        });
    };

    // 初始执行：此时是根节点层级，isRoot 为 true
    return processItem(list, page, true);
};
