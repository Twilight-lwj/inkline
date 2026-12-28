# 组件规格

## 卡片 `.ink-card`

| 属性 | 值 |
| --- | --- |
| 背景 | `--ink-surface` |
| 圆角 | `--ink-r-lg`（14px） |
| 内边距 | `12px 16px` |
| 阴影 | 日间无；夜间 `--ink-shadow-key` |
| 变体 | `.ink-card--flat` 强制无阴影；`.ink-card--pad-sm` 收紧内边距；`.ink-card--list` 无内边距用于承载列表 |

卡片头 `.ink-card-head` 左右分布；标题 `.ink-card-title` 使用 `title-section` 字阶，可内嵌 `.ink-badge` 徽标（`micro`、主色浅底、圆角 10、`1px 6px`）。

## 指标卡 `.ink-kpi`

结构：

```html
<div class="ink-kpi">
  <div class="ink-kpi__label">标签</div>
  <div class="ink-kpi__val">1,284.56</div>
  <div class="ink-kpi__sub">副值</div>
</div>
```

| 部位 | 规格 |
| --- | --- |
| 容器 | 面 `--ink-surface`、圆角 `--ink-r-lg`、内边距 `10px 12px` |
| 标签 | `caption` 字阶、700、`--ink-text-primary`；`.is-tip` 加虚线下划线表示可点按查看说明 |
| 数值 | `metric-lg` 字阶（20 / 26，宽屏 22 / 28）、700、tabular-nums、单行省略 |
| 副值 | `caption`、600、`--ink-text-secondary`、单行省略 |
| 宽卡 | `.ink-kpi--wide` 跨两列（`grid-column: span 2`），上下内边距压到 5px |

网格 `.ink-kpi-grid`：移动端 2 列，≥720px 4 列，间距 10px。

## 胶囊系统

### 键值胶囊 `.ink-cap`

```html
<span class="ink-cap ink-cap--pos">
  <span class="ink-cap__k">标签</span>
  <span class="ink-cap__v">+8.2%</span>
</span>
```

| 属性 | 标准 | `.ink-cap--sm` | `.ink-cap--lg` |
| --- | --- | --- | --- |
| 高度 | 26px | 24px | 30px |
| 左右内边距 | 8px | 7px | 10px |
| 键名字号 | `micro` | `micro` | `micro` |
| 值字号 | `control` | `micro` | `num` |
| 圆角 | `--ink-r-full` | full | full |
| 背景 | `--ink-cap-bg` | 同 | 同 |

值为 `metric` 字族 700、tabular-nums。颜色修饰：`.ink-cap--pos`（正）、`--neg`（负）、`--pri`（中性/主色）。默认键 `--ink-cap-ink`、值 `--ink-cap-val`。

**设计要点**：胶囊底色取 `--ink-canvas` 而非透明——它在卡片面（`--ink-surface`）上再深一档（日间白 / 夜间黑），无需描边即可与卡片分层。

### 纯标签胶囊 `.ink-pill`

高 22px、内边距 `0 8px`、`micro` 600、圆角 full。底色变体：默认（surface-alt）、`--primary`、`--success`、`--warning`、`--danger`（浅底 + 语义墨色）、`--outline`（透明 + 1px `--ink-border`）。

### 状态胶囊 `.ink-state`

| `data-state` | 文字/圆点 | 背景 |
| --- | --- | --- |
| `idle` | `--ink-text-tertiary` | 透明、无内边距 |
| `loading` | `--ink-text-secondary` | `--ink-surface-alt` |
| `online` | `--ink-success-ink` | `--ink-success-soft` |
| `warning` | `--ink-warning-ink` | `--ink-warning-soft` |
| `offline` | `--ink-danger-ink` | `--ink-danger-soft` |

高 20px、内边距 `0 7px`、圆点 5px、`micro` 700、圆角 full。`.ink-state--xs` 压缩到高 16px、圆点 4px，用于塞进顶栏时间行。

## 按钮 `.ink-btn`

