import { ref, computed } from "vue"
import { useListManagement } from '@/composables/useListManagement'
import { useDataFetching } from '@/composables/useDataFetching'
import { useExport, type ExportColumn } from '@/composables/useExport'
import { get } from '@/services/apiUtils'
import type { PermissonList } from '@/types/api'
import { CACHE_KEYS, menuStatusMap, menuStatusValueToKey } from '@/constants/cacheKeys'
import { useUIStore } from '@/stores/ui'
import { useView } from "@/composables/useView"
import type { SelectProps } from "ant-design-vue"
import { useModal } from '@/composables/useModal'
import { useEditModal } from '@/composables/useEditModal'
import { formatListData, mapField, filterNullFields } from '@/utils/dataHelpers'
import { usePermission } from '@/composables/usePermission'

export function usePermissionManager() {
    const PERMISSION_PATH = '/permission'
    const PERMISSION_FILTER_PATH = '/permission/filter'
    const DATA_KEY = 'detail'
    const LIST_KEY = 'list'

    const uiStore = useUIStore()
    const toggle = computed(() => uiStore.toggle)

    // 按钮级权限：权限码命名遵循后端 routes/permission.ts 中 verifyPermission 的 '模块:操作' 规范
    const { hasPermission } = usePermission()

    const { data: permissonList, page, fetchData, searchData, refreshData: refreshDataFromFetching, paginationInfo
    } = useDataFetching<PermissonList>(CACHE_KEYS.PERMISSION_LIST, PERMISSION_PATH)

    // 包装 reverseTransform，确保返回对象而不是数组（用于搜索 filters）
    const reverseTransformWithObjectSupport = (data: any) => {
        const result = mapField(data, 'permissionStatus', menuStatusValueToKey)
        // 如果原始数据是对象（不是数组），返回第一个元素
        return Array.isArray(data) ? result : result[0]
    }

    const { state, hasSelected, tableLoading, start, onSelectChange, onDelete, handSwitch,
        handReset, refreshData, handSearch: handSearchBase, add, fetchEditData, updateWithSelected } =
        useListManagement<PermissonList>(
            permissonList,
            LIST_KEY,
            PERMISSION_PATH,
            {
                page,
                transform: (data) => mapField(data, 'permissionStatus', menuStatusMap),
                reverseTransform: reverseTransformWithObjectSupport,
                refreshDataFn: refreshDataFromFetching
            }
        )

    const columns = [
        { title: '编号', dataIndex: 'id', align: 'center' },
        { title: '权限名', dataIndex: 'permissionName', align: 'center' },
        { title: '权限编码', dataIndex: 'permissionCode', align: 'center' },
        { title: '所属模块', dataIndex: 'moduleName', align: 'center' },
        { title: '权限状态', dataIndex: 'permissionStatus', align: 'center' },
        { title: '创建时间', dataIndex: 'createTime', align: 'center' },
        { title: '修改时间', dataIndex: 'updateTime', align: 'center' },
        { title: '操作', dataIndex: 'operation', align: 'center' },
    ]

    // 导出列配置（操作列不适合导出）
    const exportColumns: ExportColumn[] = [
        { title: '编号', dataIndex: 'id' },
        { title: '权限名', dataIndex: 'permissionName' },
        { title: '权限编码', dataIndex: 'permissionCode' },
        { title: '所属模块', dataIndex: 'moduleName' },
        { title: '权限状态', dataIndex: 'permissionStatus' },
        { title: '创建时间', dataIndex: 'createTime' },
        { title: '修改时间', dataIndex: 'updateTime' },
    ]

    // 获取全部数据（用于"导出全部"）
    const fetchAllData = async () => {
        const result = await get(PERMISSION_PATH, { page: 1, size: 9999 })
        if (result.success && result.data?.data?.list) {
            return formatListData(
                mapField(result.data.data.list, 'permissionStatus', menuStatusMap), 1
            )
        }
        return []
    }

    const {
        exportLoading, modalVisible, exportRange, checkedFields,
        exportableColumns, openExportModal, closeExportModal, doExport
    } = useExport(exportColumns, () => permissonList.value, fetchAllData)

    const options = ref<SelectProps['options']>([
        { value: '启用', label: '启用' },
        { value: '禁用', label: '禁用' },
    ])

    const formControls = [
        { label: '权限名', placeholder: '输入权限名', attr: 'permissionName', type: 'input' as const },
        { label: '权限编码', placeholder: '输入权限编码', attr: 'permissionCode', type: 'input' as const },
        { label: '所属模块', placeholder: '输入所属模块', attr: 'moduleName', type: 'input' as const },
        { label: '权限状态', placeholder: '选择权限状态', attr: 'permissionStatus', options: options.value, type: 'select' as const },
    ]

    const filters = ref<Record<string, any>>({
        permissionName: null,
        permissionCode: null,
        moduleName: null,
        permissionStatus: null
    })

    const getPermissonList = async () => {
        const pagePermissonListData = await fetchData()
        if (pagePermissonListData[LIST_KEY]) {
            permissonList.value = formatListData(
                mapField(pagePermissonListData[LIST_KEY], 'permissionStatus', menuStatusMap),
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
        defaultTitle: '查看权限',
        getCurrentItem: () => {
            const selected = permissonList.value.find(item => item._id === state.selectedRowKeys[0])
            return selected ? { text: '', name: selected.permissionName } : undefined
        }
    })

    const { modalOpen, handleModalOpen, openModalAndLoadData } = useModal()
    const { editData, fetchAndSetEditData } = useEditModal()

    const handleAdd = async (formData: Record<string, any>) => {
        const createStatus = await add(formData, PERMISSION_PATH)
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

        await handSearchBase(filteredFilters, searchData, PERMISSION_FILTER_PATH, LIST_KEY)
    }

    const refreshPermisson = () => {
        refreshData()
    }

    const openEditModalAndLoadData = async (id?: string) => {
        await openModalAndLoadData(
            (idToLoad) => fetchAndSetEditData(
                fetchEditData,
                idToLoad,
                PERMISSION_PATH,
                DATA_KEY,
                (data) => mapField(data, 'permissionStatus', menuStatusMap)
            ),
            () => id ?? state.selectedRowKeys[0]
        )
        console.log(editData.value)
    }

    const updateForm = async (formData: Record<string, any>, id?: string) => {
        const isSuccess = await updateWithSelected(formData, PERMISSION_PATH, id)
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
        permissonList,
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
        options,
        formControls,
        modalOpen,
        editData,
        start,
        handleView,
        handleOpen,
        handSearch,
        refreshPermisson,
        onSelectChange,
        onDelete,
        handReset,
        getPermissonList,
        getStatusClass,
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