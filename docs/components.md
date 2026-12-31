# 组件规格

全部组件基于 `--ink-*` 令牌，默认日间为「灰底白卡」（画布 `#F5F6F7` → 白卡 `#FFFFFF` → 卡内软面 `#F3F4F5`），夜间正向提亮为 `#000000` → `#242424` → `#2E2E2E`。圆角收敛阶梯：`6 / 10 / 14 / 20 / 24 / 28 / 999px`（`--ink-r-xs` … `--ink-r-full`）。

## 1. 卡片 `.ink-card` 与指标卡 `.ink-kpi`

| 属性 | 卡片规格 |
| --- | --- |
| 背景 / 圆角 | `var(--ink-surface)`（日 `#FFF` / 夜 `#242424`） / `--ink-r-lg`（**20px**） |
| 内边距 / 阴影 | `var(--ink-card-pad)`（16px 四周） / `--ink-shadow-card`（日轻环境影、夜柔和深影） |
| 变体 | `.ink-card--flat` 零影；`.ink-card--pad-sm` 12px；`.ink-card--list` 无内边距且 `overflow: hidden` 承载列表 |
| 间距别名 | `--ink-page-gutter: 16px`、`--ink-card-gap: 12px`、`--ink-card-pad: 16px` |

`.ink-card-head` 左右分布（gap 8px），大字号模式 `data-font-density="large"` 下自动 `flex-wrap: wrap`；`.ink-card-title` 建议配 `.ink-title-card` 或 `.ink-title-section`（16px×scale / 1.25 / w600）。

`.ink-kpi`：白/暗卡面、r20、padding `var(--ink-s-3)`（12px）、`--ink-shadow-card`；嵌在白卡内时用 `.ink-kpi--inset` 改 `--ink-fill` 软面且零影。标签 `caption`（12×scale / 1.25）w600（`.is-tip` 用 `<button>` 元素时给足热区）；数值 `.ink-kpi__val` 为 `metric-lg`（**24×scale / 1.25 / w600 / tabular-nums / 字距 0**），内部单位 `<small>` 为 **0.6em / w400 / ls 0**；副值 `caption` w600 次文字色；宽卡 `.ink-kpi--wide` 跨两列、上下 padding 8px。`.ink-kpi-grid` 间距 `var(--ink-card-gap)`，移动 2 列、≥720px 4 列。

## 2. 按钮 `.ink-btn` 与热区

### 2.1 唯一契约：尺寸轴与颜色/填充轴完全正交

按钮的「大小」（高度、最小宽、padding、圆角、图标、gap、字号、行高、字重）**只由尺寸修饰类决定**；颜色修饰类**只改 `background / border-color / color`**（以及 hover/active 背景与描边），**绝不修改字号、字重、行高、高度、内边距或圆角**。

- **尺寸轴（最多写一个）**：
  - 中档（默认）：不写尺寸类，即 `class="ink-btn ..."`。
  - 大档：`ink-btn--lg`。
  - 小档：`ink-btn--sm`。
- **颜色/填充轴（最多写一个；不写即默认描边次按钮）**：
  - `.ink-btn--solid`：实色 `--ink-accent` 底 + `--ink-on-accent` 字（**历史命名里 `--solid` 才是实色填充**）。
  - `.ink-btn--primary`：软色 `--ink-accent-soft` 底 + `--ink-accent-text` 字（历史命名为 `--primary`，保留不改名以免破坏外部调用）。
  - `.ink-btn--ghost`：透明底 + `--ink-accent-text` 字（不再覆写左右 10px padding，跟随尺寸档水平 padding）。
  - `.ink-btn--danger`：`--ink-danger-soft` 底 + `--ink-danger-ink` 字（危险软色；本系统**不新增大号实色红 `danger-solid`**）。
- **宽度与独立形态**：
  - `.ink-btn--block`：`width: 100%; min-width: 0`，与三档自由组合（尤其大按钮通栏主 CTA）。
  - `.ink-btn--icon`：**独立的纯图标形态**，固定 44×44，可单独使用或叠加 `.ink-btn`；**不要再与 `--lg` / `--sm` 组合**。
- **组合冲突的确定性处理**：业务代码不应同时写 `--lg` 和 `--sm`；若意外同时写，CSS 中 `.ink-btn--sm` 声明在 `.ink-btn--lg` 之后，所有共有几何与文字属性确定性解析为 **`--sm`**（34 视觉壳 / 12/500 / h10 v6 / r10 / 图标 14）。`.ink-btn--solid` 上没有任何 `font-size` / `font-weight` / `min-height` / `padding` 覆写。

#### 尺寸 × 颜色正交矩阵（每个格子都合法，文字规格只看行）

| 尺寸 \ 填充 | 默认描边（无颜色类） | `--solid` 实色 | `--primary` 软色 | `--ghost` 文字 | `--danger` 危险软色 |
| --- | --- | --- | --- | --- | --- |
| **大 `--lg`**（48 高、13/600） | `.ink-btn ink-btn--lg` | `.ink-btn ink-btn--lg ink-btn--solid`（**页面主 CTA 标准组合**） | `.ink-btn ink-btn--lg ink-btn--primary` | `.ink-btn ink-btn--lg ink-btn--ghost` | `.ink-btn ink-btn--lg ink-btn--danger`（几何合法，但**不可逆删除不走大按钮**，见 2.5） |
| **中（默认）**（44 高、13/500） | `.ink-btn` | `.ink-btn ink-btn--solid`（**13/500 / 44 实色**，不是 14/600） | `.ink-btn ink-btn--primary` | `.ink-btn ink-btn--ghost` | `.ink-btn ink-btn--danger`（**弹窗危险确认标准档**） |
| **小 `--sm`**（视觉壳 34、12/500，热区 ≥44） | `.ink-btn ink-btn--sm` | `.ink-btn ink-btn--sm ink-btn--solid`（紧凑强调动作） | `.ink-btn ink-btn--sm ink-btn--primary` | `.ink-btn ink-btn--sm ink-btn--ghost` | `.ink-btn ink-btn--sm ink-btn--danger`（仅限可逆或仅打开二次确认的低频轻入口；**禁止直接执行不可逆删除**） |

> **`--solid` 字重的唯一裁决**：继承尺寸档字重——中档实色 **w500**、配 `--lg` 时 **w600**、配 `--sm` 时 **w500**。蓝本 `BeeDialog` 的实色 FilledButton action 就是 **13 w500**（`dialogs.dart:43-52`），`labelLarge` 的 13 w600 由大档 `--lg` 承载。若让颜色类自带字重，同排中按钮会出现「实色 13/600 比软色 13/500 更宽更高」的隐性几何不齐。2.1.0 起单独 `.ink-btn--solid` 从旧版 `14px × scale / w600` 改为 **`13×scale / w500`**（Breaking Visual，见 CHANGELOG）。

### 2.2 三档精确几何表（Light / Dark 同几何）

下表 `scale = --ink-font-scale`（0.70–1.50），`ui-scale = --ink-ui-scale`（`font-scale × uiComp`；`data-ui-comp="off"` 或宽屏 ≥840 时 `uiComp = 1`）。

