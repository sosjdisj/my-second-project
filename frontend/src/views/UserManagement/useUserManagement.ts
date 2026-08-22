import { useDataFetching } from '@/composables/useDataFetching'
import { useListManagement } from '@/composables/useListManagement'
import { useExport, type ExportColumn } from '@/composables/useExport'
import { get } from '@/services/apiUtils'
import { ref, computed } from 'vue'
import { CACHE_KEYS, userStatusMap, userStatusValueToKey, userStatusTextMap } from '@/constants/cacheKeys'
import { useUIStore } from '@/stores/ui'
import type { UserList } from '@/types/api'
import type { SelectProps } from 'ant-design-vue'
import { useView } from "@/composables/useView"
import { useModal } from '@/composables/useModal'
import { useEditModal } from '@/composables/useEditModal'
import { formatListData, mapField, filterNullFields } from '@/utils/dataHelpers'

import { usePermission } from '@/composables/usePermission'

export function useUserManagement() {
    const { hasPermission } = usePermission()
    const USERMANAGEMENT_PATH = '/users'
    const USER_FILTER_PATH = '/users/filter'
    const LIST_KEY = 'list'
    const DATA_KEY = 'detail'

    const uiStore = useUIStore()
    const toggle = computed(() => uiStore.toggle)

    const { data: userDataList, page, fetchData, searchData, refreshData: refreshDataFromFetching, paginationInfo } = useDataFetching<UserList>(CACHE_KEYS.USER_MANAGEMENT, USERMANAGEMENT_PATH)

    // 包装 reverseTransform，确保返回对象而不是数组（用于搜索 filters）
    const reverseTransformWithObjectSupport = (data: any) => {
        const result = mapField(data, 'account_status', userStatusValueToKey)
        // 如果原始数据是对象（不是数组），返回第一个元素
        return Array.isArray(data) ? result : result[0]
    }

    const { state, hasSelected, tableLoading, start, onSelectChange, onDelete, handSwitch, handleChange,
        handReset, refreshData, handSearch: handSearchBase, add, updateWithSelected, fetchEditData
    } = useListManagement<UserList>(
        userDataList,
        LIST_KEY,
        USERMANAGEMENT_PATH,
        {
            page,
            transform: (data) => mapField(data, 'account_status', userStatusMap),
            reverseTransform: reverseTransformWithObjectSupport,
            refreshDataFn: refreshDataFromFetching
        }
    )

    const columns = [
        { title: '编号', dataIndex: 'id', align: 'center' },
        { title: '用户名', dataIndex: 'username', align: 'center' },
        { title: '用户头像', dataIndex: 'cover', align: 'center' },
        { title: '角色名', dataIndex: 'roleName', align: 'center' },
        { title: '个性签名', dataIndex: 'signature', align: 'center' },
        { title: '是否拉黑', dataIndex: 'account_status', align: 'center' },
        { title: '创建时间', dataIndex: 'publish_time', align: 'center' },
        { title: '操作', dataIndex: 'operation', align: 'center' },
    ]

    // 导出列配置（用户头像和操作列不适合导出）
    const exportColumns: ExportColumn[] = [
        { title: '编号', dataIndex: 'id' },
        { title: '用户名', dataIndex: 'username' },
        { title: '角色名', dataIndex: 'roleName' },
        { title: '个性签名', dataIndex: 'signature' },
        { title: '是否拉黑', dataIndex: 'account_status' },
        { title: '创建时间', dataIndex: 'publish_time' },
    ]

    // 获取全部数据（用于"导出全部"）
    const fetchAllData = async () => {
        const result = await get(USERMANAGEMENT_PATH, { page: 1, size: 9999 })
        if (result.success && result.data?.data?.list) {
            return formatListData(
                mapField(result.data.data.list, 'account_status', userStatusMap), 1
            )
        }
        return []
    }

    const {
        exportLoading, modalVisible, exportRange, checkedFields,
        exportableColumns, openExportModal, closeExportModal, doExport
    } = useExport(exportColumns, () => userDataList.value, fetchAllData)

    const options = ref<SelectProps['options']>([
        { value: 'ACTIVE', label: '正常' },
        { value: 'BANNED', label: '拉黑' }
    ])

    const roleOptions = ref<SelectProps['options']>([
        { value: '超级管理员', label: '超级管理员' },
        { value: '普通用户', label: '普通用户' },
    ]);


    const formControls = [
        { label: '用户名', placeholder: '输入用户名', attr: 'username', type: 'input' as const },
        { label: '角色名', placeholder: '选择角色名', attr: 'roleName', options: roleOptions.value, type: 'select' as const },
        { label: '个性签名', placeholder: '输入个性签名', attr: 'signature', type: 'input' as const },
        { label: '账号状态', placeholder: '选择账号状态', attr: 'account_status', options: options.value, type: 'select' as const }
    ]

    const filters = ref<Record<string, any>>({
        username: null,
        account_status: null,
        roleName: null,
    })

    const getUserList = async () => {
        const pageUserListData = await fetchData()
        if (pageUserListData[LIST_KEY]) {
            userDataList.value = formatListData(
                mapField(pageUserListData[LIST_KEY], 'account_status', userStatusMap),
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
        defaultTitle: '查看用户',
        getCurrentItem: () => {
            const selected = userDataList.value.find(item => item.id === state.selectedRowKeys[0])
            return selected ? { text: selected.signature, name: selected.username } : undefined
        }
    })

    const { modalOpen, handleModalOpen, openModalAndLoadData } = useModal()
    const { editData, fetchAndSetEditData } = useEditModal()

    const handleAdd = async (formData: Record<string, any>) => {
        const createStatus = await add(formData, USERMANAGEMENT_PATH)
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

        await handSearchBase(filteredFilters, searchData, USER_FILTER_PATH, LIST_KEY)
    }

    const refreshUser = () => {
        refreshData()
    }

    const handleUpdata = async (formData: Record<string, any>, id?: string) => {
        const isSuccess = await updateWithSelected(formData, USERMANAGEMENT_PATH, id)
        if (isSuccess) {
            handleModalOpen(false)
        }
    }

    const openEditModalAndLoadData = async (id?: string) => {
        await openModalAndLoadData(
            (idToLoad) => fetchAndSetEditData(
                fetchEditData,
                idToLoad,
                USERMANAGEMENT_PATH,
                DATA_KEY,
                (data) => mapField(data, 'account_status', userStatusTextMap),
            ),
            () => id ?? state.selectedRowKeys[0]
        )
        console.log(editData.value)
    }

    // const getStatusClass = (status: string) => {
    //     switch (status) {
    //         case '启用':
    //             return 'status-active'
    //         case '禁用':
    //             return 'status-disabled'
    //         default:
    //             return ''
    //     }
    // }

    return {
        filters,
        userDataList,
        hasSelected,
        hasPermission,
        tableLoading,
        toggle,
        state,
        options,
        open,
        name,
        title,
        text,
        columns,
        modalOpen,
        editData,
        formControls,
        onDelete,
        handSwitch,
        start,
        handSearch,
        handReset,
        handSearchBase,
        getUserList,
        refreshUser,
        handleView,
        handleOpen,
        onSelectChange,
        // getStatusClass,
        openEditModalAndLoadData,
        handleModalOpen,
        handleAdd,
        handleUpdata,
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