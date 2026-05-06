<template>
    <a-modal
        :open="open"
        :title="title"
        @update:open="handleModalOpen"
        :footer="null"
        keyboard
        centered
        width="600px">
        <div class="modal-content">
            <div v-if="name" class="content-section">
                <div class="section-label">名称</div>
                <div class="section-value name-value">{{ name }}</div>
            </div>
            <div v-if="text" class="content-section">
                <div class="section-label">内容</div>
                <div class="section-value text-value">{{ text }}</div>
            </div>
        </div>
        <div class="modal-footer">
            <a-button type="primary" @click="handleClose">关闭</a-button>
        </div>
    </a-modal>
</template>

<script lang="ts" setup>
    defineProps<{
        title?: string
        text?: string
        name?: string
        open: boolean
    }>()

    const emit = defineEmits<{
        'update:open': [value: boolean]
    }>()

    const handleModalOpen = (newOpen: boolean) => {
        emit('update:open', newOpen)
    }

    const handleClose = () => {
        emit('update:open', false)
    }
</script>

<style lang="less" scoped>
    .modal-content {
        padding: 20px 0;
    }

    .content-section {
        margin-bottom: 20px;

        &:last-child {
            margin-bottom: 0;
        }
    }

    .section-label {
        font-size: 14px;
        color: #666;
        margin-bottom: 8px;
        font-weight: 500;
    }

    .section-value {
        font-size: 14px;
        color: #333;
        line-height: 1.6;
        word-break: break-all;
    }

    .name-value {
        font-size: 16px;
        font-weight: 600;
        color: #1890ff;
    }

    .text-value {
        background-color: #f5f5f5;
        padding: 12px 16px;
        border-radius: 6px;
        min-height: 60px;
    }

    .modal-footer {
        display: flex;
        justify-content: flex-end;
        padding-top: 16px;
        border-top: 1px solid #e8e8e8;
        margin-top: 20px;
    }
</style>