| 几何 / 排版属性 | 大 `.ink-btn--lg` | 中 `.ink-btn`（默认，无尺寸类） | 小 `.ink-btn--sm` | 补充：纯图标 `.ink-btn--icon` |
| --- | --- | --- | --- | --- |
| CSS `min-height` | `max(48px, var(--ink-h-xl))` = 基准 ≥48px（`max(48px, 48×ui-scale)`，不会被设备补偿压回 44） | `max(var(--ink-hit), var(--ink-h-lg))` = `max(44px, 44px × ui-scale)` | **固定基准 `34px`**（`min-height: 34px`，文字放大可自然撑高） | `44px`（真实盒固定 44） |
| `height` / `box-sizing` | `height: auto` / `border-box` | `height: auto` / `border-box` | `height: auto` / `border-box` | `height: 44px` / `border-box` |
| `min-width` / `max-width` | 非 block：`120px` / `100%`；配 `--block` 时 `min-width: 0` | `0` / `100%` | **`36px`** / `100%` | `width = min-width = max-width = 44px` |
| `padding`（上/右/下/左） | **`10px 20px`**（h20） | **`8px 16px`**（h16） | **`6px 10px`**（h10 v6） | `0` |
| 圆角 `border-radius` | `--ink-r-md` = **14px** | `--ink-r-md` = **14px** | `--ink-r-sm` = **10px** | `--ink-r-full` = `999px` |
| 图标 `svg` | **18×18px**（`flex:none; display:block`） | **16×16px** | **14×14px** | **20×20px** |
| 图标—文字 `gap` | **8px** | **6px** | **4px** | `0` |
| `font-size` / `line-height` | `--ink-fs-btn-lg`（13×scale）/ `--ink-lh-btn-lg`（**1.25**，1.0x 行盒 16.25px） | `--ink-fs-btn-md`（13×scale）/ `--ink-lh-btn-md`（**1.25**，1.0x 16.25px） | `--ink-fs-btn-sm`（12×scale）/ `--ink-lh-btn-sm`（**1.25**，1.0x 15px） | 不放文字 |
| 字重 / 字距 / 字体 | `--ink-fw-semibold`（**600**）/ `0` / `--ink-font-interface` | `--ink-fw-medium`（**500**）/ `0` / `--ink-font-interface` | `--ink-fw-medium`（**500**）/ `0` / `--ink-font-interface` | — |
| 边框 / 换行 | 统一 `1px solid`（solid/ghost/danger 为透明边），同盒模型；`white-space: normal; text-align: center; overflow-wrap: anywhere`（1.0x 短文案不折行，1.5× 长文案内部折行撑高不撑破容器） | 同左 | 同左；设计约束 **1.0x 正常文案 ≤4 个汉字** | — |
| **有效点击热区** | 即真实盒（1.0x 任意 `uiComp` 下均 **≥120×48**，`--block` 时宽 100%） | 即真实盒（1.0x **≥44 高**） | **居中 `::before` 扩到 `max(真实盒, 44×44)`**，不撑开布局占位 | 即真实盒 **44×44** |

**缩放三档实测基准（`uiComp = 1`）**：

| `font-scale` | 大 `--lg`（高 / 字号 / 行盒 / 字重） | 中默认（高 / 字号 / 行盒 / 字重） | 小 `--sm`（视觉壳高 / 字号 / 行盒 / 字重 / 有效热区高） |
| --- | --- | --- | --- |
| **0.80** | **48px**（`max(48, 38.4)`）/ 10.4px / 13px / 600 | **44px**（`max(44, 35.2)`）/ 10.4px / 13px / 500 | **34px** / 9.6px / 12px / 500 / **44px**（小字 9.6px 低于 10px 舒适线，关键动作升中） |
| **1.00** | **48px** / 13px / 16.25px / 600 | **44px** / 13px / 16.25px / 500 | **34px** / 12px / 15px / 500 / **44px**（阶梯 48 / 44 / 34） |
| **1.32** | **63.36px** / 17.16px / 21.45px / 600 | **58.08px** / 17.16px / 21.45px / 500 | **34px**（行盒 19.8+12+2=33.8 未超 34）/ 15.84px / 19.8px / 500 / **44px** |
| **1.50** | **72px** / 19.5px / 24.375px / 600 | **66px** / 19.5px / 24.375px / 500 | **36.5px**（文字自然撑高）/ 18px / 22.5px / 500 / **44px** |

> 窄屏 `uiComp` 为 0.85–1.15 时，大按钮取基准 ≥48px（`max(48px, 48×ui-scale)`，不会被设备补偿压回 44），中按钮取 `max(44px, 44px × ui-scale)`：例如 390px、dpr=1 模拟器 `uiComp=0.85` 时，大按钮 1.0x 为 `max(48, 40.8) = 48px`（dpr=2.75 时也不会掉到 44.4px 失去与中按钮的高度差），中按钮为 `max(44, 37.4) = 44px`，大按钮仍稳定高出 4px。小档 34 视觉壳不乘 `ui-scale` 正是为了防止窄屏 0.8× 时缩水成 23px。

### 2.3 小按钮「视觉壳 34 + 伪元素 44 热区」原理与防重叠/防裁切

#### A. 伪元素扩热区算法（`.ink-btn--sm` 内置，无需再加 `.ink-hit-expand`）

```css
.ink-btn.ink-btn--sm::before {
  content: ""; position: absolute; left: 50%; top: 50%;
  width: max(100%, var(--ink-hit)); height: max(100%, var(--ink-hit));
  transform: translate(-50%, -50%); background: transparent; pointer-events: auto; z-index: 0;
}
```

- 伪元素是 `<button>` 自身盒子的子层：**不增加 Tab 停靠、不增加无障碍节点、不占布局空间**，点击落在伪元素区域时 `event.target` 就是 `<button>` 本身（子元素 `pointer-events: none` 保证只派发一次 click）。
- **精确有效热区公式**（伪元素 `100%` 参照 padding box，但按钮自身 border box 也是可点击区，中心与边框盒中心重合）：
  ```text
  W_hit = max(W_button_border_box, 44px)
  H_hit = max(H_button_border_box, 44px)
  ```
  因此小按钮左右是否向外扩，取决于它的真实宽度：单字按钮最小宽 36px（左右各外扩最多 `(44-36)/2 = 4px`）；两字按钮宽 ≥44px 时**横向不再超出视觉边框**，但上下仍从 34px 外扩到 44px（名义上下各外扩 `(44-34)/2 = 5px`）。当文字放大到 1.5× 使壳高达到 36.5px 时，`max(100%, 44px)` 仍保持 44px 热区；若壳被内容撑到 50px，则热区跟随为 50px，不会多出多余区域。
- 点击热区数学验证标准：44×44 CSS px 满足 Apple HIG 44pt 与 WCAG 2.5.5 Target Size (Enhanced, AAA)；WCAG 2.2 AA 最低目标是 2.5.8 的 24×24。inkline 主动采用 **44×44** 自用基线，文档与评审中不要误称为「WCAG AA 强制 44px」。

#### B. 相邻间距精确公式与容器类（横向 ≥8px、纵向 ≥10px）

单个方向的热区外扩量：`e_x = max(0, (44 - W_visual) / 2)`、`e_y = max(0, (44 - H_visual) / 2)`；两相邻目标不重叠的条件是 **净视觉间距 ≥ 两侧外扩量之和**（边界刚好相接、交叠面积为 0 不算重叠）：

- 水平：最小宽 36px 小按钮 `e_x ≤ (44-36)/2 = 4px`，两颗最小宽小按钮并排 `4 + 4 = 8px` ⇒ **`column-gap` 最小 8px**。
- 垂直：34px 高小按钮 `e_y ≤ (44-34)/2 = 5px`，两行换行堆叠 `5 + 5 = 10px` ⇒ **`row-gap` 最小 10px（不是 8px）**。

库内提供配套容器辅助类（不要把通用 `.row` 的 `gap: 8px` 当作可换行小按钮组）：

