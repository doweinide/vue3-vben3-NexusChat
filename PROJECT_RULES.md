# 项目规则说明（playground / packages / internal）

## 总体结构

- 项目采用 Monorepo 结构，核心目录包括 apps、docs、internal、packages、playground 等（详见目录说明）[dir.md](file:///c:/code/font/product_Fin/vue3-vben3-customReviewBank/docs/src/guide/project/dir.md#L1-L68)

## Playground 目录规则

- 路径别名：`#/*` 指向 `playground/src/*`，页面与模块引用需使用该别名保持一致性 [tsconfig.json](file:///c:/code/font/product_Fin/vue3-vben3-customReviewBank/playground/tsconfig.json#L1-L12)
- 目录划分
  - `src/router`：路由注册、守卫与路由模块拆分
  - `src/views`：页面组件，路由组件引用统一来自该目录
  - `src/layouts`：应用布局
  - `src/store`：应用状态
  - `src/locales`：国际化资源
  - `src/api`：API 封装
  - `src/adapter`：组件/表单/表格适配层

## 路由规则（playground）

- 路由入口：`src/router/index.ts` 创建 `vue-router` 实例，并根据 `VITE_ROUTER_HISTORY` 选择 hash/history 模式 [router/index.ts](file:///c:/code/font/product_Fin/vue3-vben3-customReviewBank/playground/src/router/index.ts#L1-L37)
- 路由拆分：
  - 核心路由在 `src/router/routes/core.ts`，包含根路由、登录与 404 路由，作为基础框架路由存在且不建议放业务路由 [core.ts](file:///c:/code/font/product_Fin/vue3-vben3-customReviewBank/playground/src/router/routes/core.ts#L1-L97)
  - 动态路由在 `src/router/routes/modules/*.ts`，由 `import.meta.glob` 自动聚合 [routes/index.ts](file:///c:/code/font/product_Fin/vue3-vben3-customReviewBank/playground/src/router/routes/index.ts#L7-L47)
  - 静态/外部路由按需开启（预留注释位），当前默认关闭 [routes/index.ts](file:///c:/code/font/product_Fin/vue3-vben3-customReviewBank/playground/src/router/routes/index.ts#L11-L23)
- 菜单与权限：路由文件驱动菜单生成，静态与动态路由均可通过 `meta.authority` 控制权限 [route.md](file:///c:/code/font/product_Fin/vue3-vben3-customReviewBank/docs/src/guide/essentials/route.md#L5-L55)
- 路由守卫：权限校验与动态路由生成由 `createRouterGuard` 负责，依赖 `accessRoutes` 与 `coreRouteNames` [guard.ts](file:///c:/code/font/product_Fin/vue3-vben3-customReviewBank/playground/src/router/guard.ts#L1-L137)

## 组件调用与依赖边界规则

- 应用内引用建议使用 `#/*` 指向应用 `src`，`@vben/*` 指向公共包
- `apps/**` 目录内禁止直接引用 `#/api`、`#/layouts`、`#/locales`、`#/stores`，应改为使用对应的 `@vben/*` 包 [custom-config.ts](file:///c:/code/font/product_Fin/vue3-vben3-customReviewBank/internal/lint-configs/eslint-config/src/custom-config.ts#L38-L73)
- `packages/@core/**` 目录内禁止引用 `@vben/*` 包 [custom-config.ts](file:///c:/code/font/product_Fin/vue3-vben3-customReviewBank/internal/lint-configs/eslint-config/src/custom-config.ts#L74-L92)
- `packages/@core/base/**` 目录内禁止引用 `@vben/*` 与 `@vben-core/*` 包 [custom-config.ts](file:///c:/code/font/product_Fin/vue3-vben3-customReviewBank/internal/lint-configs/eslint-config/src/custom-config.ts#L93-L111)
- `packages/(types|utils|icons|constants|styles|stores|preferences|locales)/**` 目录内禁止引用 `@vben/*` 包 [custom-config.ts](file:///c:/code/font/product_Fin/vue3-vben3-customReviewBank/internal/lint-configs/eslint-config/src/custom-config.ts#L112-L139)

## packages 目录规则

- `packages/@core`：核心能力与基础 UI 集合（base/composables/preferences/ui-kit）[dir.md](file:///c:/code/font/product_Fin/vue3-vben3-customReviewBank/docs/src/guide/project/dir.md#L29-L58)
- `packages/effects`：放置轻微耦合与有副作用逻辑（状态管理、偏好设置、导航路由、重依赖组件库）[effects/README.md](file:///c:/code/font/product_Fin/vue3-vben3-customReviewBank/packages/effects/README.md#L1-L10)
- `packages/effects/plugins`：第三方插件需通过 subpath 方式导出与引入 [plugins/README.md](file:///c:/code/font/product_Fin/vue3-vben3-customReviewBank/packages/effects/plugins/README.md#L1-L28)
- `packages/utils`：多应用公共工具函数 [utils/README.md](file:///c:/code/font/product_Fin/vue3-vben3-customReviewBank/packages/utils/README.md#L1-L19)
- `packages/constants`：多应用公共常量 [constants/README.md](file:///c:/code/font/product_Fin/vue3-vben3-customReviewBank/packages/constants/README.md#L1-L19)
- `packages/types`：多应用公共类型定义 [types/README.md](file:///c:/code/font/product_Fin/vue3-vben3-customReviewBank/packages/types/README.md#L1-L20)
- `packages/styles`：多应用公共样式 [styles/README.md](file:///c:/code/font/product_Fin/vue3-vben3-customReviewBank/packages/styles/README.md#L1-L19)
- `packages/icons`：多应用公共图标 [icons/README.md](file:///c:/code/font/product_Fin/vue3-vben3-customReviewBank/packages/icons/README.md#L1-L19)
- `packages/locales` / `packages/stores` / `packages/preferences`：通用国际化、状态管理与偏好设置（按目录命名语义组织）[dir.md](file:///c:/code/font/product_Fin/vue3-vben3-customReviewBank/docs/src/guide/project/dir.md#L51-L57)

## internal 目录规则

- `internal/lint-configs`：ESLint/Stylelint/Prettier 等统一规范配置 [dir.md](file:///c:/code/font/product_Fin/vue3-vben3-customReviewBank/docs/src/guide/project/dir.md#L18-L23)
- `internal/node-utils`：Node 工具库，用于脚本与构建流程 [dir.md](file:///c:/code/font/product_Fin/vue3-vben3-customReviewBank/docs/src/guide/project/dir.md#L24-L27)
- `internal/tailwind-config`：统一 Tailwind 配置与 PostCSS 方案 [dir.md](file:///c:/code/font/product_Fin/vue3-vben3-customReviewBank/docs/src/guide/project/dir.md#L25-L27)
- `internal/tsconfig`：统一 tsconfig 基础配置 [dir.md](file:///c:/code/font/product_Fin/vue3-vben3-customReviewBank/docs/src/guide/project/dir.md#L26-L27)
- `internal/vite-config`：统一 Vite 配置能力，供应用/库复用 [dir.md](file:///c:/code/font/product_Fin/vue3-vben3-customReviewBank/docs/src/guide/project/dir.md#L26-L27)
