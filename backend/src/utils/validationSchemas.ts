import Joi from "joi"

export const idSchema = Joi.object({
    id: Joi.string().required()
        .pattern(/^[0-9a-fA-F]{24}$/) // 匹配24位十六进制字符串
})

export const selectedUserId = Joi.object({
    id: Joi.number().integer().min(0)
})

export const PageQuerySchema = Joi.object({
    page: Joi.number().integer().min(1).default(1),
    size: Joi.number().integer().min(1).max(15).default(10)
})

export const userValidationSchem = Joi.object({
    username: Joi.string().required().trim().min(2).max(20),
    // 前端已对密码做 SHA256 哈希，此处校验 64 位 hex，确保传输的是哈希值而非明文
    password: Joi.string().pattern(/^[a-fA-F0-9]{64}$/).required().messages({
        'string.pattern.base': '密码格式非法，请通过页面提交'
    }),
    role: Joi.string().trim().valid('user', 'admin').required(),
    signature: Joi.string().max(100).optional(),
    accountStatus: Joi.string().valid('ACTIVE', 'BANNED').default('ACTIVE'),
    phone: Joi.string().pattern(/^1[3-9]\d{9}$/).required(),
    code: Joi.string().length(6).required(),
})

export const userFilterSchema = Joi.object({
    username: Joi.string().trim().min(2).max(20).optional(),
    roleName: Joi.string().trim().min(1).max(50).optional(),
    account_status: Joi.string().valid('ACTIVE', 'BANNED').optional(),
}).concat(PageQuerySchema)

export const idArrSchema = Joi.object({
    ids: Joi.array().items(
        Joi.number().integer()
    ).min(1).required()
})

export const idStringArr = Joi.array().items(
    Joi.string().trim().min(1).required()
)

export const updateUserSchema = Joi.object({
    username: Joi.string().trim().min(2).max(20).optional(),
    roleName: Joi.string().trim().min(2).max(20).optional(),
    signature: Joi.string().max(100).allow('').optional(),
    account_status: Joi.string().valid('ACTIVE', 'BANNED').optional(),
}).min(1)

export const CategoriesSchema = Joi.object({
    name: Joi.string().trim().min(2).max(20).required(),
    desc: Joi.string().trim().max(200).required(),
    icon: Joi.string().trim().max(10).required(),
    path: Joi.string().trim().required(),
    status: Joi.string().valid('ACTIVE', 'INACTIVE').default('ACTIVE')
})

export const updateCategoriesSchema = Joi.object({
    name: Joi.string().trim().min(2).max(20).optional(),
    desc: Joi.string().trim().max(200).optional(),
    icon: Joi.string().trim().max(10).optional(),
    path: Joi.string().trim().optional(),
    status: Joi.string().valid('ACTIVE', 'INACTIVE').default('ACTIVE').optional()
}).min(1);

export const categoriesFilterSchema = Joi.object({
    name: Joi.string().trim().min(1).max(20).optional(),
    desc: Joi.string().trim().min(1).max(200).optional(),
    status: Joi.string().valid('ACTIVE', 'INACTIVE').optional()
}).concat(PageQuerySchema)

export const tagsFilterSchema = Joi.object({
    name: Joi.string().trim().min(1).max(20).optional(),
    desc: Joi.string().trim().min(1).max(200).optional(),
    status: Joi.string().valid('ACTIVE', 'INACTIVE').optional()
}).concat(PageQuerySchema)

export const TagsSchema = Joi.object({
    name: Joi.string().trim().min(2).max(20).required(),
    desc: Joi.string().trim().max(200).required(),
    icon: Joi.string().trim().max(10).required(),
    path: Joi.string().trim().required(),
    status: Joi.string().valid('ACTIVE', 'INACTIVE').default('ACTIVE')
})

export const updateTagsSchema = Joi.object({
    name: Joi.string().trim().min(2).max(20).optional(),
    desc: Joi.string().trim().max(200).optional(),
    icon: Joi.string().trim().max(10).optional(),
    path: Joi.string().trim().optional(),
    status: Joi.string().valid('ACTIVE', 'INACTIVE').default('ACTIVE').optional()
}).concat(idSchema).min(2);