| 容器类 | CSS 关键属性 | 使用场景 |
| --- | --- | --- |
| `.ink-btn-group` | `display:flex; flex-wrap:wrap; align-items:center; gap:10px 8px` | 可换行的普通按钮/小按钮工具组（`align-items: center` 保证小按钮不被 stretch 拉伸破坏 34 壳） |
| `.ink-dialog-actions`（修饰 `--stack`） | `display:flex; align-items:stretch; gap:8px; margin-top:16px`；直接子 `.ink-btn` `flex:1 1 0; min-width:0`；`--stack` 改纵向 `width:100%` | 弹窗/对话框按钮组（**只放中档**，交叉轴 `stretch` 保证一项两行时两键等高；窄屏堆叠用 `--stack`） |
| `.ink-cta-bar`（修饰 `--pair`） | `padding: 8px 17px calc(12px + env(safe-area-inset-bottom, 0px)); background: var(--ink-surface)`；`--pair` 为 `flex` + `gap:10px` + 子项等分 | 底部固定/吸附行动条 SafeArea 槽位（`--pair` 双中按钮并排，仅单颗通栏主 CTA 才在普通 `.ink-cta-bar` 里用 `--lg --block`） |

#### C. `overflow` 裁切陷阱与 `.ink-hit-target` 边界

伪元素超出的热区必须未被祖先裁掉才能被点中（焦点环外扩同理）：

1. **按钮自身**：`.ink-btn` 已显式 `overflow: visible`，业务 CSS **禁止**给 `.ink-btn` 或 `.ink-btn--sm` 写 `overflow: hidden / clip / scroll / auto`。
2. **卡片与贴边容器**：
   - 普通 `.ink-card`（padding 16）与 `.ink-card--pad-sm`（padding 12）足以容纳上下 5px、左右最多 4px 的热区外扩，**无需改库 CSS**。
   - `.ink-card--list` 是 `padding: 0; overflow: hidden`（为裁列表行圆角），任何 `overflow: hidden` 的卡片头/面板裁切边内放小按钮时，小按钮视觉外沿距该裁切边界四侧至少 **6px**（5px 外扩 + 1px 安全余量）。做法：给内部头部包装加 `padding: 6px 16px`，**不要删掉列表卡片的 `overflow: hidden`**。
3. **横向滚动轨道 `overflow-x: auto` 的隐式裁切（最常见坑）**：CSS 中设 `overflow-x: auto` 时，`overflow-y: visible` 的计算值会变成 `auto`，小按钮上下 5px 热区会被纵向裁掉！唯一两种处理：
   - 给滚动轨道加补偿内衬 `padding-block: 6px; margin-block: -6px`（左右端也留 4–6px 内衬）——`verify_type_buttons.py` 已实测该结构伪元素上外扩 3px 点击可达；或
   - 在横向滚动筛选轨道内直接改用真实盒 ≥44 的**中按钮 `.ink-btn`**（首选降级）。
4. **`overflow: hidden` 弹层面板 / BottomSheet**：底部按钮区需留 ≥6px 容器内边距，不贴圆角裁切边。
5. **与 `.ink-hit-target` / `.ink-hit-expand` 的边界**：
   - `.ink-btn--sm` **自带**扩热区伪元素，业务 HTML **不要再叠 `.ink-hit-expand`**（结果重复且冗余）。
   - `.ink-hit-target`（`min-width:44px; min-height:44px`）是把**真实布局盒**撑到 44×44，会真实占据排版空间、撑大行高/卡片头高度；它适合非按钮类的可点胶囊（如可点 `.ink-cap`）或需要真实 44 盒的控件，**不用于把 34 视觉壳顶成 44**（否则就失去小按钮紧凑视觉的意义）。视觉 34 壳 + 不占布局的 44 热区，只用 `.ink-btn--sm`。
   - `.ink-hit-expand` 是通用的独立伪元素扩热区工具，留给**非 `.ink-btn--sm`** 的紧凑控件（如 24–43px 高的自定义胶囊按钮），使用它时必须同样满足横向 8 / 纵向 10 间距公式与四侧 ≥6px 不裁切内边距。能直接把真实盒做 ≥44 的常规控件优先用中按钮。

### 2.4 什么时候用大、标准（中）、小按钮（场景规则与五问决策）

总原则：**先选尺寸（角色/槽位/风险），再选颜色（主次语义）**，不要先看颜色再挑大小。

#### A. 五问决策树摘要（按顺序回答，命中即停）

1. **Q1 是本页/本引导/本空态唯一推进或提交目标，且独占底部固定提交区或独立通栏行动区（非并排按钮组）？**
   - 是 → 若不是「不可逆删除/覆盖直接执行」，用 **大按钮** `--lg --solid`（通栏加 `--block`）；若是直接不可逆操作 → 转 Q4 风险路径。
2. **Q2 属于弹窗按钮组、底部双按钮栏、普通工具栏、卡片 footer，或只是多个同级动作之一？**
   - 是 → 用 **中按钮**（不写尺寸类 `.ink-btn`，靠 `--primary` / `--solid` / `--ghost` / `--danger` 表达主次）。
3. **Q3 位于拥挤的局部槽位**（卡片标题行右侧、列表行尾、筛选/日期条旁、输入内联后缀、状态条尾部、键盘旁紧凑工具位），**且只是局部次级动作**？
   - 否 → **中按钮**；是 → 候选小按钮，继续 Q4。
4. **Q4 误触代价是否低且可逆？热区能否做到 ≥44×44、相邻热区不重叠（8/10）、不被祖先裁切？文案是否短（1.0x ≤4 汉字）？**
   - 任一不满足 → **中按钮**（不可逆操作进确认弹窗用中按钮；长文案改中按钮或收进菜单/详情）；全部满足 → 候选小按钮，继续 Q5。
5. **Q5 目标缩放（尤其 0.8× 与 1.5×）下实测是否仍清晰可读、不溢出？** 小按钮在 0.8× 字号为 `12×0.8 = 9.6px`（低于 10px 舒适线）。若承载关键保存、支付、恢复或错误后果 → 升 **中按钮**（0.8× 为 10.4px）；普通辅助短标签 → **小按钮 `.ink-btn--sm`**（放 `.ink-btn-group`）。

#### B. 什么时候用「大按钮 `.ink-btn--lg`」——6 个典型场景

> 总前提：大按钮代表「这一屏/这一步希望用户做的唯一一件事」，通常配 `--solid` 形成视觉终点；非实心 `--lg` 仅用于浅色品牌底上次要整宽引导。**一个视口主区域最多 1 个 `--solid` 实色主按钮**。注意：蓝本底部保存与 `BeeButton` 源码本身高 44、文字 13/500；Web 把「底部唯一主提交通栏槽位」升级为 48 / 13·600 是对源码散档的产品级收敛（而新手引导 `welcome_content.dart:184-223` 与恢复页确实有显式 `SizedBox(height: 48, ...)` 源码实证），不是伪称所有源码按钮原本就是 48。

