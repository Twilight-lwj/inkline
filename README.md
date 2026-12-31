# inkline · 墨线设计系统

一套**零依赖、纯 CSS + 原生 JS** 的移动优先 UI 设计规范。2.0 融合记账视觉语言与 inkline 滑块基因：全部令牌以 `--ink-*` 命名，可直接嵌入网页、静态页或 WebView，断网离线同样可用。

- **灰底白卡双主题**：日间画布 `#F5F6F7` → 白卡 `#FFFFFF` → 卡内软面 `#F3F4F5`；夜间 `#000` → `#242424` → `#2E2E2E` 正向提亮；逐组件重映射避免白融一片。
- **27+1 主题色块**：27 个记账主题色 + 第 28 兼容色墨线靛蓝 `#3F49AD`，默认原靛蓝（墨线靛蓝）`#3F49AD`（蜜金 `#F8C91C` 保留在 27 色卡中可切换）；色块用 `--ink-accent`，文字用四底 ≥4.5 的 `--ink-accent-text`，实色前景按白/深 WCAG 对比取高者；支持任意自定义 HEX 与 localStorage。
- **4 套收支色板 × 方向翻转**：`soft / vivid / report / ink` × 默认红收绿支 / 可切红支绿收；`--ink-income/expense(-soft/-text)` 纯 CSS 交换，涨跌色 `.is-pos/.is-neg` 解耦不翻转。
- **记账字阶与真实显示缩放（2.1.0）**：记账系统字体栈 + 金额 `tabular-nums`，**12 个兼容字阶类 + 9 个新增语义角色类**（根页头 23/600/1.3、带返回页头 18/600/1.3、区块与弹层标题 16/600/1.25、列表标题 14/500/1.3、正文 14/400/1.25、大正文 15/400/1.28、辅助 12/400、元信息 11/400、角标 10/400；金额 34/24/20/16 w600）；行高全部改为**无单位倍数**、字距统一 `0`、常规标题与金额不再默认 w700；根字号解耦为 `html { font-size: 100% }`（1rem 恢复浏览器默认 16px，不随 font-scale 漂移）；移除 ≥840px 字阶自动上浮，`fontScaleProvider` 8 档 `-3…4`（0.80–1.32）+ 自定义 0.7–1.5 互斥规则、`UIScaleService` Web 设备补偿，绝不使用 `noScaling`。
- **三档按钮与场景规范（2.1.0）**：尺寸（`--lg` / 默认中 / `--sm`）与颜色（`--solid` / `--primary` / 默认描边 / `--ghost` / `--danger`）**完全正交**——大按钮基准 ≥48px（`max(48px, 48×ui-scale)`，不会被设备补偿压回 44）、13/600、r14、min-width 120；中按钮最小高 44、13/500、r14（单独 `--solid` 同为中档 13/500，不再硬写 14px w600）；小按钮 **34 视觉壳 + 居中伪元素 ≥44×44 点击热区**、12/500、r10，配 `.ink-btn-group`（横 8 / 纵 10 间距）防热区重叠；附大按钮 6 场景、小按钮 7 场景、五问决策树与弹窗左取消右确认规则。
- **三形态单滑块导航**：悬浮 56 高 r28 外壳 + 44 高 r22 `accent-soft` 滑块、实体 18×3 单下划线横移、Rail 单滑块纵向位移（位置几何提取自用记账 `LedgerSideNav`：84 栏宽 / 68×64 槽 / r16 / 项距 6 / 顶 12 底 16，支持首键顶部自动对齐页面标题顶部）；常显标签、roving tabindex、可选 `data-dock-action="center"`「记一笔」命令按钮。
- **材质与无障碍**：白天轻环境影、`shadow-dock/sheet/thumb`、带 `@supports` 实色回退的毛玻璃、夜间不反色的纸张小票（4+4 虚线 + 6px/12px 无残齿撕边）；弱字 ≥4.5、热区 ≥44、`:focus-visible` 内缩防裁、弹层 focus trap + 背景 inert、Toast `aria-live`、完整 reduced-motion 降级。
- **自包含演示页**：`index.html` 内联 tokens / CSS / JS，无外部 CSS/JS 请求，`file://` 直接打开即用。

## 快速开始

引入三个文件即可：

```html
<link rel="stylesheet" href="tokens/inkline.tokens.css">
<link rel="stylesheet" href="css/inkline.css">
<script src="js/inkline.js"></script>
```

