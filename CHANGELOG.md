# 更新日志

## 2.2.0 - 2026-12-31

侧边 Rail 位置与几何设计对齐自用记账（`ziyong-jizhang` `LedgerSideNav`）并新增「侧边第一按键顶部对齐页面标题顶部」机制。JS 现有 API 签名不变，新增 `inkline.dock.alignRail` / `inkline.dock.resetRailAlign`。

### Breaking Visual（Rail 几何与令牌）

旧版 Rail 是 inkline 1.0 自带位置设计（顶内衬固定 12px、gap 8、r14、标签行高 1.25），**并非提取自用记账的位置对齐设计**。本版从 `LedgerSideNav`（`lib/pages/shared/navigation/ledger_tab_bar.dart`，宽 ≥700 启用）提取真实位置/几何参数：

- **项间距 `--ink-rail-gap`**：`8px` → **`6px`**（对应 `_itemGap = 6` 的每项底部间距）。
- **圆角 `--ink-rail-radius: 16px`（新增令牌）**：Rail 槽与选中 pill 圆角由 `--ink-r-md`（14px）改为 **`16px`**（对应 `BorderRadius.circular(16)`）。若业务需保留旧 r14，覆写 `--ink-rail-radius: 14px` 即可。
- **顶部 / 底部内衬令牌化**：新增 `--ink-rail-pad-top: 12px` 与 `--ink-rail-pad-bottom: 16px`，分别替代原先写死在 `padding` 中的 `12px` 与 `16px`（`safe-area-inset-*` 叠加逻辑不变）。
- **Rail 标签行高**：`.ink-dock--rail .ink-dock-label` 行高由 `1.25` 改为 `--ink-rail-label-lh: 1.2`（对齐 `LedgerSideNav` 标签 `height: 1.2`），默认 11px 标签内容总高 41.2px 时，槽内图标顶部偏移与自用记账一致为 `(64 − 41.2)/2 = 11.4px`。底部 float/solid Dock 标签行高不变。
- **保留不动的融合成果**：Rail 仍只由显式 `.ink-dock--rail` 开启（不随宽度自动切换）；保留单 pill 纵向滑块、`accent-soft` / `accent-text` 主题色联动、`w600/w500` 字重、`min-height: 64px; height: auto` 弹性槽高，不回退为自用记账写死靛蓝色、静态格底或 `noScaling`。

### 新增：首键顶部对齐页面标题顶部

- **对齐契约**：第一按键（槽背景块顶部基准）的顶部精确等于页面标题元素顶部（`window.scrollY = 0` 时误差 <0.5px；固定/吸顶页头内标题在任意滚动位置下保持重合），pill 位置由实测槽位自动跟随。
- **自动模式与属性**：`position: fixed` 的 `.ink-dock--rail` 默认自动对齐可见页面标题；内嵌预览或需要显式控制时用 `data-rail-align="title"` 开启、`data-rail-align="none"` 关闭、`data-rail-title="选择器"` 指定标题。自动探测顺序为 `[data-page-title]` → `.ink-title-root` → `.ink-title-page` → `.ink-page-title` → `main h1` → `header h1` → `h1`，找不到可见标题自动回退原内衬。
- **JS API**：新增 `inkline.dock.alignRail(dockOrId, title?)`（支持元素/id/选择器，返回 `{ title, titleTop, itemTop, titleTopAtRest, padTop }`）与 `inkline.dock.resetRailAlign(dockOrId)`（恢复业务原 inline `--ink-rail-pad-top`）。窗口 resize、缩放/导航/主题色事件、`fonts.ready` 及标题 `ResizeObserver` 均自动重测。

### 演示、测试与文档

