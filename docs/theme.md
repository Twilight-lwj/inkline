# 日间 / 夜间主题与材质

令牌定义在 `tokens/inkline.tokens.css`：日间 `:root`，夜间 `:root[data-theme="dark"]`。运行时写入 `<html data-theme="light|dark">`，并同步 `<meta name="theme-color">`（日 `#F5F6F7` / 夜 `#000000`）。`inkline.theme.set` 支持 `'light' | 'dark' | 'system'`，`system` 跟随 `prefers-color-scheme`；`system` 模式下系统深浅色实际切换时会非静默派发 `inkline:theme`（`detail: { mode: 'system', effective }`），页面图标等自定义监听可据此刷新。

## 1. 灰底白卡表面与文字（core02）

层级方向固定为：**画布灰 → 卡片白 → 卡内软面浅灰**。夜间同源正向提亮，不再使用白色滑块。

| 令牌 | 日间 | 夜间 | 用途 |
| --- | --- | --- | --- |
| `--ink-canvas` | `#F5F6F7` | `#000000` | 页面画布（实体底栏等直接放画布上的控件需保留边界） |
| `--ink-surface` | `#FFFFFF` | `#242424` | 卡片、KPI、悬浮 Dock 外壳、弹层面板 |
| `--ink-surface-alt` | `#F3F4F5` | `#2E2E2E` | 卡内磁贴、分段器灰轨、弹层内说明块 |
| `--ink-fill` | `#F3F4F5` | `#2E2E2E` | 键值胶囊底、hover 填充 |
| `--ink-pressed` | `#E8EAED` | `#3A3A3C` | active / 按压加深填充 |
| `--ink-seg-thumb` | `#FFFFFF` | `#3A3A3C` | 分段器选中浮块（配 `--ink-shadow-thumb`） |
| `--ink-skeleton` | `#ECEEEF` | `#2E2E2E` | 骨架屏底（白卡上仍可见） |
| `--ink-border` | `#E4E6E8` | `#45454A` | 容器描边 |
| `--ink-border-control` | `#7C889C` | `#767E8C` | 输入框静止 1px 描边（对软底 ≥3.25:1） |
| `--ink-hairline` | `#ECEEEF` | `rgba(237,237,237,.09)` | 行间/卡内发丝线 |
| `--ink-input-bg` | `#F3F4F5` | `#2E2E2E` | 输入框实色底 |
| `--ink-scrim` | `rgba(16,22,32,.44)` | `rgba(0,0,0,.62)` | 模态遮罩 |

> `#F3F4F5` 软面与 `#F5F6F7` 画布明度极接近，**软面放在白卡内使用**，不要裸放在画布上冒充独立控件。

| 文字令牌 | 日间 | 夜间 | 对比度说明 |
| --- | --- | --- | --- |
| `--ink-text-primary` | `#1A2231` | `#EDEDED` | 主文字，白卡 15.94 / 暗卡 13.26 |
| `--ink-text-secondary` | `#404C60` | `#B4BCC8` | 次文字，白卡 8.68 / 暗卡 8.11 |
| `--ink-text-tertiary` | `#5A677C` | `#A6A6A6` | 弱字、placeholder、导航未选字；白卡 5.73 / 画布 5.29 / 软面 5.20，夜间最低 5.58 |
| `--ink-text-disabled` | `#8B96A8` | `#6E6E6E` | **仅限真正 disabled**，禁用于提示字 |

旧代码不得把 `#9CA3AF` 用作文字色。

## 2. 27+1 主题色块（core03）

- 预设：`inkline.accent.list()` / `inkline.accent.presets` 返回 28 项 `{ key, label, hex }`。前 27 项依次为蜜金、橙、绿（青）、紫、粉、蓝、薄荷、沙、薰衣草、天蓝、暖橙、薄荷绿、玫瑰金、深蓝、枫叶红、祖母绿、薰衣草紫、琥珀、胭脂、靛蓝、橄榄绿、珊瑚、深绿、堇紫、落日、孔雀青、青柠；第 28 项 `inklineIndigo = #3F49AD`（原墨线靛蓝兼容色）。
- 默认色：`#3F49AD`（墨线靛蓝 / 原靛蓝，`inklineIndigo`）；蜜金 `#F8C91C` 保留为可切换预设。`--ink-brand: #3F49AD` 固定不变。
- 存储与属性：localStorage 键 `inkline_accent_v2`；`<html data-accent="#RRGGBB">` 统一保存大写规范 hex。