export const treeholeReviewSchema = Joi.object({
    reviewStatus: Joi.string().valid('APPROVED', 'REJECTED').required()
}).concat(idSchema);

export const treeholeFilterSchema = Joi.object({
    reviewStatus: Joi.string().valid('PENDING', 'APPROVED', 'REJECTED').optional(),
    username: Joi.string().trim().min(1).max(50).optional(),
    content: Joi.string().trim().min(1).max(500).optional(),
}).concat(PageQuerySchema)

export const commentsReviewSchema = Joi.array().items(
    Joi.object({
        status: Joi.string().valid('PENDING', 'APPROVED', 'REJECTED').required()
    }).concat(idSchema)
)

export const commentsFilterSchema = Joi.object({
    username: Joi.string().trim().min(1).max(50).optional(),
    content: Joi.string().trim().min(1).max(500).optional(),
    title: Joi.string().trim().min(1).max(200).optional(),
}).concat(PageQuerySchema)

export const userMessageFilterSchema = Joi.object({
    username: Joi.string().trim().min(1).max(100).optional(),
}).concat(PageQuerySchema)

export const BlacklistSchema = Joi.object({
    userId: Joi.number().integer().min(1).required(),
    reason: Joi.string().trim().max(500).required(),
})

export const createBlacklistSchema = Joi.object({
    username: Joi.string().trim().min(2).max(20).required(),
    reason: Joi.string().trim().max(500).required(),
})

export const updateBlacklistSchema = Joi.object({
    reason: Joi.string().trim().max(500).optional(),
}).concat(idSchema).min(2);

export const blacklistFilterSchema = Joi.object({
    username: Joi.string().trim().min(1).max(50).optional(),
    reason: Joi.string().trim().min(1).max(500).optional(),
}).concat(PageQuerySchema)

// 子菜单 Schema
const ChildMenuSchema = Joi.object({
    menuName: Joi.string().trim().min(2).max(50).required(),
    routePath: Joi.string().trim().max(200).optional(),
    componentPath: Joi.string().trim().max(200).required(),
    menuStatus: Joi.string().valid('ACTIVE', 'INACTIVE').default('ACTIVE'),
    hidden: Joi.boolean().default(false),
    menuDesc: Joi.string().trim().max(200).optional(),
});

export const MenuSchema = Joi.object({
    menuName: Joi.string().trim().min(2).max(50).required(),
    routePath: Joi.string().trim().max(200).required(),
    componentPath: Joi.string().trim().max(200).required(),
    menuStatus: Joi.string().valid('ACTIVE', 'INACTIVE').default('ACTIVE'),
    hidden: Joi.boolean().default(false),
    menuDesc: Joi.string().trim().max(200).required(),
    // 父级菜单 ID：为空创建一级菜单，传值则作为对应父级的子菜单
    parentId: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).optional().allow('', null),
    // children: Joi.array().items(ChildMenuSchema).optional(),
})

export const updateMenuSchema = Joi.object({
    menuName: Joi.string().trim().min(2).max(50).optional(),
    routePath: Joi.string().trim().max(200).optional(),
    componentPath: Joi.string().trim().max(200).optional(),
    menuStatus: Joi.string().valid('ACTIVE', 'INACTIVE').optional(),
    hidden: Joi.boolean().optional(),
    menuDesc: Joi.string().trim().max(200).optional(),
    // children: Joi.array().items(ChildMenuSchema).optional(),
}).concat(idSchema).min(2);

export const menuFilterSchema = Joi.object({
    menuName: Joi.string().trim().min(1).max(50).optional(),
    menuDesc: Joi.string().trim().min(1).max(200).optional(),
    menuStatus: Joi.string().valid('ACTIVE', 'INACTIVE').optional(),
    hidden: Joi.boolean().optional(),
    routePath: Joi.string().trim().min(1).max(100).optional(),
    componentPath: Joi.string().trim().min(1).max(100).optional(),
}).concat(PageQuerySchema)

