# 导航系统（单滑块三形态融合）

三种形态共用同一 DOM 结构与同一个 `.ink-dock-pill`，不再使用每格静态背景或静态 `::after` 假下划线。颜色与尺寸取记账，滑块连续位移取 inkline 并升级为**实测槽位坐标**。

```html
<nav class="ink-dock" id="inkDock" role="tablist" aria-label="主导航" data-sel="home">
  <span class="ink-dock-pill" aria-hidden="true"></span>
  <button class="ink-dock-item" id="tab-home" type="button" role="tab" aria-selected="true"
          aria-controls="panel-home" data-key="home">
    <svg aria-hidden="true">…</svg>
    <span class="ink-dock-label">首页</span>
  </button>
  <!-- 其余普通 tab… -->
</nav>
```

- 单 `.ink-dock-pill`：若缺失，`initDocks()` 自动插入 `<span class="ink-dock-pill" aria-hidden="true">` 作为首个子节点。
- `data-sel`：当前选中项 `data-key`（无 key 时为序号；`"none"` 隐藏滑块）。`--dock-idx` 与 `--ink-dock-count` 仍由 JS 写入供旧业务读取，但定位不再依赖 `--ink-dock-cell-w`。
- 三种形态标签都**常显**，字号 `--ink-fs-nav-label`（11px 下限 → 13.2px 上限，行高 1.25）。标签允许换行撑高，不裁字。

## 1. 悬浮导航栏（默认 float）

`body` 无 `data-nav="solid"` 且 Dock 不带局部修饰类时即为 float。局部预览可加 `.ink-dock--float` 强制保持悬浮，免疫全局实体模式。

| 属性 | 规格 |
| --- | --- |
| 外壳位置 | `position: fixed; left: 50%; bottom: calc(12px + safe-area); transform: translateX(-50%)` |
| 外壳宽度 | `width: calc(100% - 32px); max-width: 480px`（375px 视口实测 343px，1440px 视口实测 480px 居中） |
| 外壳高度 / 内衬 | `--ink-dock-h: 56px` 是 **min-height**；`height: auto`；内衬 `--ink-dock-inset: 4px` |
| 外壳视觉 | `--ink-surface`（日 `#FFF` / 夜 `#242424` 不透明卡壳）、圆角 `--ink-r-2xl` = **28px**、`box-shadow: var(--ink-shadow-dock)` |
| 普通槽 | flex 等分、`min-height: 48px; height: auto`、图标 **22×22**、间距 2px、标签常显；槽基准高 48px（左右宽 ≥44） |
| 悬浮滑块 | 宽 `槽宽 − 8px`、高 `槽高 − 4px`（基准 **44px**）、位置 `bx+4, by+2`、圆角 **22px**、`background: var(--ink-accent-soft)`（日 α.12 / 夜 α.16）、`box-shadow: none` |

配色：选中图标与标签 `color: var(--ink-accent-text)`，标签字重 600；未选 `--ink-nav-off`（日 `#5A677C` / 夜 `#A6A6A6`，对壳对比分别 5.73 / 6.38）。滑块合成底与选中字实测（蜜金日 4.95、夜 6.77；深蓝 4.99 / 4.60；紫 4.99 / 4.60）全部 ≥4.5。夜间滑块是深暖色 alpha 底，不是纯白。

## 2. 实体导航栏（solid）

全局：`inkline.nav.set('solid')` 写 `<body data-nav="solid">` 并存 `inkline_nav_v1='solid'`；`set('float')` **移除** `data-nav` 属性并存 `'float'`。局部预览用 `.ink-dock--solid`（放入文档流内嵌容器可另加 `.ink-dock--inline`）。

