import type { SelectProps } from 'ant-design-vue'
import { auditStatusMap } from '@/constants/cacheKeys'

// 审核状态 → 标签颜色（键为 auditStatusMap 的中文值）
const auditStatusColorMap: Record<string, string> = {
    [auditStatusMap.PENDING]: 'orange',
    [auditStatusMap.APPROVED]: 'green',
    [auditStatusMap.REJECTED]: 'red'
}

/** 根据中文审核状态返回对应的标签颜色 */
export const getAuditStatusColor = (status?: string): string => {
    if (!status) return ''
    return auditStatusColorMap[status] ?? ''
}

/** 审核状态下拉选项，从 auditStatusMap 派生，保证单一数据源 */
export const auditStatusOptions: SelectProps['options'] = Object.entries(auditStatusMap).map(
    ([value, label]) => ({ value, label })
)
