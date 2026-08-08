import { useCacheStore } from '@/stores/cache'
import service from '@/services/axios'

function getCacheStore() {
    return useCacheStore()
}

//缓存函数(get)
export async function useCacheWithPagination(CACHE_NAME: string, key: string, path: string, page?: string) {
    const store = getCacheStore()
    //拿缓存
    const getCacheItem = store.getCache(CACHE_NAME, key)
    if (getCacheItem) {
        return getCacheItem
    }

    const resulOne = await store.setCache(CACHE_NAME, key, path, page)
    if (resulOne) {
        return resulOne
    }

    return false
}


//通用delete请求函数
export async function Delete(path: string, ids: Array<string>) {
    const result = await service.delete(path, { data: ids })

    const isSuccess = result.status === 200 && (result.data.code === 200 || result.data.status === 200);

    return {
        success: isSuccess,
        data: result.data,
        message: result.data.message
    }
}

//通用put请求函数
export async function put(path: string, data: Record<string, any> | number | string) {
    const result = await service.put(path, data)

    const isSuccess = result.status === 200 && (result.data.code === 200 || result.data.status === 200);

    return {
        success: isSuccess,
        data: result.data,
        message: result.data.message
    }

}

//通用patch请求函数
export async function patch(path: string, data: Record<string, any> | []) {
    const result = await service.patch(path, data)

    const isSuccess = result.status === 200 && (result.data.code === 200 || result.data.status === 200);

    return {
        success: isSuccess,
        data: result.data,
        message: result.data.message
    }
}

//通用post请求函数
export async function post(data: any, path: string) {
    const result = await service.post(path, data)

    const isSuccess = result.status === 200 && (result.data.code === 200 || result.data.status === 200);

    return {
        success: isSuccess,
        data: result.data,
        message: result.data.message
    }
}

//通用get请求函数
export async function get(path: string, data?: any) {
    const params = typeof data === 'object' && data !== null ? data : {};
    const result = await service.get(path, { params })

    const isSuccess = result.status === 200 && (result.data.code === 200 || result.data.status === 200);

    return {
        success: isSuccess,
        data: result.data,
        message: result.data.message
    }
}
