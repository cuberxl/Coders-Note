/**
 * 折叠框解析器
 *
 * 约定写法（标记独立成段，前后留空行）：
 *
 *   :::info[标题]
 *
 *   正文
 *
 *   :::
 *
 * kramdown 会渲染成：
 *   <p>:::info[标题]</p>
 *   <p>正文</p>
 *   <p>:::</p>
 *
 * 原则：只移动节点，绝不整体重写 innerHTML，保护 MathJax 渲染结果。
 */
(function () {
  'use strict';

  var MARKER = /^(:{3,})\s*([a-zA-Z]+)\s*(?:\[([^\]]*)\])?(\{[^}]*\})?\s*$/;
  var CLOSE = /^(:{3,})$/;

  // 支持的类型与默认标题
  var TYPES = {
    info: { label: '提示' },
    success: { label: '成功' },
    warning: { label: '警告' },
    error: { label: '错误' }
  };

  // 内联 SVG 图标（currentColor 随主题走）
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
    return {
      colons: m[1].length,
      type: type,
      title: m[3] || '',
      flags: m[4] || ''
    };
  }

  function isClose(p) {
    if (!p || p.nodeType !== 1 || p.tagName !== 'P') return false;
    return CLOSE.test(p.textContent.trim());
  }

  function buildCallout(method, nodes) {
    var meta = TYPES[method.type] || TYPES.info;

    var details = document.createElement('details');
    details.className = 'lg-callout lg-' + method.type;
    if (/\bopen\b/i.test(method.flags)) details.open = true;

    var summary = document.createElement('summary');

    // 圆形图标（内联 SVG）
    var icon = document.createElement('span');
    icon.className = 'lg-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = ICONS[method.type] || ICONS.info;
    summary.appendChild(icon);

    var span = document.createElement('span');
    span.className = 'lg-title';
    span.textContent = method.title || meta.label;
    summary.appendChild(span);

    details.appendChild(summary);

    var body = document.createElement('div');
    body.className = 'lg-body';

    // appendChild 是移动，节点及其子内容（含已渲染公式）原样保留
    nodes.forEach(function (n) {
      if (n.parentNode) body.appendChild(n);
    });

    details.appendChild(body);
    return details;
  }

  function processOnce(root) {
    var changed = false;
    // Element.children 是 HTMLCollection，没有 slice，必须先转成数组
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
    if (!root) {
      console.info('[折叠框] 未找到 .markdown-body');
      return;
    }

    // 诊断：统计文档里有多少个标记段落
    var ps = root.querySelectorAll('p');
    var found = 0;
    for (var i = 0; i < ps.length; i++) {
      if (/^:{3,}/.test(ps[i].textContent.trim())) found++;
    }
    console.info('[折叠框] 启动，标记段落数：' + found);

    try {
      var total = 0;
      for (var k = 0; k < 5; k++) {
        if (!processOnce(root)) break;
        total++;
      }
      var made = root.querySelectorAll('details.lg-callout').length;
      console.info('[折叠框] 完成，生成：' + made + ' 个折叠框');
    } catch (err) {
      console.warn('[折叠框] 解析中止：', err);
    }
  }

  // 等到 load（所有资源加载完，包括 Mermaid / MathJax）之后再执行，
  // 避免与它们的 DOM 操作打架。
  function schedule() {
    if (document.readyState === 'complete') {
      boot();
      return;
    }
    window.addEventListener('load', function () {
      // 再等一帧，确保其它渲染脚本先完成
      setTimeout(boot, 100);
    }, { once: true });

    // 兜底：如果 load 长时间未触发，1.5 秒后强制跑一次
    setTimeout(function () {
      if (!document.querySelector('details.lg-callout')) boot();
    }, 1500);
  }

  schedule();
})();
