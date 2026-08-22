import type { DashboardData } from '@/types/api'
import type { EChartsOption } from 'echarts';
import { get } from '@/services/apiUtils';
import { h, reactive, ref, toRefs, computed } from 'vue';
import {
    FileTextOutlined,
    UserOutlined,
    CommentOutlined,
    EyeOutlined,
} from '@ant-design/icons-vue';
import {
    buildBarOption,
    buildLineOption,
    buildPieOption,
    buildRankOption
} from '@/utils/chartOptions';

export function useDashboard() {
    const dashboardData = reactive<DashboardData>({
        statsData: [],
        articlePublishData: { xData: [], yData: [], color: '' },
        newUserTrendData: { xData: [], yData: [], color: '' },
        pieChartData: [],
        chartColors: [],
        categoryData: [],
        readRankData: { title: '', categories: [], data: [], color: '' },
        tagFrequencyData: { xData: [], yData: [], color: '' }
    })

    const { statsData, pieChartData, articlePublishData, newUserTrendData, chartColors,
        categoryData, readRankData, tagFrequencyData } = toRefs(dashboardData)

    const loading = ref(false)

    // 图标映射（把接口返回的字符串转成实际图标组件）
    const iconMap = {
        FileTextOutlined: FileTextOutlined,
        UserOutlined: UserOutlined,
        CommentOutlined: CommentOutlined,
        EyeOutlined: EyeOutlined
    };

    // 获取图标组件的函数
    const getIcon = (iconName: string) => {
        const IconComponent = iconMap[iconName as keyof typeof iconMap];
        return IconComponent ? h(IconComponent) : null;
    };

    const articleBarOption = computed<EChartsOption>(() => buildBarOption({
        xData: articlePublishData.value.xData,
        yData: articlePublishData.value.yData,
        color: articlePublishData.value.color
    }));

    const newUserLineOption = computed<EChartsOption>(() => buildLineOption({
        xData: newUserTrendData.value.xData,
        yData: newUserTrendData.value.yData,
        color: newUserTrendData.value.color
    }));

    const tagBarOption = computed<EChartsOption>(() => buildBarOption({
        xData: tagFrequencyData.value.xData,
        yData: tagFrequencyData.value.yData,
        color: tagFrequencyData.value.color
    }));

    const readRankOption = computed<EChartsOption>(() => buildRankOption({
        data: readRankData.value.data,
        categories: readRankData.value.categories,
        color: readRankData.value.color
    }));

    const categoryPieOption = computed<EChartsOption>(() => buildPieOption({
        data: categoryData.value
    }));

    const pieChartOptions = computed(() => pieChartData.value.map((item, i) => ({
        title: item.title,
        option: buildPieOption({
            data: item.data,
            colors: chartColors.value[i]
        }) as EChartsOption
    })));

    const fetchDashboardData = async () => {
        loading.value = true
        const result = await get('/dashboard')
        if (result.success) {
            Object.assign(dashboardData, result.data.data)
        }
        loading.value = false
    }

    return {
        dashboardData,
        statsData,
        pieChartData,
        articlePublishData,
        newUserTrendData,
        chartColors,
        categoryData,
        readRankData,
        tagFrequencyData,
        loading,
        articleBarOption,
        newUserLineOption,
        tagBarOption,
        readRankOption,
        categoryPieOption,
        pieChartOptions,
        getIcon,
        fetchDashboardData
    }
}