### 2.1 令牌契约

| 令牌 | 日间 / 夜间规则 | 用途与禁忌 |
| --- | --- | --- |
| `--ink-accent` | 实色 hex，昼夜同一 hex | **色块填充**、色卡、FAB、实色 CTA、中心徽章；禁直接拿浅黄当小字色 |
| `--ink-accent-rgb` | `R, G, B` | 供 `rgba(var(--ink-accent-rgb), α)` 自动派生 |
| `--ink-accent-hover` / `-pressed` | HSL 压暗派生 | 实色 CTA hover / active |
| `--ink-accent-soft` | 日 `α.12` / 夜 `α.16` | 浅底主按钮、悬浮/Rail 滑块、胶囊底 |
| `--ink-accent-softer` | 日 `α.06` / 夜 `α.08` | 极淡行底、幽灵按钮底 |
| `--ink-accent-soft-line` | 日 `α.26` / 夜 `α.32` | 浅底按钮描边 |
| `--ink-on-accent` | 比较 `#FFFFFF` 与 `#25282C` 对实色 accent 的对比度，取高者 | 仅放在实色 accent 块上 |
| `--ink-accent-text-light` / `-dark` | 按 HSL 压暗/提亮，保证白卡、画布、soft 叠白卡、soft 叠画布四底 ≥4.5 | JS 分别写入 7 个内联变量中的两个 |
| `--ink-accent-text` | 日引用 `-light`、夜引用 `-dark` | 主色小字、选中导航字/图标、链接、焦点环、细下划线 |

切换色块时 JS 在 `documentElement.style` 写 **7 个内联变量**：`--ink-accent`、`--ink-accent-rgb`、`--ink-accent-hover`、`--ink-accent-pressed`、`--ink-on-accent`、`--ink-accent-text-light`、`--ink-accent-text-dark`。其余 soft / softer / soft-line / `accent-text` / `primary-*` 由 CSS 自动联动，日夜切换无需重算。

### 2.2 `primary` 兼容别名与 `on-accent` 边界

- `--ink-primary` 已变为**实色 accent** 别名；`--ink-primary-ink`、`--ink-primary-soft-ink` 指向高对比 `accent-text`，`--ink-primary-soft` / `-soft-line` 指向新 soft。
- 文字链接四态与 `--ink-focus` 全部引用 `var(--ink-accent-text)`；焦点环外圈色因此始终 ≥4.5:1。
- **临界色说明**：粉 `#E91E63`（白字 4.35）、玫瑰金 `#AD7A99`（深字 4.24）、祖母绿 `#388E3C`（白字 4.12）、薰衣草紫 `#9575CD`（深字 4.02）在“只用白/深两种固定字色取高者”约束下数学上限低于 4.5。因此普通小字绝不用 `on-accent`：业务主按钮优先 `.ink-btn--primary`（`accent-soft` + `accent-text`，28 色日/夜全部 AA）；实色 CTA `.ink-btn--solid` 使用 ≥14px、w600 文案，色卡 `Aa` 用 20px w700 大号字（四色均 ≥4.0，满足大字/图形 3:1）。其余 24 色 `on-accent` ≥4.66:1。

## 3. 收支 4 色板与方向翻转（core04）

`data-income-palette="soft|vivid|report|ink"` 决定物理色槽，`data-income-scheme="income-red|expense-red"` 决定语义方向，二者正交。

