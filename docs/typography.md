# 字体、字阶与显示缩放

2.1.0 起，inkline 的字体与字阶完整对齐自用记账（`BeeTypography` / `BeePageHeader` / `BeeTransactionRow` / `BeeDialog` / `BeeButton` 等）收敛后的单一规范：**系统字体栈、固定逻辑字号 × 单次 `--ink-font-scale`、无单位倍数行高（主档 `1.25`）、字距统一 `0`、常规标题与金额不再默认 w700、根字号与 `--ink-fs-body` 解耦**。

## 1. 字体族

采用记账 `BeeTypography` 的系统字族优先策略，不打包字体、不默认加载 Nunito 或 Outfit，零网络字体请求：

| 令牌 | 字体栈 | 使用范围 |
| --- | --- | --- |
| `--ink-font-interface` | `"Helvetica Neue", Roboto, "PingFang SC", "Noto Sans CJK SC", "NotoSans", Arial, system-ui, sans-serif` | 正文、标题、按钮、标签（iOS 命中 Helvetica Neue + PingFang SC；Android 回退 Roboto + Noto Sans） |
| `--ink-font-metric` | `var(--ink-font-interface)` | 金额、指标、数值（配合 `font-variant-numeric: tabular-nums` 对齐小数位，**不换等宽代码字体**） |
| `--ink-font-mono` | `ui-monospace, "SFMono-Regular", Menlo, Consolas, "Liberation Mono", monospace` | 代码、HEX、令牌名 |

如需 Outfit 拉丁字形，使用方可自行覆写 `--ink-font-metric`（前置 `"Outfit"`），角色类无需改动。

## 2. 根字号、字阶与行高规则（2.1.0 重要变更）

```css
html { font-size: 100%; -webkit-text-size-adjust: 100%; }
body { font-size: var(--ink-fs-body); line-height: var(--ink-lh-body); } /* 14px × font-scale，行高 1.25 */
```

- **删除根字号耦合（Breaking Visual）**：2.0.x 的 `html { font-size: var(--ink-fs-body); }`（把根字号锁成 `14px × scale`）已删除，根字号恢复浏览器默认 `16px` 基准并尊重用户浏览器默认字号。
  - 外部业务若使用 `1rem`，现在恒等于浏览器根字号（标准 **16px**，不随 `--ink-font-scale` 放大到 21px，也不再是旧的 14px）；inkline 库内部全部使用 px 与 `--ink-fs-*` / `--ink-lh-*` 令牌，不依赖 `rem`，无二次放大。
  - 外部接入方若曾按「1rem = 14px」编写尺寸，请迁移为 px 或 `var(--ink-fs-*)`。
- **`--ink-fs-*` 乘一次缩放**：所有字号令牌均为 `calc(Npx * var(--ink-font-scale))`（别名令牌引用基础 `--ink-fs-*`，自动跟随）。业务 CSS **不得**再叠乘 `var(--ink-ui-scale)` 或再次乘 `var(--ink-font-scale)` 套娃。
- **`--ink-lh-*` 全部改为无单位倍数**：从 2.0.x 的 `calc(Npx * scale)` 改为纯数字（`1.25` / `1.28` / `1.3` / `1.2` / `1.6`）。原因：
  1. 行盒随元素**自身计算后的 `font-size`** 伸缩：嵌套 `<small>`、金额修饰类降档或 `--font-scale` 变化时，不会出现「字缩了行高还是固定 26px」或「行高被二次乘 scale」；
  2. 与 Flutter `TextStyle.height`（无单位倍数）一一对应，还原记账 `bodyMedium` 1.25 / `bodyLarge` 1.28 / `titleLarge` 1.3 的真实行盒（14px 正文行盒由 20px 收紧为 **17.5px**）。
- **已删除 ≥840px 字阶自动上浮**：窗口跨过 840px 时字号完全不变，宽屏只调整容器宽与栅格；字号只由用户缩放器驱动。

## 3. 「标题用多大、内容用多大」速查总表

以下为 **scale = 1.0** 的标准值（实际渲染值再乘 `--ink-font-scale`；**字距全部为 `0`**，除金额/数值类外均不加 `tabular-nums`）：

### 3.1 标题、正文、列表与金额速查