| 变体 | 背景 / 描边 / 文字 |
| --- | --- |
| 默认（SECONDARY） | `--ink-btn-bg` / 1px `--ink-btn-line` / `--ink-text-primary` |
| `.ink-btn--primary` | `--ink-primary-soft` / `--ink-primary-soft-line` / `--ink-primary-soft-ink` |
| `.ink-btn--ghost` | 透明 / 透明 / `--ink-primary-ink` |
| `.ink-btn--danger` | `--ink-danger-soft` / 透明 / `--ink-danger-ink` |
| 禁用 | `--ink-btn-off-bg` / 透明 / `--ink-btn-off-ink` |
| `.ink-btn--icon` | 44×44 透明圆钮，图标 20px |
| `.ink-btn--sm` | 高 36px、内边距 `0 10px`、圆角 `--ink-r-sm`、caption 字号 |

默认高 44px（触屏）/ 38px（≥840px），内边距 `0 14px`，圆角 `--ink-r-md`（12px）/ `--ink-r-sm`（宽屏），`control` 字阶 700，图标 16px，按压 `scale(.985)` + `--ink-fill`。

## 输入框 `.ink-input`

高 40px、圆角 `--ink-r-sm`、背景 `--ink-input-bg`；**静止态必须有 1px `--ink-border-control` 描边**；聚焦态描边转 `--ink-primary` 并叠加 `0 0 0 2px --ink-primary-soft` 外圈。内部 `<input>` 无边框、透明底、`body` 字阶。

## 分段控件 `.ink-seg`

外壳 `--ink-surface-alt`、圆角 `--ink-r-md`、内衬 2px；每项高 36px、圆角 `--ink-r-sm`、`control` 字阶 600；选中（`aria-pressed="true"` 或 `.is-on`）转主色浅底 + 主色墨色 700。`.ink-seg--block` 满宽等分。

## 列表 `.ink-list`

行 `.ink-list__row` 最小高 48px、内边距 `10px 12px`、左右两端对齐；行间 1px `--ink-hairline`；按压/悬停填充 `--ink-fill`。列表置于 `.ink-card--list` 内，卡片负责圆角与裁剪。

## 磁贴 `.ink-tiles` / `.ink-tile`

弹层内 2 列网格（间距 8px），每块背景 `--ink-surface-alt`、圆角 `--ink-r-sm`、内边距 `11px 12px 12px`；标题 `caption` 400 辅助色，数值 `display-l` 700 tabular-nums；`.ink-tile--wide` 通栏。

## 弹层 / 底部抽屉 `.ink-mask` + `.ink-sheet`

| 属性 | 移动端 | ≥600px |
| --- | --- | --- |
| 遮罩 | 固定全屏、`--ink-scrim`、底部对齐 | 居中、四周留白 24px |
| 面板宽度 | 100%（上限 520px） | 上限 520px |
| 圆角 | 顶部 `--ink-r-xl` | 四角 `--ink-r-xl` |
| 边框 | 上/左/右 1px `--ink-border` | 四边 1px |
| 内边距 | `8px 16px calc(16px + 安全区)` | 同 |
| 入场 | `opacity .6 + translateY(24px)` → 原位，240ms ease-out | 同 |
| 手柄 | `.ink-sheet__grip` 36×4px | 隐藏 |

结构：`__head`（标题 `title-page` + meta `caption` + 右上 44×44 关闭钮）/ `__body` / `__foot`（发丝线上分隔）/ `__note`（浅底说明块）。

`js/inkline.js` 负责打开/关闭：点击 `[data-sheet-open="id"]` 打开，`[data-sheet-close]`、点遮罩、Esc 关闭，并恢复焦点到触发元素。

## Toast `.ink-toast`

反色表面（`--ink-inverse-surface` / `--ink-inverse-ink`）、胶囊圆角 20px、内边距 `9px 15px`、`body` 字阶；固定在导航上方（`bottom: calc(68px + 安全区)`），渐显 220ms。调用 `inkline.toast('文案')`。

## 徽标 `.ink-badge`

`micro`、500、主色文字 + 主色浅底、圆角 10px、`1px 6px`；用于卡片标题旁的来源/状态标注，不承载可点操作。

## 骨架 `.ink-skel`

背景 `--ink-surface-alt`、圆角 `--ink-r-sm`、`ink-breath` 呼吸动画（700ms 交替 `opacity .4 → .9`）。
