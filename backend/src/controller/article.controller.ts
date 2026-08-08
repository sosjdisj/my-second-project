import { Request, Response } from 'express';
import * as articleService from '@/service/article.service'
import { getAuthenticatedUser, validateParams, safeJsonParse } from '@/utils/validateQueryParams';
import {
    PageQuerySchema, idSchema, ArticleSchema,
    updateArticleSchema, idStringArr, articleFilterSchema,
    batchUpdateArticleSchema
} from '@/utils/validationSchemas';
import { mapField } from '@/utils/mapField';

const zhToEnMapping = {
    '已发布': 'PUBLIC',
    '草稿': 'DRAFT',
    '回收站': 'RECYCLE'
};

/**
 * 获取文章列表
 * @param req - 请求对象
 * @param res - 响应对象
 * @returns 文章列表
 */
export async function getArticles(req: Request, res: Response) {
    const validateResult = validateParams(req.query, res, PageQuerySchema)

    if (!validateResult.valid) return

    const { page, size } = validateResult.data

    const articles = await articleService.getArticles(page, size)

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            list: articles.articles,
            page,
            size,
            total: articles.total
        }
    })
}

/**
 * 根据条件筛选文章（title/category/tag 模糊匹配，status 精确匹配）
 */
export async function getFilteredData(req: Request, res: Response) {
    const validateResult = validateParams(req.query, res, articleFilterSchema)

    if (!validateResult.valid) return

    const { page, size, title, category, tag, status } = validateResult.data

    const selected = await articleService.getFilteredArticles(
        page,
        size,
        {
            title,
            category,
            tag,
            status
        }
    )

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            list: selected.articles,
            page,
            size,
            total: selected.total,
        }
    })
}

/**
 * 根据 ID 获取文章详情
 * @param req - 请求对象，包含文章 ID
 * @param res - 响应对象
 * @returns 文章详情
 */
export async function getArticleById(req: Request, res: Response) {
    const validateResult = validateParams(req.params, res, idSchema)

    if (!validateResult.valid) return

    const { id } = validateResult.data

    const selectedDetail = await articleService.getArticleById(id)

    return res.status(200).json({
        code: 200,
        message: '查询成功',
        data: {
            decodeURIetail: selectedDetail
        }
    })
}

/**
 * 创建文章
 * @param req - 请求对象，包含文章信息
 * @param res - 响应对象
 * @returns 创建成功提示
 */
export async function createArticle(req: Request, res: Response) {

    const parsedData = safeJsonParse(req.body.data, res)
    if (!parsedData) return

    const validateResult = validateParams(parsedData, res, ArticleSchema)

    if (!validateResult.valid) return;

    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    const coverFile = files?.cover?.[0];
    let coverUrl = '';
    if (coverFile) {
        coverUrl = `${process.env.BASE_URL}/uploads/${coverFile.filename}`;
    }

    const userId = getAuthenticatedUser(req, res)

    const { title, category, tag, content, status } = validateResult.data

    await articleService.createArticle({
        title,
        category,
        tag,
        userId,
        cover: coverUrl,
        content,
        status
    })

    return res.status(200).json({
        code: 200,
        message: '添加文章成功',
        data: null
    })
}

/**
 * 更新文章
 * @param req - 请求对象，包含文章 ID 和更新信息
 * @param res - 响应对象
 * @returns 更新成功提示
 */
export async function updateArticle(req: Request, res: Response) {

    const parsedData = safeJsonParse(req.body.data, res)
    if (!parsedData) return

    const validateResult = validateParams(parsedData, res, updateArticleSchema)

    if (!validateResult.valid) return;

    const idValidateResult = validateParams(req.params, res, idSchema)

    if (!idValidateResult.valid) return;

    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    const coverFile = files?.cover?.[0];
    let coverUrl = '';
    if (coverFile) {
        coverUrl = `${process.env.BASE_URL}/uploads/${coverFile.filename}`;
    }

    const result = mapField(validateResult.data, 'status', zhToEnMapping)
    const { title, category, tag, status } = result
    const { id } = idValidateResult.data

    await articleService.updateArticle(id, { title, category, tag, cover: coverUrl, status })

    return res.status(200).json({
        code: 200,
        message: '修改成功',
        data: null
    })
}

export async function batchUpdateArticles(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, batchUpdateArticleSchema)

    if (!validateResult.valid) return;

    const body = validateResult.data

    await articleService.batchUpdateArticles(body)

    return res.status(200).json({
        code: 200,
        message: `成功修改条数据`,
        data: null
    })
}

/**
 * 删除文章
 * @param req - 请求对象，包含文章 ID
 * @param res - 响应对象
 * @returns 删除成功提示
 */
export async function deleteArticle(req: Request, res: Response) {
    const validateResult = validateParams(req.body, res, idStringArr)

    if (!validateResult.valid) return;

    const ids = validateResult.data

    await articleService.deleteArticle(ids)

    return res.status(200).json({
        code: 200,
        message: `成功删除${ids.length}条数据`,
        data: null
    })
}
