import express from 'express'
import { prisma } from '@/config/db'
import { getUserPermissions } from '@/utils/permissionMiddleware'

const router = express.Router()

router.get('', async (req: any, res) => {

    const user = req.auth

    const userInfo = await prisma.user.findFirst({
        where: {
            user_id: user?.userId,
            deleted: 0
        }
    })

    // 重新下发权限码列表：刷新页面后前端 store 会丢失，前端依赖此字段恢复按钮级权限
    const permissions = userInfo
        ? await getUserPermissions(userInfo.user_id)
        : []

    return res.status(200).json({
        code: 200,
        message: 'tokne验证成功',
        data: {
            username: userInfo?.username,
            avatar: userInfo?.cover,
            permissions
        }
    })
})

export default router