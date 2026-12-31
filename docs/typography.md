# 字体、字阶与显示缩放

## 1. 字体族

采用记账 `BeeTypography` 的系统字族优先策略，不默认加载 Nunito 或 Outfit，零网络字体请求：

| 令牌 | 字体栈 | 使用范围 |
| --- | --- | --- |
| `--ink-font-interface` | `"Helvetica Neue", Roboto, "PingFang SC", "Noto Sans CJK SC", "NotoSans", Arial, system-ui, sans-serif` | 正文、标题、按钮、标签（iOS 命中 Helvetica Neue + PingFang SC；Android 回退 Roboto + Noto） |
| `--ink-font-metric` | `var(--ink-font-interface)` | 金额、指标、数字（配合 `tabular-nums`） |
| `--ink-font-mono` | `ui-monospace, "SFMono-Regular", Menlo, Consolas, "Liberation Mono", monospace` | 代码、HEX、令牌名 |

如需 Outfit 拉丁字形，使用方可自行覆写 `--ink-font-metric`（前置 `"Outfit"`），组件角色无需改动。

## 2. 根字号与字阶规则

```css
html { font-size: var(--ink-fs-body); } /* 14px × --ink-font-scale */
```

所有 `--ink-fs-*` 与 `--ink-lh-*` 都写成 `calc(Npx * var(--ink-font-scale))`，字号与行高同步缩放。组件内部使用 px/calc 令牌而不依赖 rem，不会二次放大；外部业务若使用 `rem`，1rem 会随 `--ink-fs-body` 变化。

**已删除 ≥840px 字阶自动上浮**：窗口跨过 840px 时文字字号完全不变，宽屏只调整容器宽与栅格；字号只由用户缩放器驱动，与记账 `fontScaleProvider` 的固定逻辑像素 + 缩放模型一致。

## 3. 11 + 1 个角色

原 11 个类名与 `--ink-fs-*` / `--ink-lh-*` 变量名全部向后兼容，并补充 `.ink-body-lg`。

| 角色类 | 令牌前缀 | 基准字号 / 行高（scale=1） | 字重 | 字距 | 数字特性 |
| --- | --- | --- | --- | --- | --- |
| `.ink-display-xl` | `display-xl` | 32 / 40 | 700 | -0.01em | tabular-nums |
| `.ink-metric-lg` | `metric-lg` | 24 / 32 | 600 | -0.01em | tabular-nums |
| `.ink-metric` | `metric` | 20 / 26 | 600 | -0.01em | tabular-nums |
| `.ink-display-l` | `display-l` | 18 / 24 | 700 | -0.01em | tabular-nums |
| `.ink-title-page` | `title-page` | 20 / 26 | 600 | 0 | — |
| `.ink-title-section` | `title-section` | 16 / 22 | 600 | 0 | — |
| `.ink-num` | `num` | 16 / 20 | 600 | -0.015em | tabular-nums |
| `.ink-body-lg`（新增） | `body-lg` | 15 / 19 | 400 | 0 | — |
| `.ink-body` | `body` | 14 / 20 | 400 | 0 | — |
| `.ink-control` | `control` | 13 / 18 | 600 | 0 | — |
| `.ink-caption` | `caption` | 12 / 16 | 400 | 0 | — |
| `.ink-micro` | `micro` | 11 / 14 | 600 | .01em | — |

字重四档：`--ink-fw-regular: 400`、`--ink-fw-medium: 500`、`--ink-fw-semibold: 600`、`--ink-fw-bold: 700`。标题与数值收敛到 w600（展示特大数与 boldTitle 保留 700），正文 w400。最小字阶下限为 11px，淘汰 9/10/10.5px 半像素小字。

## 4. 字体缩放 `fontScaleProvider` 映射（8 档 + 自定义）

| level | -3 | -2 | -1 | 0（标准） | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 中文名 | 极小 | 很小 | 较小 | 标准 | 较大 | 大 | 很大 | 极大 |
| 比例 | 0.80 | 0.86 | 0.92 | **1.00** | 1.08 | 1.16 | 1.24 | 1.32 |

自定义区间 `0.70–1.50`。状态 `{ level, custom }` 规则严格对应 Flutter provider：

