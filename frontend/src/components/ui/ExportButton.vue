<template>
    <a-button :loading="loading" @click="onClick" class="export-btn">
        <ExportOutlined />
        导出
    </a-button>
</template>

<script lang="ts" setup>
import { ExportOutlined } from '@ant-design/icons-vue'

defineProps<{
    loading?: boolean
}>()

const emit = defineEmits<{
    click: []
}>()

const onClick = () => emit('click')
</script>

<style lang="less" scoped>
.export-btn {
    background-color: #faad14;
    border: 1px solid #faad14;
    color: #fff;

    &:hover {
        background-color: #ffc53d;
        border-color: #ffc53d;
        color: #fff;
    }
}
</style>