| 场景（标题用多大 / 内容用多大） | 字号 × scale / 字重 / 行高倍数（1.0x 行盒） | CSS 类 | 核心令牌（`--ink-fs-*` / `--ink-lh-*`） | 默认颜色变量 | 记账来源 |
| --- | --- | --- | --- | --- | --- |
| **无返回一级页头标题**（首页/一级 Tab 大标题） | **23 / 600 / 1.3**（29.9px） | `.ink-title-root` | `title-root` | `--ink-text-primary`（彩色 Header 内可覆写 `#FFF`） | `BeePageHeader`：`leading == null && onBack == null ? 23 : 18`（`page_components.dart:63-70`）；`home_identity.dart:59` 23 w600 |
| **带返回页头 / AppBar 标题**（二级页、普通页头） | **18 / 600 / 1.3**（23.4px） | `.ink-title-page`（2.0 为 20 已改） | `title-page` | `--ink-text-primary` | `BeePageHeader` 带返回分支 18 w600；M3 AppBar 未设 `titleTextStyle` 回退 `titleLarge` 18/600/1.3（`theme.dart:34-39`、`tokens.dart:682`） |
| **18px 强调卡片标题 / 账户大卡标题** | **18 / 600 / 1.3**（23.4px） | `.ink-title-lg` | `title-lg`（别名 → `title-page`） | `--ink-text-primary` | 账户卡标题 18 w600（`account_summary.dart`）；吸收 `boldTitle` 但收敛 **w700 → w600** |
| **弹窗 / BottomSheet / 区块卡片标题** | **16 / 600 / 1.25**（20px） | `.ink-title-card`（弹层）、`.ink-title-section`（区块） | `title-card`（别名 → `title-section`） | `--ink-text-primary` | `BeeSection` 16 w600（`foundations.dart:441`）、`BeeSheet` 16 w600（650）、`BeeDialog` 16 w600（`dialogs.dart:82`）；原生 AlertDialog 15 w600 收敛至 16；`.ink-sheet__title` 同步 16 |
| **次级强调标题**（卡内小节、非主标题强调行） | **15 / 500 / 1.25**（18.75px） | `.ink-title-md` | `title-md`（fs → `body-lg`，lh 1.25） | `--ink-text-primary` | M3 `titleMedium` 15 w500 / 1.25（`tokens.dart:681`） |
| **列表主标题（账单分类/条目标题）** | **14 / 500 / 1.3**（18.2px） | `.ink-list-title`（紧凑 `--compact` 为 13/500）、`.ink-list__title` | fs `--ink-fs-body`，lh 显式 `1.3` | `--ink-text-primary` | `BeeTransactionRow` `primaryStyle` 14 / w500 / height 1.3 / ls 0（`transaction_row.dart:193-202`） |
| **设置/菜单列表标题与副标题** | 主 **14 / 400 / 1.25**；副 **11 / 400 / 1.25** | 主 `.ink-body`，副 `.ink-micro` | `body` + `micro` | 主 primary / 副 tertiary | `BeeMenuRow` title 14（w400 继承）/ subtitle 11 hint（`foundations.dart:398-408`） |
| **正文与输入文字** | **14 / 400 / 1.25**（17.5px） | `.ink-body`、`.ink-input-text`（行内紧凑修饰 `--compact` 为 12/1.25） | `body`；`input`（别名 → `body`） | `--ink-text-primary`（说明段叠 `.ink-secondary`） | `bodyMedium` 14 w400 / 1.25（`tokens.dart:678`）；`BeeMenuRow` 14；备注 inline 12（`recording_fields.dart:178`）；`.ink-input input` 同步 |
| **大正文 / 宽松阅读段** | **15 / 400 / 1.28**（19.2px） | `.ink-body-lg` | `body-lg` | `--ink-text-primary` | `bodyLarge` 15 w400 / 1.28（`tokens.dart:679`） |
| **辅助说明 / 表单 label** | **12 / 400 / 1.25**（15px） | `.ink-caption` | `caption` | **`--ink-text-secondary`**（2.1 起类自带默认色） | `BeeTextTokens.label` 12 + textSecondary（`tokens.dart:624-629`）；`bodySmall` 12/1.25 |
| **元信息 / 时间 / 账本副标** | **11 / 400 / 1.25**（13.75px） | `.ink-micro`（原 w600 → **w400**，字距 `.01em → 0`） | `micro` | **`--ink-text-tertiary`** | `BeeMenuRow` subtitle 11、`BeeSectionLabel` 11、`BeeMoney.converted` 11（`tokens.dart` / `money.dart`）；账单原 10.5 收敛进 11 |
| **角标 / 非关键短标签 / 图表刻度** | **10 / 400 / 1.2**（12px） | `.ink-tag`；`.ink-badge` 同步 10px | `tag` | `--ink-text-tertiary`（badge 保留 accent-text/accent-soft） | `BeeInlineLabel` 10/400/1.2/ls0、`BeeBadge` 10、`BeeChartTokens` 轴标签 10；**不承载关键长句** |
| **弹窗长文正文** | **14 / 400 / 1.6**（22.4px） | `.ink-dialog-body` | `dialog-body`（fs → `body`，lh 1.6） | `--ink-text-secondary` | 合并 `BeeDialog` 正文 13/h1.6（`dialogs.dart:80-88`）与原生 AlertDialog 14/1.25 两轨：字号取 14、长文行高取 1.6 |
| **列表行金额 / 普通数值** | **16 / 600 / 1.25**（20px） | `.ink-amount`（修饰 `--md` 18、`--lg` 24、`--hero` 34）、`.ink-num` | `num`（或修饰类映射 `display-l` / `metric-lg` / `display-xl`） | 默认 `--ink-text-primary`；收支用 `.ink-income` / `.ink-expense` | `BeeTransactionRow` `moneyStyle` 16 w600 / h1.25 / `tabularFigures`（`transaction_row.dart:205-212`）；原局部 `letterSpacing:-.25px` 与符号 -.1 统一收敛 0 |
| **金额数字四档汇总（均 w600 / lh 1.25 / tabular-nums / ls 0）** | **34 / 24 / 20 / 16**（另有 18 数值磁贴档） | 34 `.ink-display-xl` 或 `.ink-amount--hero`；24 `.ink-metric-lg` 或 `.ink-amount--lg`；20 `.ink-metric`；16 `.ink-num` / `.ink-amount` | `display-xl` / `metric-lg` / `metric` / `num`（及 `display-l` 18） | `--ink-text-primary`；收支用 `--ink-income-text` / `--ink-expense-text` | `BeeMoney` 统一 w600 + tabularFigures（`money.dart:32-48`）；净资产主 34 次 24（`asset_overview.dart:107`）；首页 compact 34 / `BeeMoney` 0.6em w400 货币前缀；记一笔原 33 收敛 34 |
| **货币前缀 / 币种符号** | 大/中金额内 `<small>` = **0.6em（hero/lg）或 0.75em（普通 16 档）/ w400**；流水旁符号可用 0.75em | `.ink-amount small`、`.ink-kpi__val small` | 继承所属金额 `em` | 与所属金额同色或 secondary | `BeeMoney` `prefixSize ?? size * .6`、w400（`money.dart:35-40`） |

