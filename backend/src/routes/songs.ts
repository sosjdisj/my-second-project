import express from 'express'
import { asyncHandler } from '@/middleware/asyncHandler'
import * as songsController from '@/controller/songs.controller'
import { uploadSongWithLrc } from '@/utils/fileUpload'
import { verifyPermission } from '@/utils/permissionMiddleware'

const router = express.Router()

// 创建歌曲（可同时上传歌词文件和封面图片）
router.post('', verifyPermission('song:create'), uploadSongWithLrc, asyncHandler(songsController.createSong))

export default router
