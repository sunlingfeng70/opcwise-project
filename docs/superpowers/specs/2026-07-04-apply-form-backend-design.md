# OPCWise 入库申请后端设计

> 为纯静态站点添加 Node.js 后端，实现入库申请表单提交 + 文件附件上传。

## 背景

当前 `/join/index.html` 的申请表单仅在前端展示确认文字，提交后数据不持久化。需要引入后端使申请数据真实保存，并支持上传项目附件（BP、产品截图、演示视频等）。

## 架构

```
Express.js + SQLite + multer
```

- 后端独立于前端静态文件，位于 `api/` 子目录
- SQLite 零配置，单文件存储，适合低频写入场景
- 文件存储于 `api/uploads/` 目录
- 前后端分离部署，通过端口区分，上线后由 nginx 统一代理

## 项目结构

```
site/
├── api/
│   ├── server.js          # Express 入口，路由 + 中间件
│   ├── db.js              # SQLite 初始化与连接
│   ├── uploads/           # 上传文件存储目录（gitignore）
│   └── package.json
├── join/
│   └── index.html         # 改造：加 enctype、文件控件、新提交逻辑
├── script.js              # 更新 #leadForm submit 处理
├── styles.css             # 不变
└── ...（其他静态文件不变）
```

## API 端点

### POST /api/apply

提交入库申请。

- Content-Type: `multipart/form-data`
- 必填字段：`type`, `name`, `contact`
- 可选字段：`company`, `message`
- 文件字段：`files`（数组，最多 5 个，每个 ≤ 10MB）

**允许的文件类型：** `application/pdf`, `application/msword`, `application/vnd.openxmlformats-officedocument.wordprocessingml.document`, `application/vnd.ms-excel`, `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`, `application/vnd.ms-powerpoint`, `application/vnd.openxmlformats-officedocument.presentationml.presentation`, `image/jpeg`, `image/png`, `image/gif`, `image/webp`, `video/mp4`, `video/quicktime`, `application/zip`

**成功响应 (201):**
```json
{ "success": true, "id": 1, "message": "申请已提交，平台运营团队将根据需求类型跟进。" }
```

**校验失败 (400):**
```json
{ "success": false, "error": "请填写联系人姓名" }
```

**服务器错误 (500):**
```json
{ "success": false, "error": "提交失败，请稍后重试" }
```

### GET /api/applications

获取所有申请列表（预留管理能力，初期可公开访问）。

**成功响应 (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "type": "创业档案入库",
      "name": "张三",
      "company": "XX科技",
      "contact": "138xxxx",
      "message": "...",
      "files": ["1712345678-project-plan.pdf"],
      "created_at": "2026-07-04T10:00:00.000Z"
    }
  ]
}
```

## 数据库

SQLite 单表，文件路径 `api/data.db`。

```sql
CREATE TABLE applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL,
  name TEXT NOT NULL,
  company TEXT DEFAULT '',
  contact TEXT NOT NULL,
  message TEXT DEFAULT '',
  files TEXT DEFAULT '[]',
  created_at TEXT NOT NULL
);
```

`files` 列存储 JSON 字符串数组，如 `["1712345678-bp.pdf", "1712345678-logo.png"]`。

## 错误处理

| 场景 | HTTP 状态 | 行为 |
|------|-----------|------|
| 缺少必填字段 | 400 | 返回具体哪个字段缺失 |
| 文件类型不允许 | 400 | 返回被拒绝的文件名 |
| 文件超过 10MB | 400 | 返回超限文件名 |
| 文件数量超过 5 个 | 400 | 返回错误提示 |
| SQLite 写入失败 | 500 | 记录错误日志，返回通用错误 |
| 服务未启动 | N/A | 前端 fetch 超时，显示"服务暂不可用" |

## 安全

- Express 配置 `helmet` 中间件（可选，初期可省略）
- CORS 白名单：开发时允许 `http://localhost:8080` 等常见端口
- 文件名 sanitize：使用时间戳 + 原文件名，避免路径遍历
- multer 设置 `limits.fileSize: 10 * 1024 * 1024`

## 前端改动

1. `join/index.html`：`<form>` 添加 `enctype="multipart/form-data"`；新增文件选择区域 `<input type="file" name="files" multiple accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.gif,.webp,.mp4,.mov,.zip">`
2. `script.js`：`#leadForm` submit 处理器改为 `POST /api/apply` 的 fetch 调用，用 `FormData` 传参；成功后显示成功消息，失败时显示错误消息
3. 前端不做独立校验，依赖服务端返回错误后展示

## 依赖

```json
{
  "dependencies": {
    "express": "^4.18.0",
    "multer": "^1.4.5-lts.1",
    "better-sqlite3": "^11.0.0",
    "cors": "^2.8.5"
  }
}
```

## 启动方式

```bash
cd api && npm install && node server.js
```

- 监听端口：`3001`
- 开发时前端运行在 `python -m http.server 8080`
- 生产部署时 nginx 配置 `/api/` 反代到 `localhost:3001`

## 非功能需求

- 编码：所有源文件 UTF-8
- Node.js 版本：≥ 18
- 单个请求超时：30 秒（multer 文件上传期间）
- 新增代码无 TypeScript，纯 CommonJS
