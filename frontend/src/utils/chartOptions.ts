import type { EChartsOption } from 'echarts';

interface PieDataItem {
    value: number;
    name: string;
}

export function buildLineOption(opts: {
    xData: string[];
    yData: number[];
    color?: string;
    showArea?: boolean;
    smooth?: boolean;
}): EChartsOption {
    const { color = '#91cc75', showArea = true, smooth = true } = opts;
    return {
        tooltip: { trigger: 'axis' },
        xAxis: {
            type: 'category',
            data: opts.xData,
            boundaryGap: false
        },
        yAxis: { type: 'value' },
        series: [{
            data: opts.yData,
            type: 'line',
            smooth,
            areaStyle: showArea ? { opacity: 0.2 } : undefined,
            itemStyle: { color }
        }]
    };
}

export function buildBarOption(opts: {
    xData: string[];
    yData: number[];
    color?: string;
}): EChartsOption {
    const { color = '#5470c6' } = opts;
    return {
        tooltip: { trigger: 'axis' },
        xAxis: { type: 'category', data: opts.xData },
        yAxis: { type: 'value' },
        series: [{
            data: opts.yData,
            type: 'bar',
            itemStyle: { color }
        }]
    };
}

export function buildPieOption(opts: {
    data: PieDataItem[];
    colors?: string[];
}): EChartsOption {
    const { colors = ['#5470c6', '#91cc75', '#fac858'] } = opts;
    return {
        color: colors,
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
                data: opts.data
            }
        ]
    };
}

export function buildRankOption(opts: {
    data: number[];
    categories: string[];
    color?: string;
}): EChartsOption {
    const { color = '#ee6666' } = opts;
    return {
        tooltip: { trigger: 'axis' },
        grid: { left: '3%', right: '5%', bottom: '3%', containLabel: true },
        xAxis: { type: 'value' },
        yAxis: {
            type: 'category',
            data: [...opts.categories].reverse()
        },
        series: [{
            data: [...opts.data].reverse(),
            type: 'bar',
            label: { show: true, position: 'right' },
            itemStyle: { color }
        }]
    };
}
