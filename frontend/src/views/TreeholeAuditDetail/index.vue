<template>
    <div class="treehole-detail-container">
        <div class="treehole-card">
            <!-- 用户信息区域 -->
            <div class="user-info">
                <div class="avatar">{{ detail?.avatar }}</div>
                <div class="user-details">
                    <div class="username">{{ detail?.username }}</div>
                    <div class="post-time">{{ detail?.createTime }}</div>
                </div>

                <div>
                    <a-tag :color="getAuditStatusColor(detail?.reviewStatus)">{{
                        detail?.reviewStatus }}</a-tag>
                </div>

            </div>

            <!-- 树洞内容区域 -->
            <div class="content-section">
                <div class="content">{{ detail?.content }}</div>
            </div>

            <!-- 操作按钮区域 -->
            <div class="action-buttons" v-show="StatusColor">
                <a-button v-permission="'treehole:review'" type="primary" @click="handleAudit(APPROVED)">通过</a-button>
                <a-button v-permission="'treehole:review'" type="default" @click="handleAudit(REJECTED)">拒绝</a-button>
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
    import { onMounted } from 'vue'
    import { useTreeholeAuditDetail } from './useTreeholeAuditDetail'

    const { detail, StatusColor, APPROVED, REJECTED, handleAudit, hasPermission,
        loadTreeHoleDetail, getAuditStatusColor } = useTreeholeAuditDetail()

    onMounted(async () => {
        await loadTreeHoleDetail()
    })
</script>

<style lang="less" scoped>
    .treehole-detail-container {
        min-height: 100vh;
        background-color: #f5f5f5;
        padding: 24px;
        display: flex;
        justify-content: center;
        align-items: flex-start;

        @media (max-width: 768px) {
            padding: 16px;
        }
    }

    .treehole-card {
        width: 100%;
        max-width: 800px;
        background-color: #ffffff;
        border-radius: 12px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
        padding: 24px;
        transition: all 0.3s ease;

        &:hover {
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
            transform: translateY(-2px);
        }

        @media (max-width: 768px) {
            padding: 16px;
        }
    }

    .user-info {
        display: flex;
        align-items: center;
        margin-bottom: 20px;
        padding-bottom: 16px;
        border-bottom: 1px solid #f0f0f0;

        .avatar {
            width: 48px;
            height: 48px;
            border-radius: 50%;
            background-color: #1890ff;
            margin-right: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 18px;
            font-weight: 600;

            @media (max-width: 768px) {
                width: 40px;
                height: 40px;
                font-size: 16px;
            }
        }

        .user-details {
            flex: 1;

            .username {
                font-size: 16px;
                font-weight: 600;
                color: #333333;
                margin-bottom: 4px;
            }

            .post-time {
                font-size: 14px;
                color: #999999;
            }
        }

        .audit-status {
            padding: 4px 12px;
            border-radius: 12px;
            font-size: 12px;
            font-weight: 500;

            &.approved {
                background-color: #f6ffed;
                color: #52c41a;
                border: 1px solid #b7eb8f;
            }

            &.pending {
                background-color: #fff7e6;
                color: #fa8c16;
                border: 1px solid #ffd591;
            }

            &.rejected {
                background-color: #fff1f0;
                color: #ff4d4f;
                border: 1px solid #ffccc7;
            }
        }
    }

    .content-section {
        margin-bottom: 24px;

        .content {
            font-size: 16px;
            line-height: 1.6;
            color: #333333;
            white-space: pre-wrap;
            word-break: break-word;
            min-height: 120px;

            @media (max-width: 768px) {
                font-size: 15px;
            }
        }
    }

    .action-buttons {
        display: flex;
        gap: 12px;
        justify-content: flex-end;
        padding-top: 16px;
        border-top: 1px solid #f0f0f0;

        @media (max-width: 768px) {
            flex-direction: column;

            button {
                width: 100%;
            }
        }
    }

    /* 动画效果 */
    @keyframes fadeIn {
        from {
            opacity: 0;
            transform: translateY(10px);
        }

        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    .treehole-card {
        animation: fadeIn 0.5s ease-out forwards;
    }

    /* 响应式调整 */
    @media (max-width: 480px) {
        .treehole-detail-container {
            padding: 12px;
        }

        .treehole-card {
            padding: 16px;
        }

        .user-info {
            flex-direction: column;
            align-items: flex-start;
            gap: 12px;
        }

        .audit-status {
            align-self: flex-start;
        }
    }
</style>