| 属性 | 规格 |
| --- | --- |
| 外壳 | `position: fixed; left/right/bottom: 0; width: 100%`；顶边 1px `--ink-nav-line`；背景 `--ink-nav-bg`（`#FFF` / `#1C1D21`）；无圆角、无阴影 |
| 外高 | `min-height: calc(65px + S)`，`padding: 6px 8px calc(4px + S)`；普通 4 项无中心徽章时严格 65px；若含中心徽章，按内容自然弹性长高（规范约 68.75+S） |
| 槽 | 等分、`min-height: 54px`、图标 22px、2px 间距、常显标签；`padding: 2px 4px 8px` 给下划线让位 |
| 选中 | 图标/标签 `--ink-nav-on = var(--ink-accent-text)`、字重 600；未选 `--ink-nav-off`；每项 `::after { content: none !important }` |
| 单下划线滑块 | **同一个 `.ink-dock-pill` 变为 `18×3px`、r2**，背景 `var(--ink-nav-on)`，位置 `x = bx + (r.width − 18)/2`、`y = by + r.height − 5`，横向平滑移动 |

## 3. 侧边导航栏（Rail）

**只由显式类 `.ink-dock--rail` 开启**，不由宽度或方向 media query 自动增删，也不改写 `body[data-nav]` 或 `inkline_nav_v1`。移除类后立即回到当前记忆的 float/solid 状态。Rail 规则对 `body[data-nav="solid"]` 完全隔离，不会被拉成横排。

| 令牌 / 属性 | 值 |
| --- | --- |
| 栏宽 `--ink-rail-w` | 84px（左右各 8px 内衬 + 68px 槽） |
| 槽 `--ink-rail-item-w` / `-h` | 宽 68px；`min-height: 64px; height: auto`；margin 全 0 |
| 项距 `--ink-rail-gap` | 8px（统一 flex gap） |
| 图标 / 间距 / 圆角 | `--ink-rail-icon: 24px`；图标-标签间距 4px；槽与 pill 圆角 `--ink-r-md` = **14px** |
| Rail 滑块 | 同一 pill 尺寸为槽实测宽高（基准 **68×64**），位置 `(bx, by)`（含 `scrollTop`），背景 `--ink-rail-selected-bg = var(--ink-accent-soft)` |
| 选中 / 未选 | 选中 `accent-text` w600；未选 `--ink-nav-off`；选中项自身背景始终 `transparent`，不叠双底 |
| 背景 / 滚动 | `--ink-canvas`、零阴影、`overflow-y: auto`；超高内容可滚，pill 随内容一起滚不错位 |

固定 Rail 用于页面主导航时，由业务给主内容加 `padding-left: var(--ink-rail-w)`。显式切换类后建议调用 `inkline.dock.refresh(dock)`（点击项或 `ResizeObserver` 也会自动重测）。

## 4. 可选中心「记一笔」快捷动作

普通第 3 tab 与中心动作二选一：给第 3 槽按钮加 `data-dock-action="center"`、`data-key="record"`，内部放 `.ink-dock-center-badge`（含图标 SVG）和 `.ink-dock-label`「记一笔」。**不加该属性时就是普通 tab**，正常参与选中与滑块移动。

```html
<button class="ink-dock-item" type="button" data-dock-action="center" data-key="record" aria-label="记一笔">
  <span class="ink-dock-center-badge" aria-hidden="true"><svg><!-- 18px 加号 --></svg></span>
  <span class="ink-dock-label">记一笔</span>
</button>
```

- 徽章 **32×32** 圆形，背景 `var(--ink-accent)`，内部 SVG **18px**、`color: var(--ink-on-accent)`；下方「记一笔」仍是普通 `--ink-nav-off` 标签。
- 动作项基准内容 `32 + 2 + 13.75 = 47.75px ≤ 48px`，不向上凸出 float 56px 外壳。实体/Rail 中若因标签放大超出，外壳以 `min-height` 平滑承接。
- JS 初始化给它 `role="button" tabindex="0"` 并移除 `aria-selected`。点击/Enter/Space 先 `item.focus({ preventScroll: true })`，**不移动 pill、不改变当前选中 tab**，只派发：
  `CustomEvent('inkline:dock-action', { detail: { action: 'center', key: 'record', item } })`。
- 若在业务监听里同步打开 Sheet，`inkline.sheet.open` 记录到的 `document.activeElement` 正是该中心按钮，关闭后焦点精确归还。
- 演示页监听该事件弹出 `inkline.toast('已触发「记一笔」快捷入口')`。

## 5. 几何、位移与重测机制

