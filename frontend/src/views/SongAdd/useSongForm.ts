import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { post } from '@/services/apiUtils'
import { ElMessage } from 'element-plus'
import { isFormDataComplete, refresh } from '@/utils/dataHelpers'

import { usePermission } from '@/composables/usePermission'

export function useSongForm() {
    const { hasPermission } = usePermission()
    const router = useRouter()

    const songForm = ref<Record<string, any>>({
        name: null,
        singer: null,
        cover: '',
        duration: null,
        song_tags: null,
        playlist_id: '',
    })

    const tagOptions = [
        { value: '华语', label: '华语' }
    ]

    const coverFile = ref<File | null>(null)
    const coverPreview = ref('')
    const coverFileName = ref('')

    const lrcFile = ref<File | null>(null)
    const lrcFileName = ref('')

    const submitting = ref(false)
    const SONGS_PATH = '/songs'

    // 封面选择
    const onCoverSelect = (file: File) => {
        if (!file.type.startsWith('image/')) {
            ElMessage.warning('请选择图片文件')
            return
        }
        if (file.size > 5 * 1024 * 1024) {
            ElMessage.warning('图片大小不能超过 5MB')
            return
        }
        coverFile.value = file
    }

    const onCoverRemove = () => {
        coverFile.value = null
    }

    // 歌词选择
    const onLrcSelect = (file: File) => {
        if (!file.name.endsWith('.lrc')) {
            ElMessage.warning('仅支持 .lrc 格式文件')
            return
        }
        if (file.size > 1024 * 1024) {
            ElMessage.warning('文件大小不能超过 1MB')
            return
        }
        lrcFile.value = file
    }

    const onLrcRemove = () => {
        lrcFile.value = null
    }

    // 重置表单
    const handleReset = () => {
        refresh(songForm.value)
        coverFile.value = null
        coverPreview.value = ''
        coverFileName.value = ''
        lrcFile.value = null
        lrcFileName.value = ''
    }

    // 提交表单
    const handleSubmit = async () => {
        if (!isFormDataComplete(songForm, ['cover', 'playlist_id'])) {
            return ElMessage.warning('请填写完整歌曲信息')
        }

        submitting.value = true

        try {
            const formData = new FormData()
            formData.append('data', JSON.stringify(songForm.value))

            if (coverFile.value) {
                formData.append('coverFile', coverFile.value)
            }
            if (lrcFile.value) {
                formData.append('lrcFile', lrcFile.value)
            }

            const result = await post(formData, SONGS_PATH)

            if (result.success) {
                ElMessage.success('新增歌曲成功')
                router.back()
            } else {
                ElMessage.error(result.message || '新增歌曲失败')
            }
        } catch {
            ElMessage.error('新增歌曲失败')
        } finally {
            submitting.value = false
        }
    }

    return {
        songForm,tagOptions,
        hasPermission,
        coverPreview, coverFileName, onCoverSelect, onCoverRemove,
        lrcFileName, onLrcSelect, onLrcRemove,
        submitting, handleReset, handleSubmit
    }
}
