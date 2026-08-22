import { ref, computed } from "vue";
import { useListManagement } from '@/composables/useListManagement'
import { useDataFetching } from "@/composables/useDataFetching";
import { useExport, type ExportColumn } from '@/composables/useExport'
import { get } from '@/services/apiUtils'
import { CACHE_KEYS, tagCategoryStatusMap, tagCategoryStatusValueToKey } from '@/constants/cacheKeys'
import { useUIStore } from '@/stores/ui'
import type { TagsCategorysList } from '@/types/api'
import { useView } from "@/composables/useView";
import { useModal } from '@/composables/useModal'
import { useEditModal } from '@/composables/useEditModal'
import type { SelectProps } from "ant-design-vue";
import { formatListData, mapField, filterNullFields } from '@/utils/dataHelpers'

import { usePermission } from '@/composables/usePermission'

export function useCategoryManagement() {
    const { hasPermission } = usePermission()
    const CATEGORYS_PATH = '/categories'
    const CATEGORYS_FILTER_PATH = '/categories/filter'
    const DATA_KEY = 'detail'
    const LIST_KEY = 'list'

    const columns = [
        { title: '编号', dataIndex: 'id', align: 'center' },
        { title: '分类名', dataIndex: 'name', align: 'center' },
        { title: '分类描述', dataIndex: 'desc', align: 'center' },
        { title: '分类图标', dataIndex: 'icon', align: 'center' },
        { title: '是否通过', dataIndex: 'status', align: 'center' },
        { title: '创建时间', dataIndex: 'createTime', align: 'center' },
        { title: '操作', dataIndex: 'operation', align: 'center' },
    ]

    // 导出列配置（操作列不适合导出）
    const exportColumns: ExportColumn[] = [
        { title: '编号', dataIndex: 'id' },
        { title: '分类名', dataIndex: 'name' },
        { title: '分类描述', dataIndex: 'desc' },
        { title: '分类图标', dataIndex: 'icon' },
        { title: '是否通过', dataIndex: 'status' },
        { title: '创建时间', dataIndex: 'createTime' },
    ]

    const options = ref<SelectProps['options']>([
        { value: 'ACTIVE', label: '是' },
        { value: 'INACTIVE', label: '否' },
    ])

    const categoryOptions = ref<SelectProps['options']>([
        { value: '二次元脑洞', label: '二次元脑洞' },
        { value: '暖途拾光', label: '暖途拾光' },
        { value: '半生浅悟', label: '半生浅悟' },
        { value: '其他', label: '其他' },
    ])

    const formControls = [
        { label: '分类名', placeholder: '输入分类名', attr: 'name', type: 'input' as const },
        { label: '分类描述', placeholder: '输入分类描述', attr: 'desc', type: 'input' as const },
        { label: '分类图标', placeholder: '输入分类图标', attr: 'icon', type: 'input' as const },
        { label: '分类路径', placeholder: '输入分类路径', attr: 'path', type: 'input' as const },
        { label: '是否通过', attr: 'status', type: 'switch' as const, checkedChildren: '是', unCheckedChildren: '否' },
    ]

    const uiStore = useUIStore()
    const toggle = computed(() => uiStore.toggle)

    const { data: categoryList, page, fetchData, searchData, refreshData: refreshDataFromFetching, paginationInfo } = useDataFetching<TagsCategorysList>(CACHE_KEYS.TAGS_LIST, CATEGORYS_PATH)

    // 包装 reverseTransform，确保返回对象而不是数组（用于搜索 filters）
    const reverseTransformWithObjectSupport = (data: any) => {
        const result = mapField(data, 'status', tagCategoryStatusValueToKey)
        // 如果原始数据是对象（不是数组），返回第一个元素
        return Array.isArray(data) ? result : result[0]
    }

    const { state, hasSelected, tableLoading, start, onSelectChange, onDelete, handSwitch, handleChange, add, updateWithSelected, fetchEditData,
        handReset, refreshData, handSearch: handSearchBase } = useListManagement<TagsCategorysList>(
            categoryList,
            LIST_KEY,
            CATEGORYS_PATH,
            {
                page,
                transform: (data) => mapField(data, 'status', tagCategoryStatusMap),
                reverseTransform: reverseTransformWithObjectSupport,
                refreshDataFn: refreshDataFromFetching
            }
        )
    const { modalOpen, handleModalOpen, openModalAndLoadData } = useModal()
    const { editData, fetchAndSetEditData } = useEditModal()

    const filters = ref<Record<string, any>>({
        name: null,
        desc: null,
        status: null
    })

    const getCategoryList = async () => {
        const pageCategoryListData = await fetchData()
        if (pageCategoryListData[LIST_KEY]) {
            categoryList.value = formatListData(
                mapField(pageCategoryListData[LIST_KEY], 'status', tagCategoryStatusMap),
                Number(page.value)
            )
        }
    }

    // 获取全部数据（用于"导出全部"）
    const fetchAllData = async () => {
        const result = await get(CATEGORYS_PATH, { page: 1, size: 9999 })
        if (result.success && result.data?.data?.list) {
            return formatListData(
                mapField(result.data.data.list, 'status', tagCategoryStatusMap), 1
            )
        }
        return []
    }

    const {
        exportLoading, modalVisible, exportRange, checkedFields,
        exportableColumns, openExportModal, closeExportModal, doExport
    } = useExport(exportColumns, () => categoryList.value, fetchAllData)

    const {
        open,
        name,
        text,
        title,
        openView: handleView,
        setOpen: handleOpen
    } = useView({
        defaultTitle: '查看分类',
        getCurrentItem: () => {
            const selected = categoryList.value.find(item => item.id === state.selectedRowKeys[0])
            return selected ? { text: selected.desc, name: selected.name } : undefined
        }
    })

    const handleAdd = async (formData: Record<string, any>) => {
        const createStatus = await add(formData, CATEGORYS_PATH)
        if (createStatus) {
            // 新增成功后刷新列表
            await refreshData()
            // 关闭弹窗
            handleModalOpen(false)
        }
    }

    const openEditModalAndLoadData = async (id?: string) => {
        await openModalAndLoadData(
            (idToLoad) => fetchAndSetEditData(
                fetchEditData,
                idToLoad,
                CATEGORYS_PATH,
                DATA_KEY,
                (data) => mapField(data, 'status', tagCategoryStatusMap)
            ),
            () => id ?? state.selectedRowKeys[0]
        )
    }

    const updateForm = async (formData: Record<string, any>, id?: string) => {
        const isSuccess = await updateWithSelected(formData, CATEGORYS_PATH, id)
        if (isSuccess) {
            // 修改成功才关闭弹窗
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

        await handSearchBase(filteredFilters, searchData, CATEGORYS_FILTER_PATH, LIST_KEY)
    }

    const refreshCategorys = () => {
        refreshData()
    }

    return {
        filters,
        categoryList,
        state,
        hasSelected,
        hasPermission,
        tableLoading,
        toggle,
        columns,
        open,
        name,
        title,
        text,
        formControls,
        modalOpen,
        options,
        categoryOptions,
        editData,
        handReset,
        onSelectChange,
        handSearch,
        refreshCategorys,
        start,
        getCategoryList,
        onDelete,
        handleView,
        handleOpen,
        handSwitch,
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