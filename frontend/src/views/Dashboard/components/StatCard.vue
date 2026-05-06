<template>
    <a-card class="stat-card" :bordered="false">
        <div class="stat-content">
            <div class="stat-icon" :style="{ backgroundColor: color + '20', color: color }">
                <component :is="icon" />
            </div>
            <div class="stat-info">
                <div class="stat-label">{{ label }}</div>
                <div class="stat-value">{{ value }}</div>
            </div>
        </div>
    </a-card>
</template>

<script lang="ts" setup>
    import type { VNode } from 'vue';

    interface Props {
        label: string;
        value: number | string;
        color: string;
        icon: VNode | null;
    }

    defineProps<Props>();
</script>

<style lang="less" scoped>
    .stat-card {
        border-radius: 8px;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
        transition: all 0.3s;

        &:hover {
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            transform: translateY(-2px);
        }

        :deep(.ant-card-body) {
            padding: 20px;
        }

        .stat-content {
            display: flex;
            align-items: center;
            gap: 16px;
        }

        .stat-icon {
            width: 56px;
            height: 56px;
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 28px;
            transition: all 0.3s;
        }

        .stat-info {
            flex: 1;

            .stat-label {
                color: #8c8c8c;
                font-size: 14px;
                margin-bottom: 4px;
            }

            .stat-value {
                color: #262626;
                font-size: 28px;
                font-weight: 600;
                line-height: 1.2;
            }
        }
    }
</style>