### 3.2 控件与按钮文字（按钮字号/字重由尺寸档决定，颜色类不改字）

| 场景 | 字号 × scale / 行高 / 字重 | 令牌 / 选择器 | 说明与记账来源 |
| --- | --- | --- | --- |
| **大按钮文字（主行动）** | **13 / 1.25 / 600**（16.25px 行盒） | `--ink-fs-btn-lg` / `--ink-lh-btn-lg`；`.ink-btn--lg` | 对应全局 `labelLarge` 13 w600（`tokens.dart:680`）与 FilledButton 默认；不伪造蓝本不存在的 14px |
| **中按钮文字（标准默认，含 `--solid`）** | **13 / 1.25 / 500**（16.25px） | `--ink-fs-btn-md` / `--ink-lh-btn-md`；`.ink-btn`（含单独 `.ink-btn--solid`） | `BeeButton` 标准分支 13/500（`foundations.dart:113-115`）与 `BeeDialog` FilledButton action 13/500（`dialogs.dart:49-50`）；单独 `--solid` 只改色 |
| **小按钮文字（窄空间局部动作）** | **12 / 1.25 / 500**（15px） | `--ink-fs-btn-sm` / `--ink-lh-btn-sm`；`.ink-btn--sm` | `BeeButton(dense:true)` 12/500（`foundations.dart:82-118`）；原 `compact` 异常 11px 分支并入 12 |
| **labelLarge 控件标签（非按钮文字）** | **13 / 1.25 / 600** | `.ink-control` / `control` | 保留 labelLarge 语义供自定义控件标签；按钮三档不依赖它 |
| **分段控件 `.ink-seg__btn`** | **13 / 1.25 / 未选 400、选中 500** | 组件同步规则覆盖 | 对齐 `BeeSegmented` dense 选中 500 未选 400（`foundations.dart:262-315`），修复非 dense 未选也 500/600 的漂移 |
| **下划线 / 强调 Tab 选中态** | 13 / 400 → 选中 w600（按局部 Tab 样式） | 局部语义类 | `BeeUnderlineTabs` 13 选中 600 未选 400（`underline_tabs.dart:12,39`） |
| **底部导航标签** | **11～13.2px（clamp）/ 1.25 / 未选 500、选中 600** | `--ink-fs-nav-label`（**公式不改**） | 保留 `calc(11px * clamp(1, var(--ink-font-scale), 1.2))` 与 `clamp(1, var(--ink-font-scale), 1.2)` 缩放保护，不采用源码 `noScaling` |
| **数字键盘键面数字** | 不属于按钮三档（原源码 24/500，tall 27、compact 23） | 专用键盘组件另立令牌 | 禁止用普通 `.ink-btn` 三档硬套记一笔九宫格键盘 |

