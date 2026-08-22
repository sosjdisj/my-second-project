import { ref, computed } from "vue"
import { useListManagement } from '@/composables/useListManagement'
import { useDataFetching } from '@/composables/useDataFetching'
import { get } from '@/services/apiUtils'
import type { MenuList } from '@/types/api'
import { CACHE_KEYS, menuStatusMap, menuStatusValueToKey } from '@/constants/cacheKeys'
import { useUIStore } from '@/stores/ui'
import { useView } from "@/composables/useView"
import type { SelectProps } from "ant-design-vue"
import { useModal } from '@/composables/useModal'
import { useEditModal } from '@/composables/useEditModal'
import { formatListData, mapField, filterNullFields } from '@/utils/dataHelpers'

import { usePermission } from '@/composables/usePermission'

export function useMenuManage() {
    const { hasPermission } = usePermission()
    const MENU_PATH = '/menu'
    const MENU_FILTER_PATH = '/menu/filter'
    const LIST_KEY = 'list'
    const DATA_KEY = 'detail'

    const uiStore = useUIStore()
    const toggle = computed(() => uiStore.toggle)

    const { data: menuList, page, fetchData, searchData, refreshData: refreshDataFromFetching, paginationInfo
    } = useDataFetching<MenuList>(CACHE_KEYS.MENU_MANAGE_LIST, MENU_PATH)

    // 包装 reverseTransform，确保返回对象而不是数组（用于搜索 filters）
    const reverseTransformWithObjectSupport = (data: any) => {
        const result = mapField(data, 'menuStatus', menuStatusValueToKey)
        // 如果原始数据是对象（不是数组），返回第一个元素
        return Array.isArray(data) ? result : result[0]
    }

    const { state, hasSelected, tableLoading, start, onSelectChange, onDelete, handSwitch,
        handReset, refreshData, handSearch: handSearchBase, add, fetchEditData, updateWithSelected } =
        useListManagement<MenuList>(
            menuList,
            LIST_KEY,
            MENU_PATH,
            {
                page,
                transform: (data) => mapField(data, 'menuStatus', menuStatusMap),
                reverseTransform: reverseTransformWithObjectSupport,
                refreshDataFn: refreshDataFromFetching
            }
        )

    const columns = [
        { title: '编号', dataIndex: 'id', align: 'center' },
        { title: '菜单名', dataIndex: 'menuName', align: 'center' },
        { title: '菜单描述', dataIndex: 'menuDesc', align: 'center' },
        { title: '路由路径', dataIndex: 'routePath', align: 'center' },
        { title: '组件路径', dataIndex: 'componentPath', align: 'center' },
        { title: '菜单状态', dataIndex: 'menuStatus', align: 'center' },
        { title: '是否隐藏', dataIndex: 'hidden', align: 'center' },
        { title: '创建时间', dataIndex: 'createTime', align: 'center' },
        { title: '修改时间', dataIndex: 'updateTime', align: 'center' },
        { title: '操作', dataIndex: 'operation', align: 'center' },
    ]

    const options1 = ref<SelectProps['options']>([
        { value: '启用', label: '启用' },
        { value: '禁用', label: '禁用' },
    ])
    const options2 = ref<SelectProps['options']>([
        { value: '是', label: '是' },
        { value: '否', label: '否' },
    ])

    // 父级菜单下拉选项：首项为"无（作为一级菜单）"，其余为全部一级菜单
    const parentMenuOptions = ref<SelectProps['options']>([
        { value: '', label: '无（作为一级菜单）' }
    ])

    const loadParentMenuOptions = async () => {
        // 取满一页（后端 PageQuerySchema 的 size 上限为 15），菜单数量少可覆盖全部一级菜单
        const result = await get(MENU_PATH, { page: 1, size: 15 })
        const list = result?.data?.data?.list ?? []
        parentMenuOptions.value = [
            { value: '', label: '无（作为一级菜单）' },
            ...list.map((m: any) => ({ value: m._id, label: m.menuName }))
        ]
    }

    const formControls = computed(() => [
        { label: '父级菜单', placeholder: '不选则创建一级菜单', attr: 'parentId', type: 'select' as const, options: parentMenuOptions.value, optional: true, onlyAdd: true },
        { label: '菜单名', placeholder: '输入菜单名', attr: 'menuName', type: 'input' as const },
        { label: '菜单描述', placeholder: '输入菜单描述', attr: 'menuDesc', type: 'input' as const },
        { label: '路由路径', placeholder: '输入路由路径', attr: 'routePath', type: 'input' as const },
        { label: '组件路径', placeholder: '输入组件路径', attr: 'componentPath', type: 'input' as const },
        { label: '菜单状态', placeholder: '选择菜单状态', attr: 'menuStatus', options: options1.value, type: 'select' as const },
        { label: '是否隐藏', placeholder: '选择是否隐藏', attr: 'hidden', type: 'switch' as const, checkedChildren: '是', unCheckedChildren: '否' }
    ])

    const filters = ref<Record<string, any>>({
        menuName: null,
        menuDesc: null,
        routePath: null,
        componentPath: null,
        menuStatus: null,
        hidden: null
    })

    const getMenuList = async () => {
        const pageMenuListData = await fetchData()
        if (pageMenuListData[LIST_KEY]) {
            menuList.value = formatListData(
                mapField(pageMenuListData[LIST_KEY], 'menuStatus', menuStatusMap),
                Number(page.value)
            )
        }
        await loadParentMenuOptions()
    }

    const {
        open,
        name,
        text,
        title,
        openView: handleView,
        setOpen: handleOpen
    } = useView({
        defaultTitle: '查看菜单',
        getCurrentItem: () => {
            const selected = menuList.value.find(item => item._id === state.selectedRowKeys[0])
            return selected ? { text: selected.menuDesc, name: selected.menuName } : undefined
        }
    })

    const { modalOpen, handleModalOpen, openModalAndLoadData } = useModal()
    const { editData, fetchAndSetEditData } = useEditModal()

    const handleAdd = async (formData: Record<string, any>) => {
        const createStatus = await add(formData, MENU_PATH)
        if (createStatus) {
            await refreshData()
            await loadParentMenuOptions()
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

        await handSearchBase(filteredFilters, searchData, MENU_FILTER_PATH, LIST_KEY)
    }

    const refreshMenu = async () => {
        await refreshData()
        await loadParentMenuOptions()
    }

    const openEditModalAndLoadData = async (id?: string) => {
        await openModalAndLoadData(
            (idToLoad) => fetchAndSetEditData(
                fetchEditData,
                idToLoad,
                MENU_PATH,
                DATA_KEY,
                (data) => mapField(data, 'menuStatus', menuStatusMap)
            ),
            () => id ?? state.selectedRowKeys[0]
        )
    }

    const updateForm = async (formData: Record<string, any>, id?: string) => {
        const isSuccess = await updateWithSelected(formData, MENU_PATH, id)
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
        menuList,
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
        options1,
        options2,
        formControls,
        modalOpen,
        editData,
        start,
        handleView,
        handleOpen,
        handSearch,
        refreshMenu,
        onSelectChange,
        onDelete,
        handReset,
        getMenuList,
        getStatusClass,
        handSwitch,
        handleModalOpen,
        handleAdd,
        updateForm,
        openEditModalAndLoadData,
        paginationInfo
    }
}