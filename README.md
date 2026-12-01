```markdown
# QuickDrop — 4位提取码跨设备文件快传

一个轻量、即用即走的局域网/全栈文件快传工具。无需登录注册，发送端上传文件后生成唯一 **4 位提取码**，接收端在手机或另一台电脑浏览器输入提取码即可还原原始文件名并下载，支持过期自动清理。

## ✨ 核心特性

- **极简 4 位码提取**：上传文件自动生成不重复的 4 位提取码（带数据库唯一索引与碰撞重试机制）。
- **流式文件传输**：基于 `@fastify/multipart` 与 Node.js 原生 `stream/promises` 实现流式读写，大文件低内存占用，支持中文及特殊字符文件名无损还原。
- **元数据与文件分离存储**：磁盘使用 UUID 重命名防覆盖与路径穿越，PostgreSQL 存储文件元数据与过期时间。
- **后台自动清理任务**：内置定时巡检任务，自动清理过期记录与磁盘物理文件。
- **跨设备局域网直连**：支持手机与 PC 同一 Wi-Fi 下通过局域网 IP 直接互传文件。

## 🛠️ 技术栈

- **架构管理**：pnpm Workspace (Monorepo)
- **前端 (`web/`)**：Vue 3 + TypeScript + Vite
- **后端 (`server/`)**：Fastify v5 + TypeBox (`@fastify/type-provider-typebox`) + `@fastify/multipart`
- **数据库与 ORM**：PostgreSQL + Prisma

## 📁 项目结构

```text
quick-drop/
├── pnpm-workspace.yaml       # pnpm 工作区配置
├── docker-compose.yml        # PostgreSQL 容器部署配置（可选）
├── packages/
│   └── shared/               # 前后端共享类型与常量
├── server/                   # Fastify 后端服务
│   ├── prisma/
│   │   ├── schema.prisma     # 数据库模型定义
│   │   └── migrations/       # 数据库迁移记录
│   ├── uploads/              # 本地临时文件存储目录（已加入 .gitignore）
│   └── src/
│       ├── index.ts          # 服务启动入口
│       ├── app.ts            # Fastify 实例与插件组装
│       ├── jobs/             # 过期文件定时清理任务
│       ├── modules/transfer/ # 快传核心路由、校验 Schema 与业务逻辑
│       ├── plugins/          # Prisma 数据库插件封装
│       └── utils/            # 4位提取码与安全文件名生成工具
└── web/                      # Vue 3 前端应用
    └── src/                  # 发送与提取界面组件

```

## 🚀 快速开始

### 1. 环境准备

* Node.js >= 20
* pnpm >= 9
* PostgreSQL >= 15（本地直接运行或通过根目录 `docker-compose.yml` 启动）

### 2. 安装依赖

在项目根目录执行：

```bash
pnpm install

```

### 3. 配置环境变量与数据库

在 `server/` 目录下创建 `.env` 文件（可参考 `.env.example`）：

```env
PORT=3000
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/quick_drop"

```

初始化数据库表结构：

```bash
pnpm --filter server exec prisma migrate dev

```

### 4. 启动开发环境

分别启动后端与前端服务：

```bash
# 启动 Fastify 后端 (默认端口 3000)
pnpm --filter server dev

# 启动 Vue 3 前端 (默认端口 5173)
pnpm --filter web dev

```

启动后访问 `http://localhost:5173` 即可使用；同一局域网下的手机浏览器可直接访问终端输出的 `Network: http://192.168.x.x:5173` 进行跨设备互传。

## 🔌 核心 API 概览

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `GET` | `/api/health` | 服务健康检查 |
| `POST` | `/api/transfers/upload` | 流式上传文件并生成 4 位提取码 |
| `GET` | `/api/transfers/:code` | 根据 4 位提取码查询文件元数据与有效期 |
| `GET` | `/api/transfers/:code/download` | 校验有效期并下载原始文件流 |

## 🗺️ 后续迭代计划

* [ ] 支持纯文本 / 代码片段剪贴板快传
* [ ] 支持自定义提取次数限制（阅后即焚）
* [ ] 增加 Three.js 3D 投递舱交互视图

```

```