- **`index.html` 导航面板**：「侧边导航栏」预览卡改为真实标题 + Rail 同屏演示，标题默认放在 22px（≠ 默认 12px）以实证动态跟随而非固定常量，实时显示 `Δ` 误差、首键/标题实测 top、gap 与圆角；新增「切换标题位置与档位」按钮验证 22px/23px ↔ 10px/18px 切换后 Δ 仍为 0；「强制主 Dock 预览侧边 Rail」自动对齐到顶栏页面标题 `#pageTitle`，退出时恢复。
- **`tests/test_runtime.py`**：新增 7 项断言（共 **29 项全部通过**），覆盖 LedgerSideNav 几何提取（gap 6 / r16 / 标签行高 1.2 / 底内衬 16）、文档流标题首键顶精确重合、滚动后位置锁定与回滚重合、`alignRail` 指定固定页头标题、`resetRailAlign` 恢复原 inline 值、`data-rail-align="none"` 保持默认 12px、Rail 纵向 ArrowDown 选中与 pill 位置一致。

## 2.1.1 - 2026-12-31

运行时与主题边界逻辑修复补丁版。JS API 签名与视觉令牌值均无 Breaking 变更；`tokens/`、`css/` 令牌值不变（夜间选择器 `:root[data-theme="dark"]` 与 `:root` 同元素，派生 `var()` 令牌在夜间正确重解析，不存在 `pnl-hub` 中 `body.dark` 后代继承日间计算值的问题）。

### 修复（实际运行逻辑错误）

- **弹层键盘交互误操作底层弹层（`js/inkline.js`）**：`initSheets` 原先通过 `document.querySelectorAll('.ink-mask.is-open')` 取 DOM 顺序最后一项作为最上层，当弹层打开栈顺序与 DOM 顺序不一致时（例如后打开的子弹层在 DOM 中位置靠前），按 Esc 会关掉底层弹层、Tab 焦点圈定会把焦点尝试移入已 inert 的底层弹层。现统一改用 `openStack[openStack.length - 1]`，与关闭栈、`inert` 隔离完全一致。
- **弹层栈顺序与视觉层叠不一致（`js/inkline.js`）**：多个 `.ink-mask` 共用 `--ink-z-overlay` 时，DOM 靠后的底层弹层会盖住后打开的栈顶弹层。`syncModalState` 现按 `openStack` 序号显式设置 `z-index: calc(var(--ink-z-overlay) + i*2)`，`closeSheet` 关闭时移除内联 `z-index`。
- **非 `body` 直接子级弹层被祖先 `inert` 自我锁死（`js/inkline.js`）**：原 `syncModalState` 对除 `top` 以外的所有 `body` 子节点设 `inert`。若 `.ink-mask` 包在 `<div>`、`<main>` 或框架根节点内，`top` 的祖先容器被设为 `inert`，导致弹层自身无法聚焦、按钮无法点击、Tab 列表为空。现改为沿 `top` 祖先链逐级设置**兄弟子树** `inert`：既不触碰 `top` 及其任何祖先，又完整隔离其余背景与底层弹层；关闭后通过原值记录精确还原。
- **乱序关闭弹层与重复 `close` 的焦点安全（`js/inkline.js`）**：`closeSheet` 对未打开弹层不再移动焦点；关闭非顶层弹层或触发器仍处于 `[inert]` 背景时，焦点回退到当前顶层弹层的 `.ink-sheet`，避免焦点掉入 inert 区域或 `body`。
- **`system` 主题模式下系统深浅色变化不派发事件（`js/inkline.js`）**：`prefers-color-scheme` 变化监听原先调用 `applyTheme('system', true)`（静默），导致 `data-theme` 已切换但 `inkline:theme` 不派发，依赖事件更新图标的页面（如演示页右上角日/夜图标）停留在旧图标。现改为非静默派发，事件与属性/图标/`meta[name=theme-color]` 同步更新。
- **边界参数容错（`js/inkline.js`）**：`selectDock('不存在的id', item)` 原先在字符串转 DOM 后未重新判空而抛出 `TypeError`，现安全返回；`data-font-level-step` 的 `parseInt` 修正括号优先级，非法步进值不再被 `|| 0` 误解析为跳回 0 档。

### 测试与文档

