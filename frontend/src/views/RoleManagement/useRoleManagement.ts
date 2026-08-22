import { ref, computed } from "vue"
import { useListManagement } from '@/composables/useListManagement'
import { useDataFetching } from '@/composables/useDataFetching'
import { useExport, type ExportColumn } from '@/composables/useExport'
import { get } from '@/services/apiUtils'
import type { RoleList } from '@/types/api'
import { CACHE_KEYS, menuStatusMap, menuStatusValueToKey } from '@/constants/cacheKeys'
import { useUIStore } from '@/stores/ui'
import { useView } from "@/composables/useView"
import type { SelectProps } from "ant-design-vue"
import { useModal } from '@/composables/useModal'
import { useEditModal } from '@/composables/useEditModal'
import { formatListData, mapField, filterNullFields } from '@/utils/dataHelpers'

import { usePermission } from '@/composables/usePermission'

export function useRoleManagement() {
    const { hasPermission } = usePermission()
    const ROLE_PATH = '/role'
    const ROLE_FILTER_PATH = '/role/filter'
    const DATA_KEY = 'detail'
    const LIST_KEY = 'list'

    const uiStore = useUIStore()
    const toggle = computed(() => uiStore.toggle)

    const { data: roleList, page, fetchData, searchData, refreshData: refreshDataFromFetching, paginationInfo
    } = useDataFetching<RoleList>(CACHE_KEYS.ROLE_LIST, ROLE_PATH)

    // 包装 reverseTransform，确保返回对象而不是数组（用于搜索 filters）
    const reverseTransformWithObjectSupport = (data: any) => {
        const result = mapField(data, 'roleStatus', menuStatusValueToKey)
        // 如果原始数据是对象（不是数组），返回第一个元素
        return Array.isArray(data) ? result : result[0]
    }

    const { state, hasSelected, tableLoading, start, onSelectChange, onDelete, handSwitch,
        handleChange, handReset, refreshData, handSearch: handSearchBase, add, fetchEditData, updateWithSelected } =
        useListManagement<RoleList>(
            roleList,
            LIST_KEY,
            ROLE_PATH,
            {
                page,
                transform: (data) => mapField(data, 'roleStatus', menuStatusMap),
                reverseTransform: reverseTransformWithObjectSupport,
                refreshDataFn: refreshDataFromFetching
            }
        )

    const columns = [
        { title: '编号', dataIndex: 'id', align: 'center' },
        { title: '角色名', dataIndex: 'roleName', align: 'center' },
        { title: '角色编码', dataIndex: 'roleCode', align: 'center' },
        { title: '角色描述', dataIndex: 'roleDesc', align: 'center' },
        { title: '角色状态', dataIndex: 'roleStatus', align: 'center' },
        { title: '创建时间', dataIndex: 'createTime', align: 'center' },
        { title: '修改时间', dataIndex: 'updateTime', align: 'center' },
        { title: '操作', dataIndex: 'operation', align: 'center' },
    ]

    // 导出列配置（操作列不适合导出）
    const exportColumns: ExportColumn[] = [
        { title: '编号', dataIndex: 'id' },
        { title: '角色名', dataIndex: 'roleName' },
        { title: '角色编码', dataIndex: 'roleCode' },
        { title: '角色描述', dataIndex: 'roleDesc' },
        { title: '角色状态', dataIndex: 'roleStatus' },
        { title: '创建时间', dataIndex: 'createTime' },
        { title: '修改时间', dataIndex: 'updateTime' },
    ]

    // 获取全部数据（用于"导出全部"）
    const fetchAllData = async () => {
        const result = await get(ROLE_PATH, { page: 1, size: 9999 })
        if (result.success && result.data?.data?.list) {
            return formatListData(
                mapField(result.data.data.list, 'roleStatus', menuStatusMap), 1
            )
        }
        return []
    }

    const {
        exportLoading, modalVisible, exportRange, checkedFields,
        exportableColumns, openExportModal, closeExportModal, doExport
    } = useExport(exportColumns, () => roleList.value, fetchAllData)

    const options = ref<SelectProps['options']>([
        { value: '启用', label: '启用' },
        { value: '禁用', label: '禁用' },
    ])

    const formControls = [
        { label: '角色名', placeholder: '输入角色名', attr: 'roleName', type: 'input' as const },
        { label: '角色编码', placeholder: '输入角色编码', attr: 'roleCode', type: 'input' as const },
        { label: '角色描述', placeholder: '输入角色描述', attr: 'roleDesc', type: 'input' as const },
        { label: '角色状态', placeholder: '选择角色状态', attr: 'roleStatus', options: options.value, type: 'select' as const }
    ]

    const filters = ref<Record<string, any>>({
        roleName: null,
        roleCode: null,
        roleStatus: null,
        roleDesc: null
    })

    const getRoleList = async () => {
        const pageRoleListData = await fetchData()
        if (pageRoleListData[LIST_KEY]) {
            roleList.value = formatListData(
                mapField(pageRoleListData[LIST_KEY], 'roleStatus', menuStatusMap),
                Number(page.value)
            )
        }
    }

    const {
        open,
        name,
        text,
        title,
        openView: handleView,
        setOpen: handleOpen
    } = useView({
        defaultTitle: '查看角色',
        getCurrentItem: () => {
            const selected = roleList.value.find(item => item.id === state.selectedRowKeys[0])
            return selected ? { text: selected.roleDesc, name: selected.roleName } : undefined
        }
    })

    const { modalOpen, handleModalOpen, openModalAndLoadData } = useModal()
    const { editData, fetchAndSetEditData } = useEditModal()

    const handleAdd = async (formData: Record<string, any>) => {
        const createStatus = await add(formData, ROLE_PATH)
        if (createStatus) {
            await refreshData()
            handleModalOpen(false)
        }
    }

    const handSearch = async () => {
        // 过滤掉空值字段
        const filteredFilters = filterNullFields(filters.value)

        // 如果没有有效筛选条件，调用刷新数据方法
        if (Object.keys(filteredFilters).length === 0) {
            await refreshData()
            return
        }

        await handSearchBase(filteredFilters, searchData, ROLE_FILTER_PATH, LIST_KEY)
    }

    const refreshRole = () => {
        refreshData()
    }

    const openEditModalAndLoadData = async (id?: string) => {
        await openModalAndLoadData(
            (idToLoad) => fetchAndSetEditData(
                fetchEditData,
                idToLoad,
                ROLE_PATH,
                DATA_KEY,
                (data) => mapField(data, 'roleStatus', menuStatusMap)
            ),
            () => id ?? state.selectedRowKeys[0]
        )
    }

    const updateForm = async (formData: Record<string, any>, id?: string) => {
        const isSuccess = await updateWithSelected(formData, ROLE_PATH, id)
        if (isSuccess) {
            handleModalOpen(false)
        }
    }

    const getStatusClass = (status: string) => {
        switch (status) {
            case '启用':
                return 'status-active'
            case '禁用':
                return 'status-disabled'
            default:
                return ''
        }
    }

    return {
        filters,
        roleList,
        options,
        toggle,
        tableLoading,
        open,
        name,
        text,
        title,
        state,
        hasSelected,
        hasPermission,
        columns,
        formControls,
        modalOpen,
        editData,
        onDelete,
        onSelectChange,
        start,
        handSearch,
        handReset,
        refreshRole,
        handleView,
        handleOpen,
        getStatusClass,
        getRoleList,
        handleModalOpen,
        handleAdd,
        updateForm,
        openEditModalAndLoadData,
        paginationInfo,
        // 导出相关
        exportLoading,
        modalVisible,
        exportRange,
        checkedFields,
        exportableColumns,
        openExportModal,
        closeExportModal,
        doExport
    }
}