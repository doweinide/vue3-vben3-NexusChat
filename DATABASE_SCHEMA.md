# 笔记生成题库学习复习项目 - 数据库表结构设计

本设计采用关系型数据库（如 MySQL / PostgreSQL），以满足知识体系的树形结构、题库关联、以及复杂的错题和统计查询需求。表结构设计直接呼应 `apps/h5-vue3` 和 `playground/src/views/brain` 的页面和数据管理逻辑。

## 1. 核心业务表

### 1.1 知识树节点表 (`knowledge_node`)

用于存储“前端基础 -> HTML5 -> 语义化标签”这样的层级知识体系。Web端在 `/brain/knowledge` 中以树形图（BrainTree）维护。| 字段名 | 类型 | 说明 | | --- | --- | --- | | `id` | BIGINT | 主键 | | `user_id` | BIGINT | 所属用户ID | | `parent_id` | BIGINT | 父节点ID (0表示根节点) | | `title` | VARCHAR(100) | 节点名称 (如 "Vue.js") | | `level` | INT | 层级深度 | | `sort_order` | INT | 排序号 | | `total_questions` | INT | 节点包含总题数 (冗余字段，支撑进度统计) | | `practice_count` | INT | 已练习题数 (冗余字段，支撑进度统计) | | `created_at` | DATETIME | 创建时间 | | `updated_at` | DATETIME | 更新时间 |

### 1.2 笔记表 (`note`)

存储用户录入或识别出来的学习内容。Web端在 `/brain/note` 中维护，移动端在 `/note` 瀑布流展示。| 字段名 | 类型 | 说明 | | --- | --- | --- | | `id` | BIGINT | 主键 | | `user_id` | BIGINT | 所属用户ID | | `node_id` | BIGINT | 关联的知识树节点ID | | `title` | VARCHAR(200) | 笔记标题 | | `content` | TEXT/LONGTEXT | 笔记正文内容 (Markdown或纯文本) | | `tag` | VARCHAR(50) | 标签 | | `source_type` | VARCHAR(20) | 来源类型：text(手写), doc(文档解析), image(OCR) | | `question_count` | INT | 关联的题目数量(冗余字段提升性能) | | `created_at` | DATETIME | 创建时间 | | `updated_at` | DATETIME | 更新时间 |

### 1.3 题目表 (`question`)

存储由 AI 生成或手动录入的题目。Web端在 `/brain/quiz` 和 `/brain/knowledge` 批量管理，移动端用于 `/quiz`。| 字段名 | 类型 | 说明 | | --- | --- | --- | | `id` | BIGINT | 主键 | | `user_id` | BIGINT | 所属用户ID | | `node_id` | BIGINT | 关联的知识树节点ID | | `note_id` | BIGINT | 关联的笔记ID (如果是从笔记生成的) | | `title` | TEXT | 题干内容 | | `type` | VARCHAR(20) | 题型：单选题, 多选题, 判断题, 填空题 | | `options` | JSON | 选项列表 (如 `["A. ref", "B. reactive"]`) | | `answer` | JSON/TEXT | 正确答案 (单选可为字符串，多选/填空可为数组JSON) | | `analysis` | TEXT | 答案解析 | | `difficulty` | VARCHAR(10) | 难度：easy, medium, hard | | `created_at` | DATETIME | 创建时间 | | `updated_at` | DATETIME | 更新时间 |

---

## 2. 学习复习与统计表

### 2.1 用户题目状态表 (`user_question_stat`)

记录用户针对每道题的做题状态，支撑移动端错题本 (`/center/wrong-book`)、收藏夹 (`/center/favorites`) 和复习计划。| 字段名 | 类型 | 说明 | | --- | --- | --- | | `id` | BIGINT | 主键 | | `user_id` | BIGINT | 用户ID | | `question_id` | BIGINT | 题目ID | | `node_id` | BIGINT | 冗余知识节点ID (方便按知识点统计) | | `is_favorite` | BOOLEAN | 是否收藏 (0否 1是) | | `is_wrong` | BOOLEAN | 当前是否在错题本中 (0否 1是) | | `try_count` | INT | 总尝试次数 | | `correct_count` | INT | 答对次数 | | `consecutive_correct` | INT | 连续答对次数 (用于艾宾浩斯记忆法判断掌握度) | | `last_try_time` | DATETIME | 最后一次做题时间 | | `next_review_time` | DATETIME | 预计下次复习时间 |

### 2.2 练习记录表 (`quiz_record`)

记录每一次练习/考试的整体情况。支撑移动端历史记录 (`/center/history`) 和 Web 端首页图表。| 字段名 | 类型 | 说明 | | --- | --- | --- | | `id` | BIGINT | 主键 | | `user_id` | BIGINT | 用户ID | | `title` | VARCHAR(100) | 练习名称 (如 "Vue响应式专项练习") | | `total_questions` | INT | 总题数 | | `correct_count` | INT | 答对题数 | | `accuracy` | DECIMAL(5,2) | 正确率 | | `duration_sec` | INT | 耗时(秒) | | `created_at` | DATETIME | 练习时间 |

### 2.3 练习记录详情表 (`quiz_record_detail`)

记录每次练习中每道题的作答详情。| 字段名 | 类型 | 说明 | | --- | --- | --- | | `id` | BIGINT | 主键 | | `record_id` | BIGINT | 关联的练习记录ID | | `question_id` | BIGINT | 题目ID | | `user_answer` | JSON/TEXT | 用户的作答内容 | | `is_correct` | BOOLEAN | 是否正确 (0否 1是) |

---

## 3. 系统与配置表

### 3.1 用户设置表 (`user_settings`)

存储用户个人的偏好设置（主要是 AI Token 和 UI 配置）。支撑 Web 端 `/brain/center` 设置页。| 字段名 | 类型 | 说明 | | --- | --- | --- | | `user_id` | BIGINT | 主键(与用户表一对一) | | `ai_provider` | VARCHAR(50) | AI 提供商 (如 openai, deepseek, qwen) | | `ai_key` | VARCHAR(255) | 用户的 API Key (建议加密存储) | | `sound_enabled` | BOOLEAN | 是否开启音效 | | `updated_at` | DATETIME | 更新时间 |

### 3.2 基础 RBAC 权限表 (Web端系统管理使用)

用于支撑 `playground/src/views/system` 的组织架构和权限分配。

- `sys_user`: 系统用户表（包含账号、密码、头像、状态等）
- `sys_role`: 角色表（如 管理员、普通用户）
- `sys_menu`: 菜单/权限表（控制前端路由和按钮权限）
- `sys_user_role`: 用户-角色关联表
- `sys_role_menu`: 角色-菜单关联表
- `sys_dept`: 部门架构表
