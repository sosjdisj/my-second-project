<template>
    <a-button v-if="showAdd" type="primary" @click="onAdd">
        <PlusOutlined />
        {{ addText }}
    </a-button>
    <a-button v-if="showDelete" type="dashed" danger :disabled="!canDelete" :loading="deleteLoading" @click="onDelete">
        {{ deleteText }}
    </a-button>
    <a-button v-if="showEdit" :disabled="!canEdit" class="success-btn" @click="onEdit">
        <FormOutlined />
        {{ editText }}
    </a-button>
    <a-button :disabled="!canView" class="view-btn" @click="onView">
        <EyeOutlined />
        {{ viewText }}
    </a-button>
</template>

<script lang="ts" setup>
    import { PlusOutlined, FormOutlined, EyeOutlined } from '@ant-design/icons-vue'

    interface Props {
        addText?: string
        deleteText?: string
        editText?: string
        viewText?: string
        canDelete?: boolean
        canEdit?: boolean
        canView?: boolean
        deleteLoading?: boolean
        showAdd?: boolean
        showDelete?: boolean
        showEdit?: boolean
    }

    const props = withDefaults(defineProps<Props>(), {
        addText: '添加',
        deleteText: '删除',
        editText: '修改',
        viewText: '查看',
        canDelete: false,
        canEdit: false,
        canView: false,
        deleteLoading: false,
        showAdd: true,
        showDelete: true,
        showEdit: true
    })

    const emit = defineEmits<{
        add: []
        delete: []
        edit: []
        view: []
    }>()

    const onAdd = () => emit('add')
    const onDelete = () => emit('delete')
    const onEdit = () => emit('edit')
    const onView = () => emit('view')
</script>

<style lang="less" scoped>
    .success-btn {
        background-color: #00b96b;
        border: 1px solid #00b96b;
        color: #fff;
        padding: 4px 15px;
        border-radius: 4px;

        &:hover {
            background-color: #00a85e;
            border-color: #00a85e;
            color: #fff;
        }

        &:disabled {
            background-color: #f5f5f5;
            border-color: #d9d9d9;
            color: rgba(0, 0, 0, 0.25);
        }
    }

    .view-btn {
        background-color: #1890ff;
        border: 1px solid #1890ff;
        color: #fff;
        padding: 4px 15px;
        border-radius: 4px;

        &:hover {
            background-color: #40a9ff;
            border-color: #40a9ff;
            color: #fff;
        }

        &:disabled {
            background-color: #f5f5f5;
            border-color: #d9d9d9;
            color: rgba(0, 0, 0, 0.25);
        }
    }
</style>