### 基础组件与主导航

```html
<div class="ink-card">
  <h3 class="ink-title-card">账户概览</h3>
  <span class="ink-amount ink-amount--lg"><small>¥</small>12,480.00</span>
  <span class="ink-cap"><span class="ink-cap__k">现价</span><span class="ink-cap__v">12.48</span></span>
  <!-- 中按钮（默认尺寸档）：13/500、最小高 44；--solid / --primary 只改颜色 -->
  <div class="ink-btn-group">
    <button class="ink-btn ink-btn--primary" type="button">浅底主按钮</button>
    <button class="ink-btn ink-btn--solid" type="button">中档实色 13/500</button>
    <button class="ink-btn ink-btn--sm" type="button">小按钮 · 44 热区</button>
  </div>
  <!-- 大按钮（独占主提交）：基准 ≥48px（max(48px, 48×ui-scale)，不被设备补偿压回 44）、13/600；通栏加 ink-btn--block -->
  <button class="ink-btn ink-btn--lg ink-btn--solid ink-btn--block" type="button" style="margin-top:12px">保存账单</button>
</div>

<!-- 悬浮导航栏（默认）：常显 label 与项数一致；JS 会自动测量定位 pill -->
<nav class="ink-dock" role="tablist" aria-label="主导航" data-sel="home">
  <span class="ink-dock-pill" aria-hidden="true"></span>
  <button class="ink-dock-item" type="button" role="tab" aria-selected="true" data-key="home">
    <svg aria-hidden="true"><!-- 图标 --></svg>
    <span class="ink-dock-label">首页</span>
  </button>
  <button class="ink-dock-item" type="button" role="tab" aria-selected="false" data-key="mine">
    <svg aria-hidden="true"><!-- 图标 --></svg>
    <span class="ink-dock-label">我的</span>
  </button>
</nav>
```

### 主题色、收支与缩放

```js
inkline.theme.set('dark');             // 'light' | 'dark' | 'system'
inkline.nav.set('solid');              // 'float' | 'solid'（Rail 用显式 .ink-dock--rail 类）
inkline.accent.set('deepBlue');        // 预设 key、0..27 序号或 '#RRGGBB'
inkline.accent.set('#1565C0');         // 任意合法 HEX，返回规范化 '#1565C0'；非法返回 null
inkline.income.set({ palette: 'soft', incomeIsRed: false }); // 红支绿收
inkline.income.setPalette('vivid');
inkline.income.setRedIncome(true);
inkline.scale.setLevel(-3);            // 极小 0.80，自动 custom=1
inkline.scale.setCustom(1.37);         // 自定义，自动 level=0
inkline.scale.reset();                 // 100%（level=0, custom=1）
inkline.sheet.open('mySheet');
inkline.toast('已保存');
```

声明式点击属性同样开箱即用：

- 主题 / 导航：`data-theme-toggle`、`data-nav-set="float|solid"`
- 色卡：`data-accent-set="honey|deepBlue|#1565C0"`
- 收支：`data-income-palette-set="soft|vivid|report|ink"`（或 `button[data-income-palette]`）、`data-income-scheme-set="income-red|expense-red"`、`data-income-scheme-toggle`、`data-income-red="true|false"`
- 缩放：`data-font-level-set="-3..4"`（兼容 `data-scale-level`）、`data-font-level-step`、`data-scale-reset`；range 加 `.ink-range[data-scale-range]`

直接打开 `index.html` 可查看交互演示：顶部二级入口直达 **主题色卡 / 收支与材质 / 缩放无障碍 / 纸张小票 / 三种滑块**；主导航第 3 槽默认演示中心「记一笔」快捷动作（去掉 `data-dock-action="center"` 即恢复普通 tab），导航页可一键强制主 Dock 进入 Rail 预览。

## JS API 一览

