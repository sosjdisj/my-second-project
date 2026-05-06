import { useRoute, useRouter } from 'vue-router'
import { computed, ref } from 'vue'
import type { TreeHoleComment } from '@/types/api'
import { useDetailFetching } from '@/composables/useDetailFetching'
import { auditStatusMap, auditStatusValueToKey, CACHE_KEYS } from '@/constants/cacheKeys'
import { post } from '@/services/apiUtils'
import { mapField } from '@/utils/dataHelpers'
import { ElMessage } from 'element-plus'

/**
 * 树洞审核详情组合式函数
 * @returns 树洞审核详情相关的状态和方法
 */
export function useTreeholeAuditDetail() {
    const route = useRoute()
    const TREEHOLE_PATH = '/treehole'
    const TREEHOLE_REVIEW = '/treehole/review'
    const DATA_KEY = 'detail'

    const APPROVED = 'APPROVED'
    const REJECTED = 'REJECTED'

    const { detail, loadDetail } = useDetailFetching<TreeHoleComment>(
        (data) => mapField(data, 'reviewStatus', auditStatusMap)
    )

    const id = computed(() => {
        const queryId = route.query.id
        return Array.isArray(queryId) ? String(queryId[0]) : String(queryId)
    })

    const StatusColor = computed(() => detail.value?.reviewStatus === '待审核')

    const handleAudit = async (reviewStatus: string) => {
        const result = await post({ id, reviewStatus }, TREEHOLE_REVIEW)
        if (result.success) {
            ElMessage.success(result.message)
        }
    }

    const loadTreeHoleDetail = async () => {
        if (id.value) {
            await loadDetail(CACHE_KEYS.TREE_HOLE_BULLET_DATA, id.value, TREEHOLE_PATH, DATA_KEY)
        }
    }

    const getStatusClass = (status?: string) => {
        switch (status) {
            case '通过':
                return 'green'
            case '待审核':
                return 'orange'
            case '禁用':
                return 'red'
            default:
                return ''
        }
    }

    return {
        detail,
        id,
        StatusColor,
        APPROVED,
        REJECTED,
        getStatusClass,
        handleAudit,
        loadTreeHoleDetail
    }
}
