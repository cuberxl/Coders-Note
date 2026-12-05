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

  var MARKER = /^(:{3,})\s*([a-zA-Z]+)\s*(?:\[([^\]]*)\])?\s*$/;
  var CLOSE = /^(:{3,})\s*$/;

  function markerOf(p) {
    if (!p || p.nodeType !== 1 || p.tagName !== 'P') return null;
    var m = p.textContent.trim().match(MARKER);
    if (!m) return null;
    return { colons: m[1].length, type: m[2].toLowerCase(), title: m[3] || '' };
  }

  function isClose(p) {
    if (!p || p.nodeType !== 1 || p.tagName !== 'P') return false;
    return CLOSE.test(p.textContent.trim());
  }

  function buildCallout(title, nodes) {
    var details = document.createElement('details');
    details.className = 'lg-callout lg-info';

    var summary = document.createElement('summary');
    var span = document.createElement('span');
    span.className = 'lg-title';
    span.textContent = title || '提示';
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
    var children = root.children.slice();

    for (var i = 0; i < children.length; i++) {
      var start = children[i];
      var mk = markerOf(start);
      if (!mk || mk.type !== 'info') continue;

      var collected = [];
      var endNode = null;
      var cursor = start.nextElementSibling;

      while (cursor) {
        if (isClose(cursor)) { endNode = cursor; break; }
        collected.push(cursor);
        cursor = cursor.nextElementSibling;
      }

      if (!endNode) continue;

      var callout = buildCallout(mk.title, collected);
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
      for (var k = 0; k < 3; k++) {
        if (!processOnce(root)) break;
      }
    } catch (err) {
      console.warn('[折叠框] 解析中止：', err);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
