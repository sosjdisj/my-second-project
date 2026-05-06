<template>
    <div class="user-filter">
        <slot></slot>
        <a-button type="primary" @click="SearchEvent" v-if="isShow">搜索</a-button>
        <a-button @click="ResetEvent" v-if="isShow">
            <UndoOutlined />
            重置
        </a-button>
    </div>
</template>

<script lang="ts" setup>
    import { useRoute } from 'vue-router';
    import { onMounted, ref } from 'vue';
    import { UndoOutlined } from '@ant-design/icons-vue';

    const notpath = [
        '/publish'
    ]
    const isShow = ref<boolean>(false)
    const emit = defineEmits(['reset', 'search']);
    const route = useRoute()

    const ResetEvent = () => {
        emit('reset')
    }
    const SearchEvent = () => {
        emit('search')
    }
    onMounted(() => {
        const find = notpath.findIndex(item => item === route.path)
        if (find === -1) {
            isShow.value = true
        }
    })
</script>

<style lang="less">
    .user-filter {
        display: flex;
        flex-wrap: wrap;
        gap: 12px 2%;
        align-items: center;
        margin: 16px 0 16px 15px;

        label {
            white-space: nowrap;
            margin-right: 8px;
            line-height: 32px;
        }

        .box {
            display: flex;
            font-size: 14px;
        }

    }
</style>