| 色板 | 中文名 | 物理红 `--ink-red`（日/夜） | 物理绿 `--ink-green`（日/夜） | 来源 |
| --- | --- | --- | --- | --- |
| `soft`（默认） | 柔和砖红青绿 | `#BD5D50` / `#E49A8D` | `#25856D` / `#79C8AD` | `beeTransactionColor` |
| `vivid` | 鲜亮红绿 | `#EF4444` / `#F87171` | `#22C55E` / `#34D399` | `BeeTokens.error/success` |
| `report` | 年报砖红墨绿 | `#D45C5C` / `#D45C5C` | `#23896D` / `#23896D` | 年报硬编码色归入物理红/绿槽（原外观需配 `expense-red`） |
| `ink` | 墨线状态红绿 | `#A31B1B` / `#FF6B6B` | `#056044` / `#3FD6A4` | inkline 原涨跌墨字 |

每个物理槽都有 `-soft`（日 α.12 / 夜 α.16）和 `-text`（保证对白卡/暗卡与对应 soft 合成底 ≥4.5）。语义槽映射：

- `income-red`（默认，`incomeIsRed = true`）：`--ink-income*` → `--ink-red*`，`--ink-expense*` → `--ink-green*`。
- `expense-red`（`incomeIsRed = false`）：精确对调两组引用。纯 CSS `var()` 交换，JS 不改 hex。

工具类：`.ink-income`（`color: var(--ink-income-text)`）、`.ink-expense`、`.ink-transfer`（中性灰）。

**三轨解耦**：账单收支 `--ink-income/expense-*`、通用错误 `--ink-danger-*`、市场行情 `--ink-cap-pos-ink` / `--ink-cap-neg-ink`（及 `.is-pos` / `.is-neg`）互不干扰。翻转红绿时 `.is-pos`/`.is-neg` 不变。金额始终同时显示「收入/支出」或 `+ / −` 标签。

色板选择器预览使用 `.ink-swatch--pair` 的 `--p-red` / `--p-green` **静态物理色槽**（按日夜直接给固定色值），不引用会随当前选中色板变化的 `--ink-red`，避免预览其它色板时被当前选中项染错颜色。

## 4. 按钮、胶囊、弹层与导航重映射

- `.ink-card`：`--ink-surface`、r20（`--ink-r-lg`）、四周 `var(--ink-card-pad)`=16px、统一 `--ink-shadow-card`；`.ink-card--flat` 去影。
- `.ink-cap` 底改为 `--ink-cap-bg = var(--ink-fill)`（日 `#F3F4F5` / 夜 `#2E2E2E`），不再用 `--ink-canvas`；值字重 600；`--ink-cap-pri-ink = var(--ink-accent-text)`。
- `.ink-btn--primary`：`accent-soft` + `accent-text` + `accent-soft-line`；`.ink-btn--solid`：`accent` + `on-accent`。
- `.ink-sheet`：背景 `--ink-surface`（日 `#FFF` / 夜 `#242424`，**不是** `--ink-canvas`）、`--ink-shadow-sheet`、r24；内部磁贴为 `#F3F4F5` / `#2E2E2E`。
- 导航：悬浮外壳 `--ink-surface`（日白/夜 `#242424`）+ `--ink-shadow-dock`，滑块 `accent-soft`；实体壳 `#FFFFFF` / `#1C1D21`；未选 `--ink-nav-off`（`#5A677C` / `#A6A6A6`），选中 `--ink-accent-text`。夜间没有任何纯白导航滑块。分段器浮块为 `#FFF` / `#3A3A3C` + `--ink-shadow-thumb`。

## 5. 阴影令牌

| 令牌 | 日间 | 夜间 | 用途 |
| --- | --- | --- | --- |
| `--ink-shadow-card` | `0 2px 8px rgba(0,0,0,.04)` | `0 2px 10px rgba(0,0,0,.40)` | 白卡 / KPI / 玻璃卡 |
| `--ink-shadow-dock` | `0 4px 20px rgba(0,0,0,.08)` | `0 4px 20px rgba(0,0,0,.48)` | 悬浮 Dock 外壳（实体与 Rail 为 `none`） |
| `--ink-shadow-sheet` | `0 8px 28px rgba(0,0,0,.10), 0 2px 6px rgba(0,0,0,.05)` | `0 10px 32px rgba(0,0,0,.56), 0 2px 8px rgba(0,0,0,.32)` | 弹层 / Dialog |
| `--ink-shadow-thumb` | `0 1px 4px rgba(32,42,54,.10), 0 0 0 1px rgba(26,34,49,.04)` | `0 1px 4px rgba(0,0,0,.40)` | 分段白浮块 |
| `--ink-shadow-key` / `--ink-shadow-float` | `var(--ink-shadow-thumb)` / `var(--ink-shadow-sheet)` | 同左 | 旧名称兼容别名 |
| `--ink-shadow-focus` | `0 0 0 3px rgba(var(--ink-accent-rgb), .24)` | 同式 α `.32` | 输入框 focus（配 `border-color: accent-text`） |

