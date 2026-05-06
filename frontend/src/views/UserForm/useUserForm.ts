import { validateLogin } from "@/utils/validators";
import { post } from "@/services/apiUtils";
import { buildArticleFormData, deepEqual } from "@/utils/objectUtils";
import { sha256 } from "@/utils/crypto";
import { ElMessage } from "element-plus";
import { computed, reactive, ref } from "vue";
import { useRoute } from "vue-router";

export function useUserForm() {
    const route = useRoute()
    // ==================== Ref 引用 ====================
    const fileInput = ref<HTMLInputElement | null>(null);

    // ==================== 状态定义 ====================
    const submitting = ref(false);
    let time: number | null = null
    const USERS_PATH = '/users'

    // ==================== 头像文件 ====================
    const avatarFile = ref<File | null>(null);
    const avatarPreview = ref<string>('');

    // ==================== 错误信息 ====================
    const errors = reactive({
        username: '',
        password: '',
        phone: '',
    });

    // ==================== 表单数据 ====================
    const formState = reactive({
        username: '',
        password: '',
        phone: '',
        role: undefined as string | undefined,
        accountStatus: 'ACTIVE',
        signature: '',
    });

    // ==================== 下拉选项 ====================
    const roleOptions = [
        { value: 'admin', label: '管理员' },
        { value: 'user', label: '普通用户' },
    ];

    const statusOptions = [
        { value: 'ACTIVE', label: '启用' },
        { value: 'BLACKLISTED', label: '拉黑' },
    ];
    // ==================== 验证方法 ====================

    /**
    * 验证单个字段
    */
    const validateField = (field: 'username' | 'password' | 'phone') => {
        // 字段映射表
        const fieldMap = {
            username: formState.username,
            password: formState.password,
            phone: formState.phone,
        }

        // 错误字段映射表
        const errorMap = {
            username: 'username',
            password: 'password',
            phone: 'phone',
        }

        const result = validateLogin({
            [field]: fieldMap[field]
        })

        const errorKey = errorMap[field]
        const errorMsg = result[errorKey]

        if (errorMsg && errorMsg !== true) {
            errors[field] = errorMsg
        }

        if (time) clearTimeout(time)
        time = setTimeout(() => clearError(field), 1500)
    }

    /**
     * 清除字段错误
     */
    const clearError = (field: keyof typeof errors) => {
        errors[field] = '';
    };

    /**
    * 验证整个表单
    */
    const validateForm = (): boolean => {
        // 清空所有错误
        Object.keys(errors).forEach(key => {
            errors[key as keyof typeof errors] = '';
        });

        // 一次性验证所有字段
        const result = validateLogin({
            username: formState.username,
            password: formState.password,
            phone: formState.phone,
        });

        // 错误映射并赋值
        const errorMapping = {
            username: 'username',
            password: 'password',
            phone: 'phone'
        } as const;

        Object.entries(errorMapping).forEach(([errorKey, resultKey]) => {
            const errorMsg = result[resultKey as keyof typeof result];
            errors[errorKey as keyof typeof errors] = errorMsg !== true ? errorMsg || '' : '';
        });

        // 检查是否有错误
        return !Object.values(errors).some(error => error !== '');
    };

    // ==================== 头像上传方法 ====================

    /**
     * 触发文件选择
     */
    const handUploadAvatar = () => {
        if (fileInput.value) {
            fileInput.value.click();
        }
    };

    /**
     * 选择头像文件
     */
    const handleAvatarSelect = (event: Event) => {
        const target = event.target as HTMLInputElement;
        const file = target.files?.[0];

        if (file && file.type.startsWith('image/')) {
            avatarFile.value = file;
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = (e) => {
                avatarPreview.value = e.target?.result as string;
            };
            target.value = '';
        }
    };

    /**
     * 验证图片格式和大小
     */
    const validateImage = (file: File): boolean => {
        // TODO: 实现图片格式和大小验证
        return true;
    };

    // ==================== 表单操作方法 ====================

    /**
    * 表单提交
    */
    const onSubmit = async () => {
        if (!validateForm()) return;

        const formData = new FormData()

        // 对密码进行 SHA256 加密
        const encryptedPassword = await sha256(formState.password)
        const formStateWithEncryptedPassword = {
            ...formState,
            password: encryptedPassword
        }

        if (avatarFile.value) {
            buildArticleFormData(formData, formStateWithEncryptedPassword, avatarFile.value);
        }

        const result = await post(formData, USERS_PATH)
        if (result.success) {
            ElMessage.success(result.message)
            onReset()
        }
    };

    /**
    * 重置表单
    */
    const onReset = () => {
        // 重置所有字段
        Object.assign(formState, {
            username: '',
            password: '',
            phone: '',
            role: undefined,
            status: 'active',
            signature: ''
        });

        // 清空头像
        avatarFile.value = null;
        avatarPreview.value = '';

        // 清空错误
        Object.keys(errors).forEach(key => {
            errors[key as keyof typeof errors] = '';
        });
    };

    return {
        // State
        submitting,
        avatarPreview,
        // Errors
        errors,
        // Form
        formState,
        // Options
        roleOptions,
        statusOptions,
        // Validation
        validateField,
        clearError,
        validateForm,
        // Avatar methods
        handUploadAvatar,
        handleAvatarSelect,
        validateImage,
        // Form actions
        onSubmit,
        onReset,
    };
}