### 3.3 向后兼容角色类全表（12 个旧类全部保留改值）与 9 个新增基础类

**12 个旧类**（类名、12 组 `--ink-fs-*` / `--ink-lh-*` 变量名一个不删；2.0.1 旧值见括号对照）：

| 角色类 | 令牌前缀 | 1.0x 字号 / 行高倍数（行盒 px） | 2.0.1 旧值对照（fs/lh px） | 字重 | 字距 | 数字特性 | 默认颜色 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `.ink-display-xl` | `display-xl` | 34 / 1.25（42.5px） | 32 / 40px | **600**（原 700） | 0（原 -.01em） | tabular-nums | `--ink-text-primary` |
| `.ink-metric-lg` | `metric-lg` | 24 / 1.25（30px） | 24 / 32px | 600 | 0 | tabular-nums | primary |
| `.ink-metric` | `metric` | 20 / 1.25（25px） | 20 / 26px | 600 | 0 | tabular-nums | primary |
| `.ink-display-l` | `display-l` | 18 / 1.25（22.5px） | 18 / 24px | **600**（原 700） | 0 | tabular-nums | primary |
| `.ink-title-page` | `title-page` | **18** / 1.3（23.4px） | 20 / 26px | 600 | 0 | — | primary |
| `.ink-title-section` | `title-section` | 16 / 1.25（20px） | 16 / 22px | 600 | 0 | — | primary |
| `.ink-num` | `num` | 16 / 1.25（20px） | 16 / 20px | 600 | 0（原 -.015em） | tabular-nums | primary |
| `.ink-body-lg` | `body-lg` | 15 / **1.28**（19.2px） | 15 / 19px | 400 | 0 | — | primary |
| `.ink-body` | `body` | 14 / **1.25**（17.5px） | 14 / 20px | 400 | 0 | — | primary |
| `.ink-control` | `control` | 13 / 1.25（16.25px） | 13 / 18px | 600 | 0 | — | primary |
| `.ink-caption` | `caption` | 12 / 1.25（15px） | 12 / 16px | 400 | 0 | — | **secondary** |
| `.ink-micro` | `micro` | 11 / 1.25（13.75px） | 11 / 14px | **400**（原 600） | 0（原 .01em） | — | **tertiary** |

**9 个新增基础语义类**（外加修饰类 `.ink-list-title--compact`、`.ink-input-text--compact`、`.ink-amount--md/--lg/--hero`）：
`.ink-title-root`（23/600/1.3）、`.ink-title-lg`（18/600/1.3）、`.ink-title-card`（16/600/1.25）、`.ink-title-md`（15/500/1.25）、`.ink-list-title`（14/500/1.3）、`.ink-input-text`（14/400/1.25）、`.ink-amount`（16/600/1.25 tabular）、`.ink-dialog-body`（14/400/1.6 secondary）、`.ink-tag`（10/400/1.2 tertiary）。

