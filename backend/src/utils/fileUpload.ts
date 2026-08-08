import multer from 'multer'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'
import {
    UPLOAD_DIR,
    MAX_FILE_SIZE,
    ALLOWED_IMAGE_MIMETYPES,
    ALLOWED_IMAGE_EXTENSIONS
} from '@/config/upload'

const storage = multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname || '').toLowerCase()
        cb(null, `${uuidv4()}${ext || '.jpg'}`)
    },
})

/**
 * 双重校验图片：mimetype + 扩展名。
 * 仅依赖 mimetype 容易被伪造，加上扩展名校验可挡住大部分绕过。
 */
const imageFilter = (file: Express.Multer.File): boolean => {
    const ext = path.extname(file.originalname || '').toLowerCase()
    return ALLOWED_IMAGE_MIMETYPES.includes(file.mimetype) && ALLOWED_IMAGE_EXTENSIONS.includes(ext)
}

export const uploadAvatar = multer({
    storage,
    limits: { fileSize: MAX_FILE_SIZE },
    fileFilter: (req, file, cb: any) => {
        if (!imageFilter(file)) {
            return cb(new Error('仅支持上传图片格式：jpg/png/webp/gif'), false)
        }
        return cb(null, true)
    },
}).fields([{ name: 'cover', maxCount: 1 }])

// 创建歌曲时上传（同时接收 JSON 字段、歌词文件和封面图片）
export const uploadSongWithLrc = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_FILE_SIZE },
    fileFilter: (req, file, cb: any) => {
        if (file.fieldname === 'lrcFile') {
            const ext = path.extname(file.originalname).toLowerCase()
            if (ext !== '.lrc') {
                return cb(new Error('仅支持上传 .lrc 格式的歌词文件'), false)
            }
            return cb(null, true)
        }
        if (file.fieldname === 'coverFile') {
            if (!imageFilter(file)) {
                return cb(new Error('封面仅支持图片格式：jpg/png/webp/gif'), false)
            }
            return cb(null, true)
        }
        return cb(null, true)
    },
}).fields([
    { name: 'lrcFile', maxCount: 1 },
    { name: 'coverFile', maxCount: 1 }
])
