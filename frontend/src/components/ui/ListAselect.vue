<template>
    <div class="box">
        <label>{{ title }}</label>
        <a-select v-model:value="localFilters" show-search :placeholder="placeholder" style="width: 200px"
            :options="options" v-if="!mode">
        </a-select>
        <a-select v-model:value="localFilters" show-search :placeholder="placeholder" style="width: 200px"
            :options="options" v-if="mode" mode="multiple">
        </a-select>
    </div>
</template>

<script setup lang="ts">
    import { computed } from 'vue';
    import type { SelectProps } from 'ant-design-vue'

    const props = defineProps<{
        filters: string | number | null,
        title: string,
        options: SelectProps['options'] | undefined,
        placeholder: string,
        mode?: boolean
    }>();
    const emit = defineEmits(['update:filters']);

    // 用计算属性封装，实现可读可写
    const localFilters = computed({
        get() {
            return props.filters;
        },
        set(newValue) {
            emit('update:filters', newValue);
        }
    });
</script>

<style lang="less" scoped>
    
</style>