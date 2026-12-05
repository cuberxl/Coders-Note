/**
 * 极简折叠框解析器
 *
 * 只支持：:::info[标题]  ...  :::
 * 原则：只移动节点，绝不整体重写 innerHTML，保证 MathJax 渲染结果不被破坏。
 *
 * 处理流程：
 *   1. 遍历 .markdown-body 的直接子元素
 *   2. 找到文本为 ":::info[标题]" 的 <p>
 *   3. 向后收集兄弟节点，直到遇到文本为 ":::" 的 <p>
 *   4. 把这些节点用 appendChild 移进 <details>
 *   5. 整体插回原位置
 */
(function () {
  'use strict';

  // 匹配合法标记；返回 { type, title } 或 null
  function parseMarker(text) {
    var m = text.trim().match(/^(:{3,})\s*([a-zA-Z]+)\s*(?:\[([^\]]*)\])?\s*$/);
    if (!m) return null;
    return {
      colons: m[1].length,
      type: m[2].toLowerCase(),
      title: m[3] || ''
    };
  }

  function isCloseMarker(text) {
    var m = text.trim().match(/^(:{3,})$/);
    return m ? m[1].length : 0;
  }

  // 只处理最简单的 <p> 包裹：<p>:::info[标题]</p>
  function isMarkerParagraph(node) {
    if (!node || node.nodeType !== 1 || node.tagName !== 'P') return null;
    return parseMarker(node.textContent);
  }

  function isCloseParagraph(node, colons) {
    if (!node || node.nodeType !== 1 || node.tagName !== 'P') return false;
    return isCloseMarker(node.textContent) === colons;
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

    // appendChild 是「移动」，不是复制——节点和它的子内容（含已渲染的公式）都会保留
    nodes.forEach(function (n) {
      if (n.parentNode) body.appendChild(n);
    });

    details.appendChild(body);
    return details;
  }

  function processOnce(root) {
    var changed = false;

    // 只遍历直接子元素，不递归，避免误伤嵌套结构
    var children = Array.prototype.slice.call(root.children);

    for (var i = 0; i < children.length; i++) {
      var start = children[i];
      var marker = isMarkerParagraph(start);
      if (!marker || marker.type !== 'info') continue;

      // 向后收集，直到闭合
      var collected = [];
      var endNode = null;
      var cursor = start.nextElementSibling;

      while (cursor) {
        if (isCloseParagraph(cursor, marker.colons)) {
          endNode = cursor;
          break;
        }
        collected.push(cursor);
        cursor = cursor.nextElementSibling;
      }

      if (!endNode) continue; // 没闭合，跳过

      // 构建并插入
      var callout = buildCallout(marker.title, collected);
      start.parentNode.insertBefore(callout, start);

      // 移除标记段落
      if (start.parentNode) start.parentNode.removeChild(start);
      if (endNode.parentNode) endNode.parentNode.removeChild(endNode);

      changed = true;
    }

    return changed;
  }

  function boot() {
    var root = document.querySelector('.markdown-body');
    if (!root) return;

    try {
      // 最多处理 3 轮（为将来支持嵌套留余量）
      for (var k = 0; k < 3; k++) {
        if (!processOnce(root)) break;
      }
    } catch (err) {
      // 任何异常都不影响页面，保持原样
      console.warn('[折叠框] 解析中止：', err);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