| # | 大按钮场景 | 推荐类与宽度 | 容器 / 摆放配方与边界条件 | 蓝本依据与「为什么不用小按钮」 |
| --- | --- | --- | --- | --- |
| **L1** | **表单页底部固定唯一主提交**：记一笔保存、编辑分类/账户/周期规则保存、转账确认 | `ink-btn ink-btn--lg ink-btn--solid ink-btn--block`（可带 18px 图标） | 放滚动区外 flex footer 或 `position: sticky; bottom: 0` 的 `.ink-cta-bar`（避免与底部 Dock `z-index:45` 重叠：置于 Dock 上方 `bottom: calc(var(--ink-dock-h-actual,56px) + var(--ink-dock-bottom,12px) + env(safe-area-inset-bottom,0px))`，或做成无 Dock 的沉浸式二级编辑页）；若页底是「重置 + 保存」并排双键，**两键都改中档** | 底部 SafeArea + LTRB(17,8,17,12) 通栏槽位（`recurring_editor_scaffold.dart:41-50`、`category_edit_page.dart:223-234`）。保存是表单终点，34 小壳会把最终承诺降级成边角工具 |
| **L2** | **新手引导 / 恢复流程的独立主推进**：欢迎页下一步/完成、选备份后的继续 | 主：`--lg --solid --block`；下方「跳过/取消」：`.ink-btn--ghost`（中档，独立一行居中/通栏，**不横排比大小**） | 引导内容列 `max-width: 420px` 内通栏，主与辅助纵向间距 8–12px；**若同一步是「上一步 + 下一步」并排双键，两键统一中档**，不做一高一矮或双 48 并排 | 新手引导显式 `SizedBox(height: 48, BeeButton)`（`welcome_page.dart:109-139`、`welcome_content.dart:184-223`） |
| **L3** | **登录 / 云同步账号授权主 CTA** | `--lg --solid --block`（`<form>` 内 `type="submit"`） | 表单最后一个全宽控件，前间距 16；密码可见性开关用 44×44 `.ink-btn--icon`；「没有账号 / 注册指南」放下方独立一行 ghost 中按钮，不做两个并排实色大按钮 | 云登录表单 stretch 主按钮 + 下方 quiet 引导（`cloud_configuration.dart:233-271`）；键盘弹出窄视口下大 CTA 减少误点辅助链接 |
| **L4** | **页面级核心宽行动（本页主动能入口）**：导入向导第 0 步整宽「下一步」、主行动卡唯一「记一笔 / 新建账本」通栏入口 | `--lg --solid --block` | 主内容卡内独立行动区，前后留白 ≥16px；若只是卡片内普通次级 inline「记一笔」入口（如字阶展示卡内的普通按钮），**保持中档 `--primary`** 即可，不因名字重要一律放大 | 导入向导 SafeArea stretch 槽位（`import_confirm_controls.dart:156-171`）；整宽 48 高不被周围金额与筛选标签淹没 |
| **L5** | **设置/数据流程中独立执行型主确认（非列表导航入口）**：确认备份后的「继续恢复」、导出预览后的「导出文件」 | `--lg --solid --block` | 独立详情卡底部或底部固定栏；若覆盖现有数据，点后**必须再进预览/确认弹窗**，大按钮不代表跳过风险确认 | 恢复继续 48 槽位（`welcome_content.dart:184-191`）。设置首页「导出/导入备份」**导航入口本身**应优先用整行 `BeeMenuRow` 列表项，不要拿一排大按钮替换菜单列表（`data_management_page.dart:88-123`） |
| **L6** | **BottomSheet / 单动作模态底部唯一推进型全宽确认**：如「应用筛选方案 / 继续」，取消已由顶部 44 关闭钮承担 | `--lg --solid --block`（或软色 `--lg --primary`） | `.ink-sheet` footer 通栏，前间距 12；顶部关闭保持 44×44 `.ink-btn--icon`。**反例**：并排「取消/确认」不得把右键放大成 lg；纯告知「知道了」用中档 `--primary`（可配 `--block`） | `BeeSheet` stretch footer 插槽（`foundations.dart:604-663`） |

#### C. 什么时候用「标准（中）按钮 `.ink-btn`」——最通用的默认档

中按钮不是「不够大也不够小」的剩余档，而是 inkline 覆盖面最广的默认按钮（最小高 44、13/500、r14、h16）：

1. **弹窗/对话框按钮组（第一主场）**：底部「取消 / 确认」两键**统一中档**，用 `.ink-dialog-actions` 等宽等高、gap 8。取消用默认描边 `.ink-btn`（或固定用 `.ink-btn--ghost` 一种风格，不随机混搭），确认用 `.ink-btn--primary`（软色主确认）或 `.ink-btn--solid`（实色但文字仍 13/500）。
2. **底部双按钮 ActionBar**：左「上一步 / 取消」、右「下一步 / 开始导入」，统一中档放 `.ink-cta-bar.ink-cta-bar--pair`（左右等宽、gap 10、stretch 等高），右主用 `--primary` 或 `--solid`。**只有单独通栏主 CTA 才用 `--lg`**。
3. **工具栏常规动作与卡片 footer**：如「导出 / 分享 / 筛选」、卡片底部「查看明细」、表单内「添加一项」。优先默认描边或 `--primary` 软色，不要给普通工具动作滥用 `--solid`。
4. **页头右侧图标旁的「编辑/管理」文字按钮**：若页头已有 44×44 `.ink-btn--icon`（搜索/筛选/更多），旁边文字按钮直接用**中档 `.ink-btn`**，整行视觉高度统一 44，最干净（首选方案，优于刻意混排 34 小按钮与 44 图标按钮）。
5. **筛选页主提交「应用 / 查看结果」**：区别于筛选栏旁的轻量「重置」小按钮，筛选页底部应用动作至少是**中按钮**（独占通栏且无其他主行动时才可用 `--lg`）。
6. **设置/数据列表入口**：导出、备份、恢复、分类管理在设置首页用整行列表项（`.ink-list__row` / `BeeMenuRow` 模式，≥48–53px 行高）承载导航，进入具体流程后再用大/中 CTA。
7. **纯告知单按钮**：如底部弹层「知道了」，用中档 `.ink-btn--primary`（或 `--block`），不需要 `--lg`。

#### D. 什么时候用「小按钮 `.ink-btn--sm`」——7 个典型场景（每条附禁止边界）

> 默认写法 `<button type="button" class="ink-btn ink-btn--sm [颜色类]">…</button>`，放进 `.ink-btn-group`（`gap: 10px 8px`）或满足同等间距与 ≥6px 不裁切内衬的容器；**自带伪元素 44×44 热区，不要再叠 `.ink-hit-expand`**。文字色与按钮 kind 一致，不因小就降低对比度。

