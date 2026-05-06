<template>
    <a-card class="chart-card" :title="title" :bordered="false">
        <div class="chart-container" ref="chartRef"></div>
    </a-card>
</template>

<script lang="ts" setup>
    import * as echarts from 'echarts';
    import { ref, onMounted, onUnmounted, watch } from 'vue';

    interface DataItem {
        value: number;
        name: string;
    }

    interface Props {
        title: string;
        data: DataItem[];
        colors?: string[];
    }

    const props = withDefaults(defineProps<Props>(), {
        colors: () => ['#5470c6', '#91cc75', '#fac858']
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
    watch(() => props.data, () => {
        updateChart();
    }, { deep: true });

    // 更新图表配置
    const updateChart = () => {
        if (!chartInstance) return;
        chartInstance.setOption({
            color: props.colors,
            tooltip: {
                trigger: 'item',
                formatter: '{b}: {c} ({d}%)'
            },
            legend: {
                orient: 'horizontal',
                bottom: '5%',
                left: 'center',
                itemWidth: 10,
                itemHeight: 10,
                textStyle: {
                    fontSize: 12
                }
            },
            series: [
                {
                    type: 'pie',
                    radius: ['45%', '70%'],
                    center: ['50%', '45%'],
                    avoidLabelOverlap: false,
                    itemStyle: {
                        borderRadius: 6,
                        borderColor: '#fff',
                        borderWidth: 2
                    },
                    label: {
                        show: false,
                        position: 'center'
                    },
                    emphasis: {
                        label: {
                            show: true,
                            fontSize: 14,
                            fontWeight: 'bold'
                        },
                        itemStyle: {
                            shadowBlur: 10,
                            shadowOffsetX: 0,
                            shadowColor: 'rgba(0, 0, 0, 0.5)'
                        }
                    },
                    labelLine: {
                        show: false
                    },
                    data: props.data
                }
            ]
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
