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

2.2.0 起，Rail 的位置与几何规格**提取自自用记账仓库（`ziyong-jizhang`）`LedgerSideNav`**，并新增「**侧边第一按键顶部对齐页面标题顶部**」机制。

| 令牌 / 属性 | 值（2.2.0 起） | 自用记账 `LedgerSideNav` 出处 |
| --- | --- | --- |
| 栏宽 `--ink-rail-w` | 84px（左右各 8px 内衬 + 68px 槽） | `_railWidth = 84` |
| 槽 `--ink-rail-item-w` / `-h` | 宽 68px；`min-height: 64px; height: auto`（弹性承接放大标签）；margin 全 0 | `_itemWidth = 68` / `_itemHeight = 64`（固定高） |
| 项距 `--ink-rail-gap` | **6px**（统一 flex gap） | 每项底部 `Padding(bottom: _itemGap)`，`_itemGap = 6` |
| 圆角 `--ink-rail-radius` | **16px**（槽与 pill 共用） | `BorderRadius.circular(16)` |
| 顶 / 底内衬 | `padding-top: calc(var(--ink-rail-pad-top, 12px) + env(safe-area-inset-top))`，底部 `var(--ink-rail-pad-bottom, 16px)` + safe-bottom | `SafeArea` + `EdgeInsets.only(top: 12, bottom: 16)` |
| 图标 / 图标-标签间距 / 标签行高 | `--ink-rail-icon: 24px`；`--ink-rail-icon-gap: 4px`；`--ink-rail-label-lh: 1.2`（标签字号仍 `--ink-fs-nav-label`） | 图标 24、`SizedBox(height: 4)`、`Text(fontSize: 11, height: 1.2)` |
| Rail 滑块 | 同一 pill 尺寸为槽实测宽高（基准 **68×64**），位置 `(bx, by)`（含 `scrollTop`），圆角 `--ink-rail-radius`，背景 `--ink-rail-selected-bg = var(--ink-accent-soft)` | 原作为每格独立 `AnimatedContainer` 静态底（180ms），inkline 保留单 pill 融合方案 |
| 选中 / 未选 | 选中 `accent-text` w600（随主题色）；未选 `--ink-nav-off`；选中项自身背景始终 `transparent`，不叠双底 | 原写死 `#3F49AD`/`#8C96F2`、w700/w500；inkline 保留 2.0/2.1 主题色联动与字重收敛，不回退写死色 |

固定 Rail 用于页面主导航时，由业务给主内容加 `padding-left: var(--ink-rail-w)`。显式切换类后建议调用 `inkline.dock.refresh(dock)`（点击项或 `ResizeObserver` 也会自动重测）。

### 3.1 侧边第一按键顶部对齐页面标题顶部

**为什么源码常量 12px 不够**：在自用记账源码中，`LedgerSideNav` 顶部只写了固定 `SafeArea + 12px`（第一个槽背景块顶 = `safeAreaTop + 12`），并没有与 `BeePageHeader` 共享变量或测量代码——`BeePageHeader` 为 `SafeArea + vertical 8 + minHeight 48（compact 40）` 内垂直居中，其标题文字行盒顶约为 `safeAreaTop + 17`（字形视觉顶约 `+20`），首槽顶与标题文字顶存在约 **5px 的固有差**且随 compact/返回键档位漂移。inkline 2.2 在提取其几何参数的基础上，把位置关系升级为**实测精确对齐契约**：

> **对齐不变式**：页面处于初始滚动位置（`window.scrollY = 0`）时，Rail 第一个 `.ink-dock-item`（也就是选中背景块/pill 所在槽位的顶部基准）的视口 `top` === 目标页面标题元素的 `getBoundingClientRect().top`，误差 **< 0.5px**（Chromium 实测约 0.01–0.02px）。pill 由 JS 实测槽位实时计算，自动精确跟随，无需额外配置。

- **默认行为**：当 `.ink-dock--rail` 处于 `position: fixed`（即真正作为页面主导航的固定侧边栏）时自动开启标题顶部对齐；内嵌预览框（`position: absolute` 等）默认不自动对齐，避免误抓框外标题。
- **HTML 属性控制**：
  - `data-rail-align="title"`：强制开启该 Rail 的标题顶部对齐（可用于内嵌 absolute 预览框）。
  - `data-rail-align="none"`（或 `"manual"`）：关闭自动对齐，`--ink-rail-pad-top` 保持令牌默认 `12px`（或业务手写值）。
  - `data-rail-title="#selector"`：指定要作为基准的页面标题元素选择器（无效选择器安全忽略）。
- **自动寻找页面标题顺序**（取第一个可见、不在 Dock 内部、不在 `[hidden]`/`[inert]` 内的元素）：`[data-page-title]` → `.ink-title-root` → `.ink-title-page` → `.ink-page-title` → `main h1` → `header h1` → `h1`。找不到可见标题时回退默认顶部内衬（恢复业务原 inline `--ink-rail-pad-top` 或令牌 12px），不抛错。
- **纯 CSS 手动对齐**：不用 JS 自动对齐时，业务可直接给 Rail 设 `--ink-rail-pad-top`（不含 `env(safe-area-inset-top)`，safe-area 由 CSS 自动叠加），例如标题在状态栏下 18px 处，设 `style="--ink-rail-pad-top: 18px"` 即可让首键顶精确落在同一位置。
- **JS API**：
  - `inkline.dock.alignRail(dockOrId, title?)`：启用并立即对齐。`dockOrId` 支持元素或字符串 id（不存在安全返回 `null`）；`title` 支持 Element 或选择器字符串（传 `null` 恢复自动探测，省略则沿用上次手动目标）。返回 `{ title, titleTop, itemTop, titleTopAtRest, padTop }` 或 `null`（无法对齐时）。
  - `inkline.dock.resetRailAlign(dockOrId)`：清除手动强制对齐状态并恢复业务原始 inline `--ink-rail-pad-top`（未设置过则回到令牌默认 12px），立即重测滑块。
- **坐标与滚动语义**：统一换算到 `window.scrollY = 0` 参考系计算一次写入 `--ink-rail-pad-top`（减去 `env(safe-area-inset-top)` 探针实测值）。若标题位于 `position: fixed` 或已吸顶的 `position: sticky` 祖先内（固定页头场景，与自用记账 `Column([BeePageHeader, Expanded(列表)])` 一致），其视口位置恒定，对齐后**任意滚动位置下首键顶都与标题顶重合**；若标题在普通文档流中，首键固定在标题初始高度不动（符合固定侧边栏不随内容滚走的物理行为），滚回顶部即严格重合。同一预览框内的内嵌 absolute Rail 与标题一起滚动时，任意滚动位置下二者保持重合。
- **自动重测时机**：初始化、`inkline.dock.refresh`、窗口 `resize`、`inkline:navmode`、`inkline:scale`、`inkline:select`、`inkline:accent`、`document.fonts.ready`、Dock `ResizeObserver` 以及目标标题元素自身的 `ResizeObserver`（字体缩放或标题尺寸变化后自动重新贴合）。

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
