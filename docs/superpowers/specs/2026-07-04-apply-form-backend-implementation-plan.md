# OPCWise 入库申请后端实现计划

> 基于 spec 文档的逐步实现指南。

## 实现顺序

1. 后端基础设施（api/ 目录 + 依赖）
2. 数据库初始化
3. API 路由实现
4. 前端表单改造
5. 前端提交逻辑改造
6. 本地测试验证

---

## 第 1 步：创建 api/ 目录结构

```bash
mkdir -p api
mkdir -p api/uploads
```

创建 `api/package.json`：

```json
{
  "name": "opcwise-api",
  "version": "1.0.0",
  "description": "OPCWise API server",
  "main": "server.js",
  "dependencies": {
    "express": "^4.18.0",
    "multer": "^1.4.5-lts.1",
    "better-sqlite3": "^11.0.0",
    "cors": "^2.8.5"
  }
}
```

运行 `cd api && npm install`。

---

## 第 2 步：数据库初始化 — api/db.js

```js
const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'data.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    name TEXT NOT NULL,
    company TEXT DEFAULT '',
    contact TEXT NOT NULL,
    message TEXT DEFAULT '',
    files TEXT DEFAULT '[]',
    created_at TEXT NOT NULL
  )
`);

module.exports = db;
```

---

## 第 3 步：API 服务器 — api/server.js

```js
const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = 3001;

const ALLOWED_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'video/mp4',
  'video/quicktime',
  'application/zip'
]);

const ALLOWED_ORIGINS = ['http://localhost:8080', 'http://localhost:3000', 'http://127.0.0.1:8080'];

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || ALLOWED_ORIGINS.includes(origin)) cb(null, true);
    else cb(new Error('Not allowed by CORS'));
  }
}));

const storage = multer.diskStorage({
  destination: path.join(__dirname, 'uploads'),
  filename: (req, file, cb) => {
    const ts = Date.now();
    cb(null, `${ts}-${file.originalname}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES.has(file.mimetype)) cb(null, true);
    else cb(new Error(`不允许的文件类型: ${file.originalname}`));
  }
});

app.post('/api/apply', upload.array('files', 5), (req, res) => {
  try {
    const { type, name, company, contact, message } = req.body;
    if (!type || !name || !contact) {
      return res.status(400).json({ success: false, error: '请填写所有必填字段' });
    }
    const files = (req.files || []).map(f => f.filename);
    const stmt = db.prepare(
      'INSERT INTO applications (type, name, company, contact, message, files, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    const result = stmt.run(type, name, company || '', contact, message || '', JSON.stringify(files), new Date().toISOString());
    res.status(201).json({ success: true, id: result.lastInsertRowid, message: '申请已提交，平台运营团队将根据需求类型跟进。' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: '提交失败，请稍后重试' });
  }
});

app.get('/api/applications', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM applications ORDER BY id DESC').all();
    const data = rows.map(r => ({ ...r, files: JSON.parse(r.files) }));
    res.json({ success: true, data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: '获取失败' });
  }
});

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
```

---

## 第 4 步：前端表单改造 — join/index.html

在 `<form class="lead-form" id="leadForm">` 中：

1. `<form>` 标签添加 `enctype="multipart/form-data"`
2. 在 `message` textarea 之后、submit 按钮之前，添加：

```html
<label class="full">
  <span>上传附件</span>
  <input type="file" name="files" multiple accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.gif,.webp,.mp4,.mov,.zip" />
  <small style="color: var(--muted); font-size: 12px;">支持 PDF、Word、Excel、PPT、图片、视频、压缩包，单个文件 ≤ 10MB，最多 5 个</small>
</label>
```

---

## 第 5 步：前端提交逻辑 — script.js

替换 `#leadForm` submit 处理器为：

```js
if (form) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const note = form.querySelector('.form-note');
    const formData = new FormData(form);

    try {
      const resp = await fetch('http://localhost:3001/api/apply', {
        method: 'POST',
        body: formData
      });
      const result = await resp.json();

      if (note) {
        note.textContent = result.success ? result.message : result.error;
        note.style.color = result.success ? 'var(--teal)' : '#ef4444';
      }
    } catch (err) {
      if (note) {
        note.textContent = '服务暂不可用，请稍后重试';
        note.style.color = '#ef4444';
      }
    }
  });
}
```

注意：fetch URL 直接写 `http://localhost:3001`。生产部署时通过 nginx 代理，改为相对路径 `/api/apply`。

---

## 第 6 步：本地测试

1. 启动 API：`cd api && node server.js`
2. 启动前端：`python -m http.server 8080`
3. 打开 `http://localhost:8080/join/`
4. 填写表单，提交，检查 `api/data.db` 是否有记录
5. 访问 `http://localhost:3001/api/applications` 验证数据返回

---

## 验收标准

- [ ] 表单提交后，数据库中出现新记录
- [ ] 上传的文件存储在 `api/uploads/` 目录
- [ ] `GET /api/applications` 返回完整的申请列表
- [ ] 必填字段为空时返回 400 错误
- [ ] 不允许的文件类型被拒绝
- [ ] 超过 10MB 的文件被拒绝
- [ ] 前端成功/失败消息正确显示