export const RoleSchema = Joi.object({
    roleName: Joi.string().trim().min(2).max(50).required(),
    roleCode: Joi.string().trim().min(2).max(50).required(),
    roleStatus: Joi.string().valid('ACTIVE', 'INACTIVE').default('ACTIVE'),
    roleDesc: Joi.string().trim().max(500).default('')
})

export const updateRoleSchema = Joi.object({
    roleName: Joi.string().trim().min(2).max(50).optional(),
    roleCode: Joi.string().trim().min(2).max(50).optional(),
    roleStatus: Joi.string().valid('ACTIVE', 'INACTIVE').optional(),
    roleDesc: Joi.string().trim().max(500).optional()
}).concat(idSchema).min(2);

export const roleFilterSchema = Joi.object({
    roleName: Joi.string().trim().min(1).max(50).optional(),
    roleStatus: Joi.string().valid('ACTIVE', 'INACTIVE').optional(),
    roleCode: Joi.string().trim().min(1).max(50).optional(),
    roleDesc: Joi.string().trim().min(1).max(500).optional()
}).concat(PageQuerySchema)

export const PermissionSchema = Joi.object({
    permissionName: Joi.string().trim().min(2).max(50).required(),
    permissionCode: Joi.string().trim().min(2).max(50).required(),
    moduleName: Joi.string().trim().min(2).max(50).required(),
    permissionStatus: Joi.string().valid('ACTIVE', 'INACTIVE').default('ACTIVE')
})

export const updatePermissionSchema = Joi.object({
    permissionName: Joi.string().trim().min(2).max(50).optional(),
    permissionCode: Joi.string().trim().min(2).max(50).optional(),
    moduleName: Joi.string().trim().min(2).max(50).optional(),
    permissionStatus: Joi.string().valid('ACTIVE', 'INACTIVE').optional()
}).min(1);

export const permissionFilterSchema = Joi.object({
    permissionName: Joi.string().trim().min(1).max(50).optional(),
    permissionCode: Joi.string().trim().min(1).max(50).optional(),
    moduleName: Joi.string().trim().min(1).max(50).optional(),
    permissionStatus: Joi.string().valid('ACTIVE', 'INACTIVE').optional()
}).concat(PageQuerySchema)

export const ArticleSchema = Joi.object({
    title: Joi.string().trim().min(2).max(100).required(),
    category: Joi.string().trim().required(),
    tag: Joi.string().trim().required(),
    content: Joi.string().trim().min(1).required(),
    status: Joi.string().valid('PUBLIC', 'DRAFT', 'RECYCLE').default('DRAFT')
})

export const updateArticleSchema = Joi.object({
    title: Joi.string().trim().min(2).max(100).optional(),
    category: Joi.string().trim().optional(),
    tag: Joi.string().trim().optional(),
    content: Joi.string().trim().min(1).optional(),
    status: Joi.string().valid('PUBLIC', 'DRAFT', 'RECYCLE').optional()
}).min(2);

export const batchUpdateArticleSchema = Joi.array().items(
    Joi.object({
        id: Joi.string().trim().required(),
        status: Joi.string().valid('PUBLIC', 'DRAFT', 'RECYCLE').required()
    })
).min(1)

export const articleFilterSchema = Joi.object({
    title: Joi.string().trim().min(1).max(100).optional(),
    category: Joi.string().trim().optional(),
    tag: Joi.string().trim().optional(),
    status: Joi.string().valid('PUBLIC', 'DRAFT', 'RECYCLE').optional()
}).concat(PageQuerySchema)

export const createSongSchema = Joi.object({
    name: Joi.string().trim().max(100).required().messages({
        'string.empty': '歌曲名称不能为空',
        'any.required': '歌曲名称不能为空'
    }),
    singer: Joi.string().trim().max(100).required().messages({
        'string.empty': '歌手名称不能为空',
        'any.required': '歌手名称不能为空'
    }),
    cover: Joi.string().trim().allow('').default(''),
    duration: Joi.string().trim().required().messages({
        'string.empty': '歌曲时长不能为空',
        'any.required': '歌曲时长不能为空'
    }),
    song_tags: Joi.string().trim().required().messages({
        'string.empty': '歌曲标签不能为空',
        'any.required': '歌曲标签不能为空'
    }),
    playlist_id: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).optional().allow('')
})