| 命名空间 / 方法 | 说明与返回值 |
| --- | --- |
| `inkline.init()` | 初始化运行时（幂等；脚本在底部自动初始化） |
| `inkline.theme.get/set/apply/toggle` | 日间 / 夜间 / system 主题；`apply(mode, silent)` 可静默 |
| `inkline.nav.get/set/apply` | `float` / `solid`；记忆键 `inkline_nav_v1`；`float` 移除 `body[data-nav]` |
| `inkline.accent.list()` / `.presets` | 返回 28 项预设数组 `{ key, label, hex }`（`list()` 返回副本） |
| `inkline.accent.get()` / `getKey()` | 当前大写 `#RRGGBB`；预设 key（自定义色时 `null`） |
| `inkline.accent.set(value)` | 支持预设 key、0–27 序号、3/6 位 HEX；成功写 7 个内联派生变量、LS 键 `inkline_accent_v2` 与 `data-accent` 并返回 hex，派发 `inkline:accent`；非法返回 `null` 不改色 |
| `inkline.accent.reset()` / `compute(hex)` | 恢复墨线靛蓝 `#3F49AD` / 纯函数预计算派生令牌（不写入页面） |
| `inkline.income.get()` | `{ palette, incomeIsRed, scheme }` |
| `inkline.income.set(opts)` | `{ palette, incomeIsRed }` 或 `{ scheme: 'income-red' \| 'expense-red' }` 部分更新；写两个 `data-income-*` 属性与 LS，派发 `inkline:income` |
| `inkline.income.setPalette` / `setRedIncome` / `setScheme` | 便捷方法（分别切色板、布尔红收、scheme 字符串） |
| `inkline.scale.get()` | `{ level, custom, userScale, fontScale, uiComp, uiScale }` |
| `inkline.scale.setLevel(n)` | level clamp `-3..4`，custom 归 1，持久化并派发 `inkline:scale` |
| `inkline.scale.setCustom(v)` | clamp `0.7..1.5`；`|v−1|>0.01` 时 level 归 0；`1` 或 `null` 回当前档位 |
| `inkline.scale.reset()` / `refresh()` | 重置为 100% / resize 后重算设备补偿 |
| `inkline.selectDock(dock, item)` | 选中普通 tab，更新 aria/roving tabindex/`--dock-idx`/`data-sel` 并重测 pill，派发 `inkline:select` |
| `inkline.initDocks(scope)` | 初始化或补扫新增的 `.ink-dock`（已绑定自动跳过） |
| `inkline.dock.refresh(dock?)` | 手动重测指定或全部可见 Dock 滑块（切换 Rail/solid 类后调用） |
| `inkline.dock.alignRail(dock?, title?)` | 开启并立即对齐 Rail 首键顶部到页面标题顶部（`title` 支持元素/选择器；fixed 主 Rail 默认自动对齐，`data-rail-align` / `data-rail-title` 可控） |
| `inkline.dock.resetRailAlign(dock?)` | 关闭该 Rail 的手动强制对齐并恢复业务原 inline `--ink-rail-pad-top`（默认 12px） |
| `inkline.sheet.open(idOrEl)` / `close(idOrEl?)` | 打开/关闭无障碍弹层（`close()` 不传参时关最上层） |
| `inkline.toast(message, ms?)` | 复用或创建 `#inkToast` 轻提示 |
| `inkline.paper.refresh()` | 立即重算所有 `.ink-paper--tear` 撕边 |

### 事件

| 事件名（均派发在 `document`） | `detail` |
| --- | --- |
| `inkline:theme` | `{ mode, effective }` |
| `inkline:navmode` | `{ mode }` |
| `inkline:accent` | `{ hex, key }` |
| `inkline:income` | `{ palette, incomeIsRed, scheme }` |
| `inkline:scale` | `{ level, custom, userScale, fontScale, uiComp, uiScale }` |
| `inkline:select` | `{ key, index, item }` |
| `inkline:dock-action` | `{ action, key, item }`（中心动作项触发，不移动选中） |

所有 localStorage 读写都包在 `try/catch` 中；存储不可用时组件照常当次运行。

## 仓库结构

```
inkline/
├── index.html                 自包含交互演示页（内联令牌 / 组件 CSS / 运行时 + demo 样式与脚本）
├── tokens/
│   └── inkline.tokens.css     设计令牌：灰底白卡、字体/缩放、圆角、accent、收支、玻璃、纸张、阴影
├── css/
│   └── inkline.css            组件样式：字阶、卡片、按钮、胶囊、输入、分段、弹层、Toast、三形态导航、新控件与材质
├── js/
│   └── inkline.js             运行时：主题、27+1 accent、收支翻转、缩放、单滑块 Dock、无障碍弹层、Toast、撕边
├── scripts/
│   └── sync_index.py          标准库幂等同步脚本：把三份外部文件写入 index.html 的内联标记段（--check 只校验）
├── tests/
│   └── test_runtime.py        Python Playwright 运行时回归测试（令牌/弹层栈/Dock/主题/缩放/纸张/单文件一致性）
├── docs/
│   ├── typography.md          字体栈、记账字阶（标题/正文/列表/金额速查）、字重分工、8 档/自定义缩放与 ui-scale
│   ├── theme.md               灰底白卡、27+1 主题色、收支色板、阴影/玻璃/纸张
│   ├── components.md          按钮三档×颜色正交矩阵与场景规范、卡片/输入/弹层无障碍与材质规格
│   └── navigation.md          悬浮 / 实体 / Rail 单滑块规格、几何公式、中心动作与键盘
├── CHANGELOG.md
└── LICENSE
```

