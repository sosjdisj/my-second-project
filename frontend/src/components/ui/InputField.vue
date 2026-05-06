<template>
    <div class="box" :class="{ 'has-error': errorMessage }">
        <label>{{ label }}</label>
        <a-input v-model:value="inputValue" :placeholder="placeholder" @blur="handleBlur" />
        <span v-if="errorMessage" class="error-msg">{{ errorMessage }}</span>
    </div>
</template>

<script lang="ts" setup>
    import { computed } from 'vue'

    const props = defineProps<{
        label: string
        modelValue: string
        placeholder: string
        errorMessage: string
    }>()

    const emit = defineEmits<{
        'update:modelValue': [value: string]
        'blur': []
    }>()

    // 用计算属性的 getter/setter
    const inputValue = computed({
        get: () => props.modelValue,
        set: (value) => emit('update:modelValue', value)
    })

    const handleBlur = () => {
        emit('blur')
    }
</script>

<style lang="less" scoped>
    .box {
        display: flex;
        flex-direction: column;
        gap: 8px;

        label {
            font-size: 14px;
            color: rgba(0, 0, 0, 0.85);
            font-weight: 500;
        }

        :deep(.ant-input),
        :deep(.ant-input-password) {
            border-radius: 4px;
        }

        :deep(.ant-select) {
            width: 100% !important;
        }

        &.has-error {

            :deep(.ant-input),
            :deep(.ant-input-password),
            :deep(.ant-select-selector) {
                border-color: #ff4d4f;
            }
        }

        .error-msg {
            color: #ff4d4f;
            font-size: 12px;
        }
    }
</style>