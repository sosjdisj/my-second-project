<template>
    <div class="dashboard-container">
        <!-- 统计卡片行 -->
        <div class="stats-row">
            <StatCard v-for="item in statsData" :key="item.label" :label="item.label" :value="item.value"
                :color="item.color" :icon="getIcon(item.icon)" />
        </div>

        <!-- 趋势图行 -->
        <div class="charts-row extra-row">
            <BaseChart title="每月文章发布量" :option="articleBarOption" :loading="loading" />
            <BaseChart title="每日新增用户趋势" :option="newUserLineOption" :loading="loading" />
        </div>

        <!-- 饼图分布行 -->
        <div class="charts-row">
            <BaseChart v-for="(item, index) in pieChartOptions" :key="index" :title="item.title"
                :option="item.option" :loading="loading" />
        </div>

        <!-- 阅读排行 -->
        <div class="charts-row">
            <BaseChart :title="readRankData.title" :option="readRankOption" :loading="loading" full-width />
        </div>

        <!-- 底部图表行 -->
        <div class="charts-row footer-row">
            <BaseChart title="文章分类分布" :option="categoryPieOption" :loading="loading" />
            <BaseChart title="标签使用频率排行" :option="tagBarOption" :loading="loading" />
        </div>
    </div>
</template>

<script lang="ts" setup>
    import StatCard from '@/views/Dashboard/components/StatCard.vue'
    import BaseChart from '@/components/ui/BaseChart.vue'
    import { onMounted } from 'vue'
    import { useDashboard } from '@/views/Dashboard/useDashboard'

    const { statsData, pieChartOptions, readRankData, readRankOption,
        articleBarOption, newUserLineOption, categoryPieOption, tagBarOption,
        loading, getIcon, fetchDashboardData
    } = useDashboard()

    onMounted(async () => {
        await fetchDashboardData()
    })
</script>

<style lang="less" scoped>
    .dashboard-container {
        padding: 24px;
        background-color: #f0f2f5;
        min-height: 100vh;

        .stats-row {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 24px;
            margin-bottom: 24px;

            @media (max-width: 1200px) {
                grid-template-columns: repeat(2, 1fr);
            }

            @media (max-width: 768px) {
                grid-template-columns: 1fr;
            }
        }

        .charts-row {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 24px;
            margin-bottom: 24px;

            @media (max-width: 1400px) {
                grid-template-columns: repeat(2, 1fr);
            }

            @media (max-width: 768px) {
                grid-template-columns: 1fr;
            }
        }

        .extra-row {
            grid-template-columns: repeat(2, 1fr) !important;

            @media (max-width: 768px) {
                grid-template-columns: 1fr !important;
            }
        }
    }
</style>