| # | 小按钮场景 | 推荐搭配 | 为什么适合 & 容器要点 | 禁止场景 / 防错红线 |
| --- | --- | --- | --- | --- |
| **S1** | **卡片 / 区块标题行右侧次级动作**：「编辑」「查看全部」「管理」；日历标题旁局部「+ 记账」 | 弱动作 `.ink-btn--sm ink-btn--ghost`；弱边界 `.ink-btn--sm`；局部新建可 `--sm --primary`（不与卡内主 CTA 争实色） | 与 16px 卡标题同行时 34 壳不抢层级，44 伪元素热区仍够手指；`.ink-card` 16px 内边距天然容纳外扩。蓝本日历标题有真实 `dense: true` 调用（`calendar_page.dart:129-133`） | **禁止**当卡片唯一主行动；标题行最多 1–2 个小动作，超过 2 个收进 44×44「更多」图标菜单；`data-font-density="large"` 下依赖卡片头换行，不挤压标题 |
| **S2** | **列表行内低频非主操作**：异常条目「重试」「忽略」「同步此条」 | `.ink-btn--sm`（描边）或 `--sm --ghost` | 整行主区域是高频进详情目标，尾端小按钮视觉权重低于行内容 | **禁止嵌套按钮**（`<button class="ink-list__row"><button …>` 非法 HTML、冒泡与焦点双冲突）。外层用 `<li>`/`<div>`，左侧独立 `<a>`/`<button class="row-main">`（min-height≥44），右侧兄弟节点放小按钮，水平净距 ≥8px。禁止每行裸放危险删除 |
| **S3** | **筛选栏 / 日期栏旁局部工具动作**：「重置筛选」「自定义范围」 | `.ink-btn--sm` 或 `--sm --ghost` | 「重置」是轻量局部修正，不与筛选页「应用」主按钮争重量 | 筛选页底部「应用 / 查看结果」**禁止**做成小按钮；横向滚动轨道（`overflow-x:auto`）必须加 `padding-block:6px; margin-block:-6px` 补偿，否则改用中按钮 |
| **S4** | **输入框右侧内联文字辅助动作**：「粘贴」「清空」「填入示例」 | 文字动作 `.ink-btn--sm`；纯图标（眼睛、清除 X）优先 44×44 `.ink-btn--icon`（带 `aria-label`） | 输入主任务是键盘输入，辅助动作紧凑后置，不撑大输入框视觉高度 | 放在输入外壳内时外壳与裁切祖先须 `overflow` 可见且留 ≥5px；小按钮与 `<input>` 文本区之间留 **≥8px** 净距，避免点输入尾部时光标被 44 热区抢走；输入行本身最小高 ≥44px |
| **S5** | **记一笔键盘旁的紧凑辅助工具位**：「收起键盘」「存草稿」「存下一笔」 | 整条工具子行统一 `--sm`（如主紧凑保存 `--sm --solid`，其余 `--sm` 或 `--sm --ghost`），放 `min-height: 44px`、不裁切、`align-items: center` 的子行，横向 gap ≥8px | 键盘数字键面占大量竖向空间，旁边文字工具位需紧凑；12/500 文字源自 `RecordingActions`（`recording_frame.dart:178-221`） | **源码事实澄清**：源码 `RecordingActions` 三个槽本身高 **44**、比例 flex 100:75:160、横向 padding 8，并不矮。若要复刻整条含 `=` 与主保存的键盘动作栏，应按专用组件统一 44 真实高，**不要把 34 的 `--sm` 与 48 的 `--lg` 混在一行**；Web 用 `--sm` 时把源码 6px gap 提到 ≥8px，保存后 busy 防重复提交 |
| **S6** | **状态提示条 / 错误横幅内轻量补救动作**：「同步失败 → 重试」「离线 → 查看详情」 | `--sm --ghost`（低噪音）或 `--sm`；右侧关闭始终 44×44 `.ink-btn--icon` | 提示条主要传递状态文字，按钮是局部补救，不能比告警标题抢视线（`BeeStatus.action` 插槽模式） | 错误原因/恢复条件等关键说明不要塞进按钮；0.8× 下若「重试」是关键恢复路径且 9.6px 难读，升中按钮；若状态行本身可点，内部按钮与整行点击必须互斥（优先只保留明确按钮） |
| **S7** | **空态卡内的次级轻量动作**（页面顶部已有主「记一笔」CTA 时）：「清除筛选」「查看示例」「了解导入」 | `.ink-btn--sm`（或 `--sm --ghost`） | 避免一屏出现两三个「记第一笔」大按钮，次级探索轻量后置 | 若该空态是首屏新用户唯一路径（「暂无账单 / 开始记账」），应升级为 **L2/L6 大按钮主行动**而不是小按钮；同一空态最多 1 个主按钮 |

**小按钮通用四条红线**：
1. 不做表单底部唯一主提交，不做不可逆删除的无确认直接执行键。
2. **不与 `--lg` 或中按钮在同一个按钮组并排**（34 / 44 / 48 高度不齐，焦点与点击预期混乱）。跨层级次级动作移到上一行标题右侧。
3. 不在同质账单列表每一行放大号实色按钮（满屏行动点反而淹没主内容），每行小按钮不超过 1–2 个。
4. 不把危险不可逆操作藏进 34px 红字小按钮直接执行；进确认弹窗后用 44+ 中按钮。

### 2.5 同组、并排顺序、数量上限、弹窗核实结论与危险防误触

1. **同组同档**：
   - 同一按钮组（弹窗底部、底部双键 ActionBar、工具栏一组同级按钮）**尺寸必须同档**，优先中档，只靠填充色区分主次。
   - 任何「并排双键」统一用**中档**（弹窗、底部双键栏、新手引导「上一步/下一步」均如此）；只有**独占通栏/独立行动区的唯一推进 CTA** 才用 `--lg`。
2. **中文 LTR 主次顺序（源码核实结论）**：
   - **弹窗取消在左、确认/主操作在右**：DOM 顺序写 `[取消, 确认]` → 视觉「左取消、右确认」。源码 `BeeDialog` **按调用方 `actions` 列表原顺序渲染、不自动换序**（`dialogs.dart:111-140` 是 `Row` + 每项 `Expanded` + 横向 `SizedBox(width:8)`）；生产代码实证：删除周期账单 `[取消(secondary), 删除(danger)]`（`recurring_editor_actions.dart:579-591`）、云同步预览 `[取消, 应用]`（`sync_preview_dialog.dart:156-175`）。
   - 不要用 `direction: rtl` 或 CSS `order` 倒序（会把图标/文字方向也搞乱或造成不同断点阅读顺序不一致）。
   - **窄屏纵向堆叠 `.ink-dialog-actions--stack`**：DOM 顺序保持 `[取消, 确认]` → 取消在上、确认在最下方（离拇指最近，且与横排从左到右顺序一致），纵向 gap 由 `flex-direction: column` 继承 `8px`。
   - 源码 `BeeDialog` 交叉轴为 `crossAxisAlignment: start`，inkline `.ink-dialog-actions` 有意改为 **`stretch`**：当中文文案换行成两行时两颗按钮保持等高。
3. **数量与视觉重量上限**：
   - **一屏主视区最多 1 个 `--solid` 实色主按钮**（底部固定 CTA 与正文 Hero CTA 不要同屏同时实色大叫）。
   - **一个弹窗底部内联按钮最多 2 个**：源码 `Row` 对任意数量都 `Expanded`（三键在 360px 弹窗长中文下过窄；源码 `transfer_form.dart:149-159` 的「清除/取消/确定」三键原生弹窗，在 Web 应把「清除」移到正文上方作为独立文本/图标动作，底部只留「取消/确定」）。确需 3 个动作用 `.ink-dialog-actions--stack` 纵向等宽中按钮，且高危「清除/删除」不紧贴主保存。
4. **危险操作与不可逆防误触（危险入口与危险执行分离）**：
   - 危险按钮不只靠红色：`.ink-btn--danger` 必须配明确动词文案（「删除账户」「删除账单」「恢复并覆盖」，不要只写含糊的「确定」）和必要的后果说明；取消按钮不用 `--danger` 或红色文字。默认 danger 软色对比实测 Light **4.83:1**、Dark 合成背景后 **4.69:1**，均 ≥4.5。
   - **不可逆删除不用大号实色主提交样式，也不直接放小按钮裸执行**：页面/详情里的「删除账户/分类」入口优先用危险列表行（源码 `category_edit_page.dart:211-221`）或中档 `.ink-btn--danger`（或 44×44 图标入口带 `aria-label`）；**最终不可逆确认放进确认弹窗，用两个中档按钮**：`.ink-dialog-actions` 左 `.ink-btn`「取消」、右 `.ink-btn--danger` 明确动词（与蓝本生产 `secondary 取消 + danger 删除` 一致），不放大成 `--lg` 通栏主 CTA（避免用户当「保存」惯性点下）。
   - **灾难级批量清除 / 无撤销覆盖恢复**：除确认弹窗外再加**输入指定名称/短语校验**或勾选确认后才启用确认键；`role="alertdialog"` + `aria-describedby` 指向后果说明；打开时初始键盘焦点放「取消」，支持 Esc 取消、焦点圈定与关闭后焦点归还。
   - **可逆删除优先撤销而非重弹窗**：有回收站或 Toast 能力时给 ≥5 秒「撤销」（非阻塞），账本/账户级联删除与覆盖恢复始终二次确认。

