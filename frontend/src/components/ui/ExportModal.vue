<template>
    <a-modal v-model:open="modalVisible" title="导出数据" @cancel="onClose" :footer="null" :maskClosable="false">
        <!-- 导出范围 -->
        <div class="export-section">
            <p class="section-label">导出范围</p>
            <a-radio-group v-model:value="rangeValue">
                <a-radio value="current">导出当前页</a-radio>
                <a-radio value="all">导出全部</a-radio>
            </a-radio-group>
        </div>

        <!-- 导出字段 -->
        <div class="export-section">
            <p class="section-label">导出字段</p>
            <a-checkbox-group v-model:value="checkedValue" :options="fieldOptions" />
        </div>

        <!-- 操作按钮 -->
        <div class="export-footer">
            <a-button @click="onClose">取消</a-button>
            <a-button type="primary" :loading="loading" @click="onExport">确认导出</a-button>
        </div>
    </a-modal>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import type { ExportColumn, ExportRange } from '@/composables/useExport'

interface Props {
    visible: boolean
    loading: boolean
    range: ExportRange
    checked: string[]
    columns: ExportColumn[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
    'update:visible': [value: boolean]
    'update:range': [value: ExportRange]
    'update:checked': [value: string[]]
    export: []
    close: []
}>()

const fieldOptions = computed(() =>
    props.columns
        .filter(col => !col.disabled)
        .map(col => ({ label: col.title, value: col.dataIndex }))
)

// 用计算属性封装 prop，实现 v-model 双向绑定
const modalVisible = computed({
    get: () => props.visible,
    set: (value: boolean) => emit('update:visible', value)
})

const rangeValue = computed({
    get: () => props.range,
    set: (value: ExportRange) => emit('update:range', value)
})

const checkedValue = computed({
    get: () => props.checked,
    set: (value: string[]) => emit('update:checked', value)
})

const onClose = () => emit('close')
const onExport = () => emit('export')
</script>

<style lang="less" scoped>
.export-section {
    margin-bottom: 20px;

    .section-label {
        font-weight: 500;
        margin-bottom: 8px;
        color: rgba(0, 0, 0, 0.85);
    }
}

.export-footer {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    padding-top: 16px;
    border-top: 1px solid #f0f0f0;
}
</style>
