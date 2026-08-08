import Songs from "@/models/Songs"
import SongTag from "@/models/Song_tags"
import fs from 'fs'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'
import { UPLOAD_DIR, UPLOAD_URL_PREFIX, LYRICS_DIR, LYRICS_URL_PREFIX } from '@/config/upload'

/**
 * 创建歌曲（含可选歌词文件和封面图片）
 * @param data 歌曲基本信息，song_tags 传中文标签名
 * @param files 可选的歌词文件和封面图片
 * @returns 新建的歌曲文档
 */
export async function createSong(data: {
    name: string
    singer: string
    cover: string
    duration: string
    song_tags: string
    playlist_id?: string
}, files?: { lrcFile?: Express.Multer.File[], coverFile?: Express.Multer.File[] }) {
    // 根据标签名查找对应的 ObjectId
    const tag = await SongTag.findOne({
        name: data.song_tags,
        deleted: false,
        status: 'ACTIVE'
    })

    if (!tag) {
        throw new Error(`标签 "${data.song_tags}" 不存在或未启用`)
    }

    // 处理封面图片：保存到集中配置的上传目录
    let coverPath = data.cover || ''
    const coverFile = files?.coverFile?.[0]
    if (coverFile) {
        const ext = path.extname(coverFile.originalname || '').toLowerCase()
        const fileName = `${uuidv4()}${ext || '.jpg'}`

        if (!fs.existsSync(UPLOAD_DIR)) {
            fs.mkdirSync(UPLOAD_DIR, { recursive: true })
        }

        fs.writeFileSync(path.join(UPLOAD_DIR, fileName), coverFile.buffer)
        coverPath = `${UPLOAD_URL_PREFIX}/${fileName}`
    }

    // 创建歌曲
    const songDoc = await Songs.create({
        name: data.name,
        singer: data.singer,
        cover: coverPath,
        duration: data.duration,
        song_tags: tag._id,
        playlist_id: data.playlist_id || undefined,
        playback: 0,
        likes: 0,
        deleted: false,
    })

    // 如果有歌词文件，保存到集中配置的歌词目录并更新 lrcPath
    const lrcFile = files?.lrcFile?.[0]
    if (lrcFile) {
        const fileName = `${songDoc._id}.lrc`

        if (!fs.existsSync(LYRICS_DIR)) {
            fs.mkdirSync(LYRICS_DIR, { recursive: true })
        }

        const filePath = path.join(LYRICS_DIR, fileName)
        fs.writeFileSync(filePath, lrcFile.buffer)

        songDoc.lrcPath = `${LYRICS_URL_PREFIX}/${fileName}`
        await songDoc.save()
    }

    return songDoc
}
