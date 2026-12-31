#!/usr/bin/env python3
"""inkline 运行时与令牌实测回归测试（Python Playwright + Chromium）。

用法：
    pip install playwright && playwright install chromium
    python3 tests/test_runtime.py
可选环境变量：CHROMIUM_PATH 指定本机 Chromium/Chrome 可执行文件。
"""
from pathlib import Path
import os
import shutil
import sys

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def find_chromium():
    env = os.environ.get("CHROMIUM_PATH")
    if env and Path(env).exists():
        return env
    for name in ("chromium", "chromium-browser", "google-chrome"):
        p = shutil.which(name)
        if p:
            return p
    return None


def run():
    passed = 0
    failed = 0

    def ok(cond, label):
        nonlocal passed, failed
        if cond:
            passed += 1
            print(f"  PASS  {label}")
        else:
            failed += 1
            print(f"  FAIL  {label}")

    with sync_playwright() as p:
        launch_kw = {"headless": True, "args": ["--no-sandbox"]}
        exe = find_chromium()
        if exe:
            launch_kw["executable_path"] = exe
        browser = p.chromium.launch(**launch_kw)
        page = browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2.75, color_scheme="light")
        console_errors, page_errors, external_reqs = [], [], []
        page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: page_errors.append(str(e)))
        page.on("request", lambda r: external_reqs.append(r.url) if not r.url.startswith(("file:", "data:")) else None)

        page.goto(ROOT.as_uri() + "/index.html")
        page.wait_for_function("window.inkline && document.documentElement.getAttribute('data-theme')")
        page.wait_for_timeout(300)

        # 1. 派生令牌夜间重解析（核对 pnl-hub body.dark 陷阱是否存在于 inkline）
        r = page.evaluate("""() => {
          window.inkline.accent.set('honey');
          window.inkline.theme.set('dark');
          const cs = getComputedStyle(document.documentElement);
          const cap = document.createElement('span');
          cap.className = 'ink-cap ink-cap--pri';
          cap.innerHTML = '<span class="ink-cap__k">k</span><span class="ink-cap__v">v</span>';
          document.body.appendChild(cap);
          const bg = getComputedStyle(cap).backgroundColor;
          const out = {bg, pri: cs.getPropertyValue('--ink-cap-pri-ink').trim(), text: cs.getPropertyValue('--ink-accent-text').trim()};
          window.inkline.theme.set('light');
          window.inkline.accent.reset();
          cap.remove();
          return out;
        }""")
        ok(r["bg"] == "rgb(46, 46, 46)" and r["pri"] == r["text"], "夜间胶囊底与 accent-text 在 :root[data-theme=dark] 正确重解析")

        # 2. 弹层栈顺序与 DOM 顺序相反：z-index / Tab / Esc 均作用于栈顶
        page.evaluate("""() => {
          const host = document.createElement('div');
          host.id = 'stackHost';
          host.innerHTML = `
            <div class="ink-mask" id="mTop"><div class="ink-sheet"><h3>T</h3><button id="btnTop">T1</button></div></div>
            <div class="ink-mask" id="mBottom"><div class="ink-sheet"><h3>B</h3><button id="btnBottom">B1</button></div></div>`;
          document.body.appendChild(host);
        }""")
        page.evaluate("""() => {
          window.__opened = null;
          const b = document.createElement('button');
          b.id = 'bottomOpener'; document.body.appendChild(b);
          b.focus();
          window.inkline.sheet.open('mBottom', b);
        }""")
        # mBottom 触发器是 body 子节点，打开 mBottom 后触发器会被 inert（预期行为）
        page.evaluate("""() => {
          window.inkline.sheet.open('mTop', document.getElementById('btnBottom'));
        }""")
        page.wait_for_timeout(300)
        st = page.evaluate("""() => {
          const top = document.getElementById('mTop'), bot = document.getElementById('mBottom');
          const btn = document.getElementById('btnTop');
          const rect = btn.getBoundingClientRect();
          const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
          return {
            topZ: getComputedStyle(top).zIndex,
            botZ: getComputedStyle(bot).zIndex,
            hitInTop: !!(hit && top.contains(hit)),
            activeInTop: top.contains(document.activeElement),
            botInert: bot.hasAttribute('inert'),
          };
        }""")
        ok(int(st["topZ"]) > int(st["botZ"]) and st["hitInTop"], "栈顶弹层即使 DOM 位置靠前也具有更高计算 z-index 且位于视觉顶层")
        ok(st["activeInTop"] and st["botInert"], "打开栈顶弹层后焦点位于栈顶内部、底层弹层被 inert")

        page.keyboard.press("Tab")
        ok(page.evaluate("() => document.getElementById('mTop').contains(document.activeElement)"), "Tab 焦点圈定作用于栈顶弹层而非底层弹层")
        page.keyboard.press("Escape")
        st = page.evaluate("""() => ({
          topOpen: document.getElementById('mTop').classList.contains('is-open'),
          botOpen: document.getElementById('mBottom').classList.contains('is-open'),
          activeInBottom: document.getElementById('mBottom').contains(document.activeElement),
        })""")
        ok((not st["topOpen"]) and st["botOpen"] and st["activeInBottom"], "Esc 只关闭栈顶 mTop，焦点回到仍打开的底层弹层")
        page.keyboard.press("Escape")
        st = page.evaluate("""() => ({
          botOpen: document.getElementById('mBottom').classList.contains('is-open'),
          overflow: document.body.style.overflow,
          bgInert: document.querySelector('main').hasAttribute('inert'),
        })""")
        ok((not st["botOpen"]) and st["overflow"] == "" and (not st["bgInert"]), "全部弹层关闭后 body 滚动与背景 inert 精确还原")

        # 3. 弹层嵌套在非 body 直接子级容器内：不自我锁死、可聚焦、可点击
        r = page.evaluate("""async () => {
          const main = document.querySelector('main');
          const wrap = document.createElement('div');
          wrap.id = 'deepWrap';
          wrap.innerHTML = `<div class="ink-mask" id="mDeep"><div class="ink-sheet"><button id="deepBtn">OK</button></div></div>`;
          main.appendChild(wrap);
          window.__deepClicked = 0;
          document.getElementById('deepBtn').addEventListener('click', () => window.__deepClicked++);
          window.inkline.sheet.open('mDeep');
          await new Promise(r => setTimeout(r, 320));
          const sheet = document.querySelector('#mDeep .ink-sheet');
          return {focused: document.activeElement === sheet, sheetBlockedByInert: !!sheet.closest('[inert]')};
        }""")
        ok(r["focused"] and (not r["sheetBlockedByInert"]), "弹层嵌套在深层容器内打开时不被祖先 inert 锁死且正常获得焦点")
        page.click("#deepBtn")
        ok(page.evaluate("() => window.__deepClicked") == 1, "深层容器内的弹层按钮可被真实鼠标点击")
        page.keyboard.press("Escape")
        ok(page.evaluate("() => !document.querySelector('main').hasAttribute('inert') && !document.getElementById('deepWrap').hasAttribute('inert')"), "深层弹层关闭后祖先容器 inert 全部清理")

        # 4. closeSheet 幂等与非顶层关闭焦点安全
        r = page.evaluate("""() => {
          const inp = document.createElement('input');
          inp.id = 'focusKeep'; document.body.appendChild(inp); inp.focus();
          window.inkline.sheet.close('demoSheet');
          const kept = document.activeElement === inp;
          inp.remove();
          return kept;
        }""")
        ok(r, "对未打开的弹层调用 sheet.close 不抢占当前输入焦点")

        page.evaluate("""() => {
          document.getElementById('mBottom').style.cssText = '';
          window.inkline.sheet.open('mBottom');
          window.inkline.sheet.open('mTop');
          window.inkline.sheet.close('mBottom'); // 先关底层
        }""")
        st = page.evaluate("""() => ({
          topOpen: document.getElementById('mTop').classList.contains('is-open'),
          activeInTop: document.getElementById('mTop').contains(document.activeElement),
        })""")
        ok(st["topOpen"] and st["activeInTop"], "关闭非底层顺序（先关底层）时顶层保持打开且焦点不落入 inert 背景")
        page.keyboard.press("Escape")

        # 4.5 提取自用记账 LedgerSideNav 位置几何 + 首键顶部对齐页面标题
        page.evaluate("window.scrollTo(0, 0)")
        rail_geom = page.evaluate("""() => {
          const host = document.createElement('div');
          host.id = 'railTestHost';
          host.innerHTML = `
            <div id="rtFixedHeader" style="position:fixed;top:0;left:120px;right:0;padding-top:18px;z-index:50;background:var(--ink-canvas)"><div id="rtFixedTitle" class="ink-title-root">固定标题</div></div>
            <div id="rtDocTitle" class="ink-title-root" style="margin-top:340px">文档标题</div>
            <div class="ink-mask" id="rtDummy"></div>
            <nav class="ink-dock ink-dock--rail" id="rtAuto" data-rail-title="#rtDocTitle" style="--ink-rail-pad-top: 34px" role="tablist">
              <span class="ink-dock-pill" aria-hidden="true"></span>
              <button class="ink-dock-item" aria-selected="true"><svg></svg><span class="ink-dock-label">一</span></button>
              <button class="ink-dock-item" aria-selected="false"><svg></svg><span class="ink-dock-label">二</span></button>
            </nav>`;
          document.body.appendChild(host);
          const d = document.getElementById('rtAuto');
          d.setAttribute('data-rail-align', 'title');
          window.inkline.dock.refresh(d);
          const first = d.querySelector('.ink-dock-item');
          const cs = getComputedStyle(d), ics = getComputedStyle(first);
          return {
            gap: cs.rowGap,
            r: ics.borderRadius,
            pillR: getComputedStyle(d.querySelector('.ink-dock-pill')).borderRadius,
            padBottom: cs.paddingBottom,
            itemTop: first.getBoundingClientRect().top,
            docTitleTop: document.getElementById('rtDocTitle').getBoundingClientRect().top,
            labelLh: parseFloat(getComputedStyle(first.querySelector('.ink-dock-label')).lineHeight) / parseFloat(getComputedStyle(first.querySelector('.ink-dock-label')).fontSize),
          };
        }""")
        ok(abs(float(rail_geom["gap"][:-2]) - 6) < 0.1 and rail_geom["r"] == "16px" and rail_geom["pillR"] == "16px"
           and abs(rail_geom["labelLh"] - 1.2) < 0.05 and rail_geom["padBottom"] == "16px",
           f"Rail 提取 LedgerSideNav 几何（gap {rail_geom['gap']} / r {rail_geom['r']} / 标签行高 1.2 / 底内衬 16）")

        ok(abs(rail_geom["itemTop"] - rail_geom["docTitleTop"]) < 0.5,
           f"首键顶部对齐文档流页面标题顶部（首键 {rail_geom['itemTop']:.2f} vs 标题 {rail_geom['docTitleTop']:.2f}）")

        # 滚动后首键保持初始标题位置不动，滚回顶部仍与标题重合
        page.evaluate("window.scrollTo(0, 200)")
        page.wait_for_timeout(150)
        sc_rail = page.evaluate("""() => {
          const d = document.getElementById('rtAuto');
          window.inkline.dock.alignRail(d, document.getElementById('rtDocTitle'));
          return {itemTop: d.querySelector('.ink-dock-item').getBoundingClientRect().top, padTop: parseFloat(d.style.getPropertyValue('--ink-rail-pad-top'))};
        }""")
        page.evaluate("window.scrollTo(0, 0)")
        page.wait_for_timeout(150)
        back_rail = page.evaluate("""() => ({
          itemTop: document.querySelector('#rtAuto .ink-dock-item').getBoundingClientRect().top,
          titleTop: document.getElementById('rtDocTitle').getBoundingClientRect().top,
        })""")
        ok(abs(sc_rail["itemTop"] - rail_geom["docTitleTop"]) < 0.5 and abs(back_rail["itemTop"] - back_rail["titleTop"]) < 0.5,
           "页面滚动后调用对齐仍锁定标题初始位置，滚回顶部严格重合")

        # fixed 页头内标题对齐 + alignRail selector + resetRailAlign 恢复业务 inline 值
        fx_rail = page.evaluate("""() => {
          const d = document.getElementById('rtAuto');
          const r1 = window.inkline.dock.alignRail('rtAuto', '#rtFixedTitle');
          return {dy: r1.itemTop - r1.titleTop, itemTop: r1.itemTop, titleTop: r1.titleTop};
        }""")
        ok(abs(fx_rail["dy"]) < 0.5 and abs(fx_rail["itemTop"] - 18) < 1.5, f"固定页头标题经 alignRail(id, selector) 精确对齐（Δ={fx_rail['dy']:.2f}）")

        reset_rail = page.evaluate("""() => {
          const d = document.getElementById('rtAuto');
          window.inkline.dock.resetRailAlign(d);
          return {padTopVar: d.style.getPropertyValue('--ink-rail-pad-top'), itemTop: d.querySelector('.ink-dock-item').getBoundingClientRect().top};
        }""")
        ok(reset_rail["padTopVar"] == "34px" and abs(reset_rail["itemTop"] - 34) < 0.5, "resetRailAlign 恢复业务原 inline --ink-rail-pad-top 与滑块位置")

        # data-rail-align="none" 与无可见标题回退
        none_rail = page.evaluate("""() => {
          const d = document.createElement('nav');
          d.className = 'ink-dock ink-dock--rail';
          d.id = 'rtNone';
          d.setAttribute('data-rail-align', 'none');
          d.innerHTML = '<span class="ink-dock-pill"></span><button class="ink-dock-item">A</button>';
          document.body.appendChild(d);
          window.inkline.dock.refresh(d);
          const t = d.querySelector('.ink-dock-item').getBoundingClientRect().top;
          d.remove();
          return t;
        }""")
        ok(abs(none_rail - 12) < 0.5, "data-rail-align=none 时不做标题对齐，保持 12px 默认顶部内衬")

        # 显式切换 rail 后 ArrowDown 键盘移动与 pill 跟随
        page.evaluate("""() => {
          const d = document.createElement('nav');
          d.className = 'ink-dock ink-dock--rail';
          d.id = 'rtKb';
          d.setAttribute('data-rail-align', 'none');
          d.innerHTML = '<button class="ink-dock-item" data-key="a">A</button><button class="ink-dock-item" data-key="b">B</button>';
          document.body.appendChild(d);
          window.inkline.initDocks(document);
          d.querySelector('[data-key=a]').focus();
        }""")
        page.keyboard.press("ArrowDown")
        kb_rail = page.evaluate("""() => {
          const d = document.getElementById('rtKb');
          const sel = d.querySelector('[aria-selected=true]').dataset.key;
          const firstTop = d.querySelectorAll('.ink-dock-item')[1].getBoundingClientRect().top - d.getBoundingClientRect().top;
          const pillY = parseFloat(d.style.getPropertyValue('--dock-y'));
          d.remove();
          return {sel, diff: Math.abs(firstTop - pillY)};
        }""")
        ok(kb_rail["sel"] == "b" and kb_rail["diff"] < 0.5, "Rail 纵向 ArrowDown 选中下一槽且单滑块 y 精确跟随")

        page.evaluate("""() => {
          document.getElementById('rtAuto').remove();
          document.getElementById('rtFixedHeader').remove();
          document.getElementById('rtDocTitle').remove();
          document.getElementById('rtDummy').remove();
          window.scrollTo(0, 0);
        }""")

        # 5. selectDock 容错与 Dock 行为
        r = page.evaluate("""() => {
          try { window.inkline.selectDock('not-exist-dock', null); } catch (e) { return 'throw:' + e.message; }
          const item = document.querySelector('#inkDock .ink-dock-item[data-key="components"]');
          window.inkline.selectDock('inkDock', item);
          return document.querySelector('#inkDock [aria-selected="true"]').getAttribute('data-key');
        }""")
        ok(r == "components", "selectDock 对不存在字符串 id 静默返回不抛错，正常 id 选中正常")
        page.evaluate("window.inkline.selectDock(document.getElementById('inkDock'), document.querySelector('#inkDock [data-key=\"overview\"]'))")

        r = page.evaluate("""() => {
          let actionCount = 0;
          const fn = () => actionCount++;
          document.addEventListener('inkline:dock-action', fn);
          document.getElementById('tab-record').click();
          document.removeEventListener('inkline:dock-action', fn);
          return {actionCount, sel: document.querySelector('#inkDock [aria-selected="true"]').dataset.key};
        }""")
        ok(r["actionCount"] == 1 and r["sel"] == "overview", "中心记一笔动作只派发 inkline:dock-action 且不改变当前选中 tab")

        # 6. system 主题跟随与事件派发
        page.evaluate("""() => {
          window.__themeEvents = [];
          window.__onTheme = e => window.__themeEvents.push(e.detail);
          document.addEventListener('inkline:theme', window.__onTheme);
          window.inkline.theme.set('system');
        }""")
        page.emulate_media(color_scheme="dark")
        page.wait_for_timeout(120)
        st = page.evaluate("""() => ({
          theme: document.documentElement.getAttribute('data-theme'),
          icon: document.querySelector('#themeIcon use').getAttribute('href'),
          events: window.__themeEvents,
          meta: document.querySelector('meta[name="theme-color"]').getAttribute('content'),
        })""")
        ok(st["theme"] == "dark" and st["icon"] == "#i-sun" and any(e.get("effective") == "dark" for e in st["events"]) and st["meta"] == "#000000", "system 模式下系统切深色派发 inkline:theme 并同步图标与 theme-color")
        page.emulate_media(color_scheme="light")
        page.wait_for_timeout(120)
        ok(page.evaluate("() => document.documentElement.getAttribute('data-theme')") == "light", "system 模式下系统切回浅色同步生效")
        page.evaluate("""() => {
          document.removeEventListener('inkline:theme', window.__onTheme);
          window.inkline.theme.set('light');
        }""")

        # 7. 收支翻转与涨跌解耦
        r = page.evaluate("""() => {
          window.inkline.income.set({palette: 'vivid', incomeIsRed: true});
          const i1 = getComputedStyle(document.querySelector('.ink-income')).color;
          window.inkline.income.set({incomeIsRed: false});
          const i2 = getComputedStyle(document.querySelector('.ink-income')).color;
          const pos = getComputedStyle(document.querySelector('.is-pos')).color;
          window.inkline.income.set({palette: 'soft', incomeIsRed: true});
          return {flipped: i1 !== i2, i1, i2, pos};
        }""")
        ok(r["flipped"], "红收绿支/红支绿收切换后 .ink-income 计算颜色实际翻转")

        # 8. 缩放互斥与步进边界
        r = page.evaluate("""() => {
          window.inkline.scale.setLevel(2);
          window.inkline.scale.setCustom(1.3);
          const s1 = window.inkline.scale.get();
          window.inkline.scale.setCustom(1.005);
          const s2 = window.inkline.scale.get();
          window.inkline.scale.reset();
          return {s1, s2};
        }""")
        ok(r["s1"]["level"] == 0 and abs(r["s1"]["custom"] - 1.3) < 1e-9 and r["s2"]["userScale"] == 1, "自定义缩放与档位互斥及 1 容差回档位规则符合契约")

        # 9. 纸张不反色与撕边
        r = page.evaluate("""() => {
          window.inkline.theme.set('dark');
          const p = document.getElementById('demoPaper');
          const cs = getComputedStyle(p);
          const out = {bg: cs.backgroundColor, cp: cs.clipPath.slice(0, 20)};
          window.inkline.theme.set('light');
          return out;
        }""")
        ok(r["bg"] == "rgb(255, 254, 250)" and r["cp"].startswith("polygon("), "纸张夜间保持 #FFFEFA 不反色且 JS 撕边 polygon 已生成")

        # 10. 外部三件套独立引入与单文件内联一致
        ext = browser.new_page(viewport={"width": 390, "height": 844})
        ext_errs = []
        ext.on("pageerror", lambda e: ext_errs.append(str(e)))
        tmp_html = ROOT / ".tmp-external-test.html"
        try:
            tmp_html.write_text(f"""<!doctype html><html><head>
              <link rel="stylesheet" href="{(ROOT / 'tokens/inkline.tokens.css').as_uri()}">
              <link rel="stylesheet" href="{(ROOT / 'css/inkline.css').as_uri()}">
              </head><body><button class="ink-btn ink-btn--sm" id="b">确定</button><script src="{(ROOT / 'js/inkline.js').as_uri()}"></script></body></html>""", encoding="utf-8")
            ext.goto(tmp_html.as_uri())
            ext.wait_for_function("window.inkline && document.documentElement.getAttribute('data-theme')")
            ext.evaluate("window.inkline.theme.set('dark')")
            ok(ext.evaluate("""() => parseFloat(getComputedStyle(document.getElementById('b')).height) >= 34 && getComputedStyle(document.documentElement).getPropertyValue('--ink-cap-bg').trim() === '#2E2E2E'""") and not ext_errs, "外部 link/script 三件套模式正常初始化且无运行错误")
        finally:
            if tmp_html.exists():
                tmp_html.unlink()

        ok(not console_errors, f"演示页全程 0 console error（实际 {len(console_errors)}）")
        ok(not page_errors, f"演示页全程 0 pageerror（实际 {len(page_errors)}）")
        ok(not external_reqs, f"演示页 0 外部网络请求（实际 {len(external_reqs)}）")
        browser.close()

    print(f"\n结果：{passed} 通过 / {failed} 失败")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    sys.exit(run())
