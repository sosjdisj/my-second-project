import RolePermissions from "@/models/Role_permissions";
import Permission from "@/models/Permissions";
import { Response } from 'express'
import { prisma } from "@/config/db";
import { getAuthenticatedUser } from '@/utils/validateQueryParams'

export const verifyPermission = (requiredPermission: string) => {
    return async (req: any, res: Response, next: any) => {
        try {
            // 因为你用了 express-jwt，数据在 req.auth
            // 既然你确定是 userId，那就直接取
            const userId = getAuthenticatedUser(req, res)

            // 执行复用函数，得到 string[]
            const permissionKeys = await getUserPermissions(userId);
            // 这里的 permissionKeys 明确是 string[]，所以 .includes 正常工作
            if (permissionKeys.includes(requiredPermission)) {
                return next();
            }

            res.status(403).json({
                code: 403,
                message: "权限不足",
            });

        } catch (error) {
            res.status(500).json({ code: 500, message: "服务器权限校验异常" });
        }
    };
};


export async function getUserPermissions(userId: number) {
    const user = await prisma.user.findUnique({
        where: { user_id: userId, deleted: 0 },
        select: { role_id: true, account_status: true }
    });

    if (!user || user.account_status !== 'ACTIVE' || !user.role_id) {
        return [];
    }

    const roleDoc = await RolePermissions.findOne({
        roleId: user.role_id
    });

    if (!roleDoc || !roleDoc.permissionIds) {
        return [];
    }

    const permissions = await Permission.find({
        _id: { $in: roleDoc.permissionIds }
    });

    return permissions.map(p => p.permissionCode);
}