> **叠加颜色与修饰优先级**：
> - `.ink-income`（`--ink-income-text`）、`.ink-expense`（`--ink-expense-text`）、`.ink-muted`（tertiary）、`.ink-secondary`（secondary）在角色类块**之后**声明，直接组合 `class="ink-amount ink-expense"` 即得支出色，不会被 `.ink-amount` 的 primary 盖住。
> - 金额修饰类与 `.ink-amount` 同为单类特异性且排在其后，`class="ink-amount ink-amount--hero"` 生效为 34px。修饰类不改 `color`。
> - `.ink-caption` / `.ink-micro` 现自带 secondary / tertiary 默认色；若需纯继承父级颜色可改用 `.ink-body` 或显式覆写 `color`。

## 4. 字重分工与字距裁决（为什么这样定）

### 4.1 字重四档令牌与分工

| 令牌 | 数值 | 适用角色 | 为什么 |
| --- | --- | --- | --- |
| `--ink-fw-regular` | **400** | 正文（14/15）、输入文字（14/12）、辅助说明 `caption` 12、元信息 `micro` 11、10px `tag`、分段未选项 | 对应 `BeeTypography` 中 `bodyW = FontWeight.w400` 与 `BeeTextTokens.body`；长段中文 w600 会发糊，w400 才是阅读基准。原 `.ink-micro` 600 导致满屏元信息比正文还粗，已纠正为 400 |
| `--ink-fw-medium` | **500** | 账单列表主标题（14）、次级强调标题（15）、中按钮（13）、小按钮（12）、分段选中项、导航未选标签 | 列表主标题与正文同行时靠 **w500 + primary 色** 从 w400 副标中分层；`BeeButton` 标准与 dense 分支统一 `w500`（源码 `compact:11` 的异常已并入 12/500） |
| `--ink-fw-semibold` | **600** | 各级标题（23/18/16）、`control` 控件标签、所有金额与指标数字（34/24/20/18/16）、大按钮（13）、强调 Tab 选中态、导航选中标签 | 蓝本 897 个 Dart 文件中 `w600` 显式出现 **289 次**（远超 w500 的 73 与 w700 的 53），`titleW = FontWeight.w600` 与 `BeeMoney` 金额统一 w600 是真实共识 |
| `--ink-fw-bold` | **700** | **令牌保留向后兼容；常规 UI 标题和金额一律不再默认使用**。仅保留给外部显式覆写与演示站营销 `.hero h1` 局部标题 | 蓝本 `BeeTextTokens.boldTitle`（18 w700）全仓 **0 调用**；金额公共基座 `BeeMoney` 和 `BeePageHeader` 都是 w600。字重差收敛后，w600 标题与 w700 营销字标职责清晰 |

### 4.2 为什么字距统一归零、金额保留 `tabular-nums`

- **字距全部 `letter-spacing: 0`**：Flutter 的 `letterSpacing` 单位是逻辑像素（非 em），Material 3 未覆写的槽位自带正 tracking，造成字距漂移；而蓝本 `BeeTransactionRow` 主标题已显式 `letterSpacing: 0`、`BeeMoney` 不设 letterSpacing（即 0）。统一 `0` 后中文笔画不发散、英文数字不粘连，`#3F49AD` 这类用 `.ink-num` 展示的 HEX 字符串也不再被 `-.015em` 收紧。个别 16px 流水金额原有的 `-.25px` 局部微调不再强加给全局金额。
- **金额数字 `font-variant-numeric: tabular-nums`**：所有金额/指标类（`.ink-display-xl`、`.ink-metric-lg`、`.ink-metric`、`.ink-display-l`、`.ink-num`、`.ink-amount`、`.ink-kpi__val`、`.ink-tile dd`、`.ink-income-preview__item strong`、`.ink-cap__v`）保留表格数字，个位/小数位纵向严格对齐；普通中文标题与正文不强加 tabular。
- **新最小可读档 10px 与升档规则**：标准档最低为 `tag` 10px（仅角标/短标签/图表刻度，非关键信息）；新增 11px `micro`（w400）取代旧 10.5 元信息；**严禁新增 9px 字号**。在自定义低缩放 `0.70–0.79` 区间，`micro`（7.7–8.8px）与 `caption`（8.4–9.6px）会低于舒适阈值——凡承载金额单位、错误原因、账户信息、操作后果等**关键信息**的文字若计算字号 `<10px`，必须升档到 `.ink-body`（0.7× 时 9.8px，仍偏小，优先 `.ink-body-lg` 10.5px 起）或 `.ink-body-lg` 并允许换行，纯装饰角标可只留图标。推荐用户设置预设区间为 **0.80–1.32**（对应下方 8 档），0.70–0.79 与 1.33–1.50 仅作自定义兼容边界。

