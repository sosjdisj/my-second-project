import { prisma } from '@/config/db';
import bcrypt from 'bcryptjs'
import { getUserPermissions } from '@/utils/permissionMiddleware'

/**
 * 验证用户登录凭据
 * @param username - 用户名
 * @param password - 密码
 * @returns 验证成功返回用户信息，失败返回 null
 */
export async function verifyLogin(username: string, password: string) {

    const user = await prisma.user.findFirst({
        where: {
            username,
            deleted: 0
        }
    })
    if (!user) return null;

    const isPwdValid = bcrypt.compareSync(password, user.password_hash);
    if (!isPwdValid) return false;

    const permissions = await getUserPermissions(user.user_id)

    return {
        user_id: user.user_id,
        username: user.username,
        avatar: user.cover,
        permissions
    };
}