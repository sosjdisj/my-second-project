<div align="center">

# 全栈运营中台

> 一个面向内容运营场景的全栈运营中台，覆盖内容生产、权限管控、社区互动与数据运营，并集成基于本地大模型的 AI 语义检索与向量知识库管控能力。

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/Node.js-^20.19-brightgreen.svg)
![Vue](https://img.shields.io/badge/Vue-3.5-42b883.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6.svg)
![Express](https://img.shields.io/badge/Express-5.2-000000.svg)
![Prisma](https://img.shields.io/badge/Prisma-7.8-2d3748.svg)
![MongoDB](https://img.shields.io/badge/MongoDB-9.x-47a248.svg)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479a1.svg)
![Vite](https://img.shields.io/badge/Vite-7-646cff.svg)
![Status](https://img.shields.io/badge/status-本地运行-success.svg)

> 📌 **本项目为个人学习 / 作品展示用途**，本地运行即可体验完整功能。

</div>

---

## 📝 项目简介

一句话定义：**一个面向内容运营场景的全栈运营中台，提供从内容生产、权限管控到数据洞察的端到端解决方案，并内置向量知识库与 AI 语义检索能力。**

传统运营后台往往只解决"内容增删改查"，但在真实运营中还会面临三类问题：① 权限粒度粗，难以做到"谁能看哪个菜单、谁能调哪个接口"；② 数据分散在多个表里，统计与导出都要手写重复逻辑；③ 文章数量增长后，关键词检索无法理解语义，"找类似文章"很难做到。

本项目针对上述痛点设计，采用前后端分离 + 混合数据库架构，并通过 Composables 与自定义 UI 组件库沉淀复用逻辑，最终形成一套可在 2 分钟内上手、可扩展、可维护的后台工程模板。

---

## 🛠 技术栈

### 前端

| 技术 | 版本 | 用途 |
|------|------|------|
| Vue 3 | ^3.5.25 | Composition API 渐进式框架 |
| TypeScript | ~5.9.0 | 全栈类型安全 |
| Vite | ^7.2.4 | 极速 HMR 与构建 |
| Pinia | ^3.0.4 | 状态管理 |
| Vue Router | ^4.6.3 | 动态路由 + 路由守卫 |
| Element Plus / Ant Design Vue | ^2.12 / ^4.2.6 | 企业级 UI 组件库 |
| Axios | ^1.13.2 | HTTP 客户端（拦截器封装 Token 无感刷新）|
| ECharts | ^6.0.0 | 数据可视化 |
| md-editor-v3 | ^6.2.1 | Markdown 编辑器 |
| Qiankun | ^2.10.16 | 微前端（预留扩展）|
| Vitest | ^4.0.18 | 单元测试 |

### 后端

| 技术 | 版本 | 用途 |
|------|------|------|
| Node.js | ^20.19 | 运行时 |
| Express | ^5.2.1 | Web 框架 |
| TypeScript | ^5.9.3 | 类型安全 |
| Prisma | ^7.8.0 | MySQL ORM |
| Mongoose | ^9.3.0 | MongoDB ODM |
| MySQL / MariaDB | 8.0+ | 主数据库 |
| MongoDB | 6.x+ | 非结构化数据存储 |
| Redis (ioredis) | ^6.0.0 | Token 黑名单 / 登录失败计数 |
| JWT (jsonwebtoken / express-jwt) | ^9 / ^8 | 双 Token 认证 |
| bcryptjs | ^3.0.3 | 密码加密 |
| Multer | ^2.1.1 | 文件上传 |
| Joi | ^18.0.2 | 请求参数校验 |
| Qdrant | ^1.18 | 向量数据库（语义检索）|
| @langchain/ollama | ^1.3.0 | 本地 Embedding 模型调用（embeddinggemma:300m）|
| Helmet | ^8.3.0 | 安全 HTTP 头 |

---

## ✨ 功能特性

- 🔐 **JWT 双 Token 认证**：Access Token 短时效 + Refresh Token 长时效，配合前端 Axios 拦截器实现无感刷新，登出通过 Redis 黑名单即时失效。
- 🛡 **RBAC 权限模型**：用户 → 角色 → 权限三层模型，路由守卫控制页面访问，后端 `verifyPermission` 中间件控制接口访问，菜单按权限动态渲染。
- 📝 **文章管理**：集成 Markdown 编辑器，支持分类 / 标签 / 草稿 / 已发布 / 回收站状态流转，封面图片自动重命名上传。
- 🎵 **音乐管理**：歌曲信息维护 + 歌词（.lrc）与封面图同时上传，基于 Multer 内存存储与 UUID 唯一文件名。
- 💬 **社区互动**：树洞匿名消息审核（待审核 / 通过 / 拒绝三态）、评论管理、站内消息。
- 👥 **系统管理**：用户、角色、权限、菜单、黑名单五大管理模块，支持动态增删改查与账号封禁。
- 📊 **数据可视化看板**：ECharts 多维图表（柱状 / 折线 / 饼图 / 排行榜 / 词云）+ 统计卡片。
- 🤖 **AI 语义检索**：文章切片 → Ollama 本地 Embedding → Qdrant 向量库，支持基于语义相似度的内容召回。
- 📤 **Excel 数据导出**：`useExport` 组合式函数封装，支持自定义字段与导出范围。
- 🧩 **Composables 复用体系**：`useModal` / `useListManagement` / `usePageControl` / `useDataFetching` 等，消除列表页重复代码。

---

## 🎯 项目亮点

> 每条遵循「做了什么 + 带来的效果」结构。

1. **混合数据库架构（MySQL + MongoDB + Redis + Qdrant）**
   做了：用 MySQL + Prisma 存储用户账号等强一致、强关系核心数据，MongoDB + Mongoose 存储文章 / 角色 / 权限 / 树洞 / 评论 / 消息等业务数据（灵活适配内容运营场景下频繁变更的字段结构），Redis 管理 Token 黑名单与登录失败计数，Qdrant 存储文章语义向量。
   效果：数据按特征分流存储——强一致数据走关系库保证事务与约束，内容与社区数据走文档库获得 schema 灵活性，向量数据走专用向量库支撑语义召回，按数据特性选型而非"一库打天下"。

2. **RBAC + JWT 双 Token + Redis 黑名单的端到端权限链路**
   做了：前端路由守卫 + 菜单按权限渲染 + Axios 拦截器自动续签，后端 `verifyPermission` 中间件做接口级校验，登出 Token 写入 Redis 黑名单即时失效。
   效果：实现了"页面级 - 接口级"双重权限保障，Token 续签对用户完全无感，登出即时生效避免越权风险。

3. **AI 语义检索：本地 Embedding + 向量库**
   做了：文章发布时按 Markdown 标题 / 滑动窗口智能切片（800 字 / 200 字重叠），调用本地 Ollama `embeddinggemma:300m` 生成向量，写入 Qdrant；查询时同样 Embedding 后做余弦相似度 Top-K 召回。
   效果：为前台 AI 助手提供"按语义而非关键词"的内容检索能力，全部本地运行，无外部 API 依赖与数据泄露风险。

4. **Composables + 自定义 UI 组件库消除"屎山代码"**
   做了：将 11 个列表页共用的列表管理、分页、弹窗、导出逻辑抽象为 `useListManagement` / `usePageControl` / `useModal` / `useExport` 等组合式函数；将文件上传、导出弹窗、表格操作按钮等沉淀为 `FileUploadBox` / `ExportModal` / `ExportButton` 等通用组件。
   效果：每个列表页从 200+ 行重复代码缩减为 1 行组件调用，新增同类页面开发效率提升约 60%，风格统一且易于维护。

5. **分层架构 + 自动路由加载**
   做了：后端采用 Controller → Service → Model 分层，配合 `routeLoader` 自动扫描 `routes/` 目录注册路由；前端采用 `views/[Module]/index.vue + use[Module].ts` 的页面 - 逻辑分离约定。
   效果：新增模块只需按约定建文件即可被自动加载，无需手动维护路由表与 import 列表，降低漏注册风险。

6. **Vite 构建分包优化**
   做了：在 `vite.config.ts` 中通过 `manualChunks` 将 Vue 全家桶、Ant Design Vue、Element Plus 拆分为独立 vendor 包。
   效果：改善浏览器缓存命中率与并行加载，二次访问构建产物加载更快。

---

## 📸 功能展示

> 以下为页面截图预留位，建议按顺序补充实际运行截图。

| 截图内容 | 说明 |
|---------|------|
| ![登录页](docs/images/01-login.png) | 登录页：全栈运营中台入口，表单校验与跳转 |
| ![首页大屏](docs/images/02-home.png) | 首页：统计卡片 + ECharts 多维图表（柱状 / 折线 / 饼图 / 词云 / 排行榜）|
| ![文章列表](docs/images/03-article-list.png) | 文章列表：筛选、分页、状态切换、操作按钮 |
| ![文章编辑](docs/images/04-article-edit.png) | 文章发布：Markdown 编辑器 + 封面上传 + 分类标签 |
| ![用户管理](docs/images/05-user.png) | 用户管理：列表、新增、编辑、封禁、导出 Excel |
| ![角色权限](docs/images/06-role-permission.png) | 角色与权限管理：RBAC 动态分配 |
| ![菜单管理](docs/images/07-menu.png) | 菜单管理：基于权限的动态菜单配置 |
| ![树洞审核](docs/images/08-treehole.png) | 树洞审核：三态审核流程 |
| ![音乐管理](docs/images/09-song.png) | 音乐管理：歌曲信息 + 歌词 / 封面同时上传 |
| ![AI 语义检索](docs/images/10-ai-search.png) | AI 语义检索：基于向量相似度的文章召回 |

> 📌 截图建议放置于 `docs/images/` 目录下，命名为 `序号-模块.png`，可使用 [LICEcap](https://www.cockos.com/licecap/) 或 [ScreenToGif](https://www.screentogif.com/) 录制交互 GIF。

---

## 🚀 快速开始

> ⚠️ 本项目未部署到公网，**本地运行即可体验完整功能**。

### 环境要求

| 依赖 | 版本 | 说明 |
|------|------|------|
| Node.js | ^20.19.0 \|\| >=22.12.0 | 必需 |
| MySQL | 8.0+ | 主数据库 |
| MongoDB | 6.0+ | 非结构化数据（可选，缺失时部分模块降级）|
| Redis | 6.0+ | Token 黑名单（可选，缺失时降级）|
| Qdrant | 1.x | 向量库，AI 语义检索必需 |
| Ollama | 任意 | 本地 Embedding 模型服务，AI 语义检索必需 |

### 1️⃣ 克隆仓库

```bash
git clone <your-repo-url>.git
cd my-second-project
```

### 2️⃣ 安装依赖

```bash
# 根目录已配置 workspaces，可一次安装前后端依赖
npm install
```

### 3️⃣ 配置环境变量

```bash
# 复制环境变量示例
cp .env.example .env

# 编辑 .env，至少需要修改以下配置：
#   DATABASE_URL         - MySQL 连接串
#   MYSQL_PASSWORD       - MySQL 密码
#   MONGODB_URI          - MongoDB 连接串
#   ACCESS_JWT_SECRET    - Access Token 密钥（>=32 位）
#   REFRESH_JWT_SECRET   - Refresh Token 密钥（>=32 位）
#   VITE_API_BASE_URL    - 前端 API 地址
```

### 4️⃣ 初始化数据库

```bash
cd backend
npx prisma migrate dev   # 生成迁移并应用
npx prisma generate      # 生成 Prisma Client
```

### 5️⃣ 启动 AI 语义检索依赖（可选，仅需 AI 功能时）

```bash
# 安装并启动 Ollama 后，拉取 embedding 模型
ollama pull embeddinggemma:300m

# 启动 Qdrant（推荐 Docker）
docker run -p 6333:6333 qdrant/qdrant
```

### 6️⃣ 启动项目

```bash
# 在根目录下并发启动前后端
npm run dev
```

- 前端：http://localhost:5176
- 后端：http://localhost:3002

> 首次访问前端会自动跳转登录页，使用默认账号或自行在数据库中插入用户后即可进入后台。

---

## 📂 目录结构

```
my-second-project/
├── frontend/                          # 前端（Vue 3 + Vite）
│   └── src/
│       ├── components/
│       │   ├── app/                   # 应用级组件（Login、Content 布局壳）
│       │   ├── business/              # 业务组件（CommonAddModal）
│       │   ├── layout/               # 布局组件（Container）
│       │   └── ui/                   # 自定义 UI 组件库
│       │       ├── FileUploadBox.vue # 文件上传（图片预览 + 文件图标）
│       │       ├── ExportButton.vue  # 导出按钮（统一黄色样式）
│       │       ├── ExportModal.vue   # 导出弹窗
│       │       ├── SelectableTable.vue # 通用表格
│       │       └── ...
│       ├── composables/              # 组合式函数（核心复用层）
│       │   ├── useExport.ts          # 数据导出
│       │   ├── useListManagement.ts  # 列表管理
│       │   ├── usePageControl.ts     # 分页控制
│       │   ├── useModal.ts           # 弹窗状态
│       │   └── useDataFetching.ts     # 数据获取
│       ├── router/                   # 路由 + 守卫
│       ├── services/                 # Axios 封装与 API 调用
│       ├── stores/                   # Pinia 状态
│       └── views/                    # 页面（每模块 index.vue + use[Module].ts）
│           ├── ArticleList/
│           ├── Dashboard/             # 含 6 个图表子组件
│           ├── UserManagement/
│           ├── RoleManagement/
│           ├── PermissionManager/
│           ├── MenuManage/
│           ├── TreeHoleManager/
│           ├── SongAdd/
│           └── ...
│
├── backend/                           # 后端（Express 5 + TS）
│   ├── prisma/
│   │   └── schema.prisma              # MySQL 数据模型
│   └── src/
│       ├── config/                    # 配置（db / cors / jwt / redis / qdrant / upload）
│       ├── controller/                # 控制器层
│       ├── service/                   # 业务逻辑层
│       │   ├── article.service.ts
│       │   ├── articleChunk.service.ts # 文章切片 + 向量化
│       │   ├── embedding.service.ts   # Ollama Embedding 封装
│       │   ├── tokenBlacklist.service.ts # Token 黑名单
│       │   └── ...
│       ├── models/                    # Mongoose 数据模型
│       ├── routes/                    # 路由（自动加载）
│       ├── middleware/                # 中间件（jwtParser / errorHandler / rateLimit）
│       ├── utils/                     # 工具（permissionMiddleware / routeLoader / ...）
│       └── app.ts                     # 应用入口
│
├── .env.example                       # 环境变量示例
└── package.json                       # workspaces 配置，支持一键启动前后端
```

---

## 🔌 API 接口

后端采用 RESTful 风格，统一前缀 `/api`，主要模块路由如下：

| 模块 | 路径前缀 | 说明 |
|------|---------|------|
| 登录认证 | `/api/login` | 登录、登出、刷新 Token、`/verify` 校验 |
| 文章 | `/api/article` | 列表、详情、发布、编辑、删除 |
| 用户 | `/api/users` | 用户增删改查、状态控制 |
| 角色 | `/api/role` | 角色管理与权限分配 |
| 权限 | `/api/permission` | 权限项管理 |
| 菜单 | `/api/menu` | 动态菜单配置 |
| 分类 | `/api/categories` | 文章分类 |
| 标签 | `/api/tags` | 文章标签 |
| 评论 | `/api/comments` | 评论管理 |
| 树洞 | `/api/treehole` | 匿名消息审核 |
| 用户消息 | `/api/usermessage` | 站内消息 |
| 歌曲 | `/api/songs` | 音乐管理 |
| 黑名单 | `/api/blacklist` | 用户封禁管理 |
| 数据看板 | `/api/dashboard` | 统计数据聚合 |

> 接口均经过 `express-jwt` 校验（除 `/api/login` 等白名单），并按需通过 `verifyPermission('xxx')` 中间件做权限校验。完整字段定义见 `backend/src/utils/validationSchemas.ts`。

---

## 📊 性能数据

> 以下为开发环境下的参考指标，可作为优化基线。

| 指标 | 数值 | 说明 |
|------|------|------|
| 前端首屏加载 | ~1.2s（本地）| Vite 分包后，二次访问命中缓存 |
| 文章列表查询 | ~80ms | MongoDB `Promise.all` 并发查询作者 / 分类 / 标签 |
| 单篇 2000 字文章向量化 | ~600ms | Ollama `embeddinggemma:300m` 本地推理 |
| Qdrant Top-10 语义召回 | <50ms | 余弦相似度，1 万级向量规模 |

---

## 🔮 未来计划

- [ ] 接入大语言模型实现"基于文章库的问答助手"（已完成召回，待接入生成环节）
- [ ] 前端接入 Qiankun 微前端，将 Dashboard 作为独立子应用
- [ ] 补充 E2E 测试（Playwright），覆盖核心业务流
- [ ] 后端接入 PM2 / Docker 部署方案
- [ ] 文章全文检索增加 ES 支持以支撑更大文档量

---

## 📄 许可证

本项目采用 [MIT License](LICENSE) 开源协议。

> 本项目为个人学习 / 作品展示用途，欢迎交流学习，但请勿直接用于商业生产环境。
