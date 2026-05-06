# 博客后台管理系统

一个功能完善的博客后台管理系统，采用前后端分离架构，涵盖文章管理、用户权限、数据统计等核心模块。

---

## 🛠 技术栈

### 前端
| 技术 | 版本 | 用途 |
|------|------|------|
| Vue 3 | ^3.5.25 | 渐进式 JavaScript 框架，Composition API 开发 |
| TypeScript | ~5.9.0 | 静态类型检查，提升代码可维护性 |
| Vite | ^7.2.4 | 下一代前端构建工具，极速 HMR |
| Pinia | ^3.0.4 | 状态管理，替代 Vuex |
| Vue Router | ^4.6.3 | 路由管理，支持动态路由 |
| Element Plus | ^2.12.0 | UI 组件库 |
| Ant Design Vue | ^4.2.6 | 企业级 UI 组件库 |
| Axios | ^1.13.2 | HTTP 客户端，封装请求拦截器 |
| ECharts | ^6.0.0 | 数据可视化图表库 |
| md-editor-v3 | ^6.2.1 | Markdown 编辑器组件 |
| Qiankun | ^2.10.16 | 微前端架构（预留扩展）|
| Vitest | ^4.0.18 | 单元测试框架 |

### 后端
| 技术 | 版本 | 用途 |
|------|------|------|
| Node.js | ^20.19.0 | 运行时环境 |
| Express | ^5.2.1 | Web 应用框架 |
| TypeScript | ^5.9.3 | 类型安全的后端开发 |
| Prisma | ^7.8.0 | ORM 数据库管理，类型安全的数据库访问 |
| MySQL2 | ^3.20.0 | MySQL 数据库驱动 |
| MariaDB | ^3.5.2 | 数据库连接 |
| Mongoose | ^9.3.0 | MongoDB ODM（混合数据库架构）|
| JWT | ^9.0.3 | JSON Web Token 认证 |
| bcryptjs | ^3.0.3 | 密码加密 |
| Multer | ^2.1.1 | 文件上传处理 |
| Joi | ^18.0.2 | 数据校验 |
| CORS | ^2.8.6 | 跨域资源共享 |

### 数据库
- **MySQL** - 主数据库，存储用户、文章、权限等核心业务数据
- **MongoDB** - 辅助存储，用于树洞、评论等非结构化数据

---

## ✨ 核心功能与技术亮点

### 🔐 认证与授权
- **JWT 双 Token 机制**：Access Token + Refresh Token 实现无感刷新
- **自动续签**：前端 Axios 拦截器自动处理 Token 过期，用户无感知
- **RBAC 权限模型**：基于角色的访问控制，支持动态权限分配
- **路由守卫**：前端路由级权限校验

### 📝 文章管理
- **富文本编辑**：集成 Markdown 编辑器，支持代码高亮
- **分类标签系统**：多层级分类管理，标签云展示
- **文章状态流**：草稿、已发布、回收站状态管理

### 📊 数据可视化
- **ECharts 图表**：柱状图、折线图、饼图、词云等多维度数据展示
- **实时数据统计**：文章阅读量、用户增长趋势分析

### 🏗️ 架构设计
- **前后端分离**：RESTful API 设计，职责清晰
- **分层架构**：Controller → Service → Model，代码解耦
- **模块化开发**：Composables 封装可复用逻辑
- **类型安全**：全栈 TypeScript，接口类型共享

### 🧪 工程化
- **代码规范**：TypeScript 严格模式
- **单元测试**：Vitest 测试框架
- **路径别名**：`@/` 指向 `src/` 目录，简化导入
- **环境配置**：dotenv 管理多环境变量

---

## 📁 项目结构

```
my-second-project/
├── frontend/                 # 前端项目
│   ├── src/
│   │   ├── components/       # 组件库
│   │   │   ├── app/          # 应用级组件
│   │   │   ├── business/     # 业务组件
│   │   │   ├── layout/       # 布局组件
│   │   │   └── ui/           # 基础 UI 组件
│   │   ├── composables/      # 组合式函数（可复用逻辑）
│   │   ├── router/           # 路由配置
│   │   ├── services/         # API 服务层
│   │   ├── stores/           # Pinia 状态管理
│   │   ├── types/            # TypeScript 类型定义
│   │   ├── utils/            # 工具函数
│   │   └── views/            # 页面视图
│   └── vite.config.ts        # Vite 配置
│
├── backend/                  # 后端项目
│   ├── src/
│   │   ├── config/           # 配置文件
│   │   ├── controller/       # 控制器层
│   │   ├── middleware/       # 中间件
│   │   │   ├── jwtParser.ts  # JWT 解析
│   │   │   └── errorHandler.ts # 全局错误处理
│   │   ├── models/           # 数据模型
│   │   ├── routes/           # 路由定义
│   │   ├── service/          # 业务逻辑层
│   │   └── utils/            # 工具函数
│   ├── prisma/
│   │   └── schema.prisma     # Prisma 数据库模型
│   └── package.json
│
└── .env.example              # 环境变量示例
```

---

## 🚀 快速开始

### 环境要求
- Node.js ^20.19.0 || >=22.12.0
- MySQL 8.0+
- MongoDB（可选）

### 安装依赖

```bash
# 后端
cd backend
npm install

# 前端
cd frontend
npm install
```

### 配置环境变量

```bash
# 复制环境变量示例文件
cp .env.example .env

# 编辑 .env 文件，配置数据库连接信息
```

### 数据库初始化

```bash
cd backend
npx prisma migrate dev
npx prisma generate
```

### 启动项目

```bash
# 后端开发模式
npm run dev

# 前端开发模式
npm run dev
```

---

## 📈 项目亮点总结

| 维度 | 亮点 |
|------|------|
| **技术深度** | 全栈 TypeScript，Prisma ORM，JWT 双 Token 认证 |
| **架构设计** | 分层架构，RBAC 权限，前后端分离 |
| **工程实践** | 组件化开发，Composables 复用，路径别名 |
| **用户体验** | Token 无感刷新，响应式布局，数据可视化 |
| **代码质量** | 类型安全，错误处理，单元测试 |

---

## 📝 开发日志

- 实现了基于 JWT 的认证系统，支持自动续签
- 设计了 RBAC 权限模型，实现细粒度权限控制
- 封装了可复用的 Composables，提升开发效率
- 集成 ECharts 实现数据可视化看板
- 使用 Prisma 实现类型安全的数据库操作

---

> 本项目为个人学习实践项目，持续迭代优化中。
