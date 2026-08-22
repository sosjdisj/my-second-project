<template>
    <div class="container">
        <div :class="['Topone', { 'collapsed': state.collapsed }]">
            <div class="title">
                <div class="avatar-wrapper">
                    <img src="/2.png" alt="Ruyu-blog" class="logo-avatar">
                </div>
                <h3>Ruyu-blog</h3>
            </div>
            <div class="sidebar">
                <a-menu v-model:openKeys="state.openKeys" v-model:selectedKeys="state.selectedKeys" mode="inline"
                    theme="light" :inline-collapsed="state.collapsed" :items="items" @click="handleMenuClick"></a-menu>
            </div>
            <div class="Abutton">
                <a-button type="primary" @click="toggleCollapsed" class="bu">
                    <MenuUnfoldOutlined v-if="state.collapsed" />
                    <MenuFoldOutlined v-else />
                </a-button>
            </div>
        </div>
        <div class="content-area">
            <div>
                <!-- 使用Ant Design Vue的气泡卡片组件 -->
                <a-popover class="area">
                    <template #content>
                        <div>
                            <span style="cursor: pointer;" @click="handLogout">退出登录</span>
                        </div>
                    </template>
                    <div class="a">
                        <a-avatar size="small" style="background-color: #87d068;">测试</a-avatar>
                        <span style="margin-left: 8px;">测试用户</span>
                    </div>
                </a-popover>
            </div>
            <div class="breadcrumb">
                <!-- 面包屑 -->
                <a-breadcrumb style="color: black;">
                    <a-breadcrumb-item v-for="(value, index) in arr"
                        :class="[{ 'breadcrumb__item--hover': active !== value.key }, { 'breadcrumb__active': active === value.key }]"
                        @click="router.push(value.key)">
                        {{ value.label }}
                        <CloseOutlined v-show="arr.length !== 1" class="icon" @click="handBack(value.key, index)" />
                        <RedoOutlined v-show="active === value.key" class="icon" @click="handleSoftRefresh" />
                    </a-breadcrumb-item>
                </a-breadcrumb>
            </div>
            <RouterView v-slot="{ Component }">
                <transition name="page" mode="out-in">
                    <component :is="Component" />
                </transition>
            </RouterView>
        </div>
    </div>
</template>

