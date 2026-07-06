# OPCWise

AI 时代创业者成长平台 — 持续发现、记录、孵化和连接 OPC 创业者。

---

## 本地开发

```bash
# 安装 API 依赖
cd api && npm install && cd ..

# 启动静态文件服务（方式一：Python，无需额外依赖）
python3 -m http.server 8080

# 启动静态文件服务（方式二：Node）
node server-static.js

# 启动 API 服务
node api/server.js
```

- 前端页面：http://localhost:8080
- API 服务：http://localhost:3001
- 管理后台：http://localhost:8080/admin/

## 管理后台

| 用户名 | 密码 |
|--------|------|
| admin | opcwise2024 |

---

## 服务器部署（PM2）

确保项目已传到服务器上，执行：

```bash
# 安装 PM2（如尚未安装）
npm install -g pm2

# 安装项目依赖
cd /path/to/项目
cd api && npm install && cd ..

# 一键启动所有服务
pm2 start ecosystem.config.js
pm2 save

# 设置开机自启
pm2 startup
# → 会输出一条 sudo 命令，复制粘贴执行即可
```

### 常用运维命令

```bash
pm2 list                            # 查看状态
pm2 logs                            # 查看日志（加 --lines 50 看最近）
pm2 logs opcwise-web                # 只看 web 日志
pm2 logs opcwise-api                # 只看 API 日志
pm2 restart all                     # 重启全部
pm2 stop opcwise-web                # 停某个服务
pm2 reload ecosystem.config.js      # 改了配置后重载
```

## 项目结构

```
/
├── index.html               # 首页（YC 红白风格）
├── styles.css               # 样式文件（两套设计系统共存）
├── script.js                # 全局脚本
├── ecosystem.config.js      # PM2 进程管理配置
├── server-static.js         # Node 静态文件服务
├── admin/                   # 管理后台
├── api/                     # Express + SQLite 后端
│   ├── server.js
│   ├── db.js
│   └── package.json
├── cms/                     # CMS 组件
└── assets/                  # 静态资源
```