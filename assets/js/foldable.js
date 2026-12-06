/**
 * 折叠框 + 标签页解析器
 *
 * 写法：
 *
 *   :::success[代码模板]
 *
 *   [cpp]
 *
 *   ```cpp
 *   ...
 *   ```
 *
 *   [python]
 *
 *   ```python
 *   ...
 *   ```
 *
 *   :::
 *
 * 方括号里的任意文字都会变成标签名（可自命名：[暴力] / [优化] / [STL 写法]）。
 *
 * 原则：只移动节点，绝不整体重写 innerHTML，保护 MathJax 渲染结果。
 */
(function () {
  'use strict';

  var MARKER = /^(:{3,})\s*([a-zA-Z]+)\s*(?:\[([^\]]*)\])?(\{[^}]*\})?\s*$/;
  var CLOSE = /^(:{3,})$/;
  var TAB = /^\[([^\]]+)\]$/;

  var TYPES = {
    info: { label: '提示' },
    success: { label: '代码模板' },
    warning: { label: '警告' },
    error: { label: '错误' }
  };

  var ICONS = {
    info: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 11v6"/><circle cx="12" cy="7.2" r="1.15" fill="currentColor" stroke="none"/></svg>',
    success: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.2 4.2L19 7"/></svg>',
    warning: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 6v7"/><circle cx="12" cy="17.2" r="1.15" fill="currentColor" stroke="none"/></svg>',
    error: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>'
  };

  function markerOf(p) {
    if (!p || p.nodeType !== 1 || p.tagName !== 'P') return null;
    var m = p.textContent.trim().match(MARKER);
    if (!m) return null;
    var type = m[2].toLowerCase();
    if (!TYPES[type]) return null;
    return { colons: m[1].length, type: type, title: m[3] || '', flags: m[4] || '' };
  }

  function isClose(p) {
    if (!p || p.nodeType !== 1 || p.tagName !== 'P') return false;
    return CLOSE.test(p.textContent.trim());
  }

  function tabName(p) {
    if (!p || p.nodeType !== 1 || p.tagName !== 'P') return null;
    var m = p.textContent.trim().match(TAB);
    return m ? m[1] : null;
  }

  // ---- 从收集到的节点里切分出标签页 ----
  // 返回 { tabs: [{name, nodes}], loose: [...] } 或 null（没有标签）
  // loose = 第一个标签之前的散内容
  function extractTabs(nodes) {
    var tabs = [];
    var loose = [];
    var current = null;
    var seenTab = false;

    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      var name = tabName(n);

      if (name) {
        seenTab = true;
        current = { name: name, nodes: [], labelNode: n };
        tabs.push(current);
        continue;
      }

      if (current) current.nodes.push(n);
      else if (!seenTab) loose.push(n);
    }

    if (tabs.length === 0) return null;
    return { tabs: tabs, loose: loose };
  }

  function buildTabs(tabs) {
    var wrap = document.createElement('div');
    wrap.className = 'lg-tabs';

    var bar = document.createElement('div');
    bar.className = 'lg-tabbar';
    bar.setAttribute('role', 'tablist');

    var panels = document.createElement('div');
    panels.className = 'lg-tabpanels';

    var buttons = [];

    tabs.forEach(function (tab, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lg-tab';
      btn.textContent = tab.name;
      btn.setAttribute('role', 'tab');
      if (idx === 0) btn.classList.add('is-active');

      var panel = document.createElement('div');
      panel.className = 'lg-tabpanel';
      if (idx !== 0) panel.hidden = true;

      // 把该标签下的内容节点移进面板（移动，不是复制）
      tab.nodes.forEach(function (n) {
        if (n.parentNode) panel.appendChild(n);
      });

      // 标签段落本身也要移除：它不在 nodes 里，需要单独清理
      if (tab.labelNode && tab.labelNode.parentNode) {
        tab.labelNode.parentNode.removeChild(tab.labelNode);
      }

      btn.addEventListener('click', function () {
        buttons.forEach(function (b) {
          b.classList.remove('is-active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-selected', 'true');

        Array.prototype.forEach.call(panels.children, function (pnl) {
          pnl.hidden = pnl !== panel;
        });
      });

      btn.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
      buttons.push(btn);
      bar.appendChild(btn);
      panels.appendChild(panel);
    });

    wrap.appendChild(bar);
    wrap.appendChild(panels);
    return wrap;
  }

  function buildCallout(mk, nodes) {
    var meta = TYPES[mk.type] || TYPES.info;

    var details = document.createElement('details');
    details.className = 'lg-callout lg-' + mk.type;
    if (/\bopen\b/i.test(mk.flags)) details.open = true;

    var summary = document.createElement('summary');

    var icon = document.createElement('span');
    icon.className = 'lg-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = ICONS[mk.type] || ICONS.info;
    summary.appendChild(icon);

    var span = document.createElement('span');
    span.className = 'lg-title';
    span.textContent = mk.title || meta.label;
    summary.appendChild(span);

    details.appendChild(summary);

    var body = document.createElement('div');
    body.className = 'lg-body';

    var extracted = extractTabs(nodes);

    if (extracted && extracted.tabs.length > 1) {
      // 标签之前的散内容先放进去
      extracted.loose.forEach(function (n) {
        if (n.parentNode) body.appendChild(n);
      });
      body.appendChild(buildTabs(extracted.tabs));
    } else {
      nodes.forEach(function (n) {
        if (n.parentNode) body.appendChild(n);
      });
    }

    details.appendChild(body);
    return details;
  }

  function processOnce(root) {
    var changed = false;
    var children = Array.prototype.slice.call(root.children);

    for (var i = 0; i < children.length; i++) {
      var start = children[i];
      var mk = markerOf(start);
      if (!mk) continue;

      var collected = [];
      var endNode = null;
      var cursor = start.nextElementSibling;

      while (cursor) {
        if (isClose(cursor)) { endNode = cursor; break; }
        collected.push(cursor);
        cursor = cursor.nextElementSibling;
      }

      if (!endNode) continue;

      var callout = buildCallout(mk, collected);
      start.parentNode.insertBefore(callout, start);
      start.parentNode.removeChild(start);
      endNode.parentNode.removeChild(endNode);

      changed = true;
    }

    return changed;
  }

  function boot() {
    var root = document.querySelector('.markdown-body');
    if (!root) return;

    try {
      for (var k = 0; k < 5; k++) {
        if (!processOnce(root)) break;
      }
    } catch (err) {
      console.warn('[折叠框] 解析中止：', err);
    }
  }

  function schedule() {
    if (document.readyState === 'complete') {
      boot();
      return;
    }
    window.addEventListener('load', function () {
      setTimeout(boot, 100);
    }, { once: true });
    setTimeout(function () {
      if (!document.querySelector('details.lg-callout')) boot();
    }, 1500);
  }

  schedule();
})();
