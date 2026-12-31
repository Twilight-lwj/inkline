# 组件规格

全部组件基于 `--ink-*` 令牌，默认日间为「灰底白卡」（画布 `#F5F6F7` → 白卡 `#FFFFFF` → 卡内软面 `#F3F4F5`），夜间正向提亮为 `#000000` → `#242424` → `#2E2E2E`。圆角收敛阶梯：`6 / 10 / 14 / 20 / 24 / 28 / 999px`（`--ink-r-xs` … `--ink-r-full`）。

## 1. 卡片 `.ink-card` 与指标卡 `.ink-kpi`

| 属性 | 卡片规格 |
| --- | --- |
| 背景 / 圆角 | `var(--ink-surface)`（日 `#FFF` / 夜 `#242424`） / `--ink-r-lg`（**20px**） |
| 内边距 / 阴影 | `var(--ink-card-pad)`（16px 四周） / `--ink-shadow-card`（日轻环境影、夜柔和深影） |
| 变体 | `.ink-card--flat` 零影；`.ink-card--pad-sm` 12px；`.ink-card--list` 无内边距承载列表 |
| 间距别名 | `--ink-page-gutter: 16px`、`--ink-card-gap: 12px`、`--ink-card-pad: 16px` |

`.ink-card-head` 左右分布，大字号模式 `data-font-density="large"` 下自动 `flex-wrap: wrap`；`.ink-card-title` 用 `title-section`（16/22 w600）。

`.ink-kpi`：白/暗卡面、r20、padding `var(--ink-s-3)`（12px）、`--ink-shadow-card`；嵌在白卡内时用 `.ink-kpi--inset` 改 `--ink-fill` 软面且零影。标签 `caption` w600（`.is-tip` 用 `<button>` 元素时给足热区）；数值 `metric-lg`（24/32 w600 tabular）；副值 `caption` w600 次文字色；宽卡 `.ink-kpi--wide` 跨两列、上下 padding 8px。`.ink-kpi-grid` 间距 `var(--ink-card-gap)`，移动 2 列、≥720px 4 列。

## 2. 按钮 `.ink-btn` 与热区

| 变体 | 背景 / 描边 / 文字 |
| --- | --- |
| 默认次按钮 | `--ink-btn-bg`（白 / 夜白 7%） / 1px `--ink-btn-line` / `--ink-text-primary` |
| `.ink-btn--primary`（默认主按钮，AA） | `accent-soft` / `accent-soft-line` / `accent-text`；hover 边 `accent-text`，active `rgba(var(--ink-accent-rgb),.20)` |
| `.ink-btn--solid`（实色 CTA） | `accent` / 透明 / `on-accent`；hover `accent-hover`、active `accent-pressed`；字号 ≥14px、w600 |
| `.ink-btn--ghost` | 透明 / 透明 / `accent-text` |
| `.ink-btn--danger` | `danger-soft` / 透明 / `danger-ink`（与收支色解耦） |
| 禁用 | `:disabled` / `[aria-disabled="true"]` → `--ink-btn-off-bg` / 透明 / `--ink-btn-off-ink` |
| `.ink-btn--icon` | 44×44 固定盒（可单独使用或与 `.ink-btn` 叠加）、全圆、图标 20px，必须带 `aria-label` |
| `.ink-btn--sm` | 紧凑视觉字号 `caption`，但 `min-height: 44px`，圆角 `--ink-r-sm`（10px） |

通用规则：`height: auto; min-height: max(var(--ink-hit), var(--ink-h-lg))`、`padding: 8px 14px`、圆角 `--ink-r-md`（**14px**，所有宽度统一，删除原 ≥840px 38px 固定高与圆角缩小）、`control` 字阶（13/18 × font-scale）w600。hover 用 `--ink-fill`，普通 active 用 `--ink-pressed` + `scale(var(--ink-press-scale))`；reduced-motion 下缩放系数为 1。

## 3. 输入框 `.ink-input` 与分段控件 `.ink-seg`