- 新增 `tests/test_runtime.py`：Python Playwright 实测回归（22 项断言），覆盖夜间派生令牌重解析、弹层乱序栈/z-index/Esc/Tab/焦点归还、深层容器内弹层可聚焦与真实点击、非顶层关闭与重复关闭、`selectDock` 容错、中心动作与导航切换、`system` 主题事件与图标联动、收支翻转、缩放互斥、纸张撕边与夜间不反色、外部三件套模式与单文件内联 0 报错/0 外部请求。
- 同步更新 `docs/components.md` 第 9 节弹层无障碍运行时契约、`docs/theme.md` 主题事件说明与 `README.md`。
- 内联 `index.html` 已通过 `python3 scripts/sync_index.py` 同步并通过 `--check`。

## 2.1.0 - 2026-12-31

记账字阶（标题 / 正文 / 列表 / 金额）与按钮三档尺寸×颜色正交、场景规范落地版。纯 CSS/令牌/文档/演示页与验收脚本更新，JS API 签名不变；包含多项**视觉可见变更（Breaking Visual）**，升级前请阅读下方迁移说明。

### Breaking / 视觉可见变更（字阶与基座）

- **根字号解耦（Breaking）**：`html { font-size: var(--ink-fs-body); }`（旧为 `14px × font-scale`）改为 `html { font-size: 100%; -webkit-text-size-adjust: 100%; }`。外部业务 `1rem` 基准从 14px（且随 `--ink-font-scale` 缩放）恢复为浏览器默认 **16px**（标准设置下），不再随显示缩放漂移；库内组件全部使用 px 与 `--ink-fs-*` / `--ink-lh-*`，不受影响。外部若按 1rem=14px 写尺寸请改用 px 或 `--ink-fs-*`。
- **行高全部改为无单位倍数**：所有 `--ink-lh-*` 由 `calc(Npx * var(--ink-font-scale))` 改为纯数字（`1.25` 为主，`title-page/title-root` 为 `1.3`，`body-lg` 为 `1.28`，`tag` 为 `1.2`，`dialog-body` 为 `1.6`），行盒随元素自身计算字号伸缩，不再固定 px 或被二次乘 scale。14px 正文行盒由 20px 变为 **17.5px**（`body` 1.43 → 1.25），15px `body-lg` 行盒由 19px 微调为 19.2px（1.28）。
- **`title-page` 20 → 18**：`.ink-title-page` 与 `--ink-fs-title-page` 从 `20 / 26px` 改为 **18×scale / 1.3 / w600**（对齐带返回页头与 Material 3 AppBar `titleLarge` 18 w600）；一级无返回大页头请改用新增的 `.ink-title-root`（23×scale / 1.3 / w600）。`.ink-sheet__title` 解耦改引 `title-section`，固定为 **16×scale / 1.25 / w600**，不再跟随页头变 18。
- **字重分工收敛，常规标题与金额不再默认 w700**：`.ink-display-xl` 与 `.ink-display-l` 由 w700 改为 **w600**；`.ink-micro` 由 **w600 降为 w400**（对齐元信息/菜单副标），`--ink-lh-micro` 1.25；`.ink-num` / 金额字距由 `-.015em` 归零，`display-*` 的 `-.01em` 与 `micro` 的 `.01em` 一并移除，**所有角色类 `letter-spacing: 0`**（金额保留 `font-variant-numeric: tabular-nums`）。`--ink-fw-bold`（700）变量保留兼容，但仅留给显式业务覆写或营销局部标题（演示 `.hero h1` 已解耦为局部 `32px×scale / 1.25 / w700 / ls 0`）。
- **默认颜色补全**：`.ink-caption` 默认文字色明确为 `--ink-text-secondary`，`.ink-micro` 默认 `--ink-text-tertiary`，其余标题/正文/金额类默认 `--ink-text-primary`；后置的 `.ink-muted` / `.ink-secondary` / `.ink-income` / `.ink-expense` 与内联样式仍可正常覆盖。

### 新增字阶令牌与角色类