### 2.6 状态、交互与无障碍规则

| 变体 / 状态 | 背景 / 描边 / 文字与行为 |
| --- | --- |
| 默认次按钮 | `--ink-btn-bg`（白 / 夜白 7%） / 1px `--ink-btn-line` / `--ink-text-primary`；hover（精细指针）`--ink-fill` |
| `.ink-btn--primary` | `accent-soft` / `accent-soft-line` / `accent-text`；hover 边 `accent-text`，active `rgba(var(--ink-accent-rgb),.20)` |
| `.ink-btn--solid` | `accent` / 透明 / `on-accent`；hover `accent-hover`、active `accent-pressed`；**字号/字重完全继承尺寸档**（中 13/500，配 lg 13/600，配 sm 12/500） |
| `.ink-btn--ghost` | 透明 / 透明 / `accent-text`；hover/active `--ink-fill` / `--ink-pressed`；padding 跟随尺寸档（无 10px 左右覆写） |
| `.ink-btn--danger` | `danger-soft` / 透明 / `danger-ink`（与收支色解耦） |
| 禁用态 | `:disabled` / `[aria-disabled="true"]` → `--ink-btn-off-bg` / 透明 / `--ink-btn-off-ink`、`cursor: default`、`transform: none`，**保持原尺寸档字号字重**。原生 `<button disabled>` 由浏览器阻断点击；`[aria-disabled="true"]` 只是 ARIA 状态不会原生拦截 click，业务 handler 第一行必须自行检查 `aria-disabled==='true'` 或 `aria-busy==='true'` 并 return |
| 按压反馈 | `:active` 使用 `--ink-pressed` + `transform: scale(var(--ink-press-scale))`（`.ink-btn` transition 含 color/background/border/transform）；`prefers-reduced-motion` 下 transform 为 `none` |
| 焦点与层级 | 全局 `:focus-visible` 为 `2px solid var(--ink-focus)`、offset `2px`；`.ink-btn:focus-visible` 设 `z-index: 1`，扩热区兄弟相邻时焦点环不被后一个按钮压住；按钮四侧留 ≥6px 不裁切内衬时焦点环完整可见 |
| 文案与加载 | 推荐结构 `<button type="button" class="ink-btn …"><svg aria-hidden="true">…</svg><span class="ink-btn__label">保存账单</span></button>`（`.ink-btn__label` 带 `min-width:0` 便于长文案换行；短纯文本也可直接写文本节点）。可见文字按钮**不要再写 `aria-label` 覆盖可见文案**（避免语音控制「点击保存」匹配不到）；纯图标按钮必须有 `aria-label` 与 `title`。提交中保留原按钮文字（或左 icon 换 spinner）+ `aria-busy="true"` 并防重复触发，尺寸字重不闪跳 |

### 2.7 可直接复制的 HTML 示例与错误示范

```html
<!-- 1) 表单底部唯一主提交：大按钮 --lg --solid --block（48 高、13/600，SafeArea CTA 槽位） -->
<div class="ink-cta-bar" style="position:sticky;bottom:0;border-top:1px solid var(--ink-hairline)">
  <button type="submit" class="ink-btn ink-btn--lg ink-btn--solid ink-btn--block">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12l4 4L19 6"/></svg>
    <span class="ink-btn__label">保存账单</span>
  </button>
</div>

<!-- 2) 卡片标题行右侧小按钮：--sm（34 视觉壳，自带伪元素 44 热区；卡片 16px 内边距不裁切） -->
<section class="ink-card">
  <div class="ink-card-head">
    <h3 class="ink-title-card" style="margin:0">本月餐饮预算</h3>
    <button type="button" class="ink-btn ink-btn--sm ink-btn--ghost">编辑</button>
  </div>
  <p class="ink-caption" style="margin:0">已用 ¥1,240 / ¥2,000</p>
</section>

<!-- 3) 列表行内小按钮：兄弟节点而非嵌套 button，左侧主区 ≥44，间距 ≥8px -->
<li class="scene-row-sim" style="display:flex;align-items:center;gap:8px">
  <button type="button" class="row-main" style="flex:1;min-height:44px;border:0;background:transparent;text-align:left">午餐 · 未同步</button>
  <button type="button" class="ink-btn ink-btn--sm">重试</button>
</li>

<!-- 4) 弹窗双中按钮：取消左、确认右，同档等高（DOM 顺序即视觉顺序，左确认危险操作用明确动词） -->
<div class="ink-dialog-actions" role="group" aria-label="保存确认">
  <button type="button" class="ink-btn">取消</button>
  <button type="button" class="ink-btn ink-btn--primary">保存模板</button>
</div>

<!-- 5) 危险删除二次确认弹窗：仍是两个中按钮，不放大成 lg 主 CTA -->
<div class="ink-dialog-actions" role="group" aria-label="删除账户确认">
  <button type="button" class="ink-btn" autofocus>取消</button>
  <button type="button" class="ink-btn ink-btn--danger">删除账户</button>
</div>

<!-- 错误示范（以下写法不要用于生产）：
  ✗ <button class="ink-btn ink-btn--sm ink-btn--solid ink-btn--block">保存</button>
    表单唯一主提交用了 34 视觉壳小按钮 → 改为 ink-btn--lg ink-btn--solid ink-btn--block。
  ✗ <div class="row"><button class="ink-btn ink-btn--sm">取消</button><button class="ink-btn ink-btn--lg ink-btn--solid">确认</button></div>
    同组并排混放 34 与 48 高度，且普通 .row 换行时 row-gap 只有 8px < 10px → 弹窗并排统一用 .ink-dialog-actions + 两个中按钮。
  ✗ <div style="display:flex;gap:2px"><button class="ink-btn ink-btn--sm">清</button><button class="ink-btn ink-btn--sm">删</button></div>
    2px 间距使两颗小按钮 44 热区重叠互抢点击，且「删」直接裸放 → 用 .ink-btn-group（8/10 间距），危险操作进中按钮确认弹窗。
  ✗ <button class="ink-list__row"><span>午餐</span><button class="ink-btn ink-btn--sm">重试</button></button>
    button 嵌套 button 非法 → 外层用 <li>/<div>，主区按钮与小按钮做兄弟节点。
  ✗ <div style="overflow-x:auto"><button class="ink-btn ink-btn--sm">筛选重置</button></div>
    overflow-x:auto 会让 overflow-y 也变成 auto，裁掉小按钮上下 5px 热区 → 加 padding-block:6px; margin-block:-6px 补偿，或直接用中按钮。
  ✗ <button class="ink-btn ink-btn--sm ink-hit-expand">重试</button>
    .ink-btn--sm 已内置扩热区伪元素，不要再叠 .ink-hit-expand；也不要用 .ink-hit-target 把 34 视觉壳撑成 44。
-->
```

## 3. 输入框 `.ink-input` 与分段控件 `.ink-seg`

