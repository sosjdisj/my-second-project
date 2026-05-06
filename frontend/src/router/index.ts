import { createRouter, createWebHistory, createWebHashHistory } from 'vue-router'

const routes = [
  {
    name: '首页',
    path: '/home',
    component: () => import('@/views/Home.vue')
  },
  {
    path: '/redirect',
    name: 'Redirect',
    component: () => import('@/views/Redirect.vue'),
  },
  {
    name: '数据大屏',
    path: '/dashboard',
    component: () => import('@/views/Dashboard/index.vue')
  },
  {
    name: '留言管理',
    path: '/message',
    component: () => import('@/views/UserMessage/index.vue')
  },
  {
    name: '文章列表',
    path: '/list',
    component: () => import('@/views/ArticleList/index.vue')
  },
  {
    name: '修改剪切板',
    path: '/publish',
    component: () => import('@/views/Publish/index.vue')
  },
  {
    name: '树洞管理',
    path: '/treeHoleManager',
    component: () => import('@/views/TreeHoleManager/index.vue')
  },
  {
    name: '树洞评论内容',
    path: '/treeholeAuditDetail',
    component: () => import('@/views/TreeholeAuditDetail/index.vue')
  },
  {
    name: '标签管理',
    path: '/tags',
    component: () => import('@/views/TagManagement/index.vue')
  },
  {
    name: '分类管理',
    path: '/categorys',
    component: () => import('@/views/CategoryManagement/index.vue')
  },
  {
    name: '评论管理',
    path: '/commentManager',
    component: () => import('@/views/CommentManager/index.vue')
  },
  {
    name: '用户管理',
    path: '/userManagement',
    component: () => import('@/views/UserManagement/index.vue')
  },
  {
    name: '角色管理',
    path: '/roleManagement',
    component: () => import('@/views/RoleManagement/index.vue')
  },
  {
    name: '菜单管理',
    path: '/menuManage',
    component: () => import('@/views/MenuManage/index.vue')
  },
  {
    name: '权限管理',
    path: '/permissionManager',
    component: () => import('@/views/PermissionManager/index.vue')
  },
  {
    name: '黑名单管理',
    path: '/blacklistManager',
    component: () => import('@/views/BlacklistManager/index.vue')
  },
  {
    name: '添加用户',
    path: '/userForm',
    component: () => import('@/views/UserForm/index.vue')
  }
]

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes,
})

// router.beforeEach(async (to, from, next) => {
//   next()
// })

export default router