- **12 个旧类与 12 组 `--ink-fs-*` / `--ink-lh-*` 变量名全部保留**（改值不删名）；新增语义别名与基础令牌：`--ink-fs/lh-title-root`（23/1.3）、`title-lg`（映射 `title-page`）、`title-card`（映射 `title-section`）、`title-md`（fs 映射 `body-lg`、lh 1.25）、`input`（映射 `body`）、`dialog-body`（fs 映射 `body`、lh 1.6）、`tag`（`10px×scale / 1.2`），以及按钮文字令牌 `--ink-fs-btn-lg/md/sm`（13/13/12 × scale）与 `--ink-lh-btn-lg/md/sm`（均 1.25）。底部导航 `--ink-fs-nav-label` 的 `calc(11px * clamp(1, var(--ink-font-scale), 1.2))` 公式保持不变。
- **新增 9 个基础语义角色类 + 修饰类**：`.ink-title-root`、`.ink-title-lg`、`.ink-title-card`、`.ink-title-md`、`.ink-list-title`（14/500/1.3）、`.ink-input-text`、`.ink-amount`（16/600/1.25 tabular，配 `--md` 18 / `--lg` 24 / `--hero` 34 修饰与 `<small>` 货币符号 0.75em/0.6em w400）、`.ink-dialog-body`（14/400/1.6 secondary）、`.ink-tag`（10/400/1.2 tertiary），以及修饰类 `.ink-list-title--compact`（13）、`.ink-input-text--compact`（12）。组合 `ink-amount ink-income` / `ink-expense` 自动着收支色。
- **组件内部文字同步**：`.ink-kpi__val`（24/1.25/600/tabular/ls 0，内部 `small` 为 0.6em w400）、`.ink-seg__btn`（13/1.25、未选 **w400**、选中 **w500**）、`.ink-input input`（14/1.25/400）、`.ink-badge`（10/1.2，字重保留 500）、`.ink-list__title`（14/500/1.3）、`.ink-tile dd`（18/1.25/600/ls 0）、`.ink-sheet__title`（16/1.25/600）、`.ink-scale-btn`（lh 1.25）。`.ink-pill` / `.ink-state` 保留 11px w600 小胶囊强调样式；纸张 `--ink-paper-font-size: 24px` 与导航缩放公式均不变。

### Breaking / 视觉变更与新增：按钮三档几何 × 颜色正交

- **尺寸与颜色完全正交**：`.ink-btn--solid / --primary / --ghost / --danger` 只改背景/描边/文字色，不再修改字号、字重、行高、padding 或高度。
  - **`--solid` 默认文字 Breaking**：单独 `class="ink-btn ink-btn--solid"` 从旧版 **14px×scale / w600** 改为中档 **13px×scale / w500 / lh 1.25**（对齐 `BeeDialog` FilledButton 13/500）；配 `--lg` 为 **13/600**，配 `--sm` 为 **12/500**。
  - **中按钮（默认 `.ink-btn`，不写尺寸类）**：`min-height: max(var(--ink-hit), var(--ink-h-lg))`（≥44，uiComp=1 时 `max(44px, 44×scale)`）、`min-width: 0`、`padding: 8px 16px`（原 8px 14px 调整）、r14（`--ink-r-md`）、图标 16×16、gap 6、`white-space: normal; overflow-wrap: anywhere`（原 nowrap 改弹性换行）、w500。
  - **大按钮 `.ink-btn--lg`（新增尺寸类）**：`min-height: max(48px, var(--ink-h-xl))`（基准 ≥48px（`max(48px, 48×ui-scale)`，不会被设备补偿压回 44），1.0x 在 390px dpr=1/3 及任意 uiComp 下均 ≥48px；uiComp=1 时 1.32× **63.36px**、1.5× **72px**）、非 block `min-width: 120px`（`max-width: 100%`）、`padding: 10px 20px`、r14、图标 18×18、gap 8、文字 **13/600/1.25**。
  - **小按钮 `.ink-btn--sm` Breaking**：从旧版「视觉壳也是 44 高（`min-height: var(--ink-hit)`）、字号 caption 12」改为**真实视觉壳 `min-height: 34px`（不乘 ui-scale）、`min-width: 36px`、`padding: 6px 10px`、r10、图标 14、gap 4、字号 `--ink-fs-btn-sm`（12×scale）/ lh 1.25 / w500**；通过 `.ink-btn.ink-btn--sm::before` 居中透明伪元素把**有效点击热区扩到 `max(真实盒, 44×44)`**，不占布局、不增 Tab 停靠。1.5× 字号下视觉壳自然撑高到 36.5px 而热区仍 ≥44。
  - **`.ink-btn--ghost` 删除旧 `padding-left/right: 10px` 覆写**，水平 padding 跟随尺寸档（中 16 / 大 20 / 小 10）。
  - **`.ink-btn--icon` 固定独立 44×44**：补齐 `max-width/max-height: 44px`、`gap: 0` 与 `.ink-btn.ink-btn--icon` 完整覆盖，保持单独或叠加 `.ink-btn` 均为 44×44 圆钮；不与 `--lg` / `--sm` 组合。`.ink-btn--block` 增加 `min-width: 0`，窄容器不被 lg 的 120px 最小宽撑破。补齐 `:not([aria-disabled="true"])` 的 hover 排除与 `.ink-btn:focus-visible { z-index: 1 }`；保留原有 `:active` 按压、`disabled` 配色、`prefers-reduced-motion` transform 归零规则。同时写 `--lg --sm` 时 CSS 确定性以后声明的 `--sm` 生效（业务仍不应混写）。