## 5. 字体缩放 `fontScaleProvider` 映射（8 档 + 自定义）

| level | -3 | -2 | -1 | 0（标准） | 1 | 2 | 3 | 4 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 中文名 | 极小 | 很小 | 较小 | 标准 | 较大 | 大 | 很大 | 极大 |
| 比例 | 0.80 | 0.86 | 0.92 | **1.00** | 1.08 | 1.16 | 1.24 | 1.32 |

自定义区间 `0.70–1.50`。状态 `{ level, custom }` 规则严格对应 Flutter provider（对应蓝本 `font_scale_provider.dart` 持久化范围 0.7～1.5）：

1. 档位值生效条件：按 Flutter 原式 `Math.abs(custom - 1) <= 0.01` 直接比较（不做十进制四舍五入），此时 `userScale = FONT_LEVELS[level]`。IEEE-754 下 `1.005` 差值 `< 0.01` 走当前档位，而 range 步进到 `1.01` 时差值 `0.010000000000000009 > 0.01`，进入自定义态并即时放大到 `1.01`。
2. 当 `|custom - 1| > 0.01` 时 `userScale = custom`，且 `setCustom` 自动把 `level` 归 `0`。
3. `setLevel(level)` 自动把 `custom` 归 `1`；`setCustom(1)` 或 `setCustom(null)` 回到当前档位；`scale.reset()` 等价于 `setLevel(0)`（level=0、custom=1）。
4. range 控件特规：拖动到 `1.00`（先四舍五入到 0.01）时调用 `scale.setLevel(0)`，不会跳回旧档位（如 1.16）。自定义态下 8 个档位按钮全部 `aria-pressed="false"`。

持久化键：`inkline_font_scale_level_v1`、`inkline_custom_font_scale_v1`；首次无新键时兼容读取记账 SharedPreferences 旧键 `fontScaleLevel` / `customFontScale`。localStorage 全部 try/catch，不可用时仍可当次运行。

> 蓝本在根 `MediaQuery` 还叠了系统缩放夹紧 0.85～1.15（`main.dart:510-522`）；Web 端不复制这一层，只使用 `--ink-font-scale` 单次线性缩放，避免与系统浏览器缩放双重夹紧。

## 6. `UIScaleService` 与 `--ink-ui-scale`（只作用于几何高度，不作用于字号）

- `--ink-font-scale` **只等于 `userScale`**，不乘 DPR/设备因子。
- 设备补偿 `uiComp`：`data-ui-comp="off"` 时恒 `1`；`window.innerWidth >= 840` 时恒 `1`；窄屏按记账公式 `comp = 0.8 * (dpr / 3) + 0.2 * (innerWidth / 407)` 计算并 clamp 到 `0.85–1.15`。
- `--ink-ui-scale = userScale * uiComp`（JS 同时写入精确乘积数字）。**字号令牌只乘 `--ink-font-scale`，绝不乘 `--ink-ui-scale`**；`ui-scale` 只用于控件高度令牌 `--ink-h-*`。

## 7. 导航与组件弹性缩放（无 `noScaling`，2.1.0 同步实际数值）

