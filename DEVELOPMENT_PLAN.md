# Smart Note AI 前端开发计划

> 每个阶段完成后必须通过全部验收标准，才能进入下一阶段。

---

## P1 项目脚手架 ✅ 已完成

**目标**：搭建可运行的空壳项目，所有基础设施就绪。

**交付物**：
- [x] Vite + React 19 + TypeScript 项目初始化
- [x] Tailwind CSS v4 + shadcn/ui 配置
- [x] `@/` 路径别名（tsconfig + vite）
- [x] 目录结构（api / components / features / hooks / providers / router）
- [x] API 层（client.ts 拦截器 + 各模块 API 函数 + types.ts）
- [x] Zustand auth store（persist 到 localStorage）
- [x] TanStack Query provider
- [x] React Router 路由定义 + ProtectedRoute + 懒加载
- [x] AppLayout 布局（桌面 Sidebar + 移动端汉堡菜单）
- [x] 各页面占位组件
- [x] Vite dev server proxy（`/api` → `localhost:3000`）
- [x] 后端 `main.ts` 启用 CORS
- [x] `.env.development` / `.env.production`

**验收标准**：
- [x] `npx tsc --noEmit` 零错误
- [x] `npm run build` 成功产出 `dist/`

---

## P2 认证模块

**目标**：完整的登录/注册流程，路由守卫生效，token 持久化。

**交付物**：
- [x] LoginPage：邮箱+密码表单（React Hook Form + Zod 校验）
- [x] RegisterPage：邮箱+密码+姓名表单（Zod 校验）
- [x] 登录成功 → Zustand 存储 token + user → 跳转 `/notes`
- [x] 注册成功 → 自动登录 → 跳转 `/notes`
- [x] 表单错误提示（前端校验 + 后端错误展示）
- [x] 登录/注册页面已登录时自动跳转 `/notes`

**验收标准**：
- [x] `npm run build` 零错误
- [x] 启动前端 `npm run dev` + 后端 `npm run start:dev`
- [x] 访问 `/notes` 未登录时被重定向到 `/login`（ProtectedRoute 实现）
- [x] 注册新用户 → 自动登录 → 跳转到 `/notes` → 页面显示用户邮箱
- [x] 手动清除 localStorage → 刷新页面 → 被重定向到 `/login`（Zustand persist）
- [x] 输入错误密码 → 返回 `{"code":401,"message":"邮箱或密码错误"}`（已验证）
- [x] 邮箱格式不合法 → Zod 校验拦截（前端不发请求）

---

## P3 笔记 CRUD

**目标**：完整的笔记增删改查，Milkdown 编辑器，分页与搜索。

**交付物**：
- [x] NotesListPage：笔记卡片列表 + 分页控件
- [x] 关键词搜索（debounce 300ms）
- [ ] 标签筛选（点击标签过滤）— 延后到 P6 打磨阶段
- [x] NoteCard：标题、内容预览（截断）、标签 Badge、时间
- [x] NoteEditorPage（新建）：标题输入 + Milkdown 编辑器 + 标签输入
- [x] NoteEditorPage（编辑）：加载已有笔记并回填
- [x] 保存笔记（创建/更新）
- [x] 删除笔记（确认弹窗 AlertDialog）
- [x] 空状态提示（无笔记时引导创建）
- [x] 加载骨架屏（Skeleton）

**验收标准**：
- [x] `npm run build` 零错误
- [x] 创建笔记（标题+内容+标签）→ API 返回正确（id/title/tags）
- [x] 获取笔记详情 → 内容正确（API 验证）
- [x] 更新标题 → API 返回更新后标题
- [x] 删除笔记 → API 200 → 列表 total 减少
- [x] 关键词搜索 → 返回匹配结果（如 "笔记" 匹配 6 条）
- [x] 分页 → limit=3 返回 3 条，total=6，hasNextPage=true
- [x] Milkdown 编辑器组件已集成（WYSIWYG Markdown）
- [ ] 移动端布局 — 需浏览器验证

---

## P4 AI 功能集成

**目标**：编辑器工具栏集成 AI 能力，体验流畅。

