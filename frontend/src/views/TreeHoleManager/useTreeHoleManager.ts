import { ref, reactive, computed } from 'vue'
import { useRoute } from 'vue-router'
import type { TreeHoleComment } from '@/types/api'
import { useListManagement } from '@/composables/useListManagement'
import { useDataFetching } from '@/composables/useDataFetching'
import { useCounterStore } from '@/stores/counter'
import { CACHE_KEYS, auditStatusMap, auditStatusValueToKey } from '@/constants/cacheKeys'
import type { SelectProps } from 'ant-design-vue'
import { useModal } from '@/composables/useModal'
import { useEditModal } from '@/composables/useEditModal'
import { formatListData, mapField, filterNullFields } from '@/utils/dataHelpers'

/**
 * 树洞管理组合式函数
 * @returns 树洞管理相关的状态和方法
 */
export function useTreeHoleManager() {
    const TREEHOLE_PATH = '/treehole'
    const LIST_KEY = 'list'
    const TREEHOLE_FILTER_PATH = '/treehole/filter'

    const store = useCounterStore()
    const toggle = computed(() => store.toggle)

    const { data: treeHoleData, page, fetchData, searchData, refreshData: refreshDataFromFetching, paginationInfo } = useDataFetching<TreeHoleComment>(CACHE_KEYS.TREE_HOLE_BULLET_DATA, TREEHOLE_PATH)
    const { state, hasSelected, tableLoading, start, onSelectChange, onDelete, handReset,
        refreshData, handSearch: handSearchBase } = useListManagement<TreeHoleComment>(
            treeHoleData,
            LIST_KEY,
            TREEHOLE_PATH,
            {
                page,
                transform: (data) => mapField(data, 'reviewStatus', auditStatusMap),
                refreshDataFn: refreshDataFromFetching
            }
        )

    const filters = ref<Record<string, any>>({
        username: null,
        treeHolePost: null,
        auditstatus: null
    })

    const options = ref<SelectProps['options']>([
        { value: 'PENDING', label: '已通过' },
        { value: 'APPROVED', label: '待审核' },
        { value: 'REJECTED', label: '未通过' }
    ])

    const columns = [
        { title: '编号', dataIndex: 'id', align: 'center' },
        { title: '头像', dataIndex: 'avatar', align: 'center' },
        { title: '昵称', dataIndex: 'username', align: 'center' },
        { title: '审核状态', dataIndex: 'reviewStatus', align: 'center' },
        { title: '树洞内容', dataIndex: 'content', align: 'center' },
        { title: '发布时间', dataIndex: 'createTime', align: 'center' },
        { title: '操作', dataIndex: 'operation', align: 'center' },
    ]

    const formControls = [
        { label: '昵称', placeholder: '输入昵称', attr: 'username', type: 'input' as const },
        { label: '树洞内容', placeholder: '输入树洞内容', attr: 'content', type: 'input' as const },
        { label: '审核状态', placeholder: '选择审核状态', attr: 'reviewStatus', options: options.value, type: 'select' as const }
    ]

    const loadAndUpdateTreeHoleData = async () => {
        const paginatedData = await fetchData()
        if (paginatedData[LIST_KEY]) {
            treeHoleData.value = formatListData(
                mapField(paginatedData[LIST_KEY], 'reviewStatus', auditStatusMap),
                Number(page.value)
            )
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

        await handSearchBase(filteredFilters, searchData, TREEHOLE_FILTER_PATH, LIST_KEY)
    }

    const refreshTreeHole = () => {
        refreshData()
    }

    const { modalOpen, handleModalOpen, openModalAndLoadData } = useModal()
    const { editData, fetchAndSetEditData } = useEditModal()

    // const openEditModalAndLoadData = async (id?: string) => {
    //     await openModalAndLoadData(
    //         (idToLoad) => fetchAndSetEditData(fetchEditData, idToLoad, TREEHOLE_PATH),
    //         () => id ?? state.selectedRowKeys[0]
    //     )
    // }

    const getStatusClass = (status: string) => {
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
        treeHoleData,
        state,
        hasSelected,
        toggle,
        filters,
        options,
        columns,
        formControls,
        modalOpen,
        editData,
        tableLoading,
        getStatusClass,
        start,
        onSelectChange,
        onDelete,
        handReset,
        handSearch,
        refreshTreeHole,
        loadAndUpdateTreeHoleData,
        handleModalOpen,
        paginationInfo,
        // openEditModalAndLoadData,
    }
}
