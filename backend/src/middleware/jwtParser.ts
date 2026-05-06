import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';

// 扩展 Request 接口，添加 user 属性
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: number;
        username: string;
        [key: string]: any;
      };
    }
  }
}

/**
 * JWT解析中间件（不拒绝无token请求）
 */
export const jwtParser = (req: Request, res: Response, next: NextFunction) => {
  // 从请求头获取token
  const authHeader = req.headers.authorization;
  
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7); // 移除 'Bearer ' 前缀
    const userInfo = verifyToken(token);
    
    if (userInfo) {
      req.user = userInfo;
    }
  }
  
  // 无论是否有token，都继续执行后续中间件
  next();
};
