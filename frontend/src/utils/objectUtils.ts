export function deepEqual(objA: any, objB: any): boolean {
    // 处理 null 和 undefined
    if (objA === objB) return true;
    if (objA === null || objB === null) return false;
    if (typeof objA !== 'object' || typeof objB !== 'object') return objA === objB;

    // 比较对象
    const keysA = Object.keys(objA);
    const keysB = Object.keys(objB);

    if (keysA.length !== keysB.length) return false;

    for (const key of keysA) {
        if (!keysB.includes(key)) return false;
        if (!deepEqual(objA[key], objB[key])) return false;
    }

    return true;
}

export function buildArticleFormData(formData: FormData, record: Record<string, any>, coverFile: File) {
    formData.append('cover', coverFile)
    formData.append('data', JSON.stringify(record))
}

export default { deepEqual, buildArticleFormData }
