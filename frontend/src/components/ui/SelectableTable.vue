<template>
    <div class="table-container">
        <a-spin :spinning="loading" class="Aspin" />
        <a-table :row-selection="rowSelection" :columns="columns" :data-source="data" class="Atable" :loading="loading"
            :rowKey="getRowKey" :scroll="{ x: 'max-content' }" childrenColumnName="children"
            :pagination="paginationConfig">
            <template v-for="(_, slotName) in $slots" #[slotName]="slotProps">
                <slot :name="slotName" v-bind="slotProps"></slot>
            </template>
        </a-table>
    </div>
</template>

<script lang="ts" setup>
    interface TableRowData {
        title: string;
        dataIndex: string;
        align: string;
    }

    interface DataItem {
        _id?: string
        user_id?: string
        [key: string]: any  // 如果有其他属性
    }

    interface PaginationInfo {
        page: number
        size: number
        total: number
    }

    import type { PropType } from 'vue'
    import { computed } from 'vue'

    const emit = defineEmits(['onSelectChange', 'onPageChange'])
    const getRowKey = (record: DataItem) => record._id || record.user_id
    const props = defineProps({
        loading: {
            type: Boolean,
            required: true
        },
        selectedRowKeys: {
            type: Array as PropType<string[]>,
            required: true
        },
        columns: {
            type: Array as PropType<TableRowData[]>,
            required: true
        },
        data: {
            type: Array,
            required: true
        },
        // pagination: {
        //     type: Object as PropType<PaginationConfig>,
        //     required: true
        // },
        // 是否启用级联选择（树形数据）
        checkStrictly: {
            type: Boolean,
            default: false
        },
        // 分页信息
        pagination: {
            type: Object as PropType<PaginationInfo>,
            default: () => ({ page: 1, size: 10, total: 0 })
        }
    })

    const handlePageChange = (page: number, pageSize: number) => {
        emit('onPageChange', page, pageSize)
    }

    // 计算分页配置
    const paginationConfig = computed(() => {
        const { page, size, total } = props.pagination
        const totalPages = size > 0 ? Math.ceil(total / size) : 0
        return {
            current: page,
            pageSize: size,
            total,
            showQuickJumper: true,
            showTotal: () => `共 ${total} 条数据，第 ${page}/${totalPages} 页`,
            onChange: handlePageChange,
        }
    })

    const handleSelectChange = (selectedRowKeys: string[]) => {
        emit('onSelectChange', selectedRowKeys)
    }

    // 配置行选择
    const rowSelection = computed(() => ({
        selectedRowKeys: props.selectedRowKeys,
        onChange: handleSelectChange,
        checkStrictly: props.checkStrictly
    }))
</script>

<style lang="less" scoped>
    .table-container {
        width: 100%;
        position: relative;
        // overflow-x: auto;
    }

    .Aspin {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        z-index: 10;
    }

    .Atable {
        margin: 0 15px 0 15px;
        min-width: 100%;
    }

</style>