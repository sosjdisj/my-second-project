<template>
    <div class="upload-box" :style="{ width: size + 'px', height: size + 'px' }" @click="triggerInput">
        <img v-if="previewUrl" :src="previewUrl" class="upload-image" />
        <div v-else-if="fileName" class="upload-file-info">
            <FileOutlined style="font-size: 24px; color: rgba(0,0,0,0.45);" />
            <span class="file-name">{{ fileName }}</span>
        </div>
        <div v-else class="upload-placeholder">
            <PlusOutlined style="font-size: 24px;" />
            <div class="upload-text">{{ placeholder }}</div>
        </div>
        <CloseOutlined v-if="(previewUrl || fileName) && removable" class="remove-btn" @click.stop="handleRemove" />
        <input ref="inputRef" type="file" :accept="accept" style="display: none" @change="handleFileChange" />
    </div>
</template>

<script lang="ts" setup>
    import { ref } from 'vue'
    import { PlusOutlined, FileOutlined, CloseOutlined } from '@ant-design/icons-vue'

    const props = withDefaults(defineProps<{
        accept?: string
        placeholder?: string
        size?: number
        removable?: boolean
    }>(), {
        accept: '*',
        placeholder: '点击上传',
        size: 128,
        removable: true,
    })

    const emit = defineEmits<{
        (e: 'select', file: File): void
        (e: 'remove'): void
    }>()

    const inputRef = ref<HTMLInputElement | null>(null)
    const previewUrl = defineModel<string>('preview', { default: '' })
    const fileName = defineModel<string>('fileName', { default: '' })

    const triggerInput = () => {
        inputRef.value?.click()
    }

    const handleFileChange = (event: Event) => {
        const target = event.target as HTMLInputElement
        const file = target.files?.[0]
        if (!file) return

        fileName.value = file.name

        if (file.type.startsWith('image/')) {
            const reader = new FileReader()
            reader.readAsDataURL(file)
            reader.onload = (e) => {
                previewUrl.value = e.target?.result as string
            }
        } else {
            previewUrl.value = ''
        }

        emit('select', file)
        target.value = ''
    }

    const handleRemove = () => {
        previewUrl.value = ''
        fileName.value = ''
        emit('remove')
    }
</script>

<style lang="less" scoped>
    .upload-box {
        position: relative;
        border: 1px dashed #d9d9d9;
        border-radius: 8px;
        overflow: hidden;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: border-color 0.3s;

        &:hover {
            border-color: #1890ff;
        }

        .upload-image {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }

        .upload-file-info {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 4px;
            padding: 8px;

            .file-name {
                font-size: 12px;
                color: rgba(0, 0, 0, 0.65);
                max-width: 100%;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
                text-align: center;
            }
        }

        .upload-placeholder {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            color: rgba(0, 0, 0, 0.45);

            .upload-text {
                margin-top: 8px;
                font-size: 12px;
            }
        }

        .remove-btn {
            position: absolute;
            top: 4px;
            right: 4px;
            width: 20px;
            height: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(0, 0, 0, 0.4);
            border-radius: 50%;
            color: #fff;
            font-size: 10px;
            cursor: pointer;
            opacity: 0;
            transition: opacity 0.2s;

            &:hover {
                background: rgba(255, 77, 79, 0.8);
            }
        }

        &:hover .remove-btn {
            opacity: 1;
        }
    }
</style>
