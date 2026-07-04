# OPCWise 网站内容定义

> AI 时代创业者成长平台 — 持续发现、记录、孵化和连接 OPC 创业者。

---

## 站点定位

OPCWise 是一个面向 AI 时代创业者的轻孵化平台，核心业务链路：

```
发现创业者 → 建立档案 → 孵化服务 → 商务对接 → 资本合作 → 案例沉淀
```

所有页面围绕这条链路组织，分为 8 个一级栏目和若干二级/三级/四级内容页。

---

## 页面层次结构

```
L1 首页 /
L2 栏目页 /<section>/
L3 详情页 /<section>/page.html
L4 深度页 /<section>/page/
```

---

## 栏目定义

### 1. 首页 (`/index.html`)
- **定位**: 品牌入口与转化漏斗顶部
- **设计**: YC 红白风格, `body class="yc-home"`
- **导航**: 不含"案例中心"链接
- **转化路径**: → 申请入库 / 了解创业工场
- **内容区块**: hero + 项目证明 + 流程说明 + Selected projects + 用户证言 + 合作伙伴 + 资讯动态 + 底部申请

### 2. 创业工场 (`/studio/`)
- **定位**: 平台核心价值说明页
- **设计**: 标准子页
- **内容**: 项目发现 → 档案 → 轻孵化 → 资源连接 → 持续成长
- **转化路径**: → 申请入库 / 资本合作

### 3. 创业档案 (`/companies/`)
- **定位**: OPC 创业者与项目数据库
- **子页**:
  - `/companies/ai-solution.html` — 项目详情样板 (L3)
  - `/companies/ai-solution/case-data-hub.html` — 深度案例 (L4)
- **转化路径**: → 申请入库 / 发布需求

### 4. 孵化服务 (`/services/`)
- **定位**: 孵化能力与服务目录
- **子页**:
  - `/services/industrial-ai.html` — 方案详情 (L3)
  - `/services/industrial-ai/spec.html` — 交付清单 (L4)
- **转化路径**: → 咨询方案 / 提交需求

### 5. 商务对接 (`/leads/`)
- **定位**: 采购需求 / 试点客户 / 渠道合作撮合
- **子页**:
  - `/leads/publish.html` — 发布需求表单 (L3)
  - `/leads/project-need.html` — 商机详情样板 (L3)
  - `/leads/project-need/matching-workflow.html` — 匹配流程 (L4)
- **转化路径**: → 发布需求 / 查看商机

### 6. 资本合作 (`/capital/`)
- **定位**: 融资辅导、产业资源、机构连接
- **子页**: 无独立 L3/L4 页
- **转化路径**: → 提交资本合作需求 / 申请入库

### 7. 案例中心 (`/cases/`)
- **定位**: 成长案例、信任资产
- **子页**:
  - `/cases/manufacturing-data.html` — 案例详情 (L3)
  - `/cases/manufacturing-data/results.html` — 成果拆解 (L4)
- **说明**: 首页不显示此栏目，子页导航包含

### 8. 资讯活动 (`/insights/`)
- **定位**: 内容运营与活动回流
- **子页**:
  - `/insights/opc-b2b-trends.html` — 行业观察 (L3)
  - `/insights/opc-b2b-trends/checklist.html` — 建设清单 (L4)
- **转化路径**: → 申请入库 / 联系平台

---

## 工具与表单页

### 申请入库 (`/join/`)
- 提交创业者档案的表单页，核心转化页

### 联系我们 (`/contact/`)
- 通用联系表单，承接多种需求类型

### 专家智库 (`/experts/`)
- 顾问与专家资源目录
- `/experts/consultant-network.html` — 产业顾问网络详情 (L3)

### 关于我们 (`/about/`)
- 平台介绍与生态路径说明

### 站点地图 (`/sitemap/`)
- 面向用户的完整页面索引

---

## 导航规则

| 差异点 | 首页 | 子页 |
|--------|------|------|
| 案例中心 | ❌ 无 | ✅ 有 |
| 底部链接 | 固定 6 个 | 每页不同 |
| 设计系统 | YC 样式 | 原始样式 |

---

## 内容类型

| 类型 | 用途 | 示例 |
|------|------|------|
| 栏目页 (L2) | 分类聚合与转化引导 | `/companies/`, `/services/` |
| 列表/目录页 | 筛选与浏览 | `/companies/` 项目列表 |
| 详情页 (L3) | 单条内容完整展示 | `ai-solution.html`, `manufacturing-data.html` |
| 深度页 (L4) | 支撑详情页的证据/细节 | `case-data-hub.html`, `spec.html` |
| 表单页 | 用户提交入口 | `/join/`, `/leads/publish.html`, `/contact/` |
| 说明书 | 流程/标准说明 | `matching-workflow.html`, `checklist.html` |

---

## 跨页面连接模式

- 详情页 → 关联案例 / 关联服务 / 关联需求
- 案例中心 → 商务对接 / 项目档案
- 商务对接 → 项目档案 / 孵化服务 / 专家智库
- 创业档案 → 孵化服务 / 资本合作
- 资讯活动 → 案例中心 / 专家智库
