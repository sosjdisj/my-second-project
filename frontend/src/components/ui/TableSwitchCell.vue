<template>
    <a-switch v-model:checked="model" :checked-children="checkedChildren" :un-checked-children="unCheckedChildren"
        :disabled="disabled" :loading="loading" @change="onChange" />
</template>

<script lang="ts" setup>
    import { computed } from 'vue'

    interface Props {
        checked: boolean
        checkedChildren?: string
        unCheckedChildren?: string
        disabled?: boolean
        loading?: boolean
    }

    const props = withDefaults(defineProps<Props>(), {
        checkedChildren: '是',
        unCheckedChildren: '否',
        disabled: false,
        loading: false
    })

    const emit = defineEmits<{
        'update:checked': [value: boolean]
        change: [value: boolean]
    }>()

    const model = computed<boolean>({
        get: () => props.checked,
        set: (value) => emit('update:checked', value)
    })

    const onChange = (value: boolean) => {
        emit('change', value)
    }
</script>