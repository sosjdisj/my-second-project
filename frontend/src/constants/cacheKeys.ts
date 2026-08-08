export const CACHE_KEYS = {
    FRONTEND_ARTICLE_DATA: 'frontend_article_data',
    TREE_HOLE_BULLET_DATA: 'tree_Hole_Bullet_Data',
    FRONTEND_SINGLE_ARTICLE_DATA: 'frontend_single_article_data',
    USER_COMMENT_DATA: 'user_comment_data',
    TREE_HOLE_AUDIT_DETAIL: 'tree_hole_audit_detail',
    TAGS_LIST: 'tags_list',
    COMMENT_LIST: 'comment_list',
    USER_MANAGEMENT: 'user_management',
    ROLE_LIST: 'role',
    MENU_MANAGE_LIST: 'menu_manage_list',
    PERMISSION_LIST: 'permission_list',
    BLACK_LIST: 'black_list',
    SONGS_LIST: 'songs_list'
}

export const statusMap = {
    PUBLIC: '已发布',
    DRAFT: '草稿',
    RECYCLE: '回收站'
}

export const statusTextToValue = {
    '已发布': 'PUBLIC',
    '草稿': 'DRAFT',
    '回收站': 'RECYCLE'
}

export const tagCategoryStatusMap = {
    ACTIVE: true,
    INACTIVE: false
}

export const tagCategoryStatusValueToKey = {
    true: 'ACTIVE',
    false: 'INACTIVE'
}

export const auditStatusMap = {
    PENDING: '待审核',
    APPROVED: '已通过',
    REJECTED: '未通过'
}

export const auditStatusValueToKey = {
    '待审核': 'PENDING',
    '已通过': 'APPROVED',
    '未通过': 'REJECTED'
}

export const userStatusMap = {
    ACTIVE: false,
    BLACKLISTED: true
}

export const userStatusTextMap = {
    ACTIVE: '正常',
    BLACKLISTED: '拉黑'
}

export const userStatusValueToKey = {
    false: 'ACTIVE',
    true: 'BLACKLISTED'
}

export const menuStatusMap = {
    ACTIVE: '启用',
    INACTIVE: '禁用'
}

export const menuStatusValueToKey = {
    '启用': 'ACTIVE',
    '禁用': 'INACTIVE'
}