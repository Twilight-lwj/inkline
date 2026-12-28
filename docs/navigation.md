# 导航系统

三种形态共用同一套结构：`.ink-dock` 容器 + `.ink-dock-item` 项（`role="tab"`、`aria-selected`、可选的 `.ink-dock-label`）+ 可选的 `.ink-dock-pill` 滑块。

```html
<nav class="ink-dock" id="inkDock" role="tablist" aria-label="主导航" data-sel="home" style="--ink-dock-count:5">
  <span class="ink-dock-pill" aria-hidden="true"></span>
  <button class="ink-dock-item" type="button" role="tab" aria-selected="true" data-key="home" aria-label="首页">
    <svg>…</svg>
    <span class="ink-dock-label">首页</span>
  </button>
  <!-- 其余项 -->
</nav>
```

- `--ink-dock-count`：项数，决定 Dock 总宽与单格宽度
- `data-sel`：当前选中项的 `data-key`（可设为 `none` 隐藏滑块）
- `--dock-idx`：当前选中的序号，JS 自动写入，用于滑块位移

## 1. 悬浮导航栏（默认）

底部居中悬浮胶囊，选中**只由滑块表达**：图标永不因选中变色；没有选中项时滑块淡出。

| 令牌 | 值 | 说明 |
| --- | --- | --- |
| `--ink-dock-h` | 48px | 外壳高度 |
| `--ink-dock-inset` | 3px | 内衬 |
| `--ink-dock-pill-h` | 34px | 滑块高度 |
| `--ink-dock-cell-max` | 72px | 单格最大宽 |
| `--ink-dock-cell-w` | `min(72px, (100vw − 24px) ÷ 格数)` | 单格实际宽 |
| `--ink-dock-icon` | 22px | 图标尺寸 |
| `--ink-dock-reserved` | 56px | 页面底部需要预留的高度 |

总宽 = `格宽 × 格数 + 内衬 × 2`；滑块宽 `min(48px, 格宽 − 8px)`，横向位移 `序号 × 格宽`，220ms `--ink-ease-out`。按压缩放图标到 0.94（spring 曲线）。

配色：

| 令牌 | 日间 | 夜间 |
| --- | --- | --- |
| `--ink-dock-solid-bg`（外壳） | `#DFE3EB` | `#32343C` |
| `--ink-dock-solid-pill`（滑块） | `#FFFFFF` | `#454A66` |
| `--ink-dock-icon-off` | `#000000` | `#A2A7B4` |
| `--ink-dock-icon-on` | `#000000` | `#D2D7FF` |

外壳使用 `--ink-shadow-card` 与 `--ink-r-full`；滑块使用 `--ink-shadow-key`。深色模式不要加高亮描边，靠面色差区分外壳与滑块。

底部留白：

```css
.app { padding-bottom: calc(68px + env(safe-area-inset-bottom, 0px)); }
```

## 2. 实体导航栏

给 `<body>` 加 `data-nav="solid"`（`inkline.nav.set('solid')`）即切换；Markdown 可用 `.ink-dock--solid` 修饰类做局部预览。

| 属性 | 值 |
| --- | --- |
| 容器 | 贴底通栏、`padding: 6px 8px calc(4px + 安全区)`、顶边 1px `--ink-nav-line`、无圆角无阴影 |
| 项 | 高 54px、竖排（图标 22px + 2px 间距 + 文字）、圆角 0 |
| 文字 | `caption`（11–12px）、行高 1.25、未选 500、选中 700 |
| 选中 | 图标与文字转 `--ink-nav-on`，下方 18×3px 短下划线（圆角 2px） |
| 按压 | 图标缩放 0.94，无背景块 |

| 令牌 | 日间 | 夜间 |
| --- | --- | --- |
| `--ink-nav-bg` | `#FFFFFF` | `#1C1D21` |
| `--ink-nav-line` | `rgba(26,34,49,.10)` | `rgba(237,237,237,.08)` |
| `--ink-nav-off` | `#7C889C` | `#8E8E8E` |
| `--ink-nav-on` | `#3F49AD` | `#8C96F2` |

实体形态页面底部留白约 74px + 安全区。

## 3. 侧边导航栏（Rail）

给 Dock 追加 `.ink-dock--rail`。建议触发条件：**横屏且宽度 ≥720px**（竖屏仍用底部导航）。

| 令牌 | 值 |
| --- | --- |
| `--ink-rail-w` | 84px（栏宽） |
| `--ink-rail-item-w` | 68px |
| `--ink-rail-item-h` | 64px |
| `--ink-rail-icon` | 24px |
| `--ink-rail-icon-gap` | 4px |
| 项圆角 | `--ink-r-lg`（14px） |
| 项间距 | 8px |
| 选中背景 | `--ink-rail-selected-bg`（日间 `rgba(63,73,173,.11)` / 夜间 `rgba(140,150,242,.12)`） |
| 选中文字/图标 | `--ink-rail-selected-ink`（日间 `#3F49AD` / 夜间 `#8C96F2`） |
| 未选文字 | `--ink-text-tertiary`，`caption` 400 |

Rail 形态下：

- 页面主体左侧让出 `--ink-rail-w`：`body { padding-left: var(--ink-rail-w); }`
- 滑块隐藏，选中由淡底块 + 主色表达
- Toast / 悬浮操作键以内容区居中：`left: calc(50% + var(--ink-rail-w) / 2)`

推荐的自动切换写法：

```css
@media (orientation: landscape) and (min-width: 720px) {
  body { padding-left: var(--ink-rail-w); }
  .app { padding-bottom: 30px; }
  #inkDock { /* 追加 .ink-dock--rail，或在此覆写为竖排布局 */ }
  .ink-dock-pill { display: none; }
}
```

## 交互与可访问性

- 容器：`role="tablist"`；项：`role="tab"` + `aria-selected`；带 `aria-label` 或可见文字
- 点击项：写入 `aria-selected`、`data-sel`、`--dock-idx`，派发 `inkline:select`（`detail: { key, index, item }`）
- 键盘：左右 / 上下方向键在项间移动并同步选中，焦点环 2px 实线、内缩 3px
- 触控：每项可点区域为整格（≥44px），图标本身 `pointer-events: none`
- 选中与按压互不干扰：按压只缩放图标，不改变选中配色

## 形态选择建议

| 场景 | 推荐 |
| --- | --- |
| 手机竖屏 | 悬浮导航栏（默认）或实体导航栏 |
| 手机横屏 / 平板竖屏 | 底部导航（悬浮或实体） |
| 平板横屏 / 桌面窄栏 | 侧边导航栏 |
| 弹层打开时 | 可临时隐藏 Dock（`opacity: 0; pointer-events: none`），避免与抽屉操作竞争 |
