import { useRoute } from 'vue-router'
import { computed } from 'vue'
import type { TreeHoleComment } from '@/types/api'
import { useDetailFetching } from '@/composables/useDetailFetching'
import { auditStatusMap, CACHE_KEYS } from '@/constants/cacheKeys'
import { getAuditStatusColor } from '@/utils/statusHelpers'
import { post } from '@/services/apiUtils'
import { mapField } from '@/utils/dataHelpers'
import { ElMessage } from 'element-plus'

/**
 * 树洞审核详情组合式函数
 * @returns 树洞审核详情相关的状态和方法
 */
import { usePermission } from '@/composables/usePermission'

export function useTreeholeAuditDetail() {
    const { hasPermission } = usePermission()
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

    // 仅"待审核"时显示审核按钮
    const StatusColor = computed(() => detail.value?.reviewStatus === auditStatusMap.PENDING)

    const handleAudit = async (reviewStatus: 'APPROVED' | 'REJECTED') => {
        const result = await post({ id: id.value, reviewStatus }, TREEHOLE_REVIEW)
        if (result.success) {
            ElMessage.success(result.message)
            // 本地更新状态：按钮自动隐藏，标签展示新状态
            if (detail.value) {
                detail.value = { ...detail.value, reviewStatus: auditStatusMap[reviewStatus] }
            }
        }
    }

    const loadTreeHoleDetail = async () => {
        if (id.value) {
            await loadDetail(CACHE_KEYS.TREE_HOLE_BULLET_DATA, id.value, TREEHOLE_PATH, DATA_KEY)
        }
    }

    return {
        detail,
        id,
        hasPermission,
        StatusColor,
        APPROVED,
        REJECTED,
        getAuditStatusColor,
        handleAudit,
        loadTreeHoleDetail
    }
}
