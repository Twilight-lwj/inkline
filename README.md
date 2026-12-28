# inkline · 墨线设计系统

一套**独立可复用**的移动优先 UI 设计规范：全部令牌以 `--ink-*` 命名，零依赖、纯 CSS + 原生 JS，可直接嵌入任意网页或应用。

- **双主题**：日间 / 夜间，全部颜色、阴影、焦点环成对定义
- **一套字阶**：11 个角色（6 文本 + 5 数值），4 档字重，≥840px 自动上浮
- **三种导航**：悬浮导航栏（胶囊 Dock）、实体导航栏（通栏 + 短下划线）、侧边导航栏（左侧 Rail）
- **组件库**：卡片、指标卡、胶囊、状态胶囊、按钮、输入框、分段控件、列表、弹层 / 底部抽屉、Toast

## 快速开始

引入两个文件即可：

```html
<link rel="stylesheet" href="tokens/inkline.tokens.css">
<link rel="stylesheet" href="css/inkline.css">
<script src="js/inkline.js"></script>
```

```html
<!-- 卡片 + 胶囊 -->
<div class="ink-card">
  <span class="ink-cap"><span class="ink-cap__k">现价</span><span class="ink-cap__v">12.48</span></span>
  <span class="ink-state" data-state="online"><i></i>在线</span>
</div>

<!-- 悬浮导航栏（默认） -->
<nav class="ink-dock" data-sel="0" style="--ink-dock-count:4">
  <span class="ink-dock-pill"></span>
  <button class="ink-dock-item" type="button" aria-selected="true" data-key="home" aria-label="首页">
    <svg><!-- 图标 --></svg>
    <span class="ink-dock-label">首页</span>
  </button>
  <!-- 其余 tab… -->
</nav>
```

切换形态与主题：

```js
inkline.theme.set('dark');     // 'light' | 'dark' | 'system'
inkline.nav.set('solid');      // 'float' | 'solid'
inkline.sheet.open('mySheet'); // 打开底部弹层（id 对应 .ink-mask）
inkline.toast('已保存');
```

或使用声明式属性：`data-theme-toggle`、`data-nav-set="float|solid"`、`data-sheet-open="id"`、`data-sheet-close`。

直接打开 `index.html` 可查看完整交互演示（概览 / 字阶 / 组件 / 导航）。

## 预览

| 概览（日间） | 组件（夜间） | 导航（三种形态） |
| --- | --- | --- |
| ![概览](assets/preview-overview.png) | ![组件夜间](assets/preview-components-dark.png) | ![导航](assets/preview-nav.png) |

更多截图见 `assets/`：字阶（`preview-type.png`）、夜间概览（`preview-dark.png`）、实体导航（`preview-solid.png`）等。

## 仓库结构

```
inkline/
├── index.html                 交互式演示与规范页（纯静态）
├── tokens/
│   └── inkline.tokens.css     设计令牌：字体 / 字阶 / 间距 / 圆角 / 色彩 / 阴影 / 动效
├── css/
│   └── inkline.css            组件样式：排版 / 卡片 / 胶囊 / 按钮 / 弹层 / 三种导航
├── js/
│   └── inkline.js             运行时：主题、导航模式、Dock 选中、弹层、Toast
├── docs/
│   ├── typography.md          字体、字号、行高、字重
│   ├── theme.md               日间 / 夜间色彩与阴影
│   ├── components.md          卡片、胶囊、按钮、弹层等组件规格
│   └── navigation.md          悬浮 / 实体 / 侧边导航规格
├── CHANGELOG.md
└── LICENSE
```

## 设计令牌一览

### 字体

| 令牌 | 用途 | 字体栈 |
| --- | --- | --- |
| `--ink-font-interface` | 界面文字、标题、控件 | `Nunito → Noto Sans CJK SC → Source Han Sans SC → PingFang SC → Microsoft YaHei → Roboto → system-ui` |
| `--ink-font-metric` | 数字、金额、指标 | `Outfit → Nunito → Noto Sans CJK SC → system-ui`，配合 `tabular-nums` |

### 字阶

| 角色 | 字号 / 行高（移动） | 字重 | 字距 | 宽屏 ≥840px |
| --- | --- | --- | --- | --- |
| `display-xl` | 32 / 38 | 700 | -0.01em | 34 / 40 |
| `display-l` | 20 / 26 | 700 | -0.01em | 22 / 28 |
| `title-page` | 20 / 26 | 700 | 0 | 22 / 28 |
| `title-section` | 15 / 20 | 700 | 0 | 17 / 22 |
| `metric` | 20 / 26 | 700 | -0.01em | 22 / 28 |
| `metric-lg` | 20 / 26 | 700 | -0.01em | 22 / 28 |
| `num` | 15 / 20 | 700 | -0.01em | 15 / 20 |
| `body` | 13 / 18 | 400 | 0 | 14 / 19 |
| `control` | 13 / 18 | 700 | 0.01em | 13.5 / 18 |
| `caption` | 11 / 15 | 400 | 0.01em | 12 / 16 |
| `micro` | 11 / 15 | 700 | 0.02em | 11.5 / 15 |

