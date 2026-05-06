<template>
    <a-card class="chart-card" :title="title" :bordered="false">
        <div class="chart-container" ref="chartRef"></div>
    </a-card>
</template>

<script lang="ts" setup>
    import * as echarts from 'echarts';
    import { ref, onMounted, onUnmounted } from 'vue';

    interface WordItem {
        name: string;
        symbolSize: number;
    }

    interface Props {
        title: string;
        data: WordItem[];
    }

    const props = defineProps<Props>();

    const chartRef = ref<HTMLDivElement | null>(null);
    let chartInstance: echarts.ECharts | null = null;

    onMounted(() => {
        if (chartRef.value) {
            chartInstance = echarts.init(chartRef.value);
            chartInstance.setOption({
                series: [{
                    type: 'graph',
                    layout: 'force',
                    data: props.data,
                    label: { show: true }
                }]
            });
        }
    });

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