- **新增按钮容器辅助类**：`.ink-btn-group`（`flex-wrap: wrap; align-items: center; gap: 10px 8px`——横 8 防最小 36 宽小按钮左右 4px 热区外扩重叠、纵 10 防 34 壳上下各 5px 外扩重叠）、`.ink-dialog-actions`（等宽等高 stretch、gap 8，修饰 `--stack` 纵向等宽）与 `.ink-cta-bar`（SafeArea 底栏槽位，修饰 `--pair` 双中按钮等宽 gap 10）。

### 文档与演示页更新

- **`docs/typography.md` 全面重写**：移除根字号 14px 耦合描述，新增「标题用多大、内容用多大」速查总表（含 CSS 类、令牌、颜色变量与记账源码出处）、12 旧类+9 新类完整对照表、字重四档分工与行高倍数化/字距归零原理、0.70–0.79 低缩放关键文字升档规则，并同步按钮/输入/分段/纸张在第 5–7 节的真实缩放行为。
- **`docs/components.md` 第 2 节扩写为完整按钮规范**：尺寸×颜色正交矩阵、三档精确几何表与 0.8/1.32/1.5 缩放基准、大按钮 6 场景 / 中按钮 7 主场 / 小按钮 7 场景与五问决策树、同组同档与中文 LTR 取消左确认右（源码 `BeeDialog` 顺序核实）、一屏最多 1 个 `--solid`、危险操作入口/执行分离与二次确认防误触、34 视觉壳伪元素扩热区公式与 8/10 间距推导、`overflow-x:auto` 隐式裁切及 `.ink-hit-target` / `.ink-hit-expand` 边界、正确 HTML 示例与注释错误示范；同步修正分段 400/500、badge 10/1.2、磁贴 dd 18 w600、KPI 数值规格。
- **`README.md` 与 `CHANGELOG.md`**：README 特性、快速开始按钮/金额示例与令牌速查更新至 2.1.0；新增本版本完整变更与迁移说明。
- **`index.html` 演示页**：
  - 字阶速览改为「12 个兼容类 + 9 个语义角色类」，更新全部旧 `32/40`、`20/26`、`w700` 等硬编码文案与字重 pill，新增 `title-root` 23、带返回 `title-page` 18、列表 `ink-list-title` + `ink-amount` 真实账单行、三档按钮文字并排样张等；字阶角色 Tab 补齐 9 个新语义类演示行。营销 `.hero h1` 与金额 `display-xl` 解耦。
  - 按钮演示区新增 **`#btn-size-guide`「按钮尺寸与使用场景」**：三档实物卡（含 1.0x 基准规格与 `[data-btn-metrics]` 实时实测标注：视觉宽高、字号/字重、有效热区尺寸，随 `inkline:scale` 在 2 帧内自动刷新）、4 组 DO 真实场景缩略模拟（表单通栏大提交、弹窗中按钮双键、卡片头小按钮、列表兄弟节点小按钮）与 3 组不可交互 DON'T 模型（`<span>` + `inert` + `aria-hidden` + 红虚框外观展示）；小按钮演示行改用 `.ink-btn-group`。原按钮颜色矩阵保留并微调标注为「颜色填充与尺寸正交 · solid 不改字号」。演示专用样式与脚本位于独立 `<style id="btn-phase2-demo-style">` 与 `<script id="btn-phase2-demo-metrics">` 中，不被 `sync_index.py` 重写，内联三件套仍经脚本同步并通过 `--check`。