<script setup lang="ts">
    import { RouterView, useRouter, useRoute } from 'vue-router'
    import { h, ref, reactive, watch } from 'vue';
    import {
        MailOutlined,
        CalendarOutlined,
        AppstoreOutlined,
        MenuUnfoldOutlined,
        MenuFoldOutlined,
        CloseOutlined,
        RedoOutlined,
        HomeOutlined,
        InfoCircleOutlined,
        FileTextOutlined,
        MessageOutlined,
        TagOutlined,
        FolderOutlined,
        CommentOutlined,
        EyeOutlined,
        UserOutlined,
        MenuOutlined,
        TeamOutlined,
        LockOutlined,
        UserAddOutlined,
        CustomerServiceOutlined
    } from '@ant-design/icons-vue';
    import { Modal } from 'ant-design-vue'
    import { useUserStore } from '@/stores/user'
    import { post } from '@/services/apiUtils'

    const userStore = useUserStore()
    const router = useRouter()
    const route = useRoute()
    const active = ref<string>(route.path)
    const state = reactive({
        collapsed: false,
        selectedKeys: [route.path],
        openKeys: ['sub1'],
        preOpenKeys: ['sub1'],
    });
    const items = ref([
        {
            key: '/home',
            label: '首页',
            title: '首页',
            icon: () => h(HomeOutlined)
        },
        {
            key: 'sub2',
            icon: () => h(MailOutlined),
            label: '网站管理',
            title: '网站管理',
            children: [
                {
                    key: 'sub-2',
                    label: '文章管理',
                    title: '文章管理',
                    icon: () => h(FileTextOutlined),
                    children: [
                        {
                            key: '/list',
                            label: '文章列表',
                            title: '发布文章',
                            icon: () => h(FileTextOutlined),
                        },
                        {
                            key: '/publish',
                            label: '发布文章',
                            title: '发布文章',
                            icon: () => h(FileTextOutlined),
                        },
                    ],
                },
                {
                    key: '/message',
                    label: '留言管理',
                    title: '留言管理',
                    icon: () => h(MessageOutlined),
                },
                {
                    key: '/tags',
                    label: '标签管理',
                    title: '标签管理',
                    icon: () => h(TagOutlined),
                },
                {
                    key: '/categorys',
                    label: '分类管理',
                    title: '分类管理',
                    icon: () => h(FolderOutlined),
                },
                {
                    key: '/commentManager',
                    label: '评论管理',
                    title: '评论管理',
                    icon: () => h(CommentOutlined),
                },
                {
                    key: '/treeHoleManager',
                    label: '树洞管理',
                    title: '树洞管理',
                    icon: () => h(EyeOutlined),
                },
                {
                    key: '/blacklistManager',
                    label: '黑名单管理',
                    title: '黑名单管理',
                    icon: () => h(LockOutlined),
                },
                {
                    key: '/songAdd',
                    label: '新增歌曲',
                    title: '新增歌曲',
                    icon: () => h(CustomerServiceOutlined),
                },
            ],
        },
        {
            key: 'sub3',
            icon: () => h(CalendarOutlined),
            label: '系统管理',
            title: '系统管理',
            children: [
                {
                    key: '/userManagement',
                    label: '用户管理',
                    title: '用户管理',
                    icon: () => h(UserOutlined),
                },
                {
                    key: '/userForm',
                    label: '添加用户',
                    title: '添加用户',
                    icon: () => h(UserAddOutlined)
                },
                {
                    key: '/menuManage',
                    label: '菜单管理',
                    title: '菜单管理',
                    icon: () => h(MenuOutlined),
                },
                {
                    key: '/roleManagement',
                    label: '角色管理',
                    title: '角色管理',
                    icon: () => h(TeamOutlined),
                },
                {
                    key: '/permissionManager',
                    label: '权限管理',
                    title: '权限管理',
                    icon: () => h(LockOutlined),
                },
            ],
        },
        {
            key: '/dashboard',
            icon: () => h(AppstoreOutlined),
            label: '数据概览',
            title: '数据概览',
        },
    ]);
    const arr = reactive<Array<{ key: string, label: string, title: string }>>([
        {
            key: '/home',
            label: '首页',
            title: '首页',
        }
    ])

    // 自顶向下遍历菜单树，返回当前路由所在的所有父级菜单 key（用于展开）
    const findAncestorKeys = (path: string): string[] => {
        const keys: string[] = []
        const find = (menuItems: any[]): boolean => {
            for (const item of menuItems) {
                if (item.key === path) return true
                if (item.children && find(item.children)) {
                    keys.push(item.key)
                    return true
                }
            }
            return false
        }
        find(items.value)
        return keys
    }

    const toggleCollapsed = () => {
        state.collapsed = !state.collapsed;
        state.openKeys = state.collapsed ? [] : state.preOpenKeys;
    };
    watch(
        () => state.openKeys,
        (_val, oldVal) => {
            state.preOpenKeys = oldVal;
        },
    );

    const handleMenuClick = ({ item, key }: { item: any, key: string }) => {
        const index = arr.findIndex(arrItem => arrItem.key === key);
        if (index !== -1) {
            router.push(key)
        } else {
            arr.push(item.originItemValue)
            router.push(key)
        }
    }
    const handLogout = () => {
        Modal.confirm({
            title: '确认退出登录',
            content: '确定要退出当前账号吗？',
            okText: '确认',
            cancelText: '取消',
            onOk: async () => {
                try {
                    // 通知后端把 refreshToken 加入黑名单（Cookie 会被自动带上）
                    await post({}, '/login/logout')
                } catch {
                    // 后端不可达也不阻塞前端登出
                } finally {
                    localStorage.removeItem('adminToken')
                    userStore.clearUserInfo()
                    router.replace('/login')
                }
            },
        })
    }
    const handBack = (key: string, index: number) => {
        if (key) {
            arr.splice(index, 1)
            if (route.path === key) {
                // 如果关闭的是当前页面，跳转到其他存在的面包屑页面
                if (arr.length > 0) {
                    // 优先跳转到前一个面包屑，如果没有则跳转到第一个
                    const targetIndex = index > 0 ? index - 1 : 0

                    if (!arr[targetIndex]) return

                    router.replace(arr[targetIndex].key)
                    return;
                }
                // 如果没有其他面包屑了，跳转到首页
                router.replace('/home')

            }
        }
    }

    const handleSoftRefresh = () => {
        // 1. 先跳转到重定向页面，并携带当前路径作为参数
        router.push({
            path: '/redirect',
            query: {
                redirect: route.fullPath // 保存完整的当前路径（包含查询参数）
            }
        });
    };

    // 路由变化（含刷新挂载）时同步菜单高亮、面包屑 active，并展开当前路由所在的父级菜单
    watch(() => route.path, (newValue) => {
        if (!newValue) return
        state.selectedKeys = [newValue]
        active.value = newValue
        const ancestors = findAncestorKeys(newValue)
        if (ancestors.length) {
            state.openKeys = Array.from(new Set([...state.openKeys, ...ancestors]))
        }
    }, { immediate: true })
