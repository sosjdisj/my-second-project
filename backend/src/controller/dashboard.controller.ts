import { Request, Response } from 'express';
import * as dashboardService from '@/service/dashboard.service'

export async function getDashboardData(req: Request, res: Response) {
    const dashboardData = await dashboardService.getDashboardData()
    console.log(dashboardData)
    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: dashboardData
    })
}   