<template>
    <a-modal :open="open" @update:open="handleModalOpen" keyboard centered :footer="null" width="560px" :title="title">
        <div class="form-container">
            <div v-for="item in visibleFormControls" :key="item.attr" class="form-item">
                <ListInput v-if="item.type === 'input'" v-model:filters="formData[item.attr]" :title="`${item.label}：`"
                    :placeholder="item.placeholder ?? ''" />

                <ListAselect v-else-if="item.type === 'select'" v-model:filters="formData[item.attr]"
                    :title="`${item.label}：`" :options="item.options" :placeholder="item.placeholder ?? ''" />

                <div v-else-if="item.type === 'switch'" class="switch-wrapper">
                    <label class="switch-label">{{ item.label }}：</label>
                    <TableSwitchCell v-model:checked="formData[item.attr]" :checked-children="item.checkedChildren"
                        :un-checked-children="item.unCheckedChildren" />
                </div>
            </div>
        </div>

        <div class="modal-footer">
            <a-button @click="handleClose">取消</a-button>
            <a-button v-if="isAddMode" type="primary" @click="addData">增加</a-button>
            <a-button v-if="!isAddMode" type="primary" @click="updateData">修改</a-button>
        </div>
    </a-modal>
</template>

<script lang="ts" setup>
    import ListInput from '@/components/ui/ListInput.vue'
    import ListAselect from '@/components/ui/ListAselect.vue'
    import TableSwitchCell from '@/components/ui/TableSwitchCell.vue'
    import type { SelectProps } from 'ant-design-vue'
    import { ref, onMounted, computed, watch } from 'vue'
    import { isFormDataComplete, getModifiedFields } from '@/utils/dataHelpers'
    import { ElMessage } from 'element-plus'

    interface FormControlProps {
        label: string,
        placeholder?: string,
        attr: string
        type: 'input' | 'select' | 'switch'
        options?: SelectProps['options']
        checkedChildren?: string
        unCheckedChildren?: string
        optional?: boolean      // 该字段允许为空（不参与完整性校验）
        onlyAdd?: boolean       // 仅新增时显示，编辑时隐藏
    }

    const props = defineProps<{
        formControls: FormControlProps[]
        open: boolean,
        editData: Record<string, any>
    }>()
    const emit = defineEmits<{
        'update:open': [value: boolean]
        'add:data': [value: Record<string, any>]
        'update:data': [value: Record<string, any>]
    }>()

    const formData = ref<Record<string, any>>({})
    const formDataBackup = ref<Record<string, any>>({})

    const title = computed(() => {
        if (!props.editData) {
            return '新增'
        }
        return '修改'
    })
    const isAddMode = computed(() => !props.editData)

    // 仅新增时显示的字段在编辑模式下隐藏
    const visibleFormControls = computed(() =>
        props.formControls.filter(item => !(item.onlyAdd && !isAddMode.value))
    )
    // 标记为 optional 的字段不参与完整性校验
    const optionalFields = computed(() =>
        props.formControls.filter(item => item.optional).map(item => item.attr)
    )

    watch(() => props.editData, (newValue) => {
        if (newValue) {
            formData.value = { ...props.editData }
            formDataBackup.value = { ...props.editData }
        }
    }, { deep: true })

    watch(() => props.open, (newValue) => {
        if (!newValue) {
            formData.value = {},
            formDataBackup.value = {}
        }
    })

    const handleModalOpen = (newValue: boolean) => {
        emit('update:open', newValue)
    }
    const handleClose = () => {
        emit('update:open', false)
    }

    const addData = () => {

        if (!isFormDataComplete(formData.value, optionalFields.value)) {
            ElMessage.warning('数据填写不完整')
            return;
        }

        emit('add:data', formData.value)
    }

    const updateData = () => {
        if (!isFormDataComplete(formData.value, optionalFields.value)) {
            ElMessage.warning('数据填写不完整')
            return;
        }
        emit('update:data', getModifiedFields(formData.value, formDataBackup.value))
    }

    onMounted(async () => {
        props.formControls.forEach(item => {
            if (item.type === 'switch') {
                formData.value[item.attr] = false
            } else {
                formData.value[item.attr] = ''
            }
        })
    })
</script>

<style lang="less" scoped>
    .form-container {
        padding: 20px 0;
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 20px 24px;
    }

    .form-item {
        margin-bottom: 0;
        display: flex;
        align-items: center;
        min-height: 32px;
    }

    .modal-footer {
        display: flex;
        justify-content: flex-end;
        gap: 12px;
        padding-top: 16px;
        border-top: 1px solid #e8e8e8;
        margin-top: 20px;
    }

    .switch-wrapper {
        display: flex;
        align-items: center;
        gap: 8px;
        width: 100%;
    }

    .switch-label {
        font-size: 14px;
        color: rgba(0, 0, 0, 0.85);
        white-space: nowrap;
    }
</style>