字重只有 4 档：`400 / 500 / 600 / 700`。根字号固定 `13px`（`html { font-size: var(--ink-fs-body) }`）。

### 圆角

| 令牌 | 值 | 用途 |
| --- | --- | --- |
| `--ink-r-xs` | 6px | 小图标底、行内小块 |
| `--ink-r-sm` | 10px | 输入框、次按钮、内嵌磁贴 |
| `--ink-r-md` | 12px | 主按钮、方形按压热区 |
| `--ink-r-lg` | 14px | 卡片 |
| `--ink-r-xl` | 18px | 弹层 / 桌面面板 |
| `--ink-r-2xl` | 24px | 大容器 |
| `--ink-r-full` | 999px | 胶囊、开关、悬浮导航 |

### 间距与高度

- 间距：`4 / 6 / 8 / 12 / 16 / 20 / 24 / 32`（`--ink-s-1` … `--ink-s-8`）
- 控件高度：`--ink-h-sm 36`、`--ink-h-md 40`、`--ink-h-lg 44`、`--ink-h-lg-dense 38`、`--ink-h-xl 48`、`--ink-h-xxl 64`
- 最小可点热区：`--ink-hit 44px`

### 动效

| 令牌 | 值 | 场景 |
| --- | --- | --- |
| `--ink-mo-press` | 120ms | 按压反馈 |
| `--ink-mo-color` | 180ms | 颜色 / 描边过渡 |
| `--ink-mo-icon` | 200ms | 图标变换 |
| `--ink-mo-tab` | 220ms | 导航滑块 / 遮罩 |
| `--ink-mo-sheet` | 240ms | 抽屉入场 |
| `--ink-mo-reveal` | 220ms | 渐显 |
| `--ink-mo-shimmer` | 700ms | 骨架呼吸 |

缓动曲线：`--ink-ease`（标准）、`--ink-ease-out`（入场）、`--ink-ease-in`（退场）、`--ink-ease-spring`（按压回弹）。`prefers-reduced-motion` 下全部归零。

### 阴影

三级阴影共用 `--ink-shadow-color` 与 `--ink-shadow-strength`，只改这两个值即可整体调节：

- `--ink-shadow-key`：卡片接触影（夜间卡片默认）
- `--ink-shadow-card`：悬浮导航外壳
- `--ink-shadow-float`：弹层 / 抽屉

日间 `23,28,40 / 1`；夜间 `0,0,0 / 1.6`。

### 层级

`--ink-z-sticky 20` · `--ink-z-fab 40` · `--ink-z-dock 45` · `--ink-z-overlay 70` · `--ink-z-toast 90`

## 主题

- 日间：白底卡片 `#EEF0F4`，发丝线 `rgba(26,34,49,.07)`，主色 `#3F49AD`
- 夜间：`#000` 底、`#242424` 卡片面，主色 `#8C96F2`，语义色提高亮度，暗底阴影 1.6×

切换方式：`document.documentElement.setAttribute('data-theme', 'dark')`，或点击带 `data-theme-toggle` 的按钮。完整对照见 [docs/theme.md](docs/theme.md)。

## 导航形态

| 形态 | 结构 | 选中表达 | 适用 |
| --- | --- | --- | --- |
| 悬浮导航栏 | `.ink-dock`（默认） | 滑块胶囊位移，图标永不变色 | 移动端竖屏 |
| 实体导航栏 | `body[data-nav="solid"]` | 主色图标 + 文字 + 18×3px 短下划线 | 移动端竖屏（可选） |
| 侧边导航栏 | `.ink-dock--rail` | 主色 11–12% 淡底块 + 主色文字 | 横屏 ≥720px / 平板 / 桌面 |

悬浮形态通过 `--ink-dock-count`（格数）与 `--ink-dock-cell-w`（格宽）自适应，默认上限 72px、`(100vw − 24px) / 格数`。完整规格见 [docs/navigation.md](docs/navigation.md)。

## 无障碍与交互约定

- 状态胶囊**必须同时有颜色与文字**，颜色不单独承载语义
- 控件最小热区 44px；焦点环 2px 实线 + 2px 外留白（`--ink-focus` / `--ink-focus-halo`）
- 弹层：焦点进入弹层，Esc / 点遮罩 / 关闭按钮均可关闭，关闭后焦点回到触发器
- Dock 支持 `role="tablist"` 语义与方向键切换
- 图标按钮必须带 `aria-label`

## 许可

MIT © 2026 inkline contributors