- `.ink-input`：圆角 `--ink-r-md`（14px）、背景实色 `--ink-input-bg`（`#F3F4F5` / `#2E2E2E`）、`height: auto; min-height: var(--ink-h-md)`、静止 1px `--ink-border-control`（对底 ≥3.25:1）。内部 `<input>` `min-height: 24px; padding: 7px 0`、字号 `body`（14×scale），默认外高 40px、1.5× 时 ≥46px；placeholder 用 `--ink-text-tertiary` 且 `opacity: 1`（≥5.2:1）。`:focus-within` 边框 `accent-text` + `box-shadow: var(--ink-shadow-focus)`。
- `.ink-seg`：外壳灰轨 `var(--ink-surface-alt)`、r14、**内衬 4px**、gap 2px、`max-width: 100%`。每格 `.ink-seg__btn` `height: auto; min-height: max(44px, var(--ink-h-sm)); padding: 6px 12px`、r10（与外壳 14−4 严格同心）、`control` w600；基准外壳总高 52px，**每格按钮自身实测 ≥44px**。
- 选中态（`aria-pressed="true"` 或 `.is-on`）：默认 `--ink-seg-thumb`（日 `#FFF` / 夜 `#3A3A3C`，不是纯白暗卡）+ `--ink-shadow-thumb` + `--ink-text-primary` w600。若需主色浅底变体用 `.ink-seg--accent`（`accent-soft` + `accent-text` 无影）。
- 非页签型分段器用 `role="group" aria-label="…"` + 原生 `<button>`，不要误用 `role=tablist`。窄屏超大字可用 `.ink-seg--scroll` 内部横滑（不撑宽 body）。

## 4. 胶囊 `.ink-cap` / `.ink-pill` / `.ink-state` / `.ink-badge`

- 键值胶囊 `.ink-cap`：`min-height: 26px; height: auto; padding: 3px 8px`、圆角 `full`、背景 `--ink-cap-bg = var(--ink-fill)`（浅灰软面，不再取 `--ink-canvas`）；键 `micro` 400、值 `control` w600 tabular；修饰 `--sm`、`--lg`、`--pos`、`--neg`、`--pri`（`accent-text`）。若胶囊做成可点 `<button>`，另加 `.ink-hit-target`（≥44×44）。
- `.ink-pill`：`min-height: 22px; padding: 3px 8px`、`micro` w600，默认 `surface-alt`；变体 `--primary`（accent-soft/text）、`--success`、`--warning`、`--danger`、`--outline`。
- `.ink-state`：颜色永远与文字+圆点同时出现，`data-state` 支持 `idle / loading / online / warning / offline`。
- `.ink-badge`：`micro` 500、`accent-text` + `accent-soft`、圆角 `--ink-r-xs`（6px）。

## 5. 列表 `.ink-list` 与磁贴 `.ink-tile`

- 行 `.ink-list__row`：`min-height: max(44px, var(--ink-h-xl))`、padding `10px 12px`、行间 1px `--ink-hairline`（日实色 `#ECEEEF`）；hover `--ink-fill`、active `--ink-pressed`。主标题加 `.ink-list__title`（w500）。
- `.ink-card--list .ink-list__row:focus-visible`：`outline-offset: -3px` 内缩焦点环，不被卡片 `overflow: hidden` 裁掉。
- `.ink-tiles` 两列 gap 8px；`.ink-tile` 背景 `surface-alt`、r10、padding `11px 12px 12px`；`dt` caption 三级字色，`dd` `display-l`（18/24 w700 tabular），`.ink-tile--wide` 通栏。

## 6. 色卡选择器 `.ink-swatch-grid` / `.ink-swatch`

主题色选择使用 **toggle button group**（不是伪 radio）：

```html
<div class="ink-swatch-grid" role="group" aria-label="主题色卡">
  <button type="button" class="ink-swatch" data-accent-set="inklineIndigo" aria-pressed="true"
          style="--swatch-color:#3F49AD;--swatch-ink:#FFFFFF">
    <span class="ink-swatch__preview" aria-hidden="true">Aa</span>
    <span class="ink-swatch__name">墨线靛蓝</span>
    <span class="ink-swatch__hex">#3F49AD</span>
  </button>
</div>
```

