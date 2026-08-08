
export interface DataType {
    id: string;
    _id: string;
    username: string;
    timestamp: Date;
    content: string;
}

// 定义 文章列表的数据接口
export interface Article {
    id: string;
    cover: string;
    title: string;
    category: string;
    tag: string;
    status: string
    published: Date; // 或更精确的类型如 `${number}-${number}-${number}`
    content: string
}

// 定义树洞评论数据的接口（首字母大写，语义化命名）
export interface TreeHoleComment {
    // 唯一标识
    id: string;
    // 头像地址（空字符串或图片 URL）
    avatar: string;
    // 用户昵称
    username: string;
    // 审核状态（约束固定可选值，避免随意输入无效状态）
    reviewStatus: string;
    // 树洞内容
    content: string;
    createTime: Date
}

export interface TagsCategorysList {
    id: string;
    _id: string
    name: string;
    icon: string;
    articleCount: string;
    desc: string;
    publishTime: Date,
    switchStatus: boolean
}

export interface CommentList {
    id: string;
    _id: string;
    username: string;
    title: string;
    avatar: string;
    content: string;
    switchStatus: boolean;
    createTime: string;
}

export interface UserList {
    id: string,
    username: string,
    avatar: string;
    createTime: Date,
    updateTime: Date,
    signature: string
}

export interface RoleList {
    id: string;
    _id: string;
    roleName: string,
    roleCode: string,
    roleStatus: string,
    createTime: Date,
    updateTime: Date,
    roleDesc: string
}

export interface MenuList {
    id: string,
    _id: string;
    menuName: string,
    routePath: string,
    componentPath: string,
    menuStatus: string,
    hidden: boolean,
    menuDesc: string,
    createTime: Date,
    updateTime: Date,
}

export interface PermissonList {
    id: string,
    _id: string;
    permissionName: string,
    permissionCode: string,
    moduleName: string,
    permissionStatus: string
}

export interface BlackList {
    id: string,
    _id: string;
    username: string,
    reason: string,
    createdAt: Date,
}

// 定义歌曲数据接口
export interface Song {
    id: string;
    _id: string;
    name: string;
    singer: string;
    cover: string;
    duration: string;
    song_tags: string;
    playlist_id: string;
    lrc: string;
    lrcPath: string;
}

// 1. 统计卡片类型
interface StatCardItem {
    label: string;
    value: number;
    color: string;
    icon: string; // 接口返回图标名称（如"FileTextOutlined"）
}

// 2. 基础图表数据类型（柱状图/折线图）
interface BaseChartData {
    xData: string[];
    yData: number[];
    color: string;
}

// 3. 饼图数据项类型
interface PieDataItem {
    value: number;
    name: string;
}

// 4. 饼图分组数据类型
interface PieChartGroup {
    title: string;
    data: PieDataItem[];
}

// 5. 阅读排行数据类型
interface RankChartData {
    title: string;
    categories: string[];
    data: number[];
    color: string;
}

// 6. 大屏整体数据类型（核心）
export interface DashboardData {
    statsData: StatCardItem[];
    articlePublishData: BaseChartData;
    newUserTrendData: BaseChartData;
    pieChartData: PieChartGroup[];
    chartColors: string[][];
    categoryData: PieDataItem[];
    readRankData: RankChartData;
    tagFrequencyData: BaseChartData;
}