1. 档位值生效条件：按 Flutter 原式 `Math.abs(custom - 1) <= 0.01` 直接比较（不做十进制四舍五入），此时 `userScale = FONT_LEVELS[level]`。IEEE-754 下 `1.005` 差值 `< 0.01` 走当前档位，而 range 步进到 `1.01` 时差值 `0.010000000000000009 > 0.01`，进入自定义态并即时放大到 `1.01`。
2. 当 `|custom - 1| > 0.01` 时 `userScale = custom`，且 `setCustom` 自动把 `level` 归 `0`。
3. `setLevel(level)` 自动把 `custom` 归 `1`；`setCustom(1)` 或 `setCustom(null)` 回到当前档位；`scale.reset()` 等价于 `setLevel(0)`（level=0、custom=1）。
4. range 控件特规：拖动到 `1.00`（先四舍五入到 0.01）时调用 `scale.setLevel(0)`，不会跳回旧档位（如 1.16）。自定义态下 8 个档位按钮全部 `aria-pressed="false"`。

持久化键：`inkline_font_scale_level_v1`、`inkline_custom_font_scale_v1`；首次无新键时兼容读取记账 SharedPreferences 旧键 `fontScaleLevel` / `customFontScale`。localStorage 全部 try/catch，不可用时仍可当次运行。

## 5. `UIScaleService` 与 `--ink-ui-scale`

- `--ink-font-scale` **只等于 `userScale`**，不乘 DPR/设备因子。
- 设备补偿 `uiComp`：`data-ui-comp="off"` 时恒 `1`；`window.innerWidth >= 840` 时恒 `1`；窄屏按记账公式 `comp = 0.8 * (dpr / 3) + 0.2 * (innerWidth / 407)` 计算并 clamp 到 `0.85–1.15`。
- `--ink-ui-scale = userScale * uiComp`（JS 同时写入精确乘积数字）。
- 控件高度 `--ink-h-sm/md/lg/xl` 乘 `ui-scale`，但组件实际 `min-height` 还受固定 `--ink-hit: 44px` 下限保护（按钮 `min-height: max(var(--ink-hit), var(--ink-h-lg))`），所以缩小到 0.7 也不会把热区缩到 44px 以下。间距 `--ink-s-*` 保持固定 px 不缩放。
- `userScale > 1.16` 时 `<html data-font-density="large">`：卡片头允许换行，`.ink-seg--scroll` 可内部横向滚动（子按钮 `flex: 0 0 auto`），页面级不产生横向滚动。

## 6. 导航与组件弹性缩放（无 `noScaling`）

- 导航标签令牌 `--ink-fs-nav-label: calc(11px * clamp(1, var(--ink-font-scale), 1.2))`：0.8× 下保持 **11px** 可读下限，1.32× 与 1.5× 下为 **13.2px** 上限；行高 `1.25`。标签 `white-space: normal; overflow-wrap: anywhere`，超长文案自然换行撑高槽位。
- 悬浮 Dock、实体项、Rail 项均使用 `min-height` + `height: auto`，`.ink-dock-pill` 由 ResizeObserver 实测槽位同步更新宽高与位移。
- `.ink-btn`：`height: auto; min-height: max(44px, var(--ink-h-lg)); padding: 8px 14px`，文字变大时按钮继续长高，无桌面 38px 固定高覆写。
- `.ink-input`：`height: auto; min-height: var(--ink-h-md)`；内部 input `min-height: 24px; padding: 7px 0`：默认外高 40px，1.5× 时行盒 30 + 14 + 2 = **46px** 自然长高。
- 分段器每格按钮 `min-height: max(44px, var(--ink-h-sm))`，内衬 4px，基准外壳总高 52px。
- 胶囊使用 `min-height` + `height: auto`；数字保持 `tabular-nums`；大金额单行省略，普通标题允许换行。禁止用 `transform: scale()` 缩放文字。

## 7. 动效与无障碍

`prefers-reduced-motion: reduce` 下 `--ink-mo-*` 与按压缩放系数 `--ink-press-scale` / `--ink-icon-press-scale` 归零或设为 1；骨架屏 `animation: none`；字号缩放功能本身不受 reduced-motion 影响。任何缩放档位都不通过 `noScaling` 关闭无障碍文字放大。
