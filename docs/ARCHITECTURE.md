# 架构说明

轻量静态 SPA。本文描述分层与数据流，便于后续改动时保持边界；行为以现有实现为准。

## 目标与边界

| 做 | 不做 |
| --- | --- |
| Vite + React + TypeScript 静态 SPA | Nuxt / Next / SSR |
| GitHub Pages / 任意静态托管 + PWA | 后端 API、账号体系 |
| 外置 JSON 内容 + 内置回退 | 服务端内容管理 |
| 用户数据仅 `localStorage` | 云同步、多设备账号 |

构建产物为纯静态文件；离线可用依赖 PWA Service Worker。**不要**引入测试框架；结构性改动后按 `docs/REGRESSION.md` 手动抽测。

## 目录结构

```
src/
  main.tsx              # 入口：AppProviders → App；生产环境注册 SW
  App.tsx               # 编排层（约 230 行）：组装 hooks / 组件，不堆业务细节
  types.ts / i18n.ts
  context/              # Prefs → UserData → Toast（见 AppProviders）
  hooks/                # 壳层状态、筛选、生命周期、剪贴板、键盘等
  components/           # TopBar / AppTabs / Toolbar / Sidebar / ContentViews /
                        # EntryCard / ExportMenu / Toast / DataBackupPanel / 各 Modal
  data/                 # 内置 apps + loadJson（外置优先、失败回退）
  utils/                # storage / search / highlight / export
public/data/            # 外置 JSON：index.json + excel/word/ppt/windows/wps.json
docs/
  ARCHITECTURE.md       # 本文
  REGRESSION.md         # 手动回归清单
```

## 分层

```
main.tsx
  └─ AppProviders
       PrefsProvider          # 主题 / 语言 / t
         └─ UserDataProvider  # 收藏、自建、分类、备注、频次、搜索历史
              └─ ToastProvider  # 全局 Toast（内部用 hooks/useToast）
                   └─ App       # 编排：接线 hooks → 传 props 给组件
                        ├─ hooks（数据 / 筛选 / 生命周期 / 交互）
                        └─ components（展示与局部 UI）
```

**原则：** `App` 保持编排层——只组合 Context 与 hooks，把结果下发给组件；业务细节落在对应 hook / context / util，不把大段逻辑塞回 `App.tsx`。

## Context 职责与嵌套顺序

嵌套顺序在 `AppProviders` 中固定为：**Prefs → UserData → Toast**。

| Context | 职责 | 为何这样分 |
| --- | --- | --- |
| `PrefsContext` | `theme` / `locale` / `t`（文案字典） | 全局 UI 偏好；无用户业务依赖，放最外 |
| `UserDataContext` | 收藏、自建条目、自定义分类、备注、复制频次、搜索历史；经 `utils/storage` 写 `localStorage` | 跨多组件读写的用户数据；与偏好解耦 |
| `ToastContext` | `toasts` / `pushToast` / `dismissToast`；对外 hook 名 `useAppToast`（避免与 `hooks/useToast` 撞名） | 反馈层；复制、导入、分类等均可推送，放最内便于任意子树调用 |

依赖方向：偏好与用户数据不依赖 Toast；剪贴板等 hooks 可同时读 Prefs / UserData / Toast。

## 关键 Hooks（一句话）

| Hook | 职责 |
| --- | --- |
| `useAppsData` | 优先加载 `public/data` JSON，失败静默回退 `src/data` 内置 |
| `useAppShellState` | 壳层 UI 状态：应用 Tab、分类/搜索/视图/弹窗/焦点/对比等；`commitSearch` 经 `onCommitSearch` 写入历史 |
| `useEntryFilters` | 合并内置+自建、分类/搜索/常用/频次排序、导出范围与对比/焦点列表 |
| `useCategoryManager` | 新增/删除自定义分类的 UI 与业务（含条目迁入「自定义」） |
| `useEntryLifecycle` | 备份恢复、删自建、存备注、`handleBatchImport` 等生命周期操作 |
| `useClipboard` | 复制条目 `syntax`，记频次并 Toast |
| `useKeyboardNav` | `/` `j`/`k` `Enter` `?` `Esc` 等快捷键与焦点滚动 |
| `useToast` | Toast 队列实现；由 `ToastProvider` 内部使用，组件侧用 `useAppToast` |

## 数据流简述

```
外置 JSON (public/data)
        │ loadAppsFromJson
        ▼
  useAppsData ──失败──► 内置 src/data
        │
        ▼
  useEntryFilters ◄── UserDataContext (favs / custom / categories / copyCounts…)
        │                 ▲
        │                 │ localStorage (office-cheatsheet:*)
        ▼
  列表 / 导出 / 今日速查 / 对比
        │
  useClipboard ──► 剪贴板 + recordCopy + Toast
```

- **内容数据：** 外置 JSON → `useAppsData`；编辑 `public/data/*.json` 后刷新即可（PWA 缓存需递增 `sw.js` 缓存名时另说，见 README）。
- **用户数据：** 仅浏览器 `localStorage`，经 `UserDataContext` / `utils/storage`；备份面板可导出/导入 JSON。
- **筛选与展示：** `useAppShellState` 持查询与视图态 → `useEntryFilters` 产出 `filtered` / `displayEntries` 等 → `ContentViews` / `Sidebar`。
- **复制：** `useClipboard`（或键盘 Enter）写剪贴板并更新频次。

## 开发约定

1. **行为不变优先**：重构与拆分以现有交互为准，不顺手改产品逻辑。
2. **`App` 保持编排层**：新增状态/流程优先进 hook 或 context，再在 `App` 接线。
3. **文案走 i18n**：界面字符串用 `t` / `dict`，避免组件内硬编码中英文。
4. **脚本：** `typecheck`、`build`（类型检查+打包）、`build:only`（仅打包）。
5. **回归：** 结构性改动后按 `docs/REGRESSION.md` 抽测相关模块；发版前可全量勾选。不引入自动化测试框架。

## 可选结构图（ASCII）

```
[Prefs] theme/locale/t
   │
[UserData] favs/custom/notes/history/copyCounts  ←→  localStorage
   │
[Toast] pushToast
   │
[App 编排]
   ├── useAppsData ──────────► apps
   ├── useAppShellState ─────► UI 状态 + commitSearch
   ├── useEntryFilters ──────► filtered / export / daily / compare
   ├── useCategoryManager
   ├── useEntryLifecycle ────► backup / batch import / note / remove
   ├── useClipboard / useKeyboardNav
   └── TopBar | AppTabs | Toolbar | Sidebar | ContentViews | Modals | Toast
```
