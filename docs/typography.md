# 字体与字阶

## 字体族

| 令牌 | 字族 | 使用范围 |
| --- | --- | --- |
| `--ink-font-interface` | `"Nunito", "Noto Sans CJK SC", "Source Han Sans SC", "PingFang SC", "Microsoft YaHei", Roboto, system-ui, sans-serif` | 界面正文、标题、按钮、标签 |
| `--ink-font-metric` | `"Outfit", "Nunito", "Noto Sans CJK SC", "Source Han Sans SC", "PingFang SC", system-ui, sans-serif` | 金额、百分比、指标数值 |
| `--ink-font-mono` | `ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace` | 代码、令牌名、调试文本 |

网格与可视化里如需固定字族，统一引入内嵌字体；断网环境本次未附带字体文件，按系统回退即可正常显示。

## 根字号

```css
html { font-size: var(--ink-fs-body); } /* 移动端 13px，宽屏 14px */
```

`rem` 基准随此变化；组件内部尺寸优先直接使用 `px` 令牌，避免二次换算。

## 11 个角色

| 角色类 | 令牌前缀 | 字号 / 行高 | 字重 | 字距 | 数字特性 |
| --- | --- | --- | --- | --- | --- |
| `.ink-display-xl` | `display-xl` | 32 / 38 | 700 | -0.01em | tabular-nums |
| `.ink-display-l` | `display-l` | 20 / 26 | 700 | -0.01em | tabular-nums |
| `.ink-title-page` | `title-page` | 20 / 26 | 700 | 0 | — |
| `.ink-title-section` | `title-section` | 15 / 20 | 700 | 0 | — |
| `.ink-metric` | `metric` | 20 / 26 | 700 | -0.01em | tabular-nums |
| `.ink-metric-lg` | `metric-lg` | 20 / 26 | 700 | -0.01em | tabular-nums |
| `.ink-num` | `num` | 15 / 20 | 700 | -0.01em | tabular-nums |
| `.ink-body` | `body` | 13 / 18 | 400 | 0 | — |
| `.ink-control` | `control` | 13 / 18 | 700 | 0.01em | — |
| `.ink-caption` | `caption` | 11 / 15 | 400 | 0.01em | — |
| `.ink-micro` | `micro` | 11 / 15 | 700 | 0.02em | — |

字阶刻意保持紧凑：页面里最大的数字是 `display-xl`（32px），正文只有 `13px`，卡片标题只有 `15px`，信息密度高但不拥挤。

## 字重

| 令牌 | 值 | 用途 |
| --- | --- | --- |
| `--ink-fw-regular` | 400 | 正文、辅助说明、胶囊键名 |
| `--ink-fw-medium` | 500 | 徽标、实体导航未选标签 |
| `--ink-fw-semibold` | 600 | 指标副值、副标题、分段未选 |
| `--ink-fw-bold` | 700 | 标题、数值、按钮、选中态 |

不使用 300 及以下字重；不额外引入斜体。

## 宽屏上浮（≥840px）

`tokens/inkline.tokens.css` 内以 `@media (min-width: 840px)` 覆盖以下字号变量：

| 令牌 | 移动 | 宽屏 |
| --- | --- | --- |
| `--ink-fs-display-xl` | 32 / 38 | 34 / 40 |
| `--ink-fs-display-l` | 20 / 26 | 22 / 28 |
| `--ink-fs-title-page` | 20 / 26 | 22 / 28 |
| `--ink-fs-title-section` | 15 / 20 | 17 / 22 |
| `--ink-fs-metric` / `metric-lg` | 20 / 26 | 22 / 28 |
| `--ink-fs-body` | 13 / 18 | 14 / 19 |
| `--ink-fs-control` | 13 / 18 | 13.5 / 18 |
| `--ink-fs-caption` | 11 / 15 | 12 / 16 |
| `--ink-fs-micro` | 11 / 15 | 11.5 / 15 |

## 使用约定

- 数字必须带 `font-variant-numeric: tabular-nums`（字阶类已内置），避免刷新时抖动。
- 非常窄屏（≤330px）下，大标题可回退到 `title-section` 尺寸，避免主名称挤压胶囊区。
- 行内标签（胶囊键名）用 `micro`，胶囊值用 `metric` 字族配 `control`/`num` 字号，保证键小值大。
- 禁止在组件中写死字号；需要新尺寸时先在令牌层扩展。
