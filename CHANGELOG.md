# 更新日志

## 2.0.1 - 2026-12-31

### 修复与调整

- **默认主题色回归原靛蓝**：静态令牌、JS 初始默认色与演示页默认选中色由蜜金 `#F8C91C` 改回原靛蓝（墨线靛蓝）`#3F49AD`（`inklineIndigo`）；蜜金 `#F8C91C` 仍保留在 28 款预设列表第 1 项可切换。
- **accent localStorage 键升级**：`inkline_accent_v1` → `inkline_accent_v2`，避免旧版本手动点过蜜金后残留的 v1 缓存覆盖新默认色；新键下手动选色正常持久化。
- **`inkline.accent.reset()`**：恢复目标由蜜金改为墨线靛蓝 `inklineIndigo`。

## 2.0.0 - 2026-12-31

融合 inkline 与自用记账视觉/体验规范（core02–core04、用户第 4–7 条需求），版本升级为 2.0.0。

### 新增

- **27+1 主题色体系**：前 27 个记账主题色 + 第 28 个兼容预设 `inklineIndigo #3F49AD`，默认蜜金 `#F8C91C`；新增 `--ink-brand` 与完整 `--ink-accent-*` / `--ink-on-accent` 令牌组，以及 `accent-text` 四底 WCAG ≥4.5 派生。JS `computeAccentTokens` 与 Python 生成器算法一致；`inkline.accent` 支持 `list/get/getKey/set/reset/compute` 和任意合法 HEX、预设 key、序号。
- **4 套收支色板与红绿翻转**：`soft / vivid / report / ink` 物理色槽 × `income-red / expense-red` 语义槽，输出 `--ink-income/expense(-soft/-text)` 与 `.ink-income/.ink-expense/.ink-transfer`；新增 `inkline.income` API、`data-income-*` 声明式绑定与 localStorage。`.is-pos/.is-neg` 市场行情色保持解耦。
- **显示缩放与设备补偿**：`inkline.scale`（`get/setLevel/setCustom/reset/refresh`）实现 8 档 `-3…4`（0.80–1.32）与自定义 0.7–1.5 的互斥归一、旧 SharedPreferences 键回退读取、`UIScaleService` 移动端 clamp `0.85–1.15` / 宽屏 1 的 `uiComp` 和 `data-ui-comp="off"`。新增 `.ink-scale-grid`、`.ink-scale-btn`、`.ink-range` 缩放控件样式与状态同步。
- **设置与材质新组件**：主题色卡 `.ink-swatch-grid` / `.ink-swatch`（含内描边、`Aa` 预览和当前主题色选中环）、静态物理色槽收支色板 `.ink-swatch--pair`、实时金额预览 `.ink-income-preview`、通用开关 `.ink-switch`、扩热区工具 `.ink-hit-expand`、毛玻璃 `.ink-glass`（含 `@supports` 与 `prefers-reduced-transparency` 回退）、纸张 `.ink-paper` / `.ink-paper-rule(--dashed)` / `.ink-paper--tear`（JS 12px 周期 6px 无残齿撕边，含纯 CSS mask 回退）。
- **中心快捷动作**：可选 `data-dock-action="center"`，32px 实色 `accent` 圆徽章 + `on-accent` 18px 图标；`role="button"`、不参与选中、点击先聚焦再派发 `inkline:dock-action`。
- **演示与工程**：`index.html` 新增顶部演示直达入口与 27+1 色卡、自定义 HEX、8 档/自定义缩放+实时预览卡、4 收支色板与列表、毛玻璃/开关、纸张小票、三形态滑块与主 Dock Rail 强制预览；新增纯标准库幂等脚本 `scripts/sync_index.py`（含 `--check`）。新增 Playwright 30 条端到端验收与截图验证。

### 视觉与组件变更

- **灰底白卡**：日间 `--ink-canvas` 改 `#F5F6F7`、`--ink-surface` 改 `#FFFFFF`、软面/填充改 `#F3F4F5`，新增 `--ink-pressed`、`--ink-seg-thumb`（夜 `#3A3A3C`）、`--ink-skeleton`；弱字 `--ink-text-tertiary` 固定日 `#5A677C` / 夜 `#A6A6A6`，全组件对比 ≥4.5。夜间卡片、浮壳、软面同源提亮。
- **阴影与圆角**：`--ink-shadow-card` 回归白卡轻环境影，新增 `dock / sheet / thumb / focus` 阴影并保留 `key / float` 兼容别名。圆角阶梯收敛为 `6 / 10 / 14 / 20 / 24 / 28 / 999px`（卡片 r20、按钮/输入/分段/Rail r14、弹层 r24）。
- **组件弹性与触控**：按钮 `height: auto` + 最小 44 热区、w600、全宽度 r14，删除 ≥840px 固定 38px 高；分段器内衬 4px、灰轨 + 白/暗浮块滑块且每格按钮 ≥44px；输入框 focus 用 `accent-text` + 光晕；键值胶囊底改 `--ink-fill`；列表 hover/active 分层。
- **字体与字阶**：改为记账系统字体栈（Helvetica Neue / Roboto / PingFang SC / Noto 等），`--ink-font-metric` 同界面字族并配 `tabular-nums`；字阶更新为 14px 正文、16px 卡标题、24px `metric-lg` 等并新增 `body-lg`；所有字号行高乘 `--ink-font-scale`，**移除 ≥840px 自动上浮**。导航标签不锁死 `noScaling`，按 11–13.2px 弹性缩放。
- **三形态单滑块导航**：悬浮外壳改 `var(--ink-surface)` 白/暗不透明卡壳、min-height 56、r28、`--ink-shadow-dock`，宽 `calc(100%−32px)` / max 480px；滑块 `accent-soft` 底 + `accent-text` 图标字、44 高 r22，11px 标签常显。实体与 Rail 的 pill 不再隐藏：分别变为 18×3 横移下划线和 68×64 纵向滑块；Rail 仅由显式 `.ink-dock--rail` 开启且不受 `body[data-nav="solid"]` 串扰。定位由 JS 实测槽位写 `--dock-x/y/pill-w/pill-h` 做 `translate3d`，支持 ResizeObserver、隐藏面板 0 尺寸恢复与 `--ink-dock-h-actual` 动态页面让位。
- **无障碍与降级**：Dock 补齐 roving tabindex、`Home/End`、四方向键和 `tablist/tab` 角色；`:focus-visible` 用 `accent-text`，Dock/列表/弹层用内缩焦点环防裁。Sheet 补齐 `role=dialog` 名称兜底、Tab focus trap、背景兄弟节点与嵌套栈 `inert`、body 滚动锁、Esc 关最上层与精确焦点归还。Toast 增加 `aria-atomic`、重复文本重播与防遮 Dock 位置。`prefers-reduced-motion` 归零时长、按压缩放和骨架动画并消除 JS smooth 滚动。