- **自动化验收**：更新原 30 项回归脚本对小按钮伪元素热区的断言口径（有效热区 `max(真实盒, 44)` 与视觉壳规格断言）；新增 30 组字阶与按钮 Playwright 实测脚本（覆盖三档精确 computed 几何/字号/字重/行高/字距、小按钮伪元素外扩区 `elementFromPoint` 与真实鼠标点击触发、相邻热区零重叠、全颜色正交、缩放 0.8/1.32/1.5 在 390/1280/320px 无横向溢出、Light/Dark 对比度与全 28 色 solid 前景检查、全程 0 console error / 0 pageerror / 0 外部请求）。

## 2.0.1 - 2026-12-31

### 修复与调整

- **默认主题色回归原靛蓝**：静态令牌、JS 初始默认色与演示页默认选中色由蜜金 `#F8C91C` 改回原靛蓝（墨线靛蓝）`#3F49AD`（`inklineIndigo`）；蜜金 `#F8C91C` 仍保留在 28 款预设列表第 1 项可切换。
- **accent localStorage 键升级**：`inkline_accent_v1` → `inkline_accent_v2`，避免旧版本手动点过蜜金后残留的 v1 缓存覆盖新默认色；新键下手动选色正常持久化。
- **`inkline.accent.reset()`**：恢复目标由蜜金改为墨线靛蓝 `inklineIndigo`。

## 2.0.0 - 2026-12-31

融合 inkline 与自用记账视觉/体验规范（core02–core04、用户第 4–7 条需求），版本升级为 2.0.0。

### 新增

- **27+1 主题色体系**：前 27 个记账主题色 + 第 28 个兼容预设 `inklineIndigo #3F49AD`，默认蜜金 `#F8C91C`；新增 `--ink-brand` 与完整 `--ink-accent-*` / `--ink-on-accent` 令牌组，以及 `accent-text` 四底 WCAG ≥4.5 派生。JS `computeAccentTokens` 与 Python 生成器算法一致；`inkline.accent` 支持 `list/get/getKey/set/reset/compute` 和任意合法 HEX、预设 key、序号。
- **4 套收支色板与红绿翻转**：`soft / vivid / report / ink` 物理色槽 × `income-red / expense-red` 语义槽，输出 `--ink-income/expense(-soft/-text)` 与 `.ink-income/.ink-expense/.ink-transfer`；新增 `inkline.income` API、`data-income-*` 声明式绑定与 localStorage。`.is-pos/.is-neg` 市场行情色保持解耦。
- **显示缩放与设备补偿**：`inkline.scale`（`get/setLevel/setCustom/reset/refresh`）实现 8 档 `-3…4`（0.80–1.32）与自定义 0.7–1.5 的互斥归一、旧 SharedPreferences 键回退读取、`UIScaleService` 移动端 clamp `0.85–1.15` / 宽屏 1 的 `uiComp` 和 `data-ui-comp="off"`。新增 `.ink-scale-grid`、`.ink-scale-btn`、`.ink-range` 缩放控件样式与状态同步。
- **设置与材质新组件**：主题色卡 `.ink-swatch-grid` / `.ink-swatch`（含内描边、`Aa` 预览和当前主题色选中环）、静态物理色槽收支色板 `.ink-swatch--pair`、实时金额预览 `.ink-income-preview`、通用开关 `.ink-switch`、扩热区工具 `.ink-hit-expand`、毛玻璃 `.ink-glass`（含 `@supports` 与 `prefers-reduced-transparency` 回退）、纸张 `.ink-paper` / `.ink-paper-rule(--dashed)` / `.ink-paper--tear`（JS 12px 周期 6px 无残齿撕边，含纯 CSS mask 回退）。
- **中心快捷动作**：可选 `data-dock-action="center"`，32px 实色 `accent` 圆徽章 + `on-accent` 18px 图标；`role="button"`、不参与选中、点击先聚焦再派发 `inkline:dock-action`。
- **演示与工程**：`index.html` 新增顶部演示直达入口与 27+1 色卡、自定义 HEX、8 档/自定义缩放+实时预览卡、4 收支色板与列表、毛玻璃/开关、纸张小票、三形态滑块与主 Dock Rail 强制预览；新增纯标准库幂等脚本 `scripts/sync_index.py`（含 `--check`）。新增 Playwright 30 条端到端验收与截图验证。

