import express from 'express'
import { prisma } from '@/config/db'

const router = express.Router()

router.get('', async (req: any, res) => {

    const user = req.auth

    const userInfo = await prisma.user.findFirst({
        where: {
            user_id: user?.userId,
            deleted: 0
        }
    })

    return res.status(200).json({
        code: 200,
        message: 'tokne验证成功',
        data: {
            username: userInfo?.username,
            avatar: userInfo?.cover
        }
    })
})

export default router