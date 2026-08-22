<template>
    <div class="action-buttons">
        <a v-if="showView" @click="onView" class="action-link">
            <EyeOutlined style="margin-right: 5px;" />
            {{ viewText }}
        </a>
        <a v-if="showEdit" @click="onEdit" class="action-link">
            <FormOutlined style="margin-right: 5px;" />
            {{ editText }}
        </a>
        <a-popconfirm v-if="showDelete" title="是否确定删除" @confirm="onDelete">
            <a class="action-link delete-link">
                <DeleteOutlined style="margin-right: 5px;" />删除
            </a>
        </a-popconfirm>
    </div>
</template>

<script lang="ts" setup>
    import { FormOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons-vue'

    interface Props {
        recordKey: string
        showView?: boolean
        showDelete?: boolean
        viewText?: string
        editText?: string
        showEdit?: boolean
    }

    const props = withDefaults(defineProps<Props>(), {
        showView: false,
        showDelete: true,
        showEdit: true,
        viewText: '查看',
        editText: '修改'
    })

    const emit = defineEmits<{
        view: [key: string]
        edit: []
        delete: [key: string]
    }>()

    const onView = () => {
        emit('view', props.recordKey)
    }

    const onEdit = () => {
        emit('edit')
    }

    const onDelete = () => {
        emit('delete', props.recordKey)
    }
</script>

<style lang="less" scoped>
    .action-buttons {
        display: flex;
        justify-content: center;
        gap: 15px;
        white-space: nowrap;
    }

    .action-link {
        cursor: pointer;
        color: #1890ff;

        &:hover {
            color: #40a9ff;
        }
    }

    .delete-link {
        color: #ff4d4f;

        &:hover {
            color: #ff7875;
        }
    }
</style>