相对 Dock padding box 的坐标：

```text
bx = itemRect.left - dockRect.left - dock.clientLeft + dock.scrollLeft
by = itemRect.top  - dockRect.top  - dock.clientTop  + dock.scrollTop
```

| 形态 | `--dock-pill-w` / `-h` | `--dock-x` / `--dock-y` |
| --- | --- | --- |
| Rail | `r.width` / `r.height` | `bx` / `by` |
| Solid | `18px` / `3px` | `bx + (r.width - 18)/2` / `by + r.height - 5` |
| Float | `max(0, r.width - 8)` / `max(0, r.height - 4)` | `bx + 4` / `by + 2` |

CSS 统一 `transform: translate3d(var(--dock-x,0px), var(--dock-y,0px), 0)`，只过渡 `transform 220ms var(--ink-ease-out)`（`cubic-bezier(0,0,.2,1)`）和 `opacity 120ms`，宽高变化不做拉扯动画。首次未定位前 pill 透明且 `transition: none`；首次量到非零尺寸后强制 reflow 再在下一帧加 `.is-pill-ready`，避免从左上角飞入。隐藏 panel 内尺寸为 0 时跳过测量，显示后由 `ResizeObserver`（监听 dock 与全部 item）或窗口 resize 自动恢复定位。

重测触发：`ResizeObserver`、`window.resize`、`inkline:navmode`、`inkline:scale`、`inkline:select`、字体 `document.fonts.ready` 以及 `applyNav(..., silent=true)`（silent 仍会在 rAF 重测）。业务手动增删 `.ink-dock--rail` / `.ink-dock--solid` 后可调用 `inkline.dock.refresh(dock)`。

页面与 Toast 让位：

- JS 对 `position: fixed` 的非 Rail 主 Dock 实测外高写入 `:root --ink-dock-h-actual`。
- `body:not([data-nav="solid"])` `padding-bottom: calc(var(--ink-dock-h-actual, 56px) + 24px + S)`；`body[data-nav="solid"]` 常数改为 `16px`、fallback `65px`。
- Toast 默认 `bottom: 84px + S`，实体模式 `81px + S`，`max-width: min(calc(100vw - 32px), 360px)`，始终位于底栏上方。

## 6. 键盘、语义与动效降级

- `initDocks()` 确保容器 `role="tablist"`（缺省补 `aria-label`），普通项 `role="tab"`。初始仅一个选中 tab 为 `aria-selected="true" tabindex="0"`，其余普通 tab `tabindex="-1"`（roving tabindex）。
- `ArrowRight` / `ArrowDown` 下一个，`ArrowLeft` / `ArrowUp` 上一个（循环，跳过 disabled 和中心动作项）；`Home` 首个可用 tab，`End` 末个可用 tab。移动时先聚焦并同步 `selectDock`，`--dock-idx`、`data-sel`、`aria-selected` 与 pill 同步更新。
- 起点若在中心动作项，方向键跳到其前/后最近的可用普通 tab，不让键盘卡住；中心动作项本身通过原生 Tab / Shift+Tab 到达，Enter/Space 触发命令。
- `selectDock(dock, item)` 与 `initDocks(scope)` 签名、`inkline:select` detail `{ key, index, item }` 保持不变。`index` 是该按钮在全部 `.ink-dock-item` 中的序号（含动作项）。
- 业务若提供对应 `role="tabpanel"`，给普通 tab 配 `aria-controls` 并在 panel 上配 `aria-labelledby`，切换时同步 `hidden`。
- 焦点环：全局 `:focus-visible` 2px `var(--ink-focus)`（=`accent-text`），Dock 项使用 `outline-offset: -4px` 内缩防被圆角预览框或 `overflow: hidden` 裁切。鼠标点击不触发 focus-visible 环。
- `prefers-reduced-motion: reduce`：滑块 `transition-duration: 0ms`、`transition-property: none`，直接瞬移到新槽；按压缩放系数为 1；颜色、字重、`aria-selected` 状态反馈瞬时保留。演示页 JS 滚动同样检测媒体查询，reduce 下用 `'auto'` 而非 `'smooth'`。