</script>

<style lang="less" scoped>
    .container {
        display: flex;
        height: 100vh;

        .Topone {
            width: 256px;
            height: 100%;
            display: flex;
            flex-direction: column;
            transition: width 0.2s ease;

            &.collapsed {
                width: 80px;
            }

            .title {
                height: 60px;
                width: 256px;
                display: flex;
                gap: 10px;
                align-items: center;
                background-color: #fff;
                transition: width 0.2s ease;

                .avatar-wrapper {
                    margin-left: 18px;
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    overflow: hidden;
                    position: relative;
                    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
                    transition: all 0.3s ease;

                    .logo-avatar {
                        width: 100%;
                        height: 100%;
                        object-fit: cover;
                    }

                    &::before {
                        content: '';
                        position: absolute;
                        top: 0;
                        left: 0;
                        right: 0;
                        bottom: 0;
                        background: linear-gradient(135deg, rgba(102, 126, 234, 0.3) 0%, rgba(118, 75, 162, 0.3) 100%);
                        z-index: 1;
                    }
                }

                h3 {
                    margin: 0;
                    white-space: nowrap;
                    transition: all 0.2s ease;
                    font-weight: 600;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                }
            }

            &.collapsed .title {
                width: 80px;

                h3 {
                    opacity: 0;
                    width: 0;
                    overflow: hidden;
                    margin: 0;
                }

                .avatar-wrapper {
                    margin: 0 auto;
                }
            }

            .Abutton {
                display: flex;
                width: 256px;
                transition: width 0.2s ease;
                margin-top: auto;
                border-top: 1px solid rgba(220, 217, 217, 0.595);

                .bu {
                    flex: 100%;
                    background-color: white;
                    color: #1890ff;
                }
            }

            &.collapsed .Abutton {
                width: 80px;
            }

            .sidebar {
                width: 256px;
                overflow-y: auto;
                transition: width 0.2s ease;

                &.collapsed {
                    width: 80px;
                }

                /* 当Topone折叠时，sidebar也折叠 */
                .Topone.collapsed & {
                    width: 80px;
                }

                /* 自定义滚动条样式 - 深灰色 */
                &::-webkit-scrollbar {
                    width: 6px;
                }

                &::-webkit-scrollbar-track {
                    background: aliceblue;
                }

                &::-webkit-scrollbar-thumb {
                    background: rgba(120, 120, 120, 0.8);
                    border-radius: 3px;
                }

            }
        }

        .content-area {
            flex: 1;
            transition: all 0.3s ease;
            box-shadow: -2px 0 8px rgba(0, 0, 0, 0.08);
            overflow-y: auto;
            overflow-x: hidden;
            /* 只保留左边阴影 */

            div:first-child {
                padding: 3px;
                background-color: #fff;
                display: flex;
                justify-content: flex-end;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
                /* 添加下边阴影 */

                .area {
                    transition: all 0.2s ease;

                    &:hover {
                        background-color: rgba(236, 233, 233, 0.414);
                    }
                }

                .a {
                    display: flex;
                    align-items: center;
                    padding: 8px 16px;
                    cursor: pointer;
                    width: auto;
                }
            }

            .breadcrumb {
                padding: 15px;
                border-bottom: 1px solid rgba(210, 207, 207, 0.475);

                .icon {
                    color: gray;
                    margin-left: 10px;
                    font-size: 13px;
                    transition: color 0.3s ease;

                    &:hover {
                        color: black;
                    }
                }

                .breadcrumb__active {
                    color: #0e83ff;
                    cursor: pointer;
                }

                .breadcrumb__item--hover {
                    transition: all 0.3s ease;

                    &:hover {
                        color: #188fffd5;
                        cursor: pointer;
                    }
                }
            }
        }
    }

</style>