/**
 * 详情数据获取组合式函数
 * @template T - 数据类型
 * @returns 详情获取相关的状态和方法
 */
import { ref } from 'vue'
import { useCacheWithPagination } from '@/services/apiUtils'


export function useDetailFetching<T>(transform?: (rawData: any) => any,) {
    // 详情数据
    const detail = ref<T | null>(null)
    // 加载状态
    const loading = ref(false)

    /**
     * 根据ID获取详情
     * @param cacheKey - 缓存键
     * @param id - 数据ID
     * @param apiPath - API路径
     * @returns 详情数据
     */
    const fetchDetail = async (cacheKey: string, id: string | number, apiPath: string) => {
        loading.value = true
        try {
            const result = await useCacheWithPagination(cacheKey, `${id}`, `${apiPath}/${id}`)
            return result
        } catch (error) {
            console.error('获取详情失败:', error)
            return null
        } finally {
            loading.value = false
        }
    }

    /**
     * 加载并更新详情数据
     * @param cacheKey - 缓存键
     * @param id - 数据ID
     * @param apiPath - API路径
     * @param dataKey - 返回数据中的key（如 'article', 'treeHole'）
     */
    const loadDetail = async (cacheKey: string, id: string, apiPath: string, dataKey: string) => {
        const result = await fetchDetail(cacheKey, id, apiPath)
        if (result && result[dataKey]) {
            detail.value = transform ? transform(result[dataKey]) : result[dataKey]
        }
    }

    return {
        detail,      // 详情数据
        loading,     // 加载状态
        fetchDetail, // 获取详情
        loadDetail   // 加载并更新详情
    }
}
