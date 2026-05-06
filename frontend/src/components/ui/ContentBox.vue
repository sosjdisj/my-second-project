<template>
    <div class="Screen">
        <div class="screen-buttons">
            <slot></slot>
        </div>
        <div class="screen-toggle-container">
            <a-tooltip :title="store.toggle ? '隐藏搜索' : '显示搜索'">
                <a-button shape="circle" :icon="h(SearchOutlined)" @click="store.toggle = !store.toggle" />
            </a-tooltip>
            <a-tooltip title="刷新">
                <a-button shape="circle" :icon="h(SyncOutlined)" @click="refresh" />
            </a-tooltip>
        </div>
    </div>
</template>

<script lang="ts" setup>
    import { SearchOutlined, SyncOutlined } from '@ant-design/icons-vue';
    import { h } from 'vue'
    import { useCounterStore } from '@/stores/counter'

    const store = useCounterStore()

    const emit = defineEmits(['refresh'])

    const refresh = () => {
        emit('refresh')
    }
</script>

<style lang="less">
    .Screen {
        display: flex;
        gap: 10px;
        margin: 15px 3% 16px 15px;
        justify-content: flex-start;

        .screen-buttons {
            display: flex;
            gap: 10px;
        }

        .screen-toggle-container {
            display: flex;
            gap: 20px;
            margin-left: auto;
        }
    }
</style>