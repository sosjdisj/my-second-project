import { createRouter, createWebHashHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { get } from '@/services/apiUtils'

// 业务路由：均以 Content.vue 作为布局壳，子路由 path 以 / 开头按绝对路径匹配
// 这样菜单 key、面包屑路径都无需改动
const routes = [
  {
    name: '登录',
    path: '/login',
    component: () => import('@/components/app/Login.vue')
  },
  {
    path: '/',
    component: () => import('@/components/app/Content.vue'),
    children: [
      { path: '', redirect: '/home' },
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
        name: '数据概览',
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
      },
      {
        name: '新增歌曲',
        path: '/songAdd',
        component: () => import('@/views/SongAdd/index.vue')
      }
    ]
  },
  // 404 兜底
  { path: '/:pathMatch(.*)*', redirect: '/home' }
]

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes,
})

// 标记本次会话是否已尝试恢复用户信息（避免每次导航都打 /verify）
let sessionVerified = false

router.beforeEach(async (to) => {
  const token = localStorage.getItem('adminToken')

  // 登录页：已登录则跳首页，未登录放行
  if (to.path === '/login') {
    return token ? '/home' : true
  }

  // 其他页面：无 token 跳登录
  if (!token) {
    return '/login'
  }

  // 刷新页面后 store 会丢失，但 localStorage 有 token：
  // 首次进入受保护页时调 /verify 恢复一次用户信息
  const userStore = useUserStore()
  if (!sessionVerified && !userStore.adminToken) {
    sessionVerified = true
    try {
      const res = await get('/verify')
      if (res.success) {
        const u = res.data.data
        userStore.setUserInfo(token, u.username, u.avatar, u.permissions)
      } else {
        localStorage.removeItem('adminToken')
        userStore.clearUserInfo()
        return '/login'
      }
    } catch {
      // verify 失败（token 失效且续签也失败）：清登录态，跳登录
      localStorage.removeItem('adminToken')
      userStore.clearUserInfo()
      return '/login'
    }
  }

  return true
})

export default router
