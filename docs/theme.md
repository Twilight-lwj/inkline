# 日间 / 夜间主题

令牌成对定义在 `tokens/inkline.tokens.css`：

- 日间：`:root`
- 夜间：`:root[data-theme="dark"]`

运行时由 `js/inkline.js` 写入 `<html data-theme="light|dark">`，并同步 `<meta name="theme-color">`（日 `#FFFFFF` / 夜 `#000000`）。支持 `light`、`dark`、`system` 三种模式；`system` 跟随 `prefers-color-scheme`。

## 表面与文字

| 令牌 | 日间 | 夜间 | 用途 |
| --- | --- | --- | --- |
| `--ink-canvas` | `#FFFFFF` | `#000000` | 页面底 / 弹层底 |
| `--ink-surface` | `#EEF0F4` | `#242424` | 卡片面 |
| `--ink-surface-alt` | `#E9EBF2` | `#232326` | 内嵌磁贴 / 输入底 |
| `--ink-fill` | `#DFE3EB` | `#2E2E2E` | 按压 / 悬停填充 |
| `--ink-border` | `#DFE3EB` | `#45454A` | 容器描边 |
| `--ink-border-control` | `#7C889C` | `#767E8C` | 控件描边 |
| `--ink-hairline` | `rgba(26,34,49,.07)` | `rgba(237,237,237,.09)` | 行间发丝线 |
| `--ink-scrim` | `rgba(16,22,32,.44)` | `rgba(0,0,0,.62)` | 遮罩 |
| `--ink-text-primary` | `#1A2231` | `#EDEDED` | 主文字 |
| `--ink-text-secondary` | `#404C60` | `#B4BCC8` | 次文字 |
| `--ink-text-tertiary` | `#5A677C` | `#A6A6A6` | 辅助文字 |
| `--ink-text-disabled` | `#8B96A8` | `#6E6E6E` | 禁用文字 |

## 语义色

| 语义 | 日间主色 | 日间墨色 | 日间浅底 | 夜间主色 | 夜间墨色 | 夜间浅底 |
| --- | --- | --- | --- | --- | --- | --- |
| 主色 `primary` | `#3F49AD` | `#3F49AD` | `#E9EBFA` | `#5B68D6` | `#8C96F2` | `rgba(140,150,242,.12)` |
| 成功 `success` | `#0F8A5F` | `#0A7350` | `#E3F2EC` | `#34D399` | `#34D399` | `rgba(52,211,153,.12)` |
| 警示 `warning` | `#A86412` | `#8A520F` | `#F8EFDF` | `#E5A54B` | `#E5A54B` | `rgba(229,165,75,.12)` |
| 错误 `danger` | `#C62828` | `#C62828` | `#FBEAEA` | `#FF6B6B` | `#FF6B6B` | `rgba(255,107,107,.12)` |

主色浅底描边 `--ink-primary-soft-line`：日 `rgba(63,73,173,.26)` / 夜 `rgba(140,150,242,.32)`。

## 数值涨跌色（默认红涨绿跌，可替换）

| 令牌 | 日间 | 夜间 |
| --- | --- | --- |
| `--ink-cap-pos-ink` | `#A31B1B` | `#FF6B6B` |
| `--ink-cap-neg-ink` | `#056044` | `#3FD6A4` |
| `--ink-cap-pri-ink` | `#16247A` | `#CBD5FF` |
| `--ink-row-pos-bg` | `rgba(198,40,40,.08)` | `rgba(255,107,107,.12)` |
| `--ink-row-neg-bg` | `rgba(15,138,95,.08)` | `rgba(52,211,153,.12)` |

语义只做「涨 / 跌 / 中性」，不绑定具体业务；如需绿涨红跌，整体替换这一组令牌即可。

## 胶囊专用色

| 令牌 | 日间 | 夜间 | 说明 |
| --- | --- | --- | --- |
| `--ink-cap-bg` | `var(--ink-canvas)` | `var(--ink-canvas)` | 在卡片面（surface）上再深/浅一档，保证可见 |
| `--ink-cap-ink` | `#3E4F6E` | `#B9C6E0` | 胶囊键名 |
| `--ink-cap-val` | `#101A2E` | `#F2F6FF` | 胶囊数值 |

## 按钮 / 输入 / 反色

| 令牌 | 日间 | 夜间 |
| --- | --- | --- |
| `--ink-btn-bg` | `#FFFFFF` | `rgba(255,255,255,.07)` |
| `--ink-btn-line` | `rgba(26,34,49,.14)` | `rgba(237,237,237,.16)` |
| `--ink-btn-off-bg` | `rgba(26,34,49,.06)` | `rgba(237,237,237,.06)` |
| `--ink-btn-off-ink` | `#8B96A8` | `#8A8A8A` |
| `--ink-input-bg` | `#E9EBF2` | `rgba(255,255,255,.05)` |
| `--ink-inverse-surface` | `#1A2231` | `#EDEDED` |
| `--ink-inverse-ink` | `#FFFFFF` | `#12161D` |

## 焦点环与链接

| 令牌 | 日间 | 夜间 |
| --- | --- | --- |
| `--ink-focus` | `#2F3AB8` | `#A9B2F8` |
| `--ink-focus-halo` | `#FFFFFF` | `#000000` |
| `--ink-link` | `#3F49AD` | `#A9B2F8` |
| `--ink-link-hover` | `#2C3591` | `#C3CBFF` |
| `--ink-link-visited` | `#6B4FA8` | `#C0A6F0` |
| `--ink-link-active` | `#232B7A` | `#D6DCFF` |

## 阴影

阴影由「颜色 + 强度」两个参数驱动：

| 主题 | `--ink-shadow-color` | `--ink-shadow-strength` |
| --- | --- | --- |
| 日间 | `23, 28, 40` | `1` |
| 夜间 | `0, 0, 0` | `1.6` |

三级阴影（key / card / float）全部基于这两个值计算，夜间自动增强 1.6 倍。

## 卡片与环境的约定

- 日间卡片**零投影**，仅靠 `--ink-surface` 与 `--ink-canvas` 的面差分层；夜间卡片保留 `--ink-shadow-key` 接触阴影，避免黑底上卡片漂浮。
- 悬浮导航外壳日间 `#DFE3EB` / 夜间 `#32343C`，选中滑块日间白 / 夜间 `#454A66`。
- Toast 走反色表面，昼夜自动反转。

## 打印与高对比

打印样式建议将表面重置为白底黑字并去掉阴影与浮层，可参考：

```css
@media print {
  :root { --ink-canvas: #fff; --ink-surface: #fff; --ink-text-primary: #000; }
  .ink-dock, .ink-mask, .ink-toast { display: none !important; }
}
```
