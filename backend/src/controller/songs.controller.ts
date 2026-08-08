import { Request, Response } from 'express'
import * as songsService from '@/service/songs.service'
import { validateParams, safeJsonParse } from '@/utils/validateQueryParams'
import { createSongSchema } from '@/utils/validationSchemas'

/**
 * 创建歌曲（可同时上传歌词文件和封面图片）
 */
export async function createSong(req: Request, res: Response) {
    // 前端将 JSON 数据放在 data 字段中，multer 会将其作为字符串解析
    const parsedData = safeJsonParse(req.body.data, res)
    if (!parsedData) return

    const validateResult = validateParams(parsedData, res, createSongSchema)

    if (!validateResult.valid) return

    const files = req.files as { lrcFile?: Express.Multer.File[], coverFile?: Express.Multer.File[] }

    const song = await songsService.createSong(validateResult.data, files)

    return res.status(201).json({
        code: 201,
        message: '歌曲创建成功',
        data: song
    })
}