### 视觉与组件变更

- **灰底白卡**：日间 `--ink-canvas` 改 `#F5F6F7`、`--ink-surface` 改 `#FFFFFF`、软面/填充改 `#F3F4F5`，新增 `--ink-pressed`、`--ink-seg-thumb`（夜 `#3A3A3C`）、`--ink-skeleton`；弱字 `--ink-text-tertiary` 固定日 `#5A677C` / 夜 `#A6A6A6`，全组件对比 ≥4.5。夜间卡片、浮壳、软面同源提亮。
- **阴影与圆角**：`--ink-shadow-card` 回归白卡轻环境影，新增 `dock / sheet / thumb / focus` 阴影并保留 `key / float` 兼容别名。圆角阶梯收敛为 `6 / 10 / 14 / 20 / 24 / 28 / 999px`（卡片 r20、按钮/输入/分段/Rail r14、弹层 r24）。
- **组件弹性与触控**：按钮 `height: auto` + 最小 44 热区、w600、全宽度 r14，删除 ≥840px 固定 38px 高；分段器内衬 4px、灰轨 + 白/暗浮块滑块且每格按钮 ≥44px；输入框 focus 用 `accent-text` + 光晕；键值胶囊底改 `--ink-fill`；列表 hover/active 分层。
- **字体与字阶**：改为记账系统字体栈（Helvetica Neue / Roboto / PingFang SC / Noto 等），`--ink-font-metric` 同界面字族并配 `tabular-nums`；字阶更新为 14px 正文、16px 卡标题、24px `metric-lg` 等并新增 `body-lg`；所有字号行高乘 `--ink-font-scale`，**移除 ≥840px 自动上浮**。导航标签不锁死 `noScaling`，按 11–13.2px 弹性缩放。
- **三形态单滑块导航**：悬浮外壳改 `var(--ink-surface)` 白/暗不透明卡壳、min-height 56、r28、`--ink-shadow-dock`，宽 `calc(100%−32px)` / max 480px；滑块 `accent-soft` 底 + `accent-text` 图标字、44 高 r22，11px 标签常显。实体与 Rail 的 pill 不再隐藏：分别变为 18×3 横移下划线和 68×64 纵向滑块；Rail 仅由显式 `.ink-dock--rail` 开启且不受 `body[data-nav="solid"]` 串扰。定位由 JS 实测槽位写 `--dock-x/y/pill-w/pill-h` 做 `translate3d`，支持 ResizeObserver、隐藏面板 0 尺寸恢复与 `--ink-dock-h-actual` 动态页面让位。
- **无障碍与降级**：Dock 补齐 roving tabindex、`Home/End`、四方向键和 `tablist/tab` 角色；`:focus-visible` 用 `accent-text`，Dock/列表/弹层用内缩焦点环防裁。Sheet 补齐 `role=dialog` 名称兜底、Tab focus trap、背景兄弟节点与嵌套栈 `inert`、body 滚动锁、Esc 关最上层与精确焦点归还。Toast 增加 `aria-atomic`、重复文本重播与防遮 Dock 位置。`prefers-reduced-motion` 归零时长、按压缩放和骨架动画并消除 JS smooth 滚动。