旧 `--ink-shadow-color` / `--ink-shadow-strength` 保留供外部自定义兼容，新令牌使用上述精确纯黑影值。

## 6. 毛玻璃 `.ink-glass`

| 令牌 | 日间 | 夜间 |
| --- | --- | --- |
| `--ink-glass-bg` / `--ink-glass-alpha` | `rgba(255,255,255,.82)` / `.82` | `rgba(29,31,31,.88)` / `.88` |
| `--ink-glass-bg-strong` | `rgba(255,255,255,.94)` | `rgba(29,31,31,.95)` |
| `--ink-glass-soft` | `rgba(255,255,255,.45)` | `rgba(255,255,255,.08)` |
| `--ink-glass-divider` | `rgba(122,103,61,.13)` | `rgba(222,212,183,.13)` |
| `--ink-glass-border` | `rgba(255,255,255,.65)` | `rgba(255,255,255,.10)` |
| `--ink-glass-fallback-bg` | `#FFFFFF` | `#242424` |
| `--ink-blur-sm/md/lg/xl` | `3px / 8px / 16px / 30px` | 同左 |

默认模糊 `--ink-glass-blur: var(--ink-blur-lg)`（16px）；修饰类 `.ink-glass--strong`、`.ink-glass--sm-blur`、`.ink-glass--frosted`。`blur 30` 仅用于隐私遮罩等特殊场景，不用于普通卡片。复杂彩色背景上 `.82/.88` 的不透明度保证了三级文字对比；不支持 `backdrop-filter`（`@supports not`）或 `prefers-reduced-transparency: reduce` 时自动回退为不透明 `--ink-glass-fallback-bg`。

注意：`backdrop-filter` 会建立 containing block，fixed 的 `.ink-mask`、`.ink-dock`、`.ink-toast` 不要放进 `.ink-glass` 内。弹层面板本身保持实色，不用毛玻璃。

## 7. 纸张材质 `.ink-paper`

纸张 1:1 移植记账打印/小票材质，**明暗模式令牌值完全相同、刻意不随暗色反色**：

- 纸面 `--ink-paper-bg: #FFFEFA`，边框/规则 `--ink-paper-border` / `--ink-paper-rule: #E8E7DD`。
- 主墨 `--ink-paper-ink: #292D31`（对纸面 13.74:1）；次墨 `--ink-paper-muted: #8C8D88`（3.31:1，只用于装饰印记/页脚，正文标签用主墨或混色后的 `#6B6C69`）。
- 纸内软块 `--ink-paper-soft: #F7F7F2`（`.ink-paper__soft`）；默认字号令牌 `--ink-paper-font-size: 24px`、行高 `1.45`，网页阅读加 `.ink-paper--ui` 改为 14px。容器设 `color-scheme: light`。
- `.ink-paper-rule`：默认实线；`.ink-paper-rule--dashed` 为精确 **4px 画 + 4px 空**（8px 周期）渐变虚线。
- 撕边：加 `.ink-paper--tear` 后去边框，运行时按 `count = round(W/12)`、`step = W/count` 计算 `clip-path: polygon(...)`，底部齿高严格 **6px**、齿距约 **12px** 且无右端残齿，`ResizeObserver` 自动跟随宽度；额外 `padding-bottom + 6px` 防内容压齿。无 JS 环境可用 `.ink-paper--tear-css` 的 12×6 SVG mask 方案。
