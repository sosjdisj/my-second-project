<template>
    <div class="box">
        <label>{{ title }}</label>
        <a-input v-model:value="localFilters" :placeholder="placeholder" :maxlength="20" />
    </div>
</template>

<script lang="ts" setup>
    import { computed } from 'vue';

    const props = defineProps<{
        title: string,
        filters: string | number | null,
        placeholder: string
    }>();
    const emit = defineEmits(['update:filters'])

    const localFilters = computed({
        get() {
            return props.filters
        },
        set(newValue) {
            emit('update:filters', newValue)
        }
    })
</script>