<template>
    <div class="user-filter">
        <slot></slot>
        <a-button type="primary" @click="SearchEvent" v-if="showSearch">搜索</a-button>
        <a-button @click="ResetEvent" v-if="showReset">
            <UndoOutlined />
            重置
        </a-button>
    </div>
</template>

<script lang="ts" setup>
    import { useRoute } from 'vue-router';
    import { onMounted, ref, computed } from 'vue';
    import { UndoOutlined } from '@ant-design/icons-vue';

    const notpath = [
        '/publish'
    ]

    const props = withDefaults(defineProps<{
        hideSearch?: boolean
        hideReset?: boolean
    }>(), {
        hideSearch: false,
        hideReset: false
    })

    const isShow = ref<boolean>(false)
    const emit = defineEmits(['reset', 'search']);
    const route = useRoute()

    const showSearch = computed(() => isShow.value && !props.hideSearch)
    const showReset = computed(() => isShow.value && !props.hideReset)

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