- **导航标签**：`--ink-fs-nav-label: calc(11px * clamp(1, var(--ink-font-scale), 1.2))` 公式与 `.ink-dock-label` 的 `clamp(1, var(--ink-font-scale), 1.2)` 缩放保护保持不变：0.8× 下守住 **11px** 下限，1.32× / 1.5× 封顶 **13.2px**；行高固定倍数 `1.25`（不是 `calc` px），未选 w500 / 选中 w600。标签 `white-space: normal; overflow-wrap: anywhere`，超长文案自然换行撑高槽位。
- **悬浮 Dock、实体项、Rail 项**：均 `min-height` + `height: auto`，`.ink-dock-pill` 由 ResizeObserver 实测槽位同步宽高与位移。
- **按钮三档（几何详见 [components.md](components.md#2-按钮-ink-btn-与热区)）**：
  - 大 `.ink-btn--lg`：`height: auto; min-height: max(48px, var(--ink-h-xl))`（基准 ≥48px（`max(48px, 48×ui-scale)`，不会被设备补偿压回 44）→ 1.0x 任意 uiComp 下均 **48px**、0.8× 且 uiComp=1 时 `max(48, 38.4)` 仍为 **48px**、1.32× **63.36px**、1.5× **72px**），文字 **13×scale / 1.25 / w600**。
  - 中（默认）`.ink-btn`：`height: auto; min-height: max(var(--ink-hit), var(--ink-h-lg))`（`max(44px, 44px × ui-scale)` → 1.0x **44px**、1.5× **66px**），`padding: 8px 16px`，文字 **13×scale / 1.25 / w500**；单独 `--solid` 同为 13/500/44（不再 14px w600）。
  - 小 `.ink-btn--sm`：视觉壳 `min-height: 34px`（固定基准不乘 `ui-scale`，防 0.8× 缩到 23px）、`min-width: 36px`、`padding: 6px 10px`、r10，文字 **12×scale / 1.25 / w500**；1.5× 时行盒 22.5 + 12 + 2 = **36.5px** 自然撑高；居中 `::before` 伪元素始终扩有效点击热区到 **≥44×44px**。所有按钮 `white-space: normal; overflow-wrap: anywhere`（短文案不主动折行，窄屏 1.5× 长文案内部折行不撑破页面）。
- **输入框**：`.ink-input` 外壳 `height: auto; min-height: var(--ink-h-md)`（`40px × ui-scale`：1.0x 为 40px，1.5× 且 uiComp=1 时 min-height 为 60px）；内部 `input` `font-size: var(--ink-fs-input)`（14×scale）、`line-height: var(--ink-lh-input)`（1.25，1.5× 行盒 26.25px）、`min-height: 24px; padding: 7px 0`（内容自然高 40.25px），外壳随 `min-height` 与内容弹性增高不裁字。行内紧凑文字可用 `.ink-input-text--compact`（12×scale / 1.25）。
- **分段器**：每格按钮 `min-height: max(44px, var(--ink-h-sm))`、字号 13×scale / lh 1.25、未选 w400 选中 w500，内衬 4px，基准外壳总高 52px。
- **胶囊与列表**：`.ink-cap` 等胶囊使用 `min-height` + `height: auto`；`.ink-pill` / `.ink-state` 保留 11px w600 强调小胶囊（不受 `micro` 类 w400 影响）；`.ink-list__title` 同步 14/500/1.3；`.ink-kpi__val` 24/600/1.25（内部 `small` 为 0.6em w400）、`.ink-tile dd` 18/600/1.25、`.ink-badge` 10/1.2、`.ink-sheet__title` 16/600/1.25；大金额建议单行省略或容器自适应，普通标题允许换行，禁止用 `transform: scale()` 缩放文字。
- **纸张材质独立**：`--ink-paper-font-size: 24px` 与 `--ink-paper-lh: 1.45` 固定不变、不乘 `--ink-font-scale`，`.ink-paper--ui` 局部固定 14px 也不变；根字号恢复 16px 对 px 令牌无影响。

## 8. 动效与无障碍

`prefers-reduced-motion: reduce` 下 `--ink-mo-*` 与按压缩放系数 `--ink-press-scale` / `--ink-icon-press-scale` 归零或设为 1，按钮 `:active` transform 为 `none`；骨架屏 `animation: none`；字号缩放功能本身不受 reduced-motion 影响。任何缩放档位都不通过 `noScaling` 关闭无障碍文字放大。小按钮在 0.8× 时字号为 `12×0.8 = 9.6px`，若承载关键保存/支付/错误恢复动作请升为中按钮（0.8× 为 10.4px）。
