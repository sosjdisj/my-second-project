<template>
    <a-card class="chart-card full-width-card" :title="title" :bordered="false">
        <div class="chart-container" ref="chartRef"></div>
    </a-card>
</template>

<script lang="ts" setup>
    import * as echarts from 'echarts';
    import { ref, onMounted, onUnmounted, watch } from 'vue';

    interface Props {
        title: string;
        data: number[];
        categories: string[];
        color?: string;
    }

    const props = withDefaults(defineProps<Props>(), {
        color: '#ee6666'
    });

    const chartRef = ref<HTMLDivElement | null>(null);
    let chartInstance: echarts.ECharts | null = null;

    // 初始化图表
    onMounted(() => {
        if (chartRef.value) {
            chartInstance = echarts.init(chartRef.value);
            updateChart();
        }
    });

    // 监听数据变化，更新图表
    watch(() => [props.data, props.categories], () => {
        updateChart();
    }, { deep: true });

    // 更新图表配置
    const updateChart = () => {
        if (!chartInstance) return;
        chartInstance.setOption({
            tooltip: { trigger: 'axis' },
            grid: { left: '3%', right: '5%', bottom: '3%', containLabel: true },
            xAxis: { type: 'value' },
            yAxis: {
                type: 'category',
                data: [...props.categories].reverse()
            },
            series: [{
                data: [...props.data].reverse(),
                type: 'bar',
                label: { show: true, position: 'right' },
                itemStyle: { color: props.color }
            }]
        });
    };

    onUnmounted(() => {
        chartInstance?.dispose();
    });
</script>

<style lang="less" scoped>
    .chart-card {
        border-radius: 8px;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);

        :deep(.ant-card-head) {
            border-bottom: none;
            padding: 16px 20px 0;

            .ant-card-head-title {
                font-size: 16px;
                font-weight: 500;
                color: #262626;
            }
        }

        :deep(.ant-card-body) {
            padding: 0 20px 20px;
        }
    }

    .full-width-card {
        grid-column: span 4;

        @media (max-width: 1400px) {
            grid-column: span 2;
        }

        @media (max-width: 768px) {
            grid-column: span 1;
        }
    }

    .chart-container {
        width: 100%;
        height: 350px;
    }
</style>
