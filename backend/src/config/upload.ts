import dotenv from 'dotenv'
import path from 'path'

dotenv.config()

/**
 * 上传文件保存目录（绝对路径）。
 * 通过环境变量 UPLOAD_DIR 配置，便于跨平台 / 多环境部署。
 */
export const UPLOAD_DIR = process.env.UPLOAD_DIR
    ? path.resolve(process.env.UPLOAD_DIR)
    : path.resolve(process.cwd(), 'uploads')

/** 静态资源访问前缀（与 app.ts 中的 express.static 挂载路径保持一致） */
export const UPLOAD_URL_PREFIX = '/uploads'

/** 歌词文件保存目录（绝对路径） */
export const LYRICS_DIR = path.resolve(process.cwd(), 'public/lyrics')

/** 歌词文件访问前缀 */
export const LYRICS_URL_PREFIX = '/lyrics'

/** 允许上传的图片 mimetype 列表 */
export const ALLOWED_IMAGE_MIMETYPES = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/gif'
]

/** 允许上传的图片扩展名列表（小写，含点号） */
export const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif']

/** 单文件最大体积（5MB） */
export const MAX_FILE_SIZE = 5 * 1024 * 1024