- 网格 `repeat(auto-fill, minmax(96px, 1fr))`、gap 12px、`padding: 6px; margin: -6px; box-sizing: content-box`（给外扩选中环和焦点环留 6px 内缓冲）；≤359px 固定 2 列。
- 每卡 `min-height: 44px`（实际约 100px，宽 ≥84px），背景 `--ink-surface`、r14、padding 8px；`.ink-swatch__preview` 高 **40px**、`inset 0 0 0 1px #00000014` 内描边、背景 `var(--swatch-color)`、文字色 `var(--swatch-ink)`、**20px w700** 的 `Aa`。
- 选中态外环统一用当前 `--ink-accent-text`（1px border + `0 0 0 2px` 外环），即使色卡本身是白色或浅沙色也清晰可见。`aria-pressed` 由运行时根据当前规范化 hex 自动同步；自定义 hex 不在 28 预设时所有预设卡均为 `false`。
- 键盘原生 Tab + Enter/Space；`:focus-visible` 2px 外环 offset 3px。不要用 `role="radio"` 却无方向键单选模型。

## 7. 显示缩放控件 `.ink-scale-grid` 与 `.ink-range`

- `.ink-scale-grid`：`repeat(auto-fit, minmax(min(100%, 104px), 1fr))`、gap 8px，避免 8 格硬塞一行导致触控宽度过小。
- `.ink-scale-btn`：纵向两行（中文名 + `.ink-scale-pct` 百分比），`min-height: var(--ink-hit)`、字号 caption / micro；选中态 `accent-soft` 底、`accent-text` 边框与字色。互斥规则：档位态仅当前 level 为 `true`，自定义态全部 `false`。
- `.ink-range`：原生 range，`height: 44px; width: 100%; accent-color: var(--ink-accent-text)`（不用低对比浅黄滑钮），`aria-valuetext` 形如 `137%（1.37 倍）`；百分比 `<output>` 不设 `aria-live` 防刷屏，屏幕阅读器由原生 range 播报。
- 重置按钮 `min-height: 44px`，调用 `scale.reset()` 恢复 level 0、custom 1。

## 8. 收支预览与通用开关

- 收支色板卡：`.ink-swatch.ink-swatch--pair[data-income-palette-set="soft|vivid|report|ink"]`，内部 `.ink-swatch__pair > i.p-red + i.p-green`。CSS 用各按钮自己的静态 `--p-red` / `--p-green`（日夜固定色值）预览色板本色，**禁止**引用当前语义 `--ink-red`，防止选其它色板时预览错色。
- 金额预览 `.ink-income-preview`：自适应 `minmax(min(100%, 200px), 1fr)` 网格（窄屏/大字自动单列），`.ink-income-preview__in` 用 `--ink-income-soft` 底、`.ink-income-preview__ex` 用 `--ink-expense-soft` 底，金额字用 `.ink-income`（`--ink-income-text`）/ `.ink-expense`。文案固定保留「收入/支出」标签与 `+¥` / `-¥` 符号，翻转只换色不换符号。
- 方向切换控件用 `.ink-seg` + `[data-income-scheme-set="income-red|expense-red"]` 的 `aria-pressed` 二选一分段，不用含义模糊的 switch。
- 通用布尔开关 `.ink-switch`：外层 `<button role="switch" aria-checked="true|false" aria-labelledby="…">` **自身热区 ≥48×44**（padding `10px 2px`）；内部 `.ink-switch__track` 视觉轨道 **44×24**，未选 `surface-alt` + `inset 0 0 0 1px border-control`，选中 `accent`；`::after` 滑钮 20×20，选中 `translateX(20px)` 且背景 `on-accent`。开关需配合外部 `<span id>` 或 `<label>` 提供可访问名称。
- 透明伪元素扩热区工具 `.ink-hit-expand`：仅用于视觉尺寸在 24–43px 的紧凑控件，伪元素最小 44×44；相邻可点元素视觉间距须 ≥8px 且热区不重叠。能直接放大真实盒到 44px 时优先直接放大。

## 9. 弹层 `.ink-mask` + `.ink-sheet`

| 属性 | 移动端 | ≥600px |
| --- | --- | --- |
| 遮罩 | 固定全屏、`--ink-scrim`、底部对齐 | 居中、padding 24px |
| 面板背景 / 宽度 | `--ink-surface`（`#FFF` / `#242424`，不是 canvas）/ 100%（max 520px） | max 520px |
| 圆角 / 阴影 / 边框 | 顶部 `--ink-r-xl`（24px）/ `--ink-shadow-sheet` / 1px `--ink-border` | 四角 r24、四边 1px |
| 手柄 `.ink-sheet__grip` | 36×4，`--ink-border-control` | 隐藏 |
| 关闭钮 `.ink-sheet__close` | 44×44 固定盒 | 同左 |

