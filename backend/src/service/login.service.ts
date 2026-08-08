import { prisma } from '@/config/db';
import bcrypt from 'bcryptjs'
import { getUserPermissions } from '@/utils/permissionMiddleware'

/**
 * 验证用户登录凭据
 * @param username - 用户名
 * @param password - 密码（前端已做 SHA256 哈希）
 * @returns 验证成功返回用户信息，失败统一返回 null（不区分用户名或密码错误，避免用户名枚举）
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
    if (!isPwdValid) return null;

    const permissions = await getUserPermissions(user.user_id)

    return {
        user_id: user.user_id,
        username: user.username,
        avatar: user.cover,
        permissions
    };
}