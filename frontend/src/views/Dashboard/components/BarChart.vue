<template>
    <a-card class="chart-card" :title="title" :bordered="false">
        <div class="chart-container" ref="chartRef"></div>
    </a-card>
</template>

<script lang="ts" setup>
    import * as echarts from 'echarts';
    import { ref, onMounted, onUnmounted, watch } from 'vue';

    interface Props {
        title: string;
        xData: string[];
        yData: number[];
        color?: string;
    }

    const props = withDefaults(defineProps<Props>(), {
        color: '#5470c6'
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
    watch(() => [props.xData, props.yData], () => {
        updateChart();
    }, { deep: true });

    // 更新图表配置
    const updateChart = () => {
        if (!chartInstance) return;
        chartInstance.setOption({
            tooltip: { trigger: 'axis' },
            xAxis: { type: 'category', data: props.xData },
            yAxis: { type: 'value' },
            series: [{
                data: props.yData,
                type: 'bar',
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

    .chart-container {
        width: 100%;
        height: 260px;
    }
</style>