### Breaking 变更与迁移注意

1. **`--ink-primary` 语义改变**：由靛蓝主色别名变为**实色 `--ink-accent`** 别名（默认浅黄 `#F8C91C`）。直接拿 `var(--ink-primary)` 当文字色会对比不足；文字/图标请改用 `var(--ink-primary-ink)` 或 `var(--ink-accent-text)`，浅底按钮用 `accent-soft + accent-text`。实色按钮 `.ink-btn--solid` 的 `on-accent` 在 4 个临界色（粉、玫瑰金、祖母绿、薰衣草紫）上限为 4.02–4.35，仅用于 ≥14px w600 CTA 文案或大号色卡/图形，普通小字用 `.ink-btn--primary`。
2. **`--ink-cap-bg` 与 `.ink-sheet` 背景来源改变**：键值胶囊底由 `var(--ink-canvas)` 改为 `var(--ink-fill)`；弹层面板底由 `var(--ink-canvas)` 改为 `var(--ink-surface)`，外购样式若覆写了 `--ink-canvas` 不再影响这两处。若依赖旧的「卡片灰 `#EEF0F4`、日间卡片零阴影」外观需显式覆写。
3. **Dock 尺寸与选中视觉改变**：`--ink-dock-h` 语义由固定外高 48px 改为悬浮外壳 **min-height 56px**；外壳宽度改为视口宽减 32（max 480px）；选中前景由纯黑/纯白改为 `accent-text`，标签从隐藏改为常显，滑块由白块改为 `accent-soft`。旧 `--ink-dock-cell-w` 计算不再用于定位。局部预览若要固定悬浮请加 `.ink-dock--float`；动态类切换后建议调用 `inkline.dock.refresh(dock)`。
4. **实体与 Rail 的 pill 由隐藏变为可见滑动指示器**：自定义 CSS 若存在 `.ink-dock-pill { display: none }` 或每格静态 `::after` 下划线/静态选中底，请删除，避免与新单 pill 双底叠加。Rail 不再按 media query 自动切换，请显式管理 `.ink-dock--rail` 并给主内容预留 `--ink-rail-w` 左内边距。
5. **宽屏字阶与桌面按钮高度不再固定**：删除 ≥840px 字阶上浮与 38px 桌面按钮高；外部依赖旧断点字号的像素对齐需改为使用 `--ink-font-scale` 或布局断点。

## 1.0.1 - 2026-12-28

- 移除仓库内 `assets/` 预览截图，README 去掉图片预览区（避免静态托管 / 移动端浏览器图片与样式加载异常）。
- `index.html` 改为自包含单文件：内联 `tokens/inkline.tokens.css`、`css/inkline.css`、`js/inkline.js`，浏览器直接打开或任意静态托管即可正常显示，不再依赖外部资源请求；`tokens/`、`css/`、`js/` 仍保留供复用。

## 1.0.0 - 2026-12-28

首个独立版本：把移动端产品中沉淀的视觉规范整理为可复用设计系统。

- **令牌**：`tokens/inkline.tokens.css` —— 字体族、11 个字阶角色、4 档字重、间距、圆角、控件高度、动效、阴影、层级、焦点环、语义色，日间 / 夜间成对定义，≥840px 字阶自动上浮。
- **组件**：`css/inkline.css` —— 卡片、指标卡、键值胶囊、纯标签胶囊、状态胶囊、徽标、按钮、输入框、分段控件、列表、磁贴、弹层 / 底部抽屉、Toast、骨架。
- **导航**：悬浮导航栏（胶囊 Dock + 滑块）、实体导航栏（通栏 + 短下划线）、侧边导航栏（左侧 Rail）。
- **运行时**：`js/inkline.js` —— 主题切换与持久化、导航模式切换、Dock 选中与键盘操作、弹层开关与焦点恢复、Toast。
- **文档**：`docs/typography.md`、`docs/theme.md`、`docs/components.md`、`docs/navigation.md`。
- **演示**：`index.html` —— 概览 / 字阶 / 组件 / 导航四页交互式规范页。