- `.ink-input`：圆角 `--ink-r-md`（14px）、背景实色 `--ink-input-bg`（`#F3F4F5` / `#2E2E2E`）、`height: auto; min-height: var(--ink-h-md)`、静止 1px `--ink-border-control`（对底 ≥3.25:1）。内部 `<input>` 字号 `--ink-fs-input`（14×scale）、行高 `--ink-lh-input`（1.25）、w400、ls 0，`min-height: 24px; padding: 7px 0`；placeholder 用 `--ink-text-tertiary` 且 `opacity: 1`（≥5.2:1）。`:focus-within` 边框 `accent-text` + `box-shadow: var(--ink-shadow-focus)`。
- `.ink-seg`：外壳灰轨 `var(--ink-surface-alt)`、r14、**内衬 4px**、gap 2px、`max-width: 100%`。每格 `.ink-seg__btn` `height: auto; min-height: max(44px, var(--ink-h-sm)); padding: 6px 12px`、r10（与外壳 14−4 严格同心）、字号 **13×scale（`--ink-fs-control`）/ 行高 1.25 / 未选 w400**，基准外壳总高 52px，**每格按钮自身实测 ≥44px**。
- 选中态（`aria-pressed="true"` 或 `.is-on`）：背景 `--ink-seg-thumb`（日 `#FFF` / 夜 `#3A3A3C`）+ `--ink-shadow-thumb` + `--ink-text-primary`，**字重 w500**（2.1 起从 w600 调整为 dense 分段语义 500，未选 400 形成清晰区分）。若需主色浅底变体用 `.ink-seg--accent`（`accent-soft` + `accent-text` 无影）。
- 非页签型分段器用 `role="group" aria-label="…"` + 原生 `<button>`，不要误用 `role=tablist`。窄屏超大字可用 `.ink-seg--scroll` 内部横滑（不撑宽 body）。

## 4. 胶囊 `.ink-cap` / `.ink-pill` / `.ink-state` / `.ink-badge`

- 键值胶囊 `.ink-cap`：`min-height: 26px; height: auto; padding: 3px 8px`、圆角 `full`、背景 `--ink-cap-bg = var(--ink-fill)`；键 `micro` 400（11/1.25）、值 `control` w600 tabular（13/1.25）；修饰 `--sm`、`--lg`、`--pos`、`--neg`、`--pri`。若胶囊做成可点 `<button>`，另加 `.ink-hit-target`（真实盒 ≥44×44）或 `.ink-hit-expand`（满足 2.3 间距公式）。
- `.ink-pill`：`min-height: 22px; padding: 3px 8px`、`micro` 11×scale + 显式 `1.25` 行高 + **保留 w600 强调小胶囊**（不受 `.ink-micro` 类改 w400 影响），默认 `surface-alt`；变体 `--primary`、`--success`、`--warning`、`--danger`、`--outline`。
- `.ink-state`：颜色永远与文字+圆点同时出现，`data-state` 支持 `idle / loading / online / warning / offline`（同样 11px / 1.25 / w600）。
- `.ink-badge`：`tag` 字号（**10×scale**）与行高（`--ink-lh-tag` = **1.2**，12px 行盒）、字重保留 `--ink-fw-medium`（500）、`accent-text` + `accent-soft`、圆角 `--ink-r-xs`（6px）、padding `2px 6px`。非数字短文案若嫌 10px 小可去掉 badge 改用 `.ink-pill`。

## 5. 列表 `.ink-list` 与磁贴 `.ink-tile`

- 行 `.ink-list__row`：`min-height: max(44px, var(--ink-h-xl))`、padding `10px 12px`、行间 1px `--ink-hairline`；hover `--ink-fill`、active `--ink-pressed`。主标题加 `.ink-list__title`（2.1 同步 **14×scale / 1.3 / w500 / ls 0**，或直接用新类 `.ink-list-title`），副信息用 `.ink-micro`（11/1.25/w400/tertiary），右侧金额用 `.ink-amount` 或 `.ink-num`（16/600/1.25 tabular，配 `.ink-income` / `.ink-expense` 着收支色）。
- `.ink-card--list .ink-list__row:focus-visible`：`outline-offset: -3px` 内缩焦点环，不被卡片 `overflow: hidden` 裁掉。
- `.ink-tiles` 两列 gap 8px；`.ink-tile` 背景 `surface-alt`、r10、padding `11px 12px 12px`；`dt` caption 三级字色，`dd` `display-l`（**18×scale / 1.25 / w600 / tabular / ls 0**，2.1 起不再 w700），`.ink-tile--wide` 通栏。

## 6. 色卡选择器 `.ink-swatch-grid` / `.ink-swatch`

主题色选择使用 **toggle button group**（不是伪 radio）：

```html
<div class="ink-swatch-grid" role="group" aria-label="主题色卡">
  <button type="button" class="ink-swatch" data-accent-set="inklineIndigo" aria-pressed="true"
          style="--swatch-color:#3F49AD;--swatch-ink:#FFFFFF">
    <span class="ink-swatch__preview" aria-hidden="true">Aa</span>
    <span class="ink-swatch__name">墨线靛蓝</span>
    <span class="ink-swatch__hex">#3F49AD</span>
  </button>
</div>
```

- 网格 `repeat(auto-fill, minmax(96px, 1fr))`、gap 12px、`padding: 6px; margin: -6px; box-sizing: content-box`（给外扩选中环和焦点环留 6px 内缓冲）；≤359px 固定 2 列。
- 每卡 `min-height: 44px`（实际约 100px，宽 ≥84px），背景 `--ink-surface`、r14、padding 8px；`.ink-swatch__preview` 高 **40px**、`inset 0 0 0 1px #00000014` 内描边、背景 `var(--swatch-color)`、文字色 `var(--swatch-ink)`、20px w700 的 `Aa`（色卡字形预览专用样式）。
- 选中态外环统一用当前 `--ink-accent-text`（1px border + `0 0 0 2px` 外环），即使色卡本身是白色或浅沙色也清晰可见。`aria-pressed` 由运行时根据当前规范化 hex 自动同步；自定义 hex 不在 28 预设时所有预设卡均为 `false`。
- 键盘原生 Tab + Enter/Space；`:focus-visible` 2px 外环 offset 3px。不要用 `role="radio"` 却无方向键单选模型。

## 7. 显示缩放控件 `.ink-scale-grid` 与 `.ink-range`

- `.ink-scale-grid`：`repeat(auto-fit, minmax(min(100%, 104px), 1fr))`、gap 8px，避免 8 格硬塞一行导致触控宽度过小。
- `.ink-scale-btn`（常叠在 `.ink-btn` 上）：纵向两行（中文名 + `.ink-scale-pct` 百分比），`min-height: var(--ink-hit)`（真实盒 ≥44，非 `--sm`）、字号 caption（12×scale）/ lh `var(--ink-lh-caption)`（1.25）与 micro 百分比；选中态 `accent-soft` 底、`accent-text` 边框与字色。互斥规则：档位态仅当前 level 为 `true`，自定义态全部 `false`。
- `.ink-range`：原生 range，`height: 44px; width: 100%; accent-color: var(--ink-accent-text)`，`aria-valuetext` 形如 `137%（1.37 倍）`；百分比 `<output>` 不设 `aria-live` 防刷屏，屏幕阅读器由原生 range 播报。
- 重置按钮 `min-height: 44px`，调用 `scale.reset()` 恢复 level 0、custom 1。

## 8. 收支预览与通用开关