无障碍运行时契约：

- 打开：移除 mask 的 `inert`、`.is-open` 与 `aria-hidden="false"`；确保内部 `.ink-sheet` 有 `role="dialog" aria-modal="true" tabindex="-1"` 和有效 `aria-labelledby`（缺失时自动生成标题 id），并把焦点放到 sheet 上（焦点环为内缩 `outline: 2px solid var(--ink-focus); outline-offset: -4px`，**不是 outline:none**）。
- 背景隔离与滚动锁：把 `body` 直接子节点中除当前最上层 mask 外的元素设 `inert`（记录并恢复原值），嵌套弹层时底层弹层也保持 inert；同时锁定 `document.body.style.overflow='hidden'`，栈清空后恢复原值。
- 焦点圈定：Tab / Shift+Tab 在 sheet 内可见可聚焦元素间首尾循环，焦点始终不离开最上层 dialog。
- 关闭：只响应最上层弹层的 `Escape`、关闭按钮、遮罩点击或 API；恢复背景 `inert`、body overflow 与 `aria-hidden="true"`，把焦点还给打开时的触发元素（若已不在 DOM 则退到页面首个可用焦点元素）。

## 10. Toast `.ink-toast` 与骨架 `.ink-skel`

- Toast：`role="status" aria-live="polite" aria-atomic="true"`，显示时**不设 `aria-hidden`**；连续发送同文案会先重写文本再恢复，确保读屏重复播报。背景 `--ink-inverse-surface`（日深墨 / 夜 `#EDEDED`）、文字 `--ink-inverse-ink`、r20（`--ink-r-lg`）、`body` 字阶。
- 位置：float 模式 `bottom: calc(84px + S)`，solid 模式 `calc(81px + S)`，高于对应 Dock 顶边；`max-width: min(calc(100vw - 32px), 360px)`（320px 视口下 ≤288px）。
- `.ink-skel`：背景 `--ink-skeleton`（日 `#ECEEEF` / 夜 `#2E2E2E`），r10；reduced-motion 下 `animation: none; opacity: .7`，绝不以 0ms infinite 狂闪。

## 11. 毛玻璃与纸张材质

- `.ink-glass`：默认 `--ink-glass-bg`（日白 `.82` / 夜 `#1D1F1F` `.88`）+ 16px blur + `--ink-glass-border`；变体 `--strong`、`--sm-blur`、`--frosted`。`@supports not` 与 `prefers-reduced-transparency` 下自动回退实色。不要把 fixed 的 Dock / mask / Toast 放进玻璃容器。
- `.ink-paper`：米白纸 `#FFFEFA`、墨字 `#292D31`、规则 `#E8E7DD`，夜间**刻意不反色**；网页内嵌加 `.ink-paper--ui`（字号 14px），加 `.ink-paper--tear` 由 JS 生成 6px 高 / 约 12px 周期无残齿撕边。虚线规则用 `<hr class="ink-paper-rule ink-paper-rule--dashed">`（4px 画 + 4px 空）。正文字体颜色用主墨，不用低对比 `muted`。

## 12. 全局无障碍底线

- 最小热区 44×44（按钮、小按钮、图标钮、分段钮、缩放钮、range、色卡、开关、Dock 槽、中心动作项全部达标；非交互状态胶囊不当作按钮热区）。
- 弱字 `--ink-text-tertiary`（`#5A677C` / `#A6A6A6`）在所有卡面/画布/软面上 ≥4.5；禁用 `#9CA3AF` 做文字色。`--ink-text-disabled` 只给真正禁用元素。
- 焦点只画在 `:focus-visible` 上：2px 实线 `var(--ink-focus)`（=`accent-text`，对背景 ≥4.5），offset 默认 2px，Dock/列表/sheet 用内缩环防裁。
- 颜色不单独编码语义：收支带文字和正负号，状态胶囊带文字和圆点，导航选中同时有颜色、字重和滑块/下划线。
- `prefers-reduced-motion: reduce`：时长归零、位移/按压缩放/骨架动画全部取消，颜色与 aria 状态瞬时反馈保留。