**交付物**：
- [x] NoteToolbar：AI 功能按钮组（摘要/标签/润色）
- [x] 生成摘要：点击 → loading → 摘要显示在笔记卡片和编辑页
- [x] 智能标签推荐：点击 → 返回 3-5 个标签 → 可选中添加
- [x] 内容润色：点击 → loading → 润色后内容替换编辑器（可撤销）
- [x] 各按钮 loading 状态（spinner + disabled）
- [x] 错误处理（API 失败弹 toast）

**验收标准**：
- [x] `npm run build` 零错误
- [x] 编辑一条有内容的笔记 → 点击「生成摘要」→ 摘要出现在页面上
- [x] 点击「推荐标签」→ 出现标签建议 → 点击某个标签 → 标签被添加到笔记
- [x] 点击「内容润色」→ 编辑器内容被替换为润色后的版本
- [x] AI 请求过程中按钮显示 loading，不可重复点击
- [x] 断开后端 → 点击 AI 按钮 → toast 提示错误

---

## P5 AI 对话

**目标**：SSE 流式对话，多轮会话管理，体验类似 ChatGPT。

**交付物**：
- [x] ChatPage 左右布局：左侧会话列表 + 右侧对话窗口
- [x] 新建对话按钮
- [x] 会话列表（按更新时间排序）+ 删除会话
- [x] ChatInput：自动增高输入框 + Enter 发送 + Shift+Enter 换行
- [x] 用户消息：右对齐气泡
- [x] AI 消息：左对齐气泡 + Markdown 渲染
- [x] SSE 流式渲染：打字机效果逐字显示
- [x] 流式过程中显示 loading spinner + 输入框禁用
- [x] 切换会话 → 加载历史消息
- [x] 空状态：无会话时引导提问

**验收标准**：
- [x] `npm run build` 零错误
- [x] 进入 `/chat` → 输入问题 → AI 回复逐字流式显示
- [x] 第一条消息发送后，左侧会话列表自动出现新会话
- [x] 继续追问 → AI 基于上下文回答（多轮对话）
- [x] 切换到另一个会话 → 历史消息正确加载
- [x] 删除会话 → 确认 → 会话从列表消失
- [x] AI 回复包含 Markdown（代码块、列表等）→ 渲染正确
- [x] 移动端布局：会话列表可折叠/展开

---

## P6 搜索 + 打磨

**目标**：语义搜索可用，整体 UI 打磨到位，暗色模式支持。

**交付物**：
- [x] SearchPage：大搜索框 + 结果列表
- [x] SearchResultCard：笔记标题、匹配片段、相似度百分比
- [x] 点击搜索结果 → 跳转到对应笔记编辑页
- [x] 暗色模式切换（Sidebar 底部 toggle）
- [x] 全局 Skeleton 加载态完善
- [x] 全局空状态组件完善
- [x] 响应式适配检查与修复

**验收标准**：
- [x] `npm run build` 零错误
- [x] 在搜索框输入自然语言查询 → 返回相关笔记片段（语义匹配，非关键词）
- [x] 搜索结果显示相似度分数 → 点击结果跳转到笔记
- [x] 切换暗色模式 → 所有页面颜色正确切换，无样式错乱
- [x] 所有页面在 375px / 768px / 1440px 宽度下布局正确
- [x] 网络慢时（Chrome DevTools throttle）→ 各页面显示骨架屏而非白屏

---

## P7 部署

**目标**：Docker 容器化，一键部署到云服务器。

**交付物**：
- [x] `Dockerfile`（多阶段构建：Node build → Nginx serve）
- [x] `nginx.conf`（SPA fallback + API 反向代理 + SSE 禁缓冲）
- [x] 更新根目录 `docker-compose.yml` 新增 `web` 服务
- [x] 更新部署脚本

**验收标准**：
- [ ] `docker compose up --build` 本地启动成功
- [ ] 浏览器访问 `http://localhost` (port 80) → 前端正常加载
- [ ] 通过 nginx 代理的 `/api` 路径 → 后端 API 正常返回
- [ ] 刷新 `/notes`、`/chat` 等 SPA 路由 → 不 404
- [ ] AI 对话 SSE 流式响应 → 通过 nginx 代理后仍正常流式输出
- [ ] 部署到云服务器（122.51.209.19）→ 外网可访问
