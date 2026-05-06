import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { buildArticleFormData, deepEqual } from '@/utils/objectUtils'
import { ElMessage } from 'element-plus'
import { post, patch } from '@/services/apiUtils'
import { isFormDataComplete, mapField, getModifiedFields } from '@/utils/dataHelpers'
import { useCounterStore } from '@/stores/counter'
import { useDetailFetching } from '@/composables/useDetailFetching'
import type { SelectProps } from 'ant-design-vue'
import { statusMap } from '@/constants/cacheKeys'

export function usePublishForm() {
    const route = useRoute()
    const router = useRouter()
    const store = useCounterStore()
    const toggle = computed(() => store.toggle)

    const DATA_KEY = 'decodeURIetail'

    const { detail: fetchedDetail, loadDetail } = useDetailFetching<Record<string, any>>()

    const singleArticle = ref<Record<string, any>>({
        title: null,
        category: null,
        tag: null,
        status: null,
        content: '',
    })
    const copySingleArticle = ref({ ...singleArticle.value })

    const coverFile = ref<File | null>(null)
    const coverPreview = ref<string>('')
    const fileinput = ref<HTMLInputElement | null>(null)

    const id = computed(() => Array.isArray(route.query.id)
        ? String((route.query.id[0] || ''))
        : String((route.query.id || '')))

    const options1 = ref<SelectProps['options']>([
        { value: '二次元脑洞', label: '二次元脑洞' },
        { value: '暖途拾光', label: '暖途拾光' },
        { value: '半生浅悟', label: '半生浅悟' },
        { value: '其他', label: '其他' },
    ])

    const options2 = ref<SelectProps['options']>([
        { value: '二次元', label: '二次元' },
        { value: '治愈', label: '治愈' },
        { value: '感悟', label: '感悟' },
        { value: '其他', label: '其他' },
    ])

    const options3 = ref<SelectProps['options']>([
        { value: '已发布', label: '已发布' },
        { value: '草稿', label: '草稿' },
        { value: '回收站', label: '回收站' },
    ])

    const handleFormSubmit = async () => {
        // 1. 基础校验（提前返回）
        if (!singleArticle.value) return ElMessage.error('文章数据未加载');
        if (!isFormDataComplete(singleArticle)) return ElMessage.warning('数据没有填写完整'); // 假设这个函数内部会发提示

        const isEdit = id.value !== ''; // 是否为编辑模式

        // 2. 编辑模式特有的逻辑：检查数据是否变动
        if (isEdit) {
            const hasChanged = !deepEqual(copySingleArticle.value, singleArticle.value);
            if (!hasChanged) {
                return ElMessage.warning('与原数据相同哦！');
            }
        }

        //筛选出变动了的数据
        const modifiedFields = getModifiedFields(singleArticle.value, copySingleArticle.value)

        // 3. 构建提交数据 (将重复的 FormData 逻辑提取)
        const formData = new FormData();
        // 注意：这里建议传入当前的最新数据 singleArticle.value
        if (coverFile.value) {
            buildArticleFormData(formData, isEdit ? modifiedFields : singleArticle.value, coverFile.value);
        }

        // 4. 根据模式分发请求
        const response = isEdit
            ? await patch(`/article/${id.value}`, formData)
            : await post(singleArticle, `/article`);

        if (response) {
            ElMessage.success(isEdit ? '修改成功' : '发布成功');
            // 这里可以添加后续逻辑，比如跳转或刷新列表
        }
    };

    const handUploadImage = () => {
        if (fileinput.value) {
            fileinput.value.click()
        }
    }

    const handleImageSelect = (event: Event) => {
        const target = event.target as HTMLInputElement
        const file = target.files?.[0]

        if (file && file.type.startsWith('image/')) {
            coverFile.value = file
            const reader = new FileReader()
            reader.readAsDataURL(file)
            reader.onload = (e) => {
                coverPreview.value = e.target?.result as string
            }
            target.value = ''
        }
    }

    const loadArticleData = async (cacheKey: string, apiPath: string) => {
        await loadDetail(cacheKey, id.value, apiPath, DATA_KEY)
        if (fetchedDetail.value) {
            const translated = mapField(fetchedDetail.value, 'status', statusMap)
            singleArticle.value = { ...translated[0] }
            copySingleArticle.value = { ...translated[0] }
        }
    }

    return {
        singleArticle,
        copySingleArticle,
        coverFile,
        coverPreview,
        fileinput,
        id,
        toggle,
        router,
        options1,
        options2,
        options3,
        handleFormSubmit,
        handUploadImage,
        handleImageSelect,
        loadArticleData
    }
}
