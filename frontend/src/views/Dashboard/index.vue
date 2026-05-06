<template>
    <div class="dashboard-container">
        <!-- 统计卡片行 -->
        <div class="stats-row">
            <StatCard v-for="item in statsData" :key="item.label" :label="item.label" :value="item.value"
                :color="item.color" :icon="getIcon(item.icon)" />
        </div>

        <!-- 趋势图行 -->
        <div class="charts-row extra-row">
            <BarChart title="每月文章发布量" :xData="articlePublishData.xData" :yData="articlePublishData.yData"
                :color="articlePublishData.color" />
            <LineChart title="每日新增用户趋势" :xData="newUserTrendData.xData" :yData="newUserTrendData.yData"
                :color="newUserTrendData.color" />
        </div>

        <!-- 饼图分布行 -->
        <div class="charts-row">
            <PieChart v-for="(item, index) in pieChartData" :key="item.title" :title="item.title" :data="item.data"
                :colors="chartColors[index]" />
        </div>

        <!-- 阅读排行 -->
        <div class="charts-row">
            <RankChart :title="readRankData.title" :categories="readRankData.categories" :data="readRankData.data"
                :color="readRankData.color" />
        </div>

        <!-- 底部图表行 -->
        <div class="charts-row footer-row">
            <PieChart title="文章分类分布" :data="categoryData" />
            <BarChart title="标签使用频率排行" :xData="tagFrequencyData.xData" :yData="tagFrequencyData.yData"
                :color="tagFrequencyData.color" />
            <!-- <WordCloud
                title="热词云图"
                :data="wordCloudData"
            /> -->
        </div>
    </div>
</template>

<script lang="ts" setup>
    import StatCard from '@/views/Dashboard/components/StatCard.vue'
    import BarChart from '@/views/Dashboard/components/BarChart.vue'
    import LineChart from '@/views/Dashboard/components/LineChart.vue'
    import PieChart from '@/views/Dashboard/components/PieChart.vue'
    import RankChart from '@/views/Dashboard/components/RankChart.vue'
    import WordCloud from '@/views/Dashboard/components/WordCloud.vue'
    import { onMounted } from 'vue'
    import { useDashboard } from '@/views/Dashboard/useDashboard'

    const { statsData, pieChartData, articlePublishData, newUserTrendData, chartColors,
        categoryData, readRankData, tagFrequencyData, getIcon, fetchDashboardData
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