### Breaking 变更与迁移注意

1. **`--ink-primary` 语义改变**：由靛蓝主色别名变为**实色 `--ink-accent`** 别名（默认浅黄 `#F8C91C`）。直接拿 `var(--ink-primary)` 当文字色会对比不足；文字/图标请改用 `var(--ink-primary-ink)` 或 `var(--ink-accent-text)`，浅底按钮用 `accent-soft + accent-text`。实色按钮 `.ink-btn--solid` 的 `on-accent` 在 4 个临界色（粉、玫瑰金、祖母绿、薰衣草紫）上限为 4.02–4.35，仅用于 ≥14px w600 CTA 文案或大号色卡/图形，普通小字用 `.ink-btn--primary`。
2. **`--ink-cap-bg` 与 `.ink-sheet` 背景来源改变**：键值胶囊底由 `var(--ink-canvas)` 改为 `var(--ink-fill)`；弹层面板底由 `var(--ink-canvas)` 改为 `var(--ink-surface)`，外购样式若覆写了 `--ink-canvas` 不再影响这两处。若依赖旧的「卡片灰 `#EEF0F4`、日间卡片零阴影」外观需显式覆写。
3. **Dock 尺寸与选中视觉改变**：`--ink-dock-h` 语义由固定外高 48px 改为悬浮外壳 **min-height 56px**；外壳宽度改为视口宽减 32（max 480px）；选中前景由纯黑/纯白改为 `accent-text`，标签从隐藏改为常显，滑块由白块改为 `accent-soft`。旧 `--ink-dock-cell-w` 计算不再用于定位。局部预览若要固定悬浮请加 `.ink-dock--float`；动态类切换后建议调用 `inkline.dock.refresh(dock)`。
4. **实体与 Rail 的 pill 由隐藏变为可见滑动指示器**：自定义 CSS 若存在 `.ink-dock-pill { display: none }` 或每格静态 `::after` 下划线/静态选中底，请删除，避免与新单 pill 双底叠加。Rail 不再按 media query 自动切换，请显式管理 `.ink-dock--rail` 并给主内容预留 `--ink-rail-w` 左内边距。
5. **宽屏字阶与桌面按钮高度不再固定**：删除 ≥840px 字阶上浮与 38px 桌面按钮高；外部依赖旧断点字号的像素对齐需改为使用 `--ink-font-scale` 或布局断点。

## 1.0.1 - 2026-12-28

- 移除仓库内 `assets/` 预览截图，README 去掉图片预览区（避免静态托管 / 移动端浏览器图片与样式加载异常）。
- `index.html` 改为自包含单文件：内联 `tokens/inkline.tokens.css`、`css/inkline.css`、`js/inkline.js`，浏览器直接打开或任意静态托管即可正常显示，不再依赖外部资源请求；`tokens/`、`css/`、`js/` 仍保留供复用。

## 1.0.0 - 2026-12-28

首个独立版本：把移动端产品中沉淀的视觉规范整理为可复用设计系统。

- **令牌**：`tokens/inkline.tokens.css` —— 字体族、11 个字阶角色、4 档字重、间距、圆角、控件高度、动效、阴影、层级、焦点环、语义色，日间 / 夜间成对定义，≥840px 字阶自动上浮。
- **组件**：`css/inkline.css` —— 卡片、指标卡、键值胶囊、纯标签胶囊、状态胶囊、徽标、按钮、输入框、分段控件、列表、磁贴、弹层 / 底部抽屉、Toast、骨架。
- **导航**：悬浮导航栏（胶囊 Dock + 滑块）、实体导航栏（通栏 + 短下划线）、侧边导航栏（左侧 Rail）。
- **运行时**：`js/inkline.js` —— 主题切换与持久化、导航模式切换、Dock 选中与键盘操作、弹层开关与焦点恢复、Toast。
- **文档**：`docs/typography.md`、`docs/theme.md`、`docs/components.md`、`docs/navigation.md`。
- **演示**：`index.html` —— 概览 / 字阶 / 组件 / 导航四页交互式规范页。
