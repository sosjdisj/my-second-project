import Article from '@/models/Article';
import Categories from '@/models/Categories'; // 刚提供的分类模型
import Tags from '@/models/Tags'; // 刚提供的标签模型
import Comments from '@/models/Comments';
import { prisma } from '@/config/db'

// MySQL 返回类型定义
interface UserTrendRow {
    date: string;
    count: bigint;
}

export async function getDashboardData() {
    const [
        // --- MySQL (Prisma) ---
        userCount,
        userTrendRaw,

        // --- MongoDB (Mongoose 聚合) ---
        dashboardStats,
        commentCount
    ] = await Promise.all([
        // 1. MySQL: 用户总数
        prisma.user.count({ where: { deleted: 0 } }),

        // 2. MySQL: 近5天用户趋势
        prisma.$queryRaw<UserTrendRow[]>`
                SELECT DATE_FORMAT(publish_time, '%m-%d') as date, COUNT(*) as count
                FROM User
                WHERE publish_time >= DATE_SUB(CURDATE(), INTERVAL 5 DAY)
                GROUP BY date ORDER BY date ASC
            `,

        // 3. MongoDB: 一次性聚合所有业务数据
        Article.aggregate([
            {
                $facet: {
                    // 基础统计 (文章、阅读)
                    "baseStats": [
                        {
                            $group: {
                                _id: null,
                                totalArticles: { $sum: 1 },
                                totalViews: { $sum: "$pageViews" }
                            }
                        }
                    ],
                    // 文章状态分布 (饼图1)
                    "statusDist": [
                        { $group: { _id: "$status", value: { $sum: 1 } } }
                    ],
                    // 文章分类分布 (需要联表查询 Category Name)
                    "categoryDist": [
                        { $group: { _id: "$category", value: { $sum: 1 } } },
                        { $lookup: { from: "categories", localField: "_id", foreignField: "_id", as: "catInfo" } },
                        { $unwind: "$catInfo" },
                        { $project: { name: "$catInfo.name", value: 1, _id: 0 } }
                    ],
                    // 标签频率 (柱状图/词云)
                    "tagStats": [
                        { $group: { _id: "$tag", value: { $sum: 1 } } },
                        { $lookup: { from: "tags", localField: "_id", foreignField: "_id", as: "tagInfo" } },
                        { $unwind: "$tagInfo" },
                        { $project: { name: "$tagInfo.name", value: 1, _id: 0 } },
                        { $sort: { value: -1 } },
                        { $limit: 10 }
                    ],
                    // 阅读量 Top 5
                    "topArticles": [
                        { $sort: { pageViews: -1 } },
                        { $limit: 5 },
                        { $project: { title: 1, pageViews: 1 } }
                    ]
                }
            }
        ]),

        // 4. MongoDB: 评论总数从 Comments 集合统计（未软删除）
        Comments.countDocuments({ deleted: false })
    ]);

    // --- 数据清洗提取 ---
    const stats = dashboardStats[0].baseStats[0] || { totalArticles: 0, totalViews: 0 };
    const { statusDist, categoryDist, tagStats, topArticles } = dashboardStats[0];

    // --- 组装前端需要的格式 ---
    const finalData = {
        // 顶部卡片
        statsData: [
            { label: '文章总数', value: stats.totalArticles, color: '#5470c6', icon: 'FileTextOutlined' },
            { label: '用户总数', value: userCount, color: '#91cc75', icon: 'UserOutlined' },
            { label: '评论总数', value: commentCount, color: '#fac858', icon: 'CommentOutlined' },
            { label: '访问总量', value: stats.totalViews, color: '#ee6666', icon: 'EyeOutlined' }
        ],
        // MySQL 趋势图
        newUserTrendData: {
            xData: userTrendRaw.map(r => r.date),
            yData: userTrendRaw.map(r => Number(r.count)),
            color: '#91cc75'
        },
        // 饼图：状态分布
        pieChartData: [
            {
                title: '文章状态分布',
                data: statusDist.map((d: { _id: any; value: number; }) => ({ name: d._id || '未知', value: d.value }))
            }
        ],
        // 饼图：分类占比
        categoryData: categoryDist, // 结构已经是 [{name, value}]
        // 排行榜
        readRankData: {
            title: '文章阅读量 Top 5',
            categories: topArticles.map((a: { title: string; }) => a.title),
            data: topArticles.map((a: { pageViews: number; }) => a.pageViews),
            color: '#ee6666'
        },
        // 标签频率
        tagFrequencyData: {
            xData: tagStats.map((t: { name: string; }) => t.name),
            yData: tagStats.map((t: { value: number; }) => t.value),
            color: '#91cc75'
        }
    };

    return finalData

};