- 收支色板卡：`.ink-swatch.ink-swatch--pair[data-income-palette-set="soft|vivid|report|ink"]`，内部 `.ink-swatch__pair > i.p-red + i.p-green`。CSS 用各按钮自己的静态 `--p-red` / `--p-green`（日夜固定色值）预览色板本色，**禁止**引用当前语义 `--ink-red`。
- 金额预览 `.ink-income-preview`：自适应 `minmax(min(100%, 200px), 1fr)` 网格，`.ink-income-preview__in` 用 `--ink-income-soft` 底、`.ink-income-preview__ex` 用 `--ink-expense-soft` 底，金额 `16×scale / 1.25 / w600` 配 `.ink-income`（`--ink-income-text`）/ `.ink-expense`。文案固定保留「收入/支出」标签与 `+¥` / `-¥` 符号。
- 方向切换控件用 `.ink-seg` + `[data-income-scheme-set="income-red|expense-red"]` 的 `aria-pressed` 二选一分段。
- 通用布尔开关 `.ink-switch`：外层 `<button role="switch" aria-checked="true|false" aria-labelledby="…">` **自身热区 ≥48×44**；内部轨道 44×24、滑钮 20×20，选中 `translateX(20px)`。需外部 `<span id>` 或 `<label>` 提供可访问名称。
- **透明伪元素扩热区工具 `.ink-hit-expand` 与 `.ink-hit-target`（边界更新）**：
  - `.ink-hit-expand`：伪元素 `width/height: max(100%, 44px)`，仅用于**非 `.ink-btn--sm`** 的视觉 24–43px 紧凑控件（`.ink-btn--sm` 已内置该机制，禁止重复叠加）。相邻可点元素热区不得相交：最小 36 宽目标单侧最多外扩 4px、最小 34 高目标单侧最多外扩 5px，因此**水平视觉净距须 ≥8px、垂直行净距须 ≥10px**（或满足公式 `gap ≥ e(a)+e(b)`）；伪元素有效热区四侧距祖先 `overflow` 裁切边至少 **6px**，特别注意 `overflow-x:auto` 容器必须配 `padding-block:6px; margin-block:-6px` 补偿。能直接把真实盒放大到 ≥44 时优先用中按钮。

## 9. 弹层 `.ink-mask` + `.ink-sheet`

| 属性 | 移动端 | ≥600px |
| --- | --- | --- |
| 遮罩 | 固定全屏、`--ink-scrim`、底部对齐 | 居中、padding 24px |
| 面板背景 / 宽度 | `--ink-surface`（`#FFF` / `#242424`）/ 100%（max 520px） | max 520px |
| 圆角 / 阴影 / 边框 | 顶部 `--ink-r-xl`（24px）/ `--ink-shadow-sheet` / 1px `--ink-border` | 四角 r24、四边 1px |
| 标题 `.ink-sheet__title` | **`--ink-fs-title-section`（16×scale）/ 1.25（20px）/ w600 / ls 0**（2.1 起不再引用 `title-page`，不随页头变 18） | 同左 |
| 关闭钮 `.ink-sheet__close` | 44×44 固定盒 | 同左 |

无障碍运行时契约：

- 打开：移除 mask 的 `inert`、加 `.is-open` 与 `aria-hidden="false"`；确保内部 `.ink-sheet` 有 `role="dialog" aria-modal="true" tabindex="-1"` 和有效 `aria-labelledby`（缺失时自动生成标题 id），焦点放到 sheet 上（焦点环内缩 `outline: 2px solid var(--ink-focus); outline-offset: -4px`）。
- 背景隔离与滚动锁：沿当前栈顶 mask（`openStack` 最上层）的祖先链逐级给其**兄弟子树**设 `inert`（记录并恢复原值），因此即使 `.ink-mask` 嵌套在 `<main>` 或普通 `<div>` 内，也不会因祖先被 inert 而自我锁死；嵌套弹层时底层弹层始终保持 inert，栈顶 mask 按栈序获得递增 `z-index`（`calc(var(--ink-z-overlay) + i*2)`）。锁定 `body.style.overflow='hidden'`，栈清空后恢复。
- 焦点圈定：Tab / Shift+Tab 按 `openStack` 栈顶 mask 内首尾循环；Esc 只关闭 `openStack` 栈顶弹层（不依赖 DOM 先后顺序），关闭按钮、遮罩或 API 同理。关闭后恢复背景 inert、overflow 并把焦点还给非 inert 触发元素；若触发器不可用或仍在 inert 背景中且仍有弹层打开，则焦点回到剩余栈顶弹层 sheet；对未打开弹层调用 `close` 不抢占当前焦点。

## 10. Toast `.ink-toast` 与骨架 `.ink-skel`

- Toast：`role="status" aria-live="polite" aria-atomic="true"`，显示时**不设 `aria-hidden`**；连续发送同文案先重写文本再恢复确保读屏播报。背景 `--ink-inverse-surface`、文字 `--ink-inverse-ink`、r20、`body` 字阶（14×scale / 1.25）。
- 位置：float 模式 `bottom: calc(84px + S)`，solid 模式 `calc(81px + S)`；`max-width: min(calc(100vw - 32px), 360px)`（320px 视口下 ≤288px）。
- `.ink-skel`：`--ink-skeleton`、r10；reduced-motion 下 `animation: none; opacity: .7`。

## 11. 毛玻璃与纸张材质

- `.ink-glass`：默认 `--ink-glass-bg` + 16px blur，变体 `--strong`、`--sm-blur`、`--frosted`；`@supports not` 与 `prefers-reduced-transparency` 回退实色。不要把 fixed 的 Dock / mask / Toast 放进玻璃容器。
- `.ink-paper`：米白纸 `#FFFEFA`、墨字 `#292D31`、规则 `#E8E7DD`，夜间**刻意不反色**；字号 `--ink-paper-font-size: 24px`（固定 px，不乘 `--ink-font-scale`，不受本次根字号与字阶改动影响），行高 `--ink-paper-lh: 1.45`；网页内嵌显式加 `.ink-paper--ui`（局部固定 `--ink-paper-font-size: 14px`），加 `.ink-paper--tear` 由 JS 生成无残齿撕边。虚线规则用 `<hr class="ink-paper-rule ink-paper-rule--dashed">`。

## 12. 全局无障碍底线

- 最小有效点击热区 **44×44**：中/大按钮、图标钮、分段钮、缩放钮、range、色卡、开关、Dock 槽与中心动作项**真实盒** ≥44；**小按钮 `.ink-btn--sm` 视觉壳 34×36 起，有效点击热区经居中伪元素扩到 ≥44×44**（验收需同时测 `::before` 尺寸与 `elementFromPoint`/真实点击，不能只看 `getBoundingClientRect()`）；非交互状态胶囊不当作按钮热区。
- 弱字 `--ink-text-tertiary`（`#5A677C` / `#A6A6A6`）在卡面/画布/软面上 ≥4.5；禁用 `#9CA3AF` 做文字色；`--ink-text-disabled` 只给真正禁用元素。按钮各颜色类在默认主题下文字对各自背景 Light/Dark 均 ≥4.5（默认靛蓝 `--solid` 白字对 `#3F49AD` 为 **7.59:1**；4 个临界浅品牌预设的 `on-accent` 为 4.02–4.35，用于实色块/图形或 ≥3.0 的非正文装饰，普通文字按钮优先用 `--primary` 软色或默认主题）。
- 焦点只画在 `:focus-visible` 上：2px 实线 `var(--ink-focus)`（=`accent-text`），offset 默认 2px，Dock/列表/sheet 用内缩环防裁。
- 颜色不单独编码语义：收支带文字和正负号，状态胶囊带文字和圆点，导航选中同时有颜色、字重和滑块/下划线。
- `prefers-reduced-motion: reduce`：时长归零、位移/按压缩放/骨架动画全部取消，颜色与 aria 状态瞬时反馈保留。