### 修改内联三件套后务必同步

`index.html` 的第一个 `<style>` 用标记 `/* ===== tokens/inkline.tokens.css（内联，确保单文件离线/静态托管可直接打开） ===== */` 与 `/* ===== css/inkline.css ===== */` 分段，内联 `<script>` 用 `/* ===== js/inkline.js（内联） ===== */` 标记。修改 `tokens/`、`css/`、`js/` 后运行：

```bash
python3 scripts/sync_index.py          # 幂等写回 index.html
python3 scripts/sync_index.py --check  # CI/提交前校验内联与外部一致
```

脚本只用 Python 标准库，重复运行 `git diff` 完全稳定；比较时统一 `.strip()` 忽略首尾空白，写入的正文与外部文件一致。页面其余 demo `<style>` 与第二个 `<script>` 不受脚本触碰。

### 运行时回归测试（2.1.1 起）

```bash
python3 tests/test_runtime.py   # 需 pip install playwright；可用 CHROMIUM_PATH 指定本机浏览器
```

## 令牌速查

- 圆角：`xs 6 / sm 10 / md 14 / lg 20 / xl 24 / 2xl 28 / full 999`
- 间距：`4 / 6 / 8 / 12 / 16 / 20 / 24 / 32`；语义 gutter `--ink-page-gutter: 16px`、`--ink-card-gap: 12px`、`--ink-card-pad: 16px`
- 字阶（scale=1，格式 `字号/行高倍数`，字距均 0）：`display-xl 34/1.25`、`metric-lg 24/1.25`、`metric 20/1.25`、`display-l 18/1.25`、`title-page 18/1.3`、`title-section 16/1.25`、`num 16/1.25`、`body-lg 15/1.28`、`body 14/1.25`、`control 13/1.25`、`caption 12/1.25`、`micro 11/1.25`（w400）；新增 `title-root 23/1.3`、`title-lg 18/1.3`、`title-card 16/1.25`、`title-md 15/1.25`、`list-title 14/1.3`、`input 14/1.25`、`dialog-body 14/1.6`、`tag 10/1.2`；按钮文字 `btn-lg 13/1.25(w600)`、`btn-md 13/1.25(w500)`、`btn-sm 12/1.25(w500)`；根字号 `html { font-size: 100% }`（标准 16px，不随 font-scale 变化）
- 按钮三档（uiComp=1，scale=1）：大 `--lg` `min-height: max(48px, var(--ink-h-xl))`（基准 ≥48px，`max(48px, 48×ui-scale)` 不被设备补偿压回 44） / min-w 120 / pad `10px 20px` / r14 / 图标 18 / gap 8；中默认 `min-height: max(44px, 44×ui-scale)` / pad `8px 16px` / r14 / 图标 16 / gap 6；小 `--sm` 视觉壳高 34、min-w 36、pad `6px 10px`、r10、图标 14、gap 4，伪元素热区 ≥44×44
- 热区：`--ink-hit: 44px`（固定下限，不乘 ui-scale 缩小；小按钮通过伪元素满足，真实视觉壳保持紧凑）
- 层级：`--ink-z-sticky 20` · `--ink-z-fab 40` · `--ink-z-dock 45` · `--ink-z-overlay 70` · `--ink-z-toast 90`
- 动效：`--ink-mo-press 120ms` · `color 180ms` · `icon 200ms` · `tab 220ms` · `sheet 240ms` · `reveal 220ms` · `shimmer 700ms`

## 设计文档与许可

- [docs/theme.md](docs/theme.md) · [docs/typography.md](docs/typography.md) · [docs/components.md](docs/components.md) · [docs/navigation.md](docs/navigation.md)
- 完整变更与 Breaking 迁移说明见 [CHANGELOG.md](CHANGELOG.md)。

MIT © 2026 inkline contributors
