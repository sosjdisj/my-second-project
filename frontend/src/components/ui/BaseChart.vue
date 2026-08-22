<template>
    <a-card class="chart-card" :class="{ 'full-width-card': fullWidth }" :title="title" :bordered="false">
        <div class="chart-container" ref="chartRef" :style="{ height }"></div>
    </a-card>
</template>

<script lang="ts" setup>
    import * as echarts from 'echarts';
    import { ref, onMounted, onUnmounted, watch } from 'vue';

    interface Props {
        option: echarts.EChartsOption;
        title?: string;
        height?: string;
        fullWidth?: boolean;
        loading?: boolean;
    }

    const props = withDefaults(defineProps<Props>(), {
        title: undefined,
        height: '260px',
        fullWidth: false,
        loading: false
    });

    const chartRef = ref<HTMLDivElement | null>(null);
    let chartInstance: echarts.ECharts | null = null;
    let resizeObserver: ResizeObserver | null = null;

    onMounted(() => {
        if (!chartRef.value) return;
        chartInstance = echarts.init(chartRef.value);
        resizeObserver = new ResizeObserver(() => chartInstance?.resize());
        resizeObserver.observe(chartRef.value);
        updateChart();
    });

    watch(() => [props.option, props.loading], () => updateChart(), { deep: true });

    const updateChart = () => {
        if (!chartInstance) return;
        if (props.loading) {
            chartInstance.showLoading();
        } else {
            chartInstance.hideLoading();
            chartInstance.setOption(props.option, true);
        }
    };

    onUnmounted(() => {
        resizeObserver?.disconnect();
        resizeObserver = null;
        chartInstance?.dispose();
        chartInstance = null;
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
    }
</style>
