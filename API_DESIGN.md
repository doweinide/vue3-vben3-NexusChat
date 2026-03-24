# 笔记生成题库学习复习项目 - 接口需求分析

本项目包含 Web 端（`playground`）和移动端（`apps/h5-vue3`）。核心业务流程为：**录入/导入笔记 -> AI生成题库 -> 知识树管理 -> 刷题复习 -> 统计分析**。

## 一、公共接口 (Common APIs)

Web 端和移动端都需要使用的核心业务接口。

### 1. 认证与用户模块 (Auth & User)

- `POST /api/auth/login` - 用户登录（账号密码/验证码）
- `POST /api/auth/logout` - 退出登录
- `POST /api/auth/refresh` - 刷新 Token
- `GET /api/user/info` - 获取当前登录用户信息及权限
- `PUT /api/user/profile` - 更新个人信息（头像、昵称等）
- `PUT /api/user/settings` - 更新用户偏好设置（如AI配置：aiProvider, aiKey, 音效开关等）

### 2. 知识体系模块 (Knowledge Tree)

- `GET /api/knowledge/tree` - 获取当前用户的知识树（支持层级结构）
- `POST /api/knowledge/node` - 创建知识节点
- `PUT /api/knowledge/node/:id` - 更新知识节点（重命名、移动父节点）
- `DELETE /api/knowledge/node/:id` - 删除知识节点

### 3. 笔记管理模块 (Notes)

- `GET /api/notes` - 获取笔记列表（支持按知识节点、标签、关键词搜索，分页）
- `GET /api/notes/:id` - 获取笔记详情
- `POST /api/notes` - 创建笔记
- `PUT /api/notes/:id` - 更新笔记
- `DELETE /api/notes/:id` - 删除笔记
- `POST /api/notes/parse-doc` - 上传文档（PDF/Word）解析为笔记文本
- `POST /api/notes/parse-image` - 上传图片（OCR）提取为笔记文本

### 4. 题库与AI生成模块 (Questions & AI)

- `GET /api/questions` - 获取题目列表（按节点、笔记、题型、难度过滤，分页）
- `GET /api/questions/:id` - 获取题目详情
- `POST /api/questions` - 手动创建题目
- `PUT /api/questions/:id` - 更新题目
- `DELETE /api/questions/:id` - 删除题目
- `POST /api/ai/generate-questions` - **核心：传入笔记内容或节点，调用 AI 生成题目（单选、多选、判断、填空等）**

### 5. 刷题与复习模块 (Quiz & Review)

- `GET /api/quiz/generate` - 根据策略生成随练习题卷（如：错题优先、随机抽题、按知识点抽题）
- `POST /api/quiz/submit` - 提交单道题答案（用于实时反馈和记录错题）
- `POST /api/quiz/finish` - 交卷，生成本次练习报告（耗时、正确率等）
- `GET /api/quiz/history` - 获取历史练习记录列表
- `GET /api/quiz/wrong-book` - 获取错题本列表（可按科目/知识点筛选）
- `POST /api/quiz/favorite` - 收藏/取消收藏题目
- `GET /api/quiz/favorites` - 获取收藏题目列表

### 6. 数据统计模块 (Statistics)

- `GET /api/stats/overview` - 获取总览数据（累计笔记数、总题目数、今日复习数、掌握率）
- `GET /api/stats/radar` - 获取各知识模块的掌握度雷达图数据
- `GET /api/stats/trend` - 获取近期（如近7天）做题/学习活跃度折线图数据
- `GET /api/stats/weak-points` - 获取薄弱知识点排行

---

## 二、Web 端独有接口 (Web Specific APIs)

Web 端对应项目目录 `playground/src/views/brain`，包含了管理与全局数据概览的核心功能。

### 1. 核心页面接口映射

- **首页分析 (`/brain/home`)**:
  - `GET /api/web/home/stats` - 获取全局复习进度统计数据 (总览进度、图表数据)。
- **个人中心与设置 (`/brain/center`)**:
  - `GET /api/web/center/profile` - 获取用户资料与多维雷达能力图表。
  - `POST /api/web/center/data/import` - 导入全局备份数据。
  - `GET /api/web/center/data/export` - 导出全局数据备份文件。
  - `POST /api/web/center/data/clear` - 一键清空缓存与应用数据。
- **知识库管理 (`/brain/knowledge`)**:
  - `POST /api/web/knowledge/questions/batch` - 批量导入知识点相关的题目（JSON 格式）。
  - `GET /api/web/knowledge/search` - 全局搜索知识点。
- **笔记管理 (`/brain/note`)**:
  - `POST /api/web/note/generate-questions` - 触发 AI 为当前编辑笔记生成题目集。
- **题库练习 (`/brain/quiz`)**:
  - `POST /api/web/quiz/practice` - 根据选定的知识节点或范围生成专项练习。

### 2. 系统管理模块 (System Management - RBAC)

位于 `playground/src/views/system`，提供底层支撑管理。

- `GET /api/system/users` - 获取系统用户列表
- `POST/PUT/DELETE /api/system/users` - 系统用户管理
- `GET /api/system/roles` - 角色管理（列表、新增、修改、删除、分配权限）
- `GET /api/system/menus` - 菜单管理（路由配置、权限标识）
- `GET /api/system/departments` - 部门组织架构管理

---

## 三、移动端独有接口 (Mobile Specific APIs)

移动端对应项目目录 `apps/h5-vue3/src/pages`，更偏向碎片化学习、快速录入和打卡展示。

### 1. 核心页面接口映射

- **首页概览 (`/home`)**:
  - `GET /api/mobile/home/dashboard` - 获取移动端专属的精简版学习概览（今日待复习、知识掌握率、本周新增等）。
- **知识体系学习 (`/knowledge`)**:
  - `GET /api/mobile/knowledge/review` - 获取今日需复习的卡片流或知识点卡片。
  - `POST /api/mobile/knowledge/edit` - 移动端便捷知识点编辑提交。
- **笔记流 (`/note`)**:
  - `GET /api/mobile/note/feed` - 获取移动端瀑布流形式的笔记列表。
  - `POST /api/mobile/note/quick-add` - 移动端快速创建笔记。
- **刷题中心 (`/quiz`)**:
  - `GET /api/mobile/quiz/daily` - 每日一练 / 快速抽题接口。
- **个人中心与复习回顾 (`/center`)**:
  - `GET /api/mobile/center/profile` - 获取个人简要统计与用户资料。
  - `GET /api/mobile/center/history` - 获取刷题历史记录流。
  - `GET /api/mobile/center/favorites` - 获取移动端收藏夹。
  - `GET /api/mobile/center/wrong-book` - 获取错题本分页列表（支持科目/知识点筛选搜索）。
  - `GET /api/mobile/center/statistics` - 获取移动端统计图表（折线图、雷达图）。

### 2. 移动端特性接口

- `POST /api/mobile/camera-upload` - 移动端专属的拍照上传接口（图片压缩、直接对接 OCR 服务）。
- `POST /api/user/check-in` - 每日打卡记录。
- `GET /api/user/share-poster` - 生成学习成就分享海报数据/图片流。
