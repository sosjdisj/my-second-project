<template>
    <div class="user-form-container">
        <a-card title="添加用户" :bordered="false" class="form-card">
            <a-form :model="formState" ref="formRef" layout="vertical" @finish="onSubmit">
                <div class="form-row">
                    <div class="form-col">
                        <InputField label="用户名：" v-model="formState.username" placeholder="请输入用户名"
                            :error-message="errors.username" @blur="validateField('username')" />
                    </div>
                    <div class="form-col">
                        <InputField label="手机号：" v-model="formState.phone" placeholder="请输入手机号"
                            :error-message="errors.phone" @blur="validateField('phone')" />
                    </div>
                </div>

                <div class="form-row">
                    <div class="form-col">
                        <PasswordField label="密码：" v-model="formState.password" placeholder="请输入密码"
                            :error-message="errors.password" @blur="validateField('password')" />
                    </div>
                </div>

                <div class="form-row">
                    <div class="form-col">
                        <div class="box">
                            <label>角色：</label>
                            <a-select v-model:value="formState.role" placeholder="请选择用户角色" style="width: 100%">
                                <a-select-option v-for="item in roleOptions" :key="item.value" :value="item.value">{{
                                    item.label }}</a-select-option>
                            </a-select>
                        </div>
                    </div>
                    <div class="form-col">
                        <div class="box">
                            <label>账号状态：</label>
                            <a-select v-model:value="formState.accountStatus" placeholder="请选择账号状态" style="width: 100%">
                                <a-select-option v-for="item in statusOptions" :key="item.value" :value="item.value">{{
                                    item.label }}</a-select-option>
                            </a-select>
                        </div>
                    </div>
                </div>

                <div class="form-row">
                    <div class="form-col full-width">
                        <div class="box">
                            <label>个人简介：</label>
                            <a-textarea v-model:value="formState.signature" :rows="4" placeholder="请输入个人简介"
                                :maxlength="200" show-count />
                        </div>
                    </div>
                </div>

                <div class="form-row">
                    <div class="form-col full-width">
                        <div class="box">
                            <label>头像上传：</label>
                            <div class="avatar-upload-wrapper">
                                <div class="avatar-preview" @click="handUploadAvatar">
                                    <img v-if="avatarPreview" :src="avatarPreview" alt="avatar" class="avatar-image" />
                                    <div v-else class="avatar-placeholder">
                                        <plus-outlined></plus-outlined>
                                        <div class="upload-text">点击上传头像</div>
                                    </div>
                                </div>
                                <input ref="fileInput" type="file" accept="image/*" style="display: none"
                                    @change="handleAvatarSelect" />
                            </div>
                        </div>
                    </div>
                </div>

                <div class="form-actions">
                    <a-button @click="onReset">重置</a-button>
                    <a-button type="primary" html-type="submit" :loading="submitting">提交</a-button>
                </div>
            </a-form>
        </a-card>
    </div>
</template>

<script lang="ts" setup>
    import { PlusOutlined } from '@ant-design/icons-vue';
    import InputField from '@/components/ui/InputField.vue';
    import PasswordField from '@/components/ui/PasswordField.vue';
    import { useUserForm } from './useUserForm';

    const {
        submitting,
        avatarPreview,
        errors,
        formState,
        roleOptions,
        statusOptions,
        validateField,
        handUploadAvatar,
        handleAvatarSelect,
        onSubmit,
        onReset,
    } = useUserForm();
</script>

<style lang="less" scoped>
    .user-form-container {
        padding: 24px;

        .form-card {
            max-width: 900px;
            margin: 0 auto;
            background: #fff;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);

            :deep(.ant-card-head) {
                border-bottom: 1px solid #f0f0f0;
                padding: 16px 24px;

                .ant-card-head-title {
                    font-size: 18px;
                    font-weight: 600;
                    color: rgba(0, 0, 0, 0.85);
                }
            }

            :deep(.ant-card-body) {
                padding: 32px 24px;
            }
        }

        .form-row {
            display: flex;
            gap: 24px;
            margin-bottom: 24px;

            &:last-of-type {
                margin-bottom: 0;
            }
        }

        .form-col {
            flex: 1;
            min-width: 0;

            &.full-width {
                flex: 0 0 100%;
            }
        }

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

        .avatar-upload-wrapper {
            .avatar-preview {
                width: 128px;
                height: 128px;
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

                .avatar-image {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                .avatar-placeholder {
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
            }
        }

        .form-actions {
            display: flex;
            justify-content: center;
            gap: 16px;
            margin-top: 32px;
            padding-top: 24px;
            border-top: 1px solid #f0f0f0;

            .ant-btn {
                min-width: 100px;
                height: 36px;
                border-radius: 4px;
            }
        }
    }

    @media (max-width: 768px) {
        .user-form-container {
            padding: 16px;

            .form-row {
                flex-direction: column;
                gap: 16px;
            }

            .form-card {
                :deep(.ant-card-body) {
                    padding: 20px 16px;
                }
            }
        }
    }
</style>
