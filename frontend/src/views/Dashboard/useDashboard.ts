import type { DashboardData } from '@/types/api'
import { get } from '@/services/apiUtils';
import { h, reactive, toRefs } from 'vue';
import {
    FileTextOutlined,
    UserOutlined,
    CommentOutlined,
    EyeOutlined,
} from '@ant-design/icons-vue';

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

    const fetchDashboardData = async () => {
        const result = await get('/dashboard')
        if (result.success) {
            Object.assign(dashboardData, result.data.data)
        }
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
        getIcon,
        fetchDashboardData
    }
}