/**
 * 洛谷风格 Markdown 扩展语法的前端解析器
 *
 * 支持：
 *   :::info[标题]{open}  ...  :::
 *   :::success / :::warning / :::error   （同上，{open} 可选）
 *   :::epigraph[——作者]  ...  :::
 *   :::align{center} / :::align{right}  ...  :::
 *   嵌套：外层比内层多一个冒号，如 ::::warning 包 :::info
 *
 * 原理：kramdown 不认识 :::，会把它渲染成普通段落文本，
 * 这里扫描段落，把首尾的 ::: 标记之间内容搬进新的容器元素。
 */
(function () {
  'use strict';

  var CALLOUT = { info: 1, success: 1, warning: 1, error: 1 };
  var PARA_SELECTOR = '.markdown-body p, .markdown-body li > p';

  function parseMarker(text) {
    var m = text.match(/^:(:{2,})\s*([a-z]+)(?:\[([^\]]*)\])?(\{[^}]*\})?\s*$/i);
    if (!m) return null;
    return {
      fences: m[1].length + 1,
      type: m[2].toLowerCase(),
      title: m[3] || '',
      flags: m[4] || ''
    };
  }

  // 把一段「起始标记 … 结束标记」之间的节点收进来
  function collect(startP, marker) {
    var nodes = [];
    var cur = startP.nextElementSibling;
    var endP = null;

    while (cur) {
      var text = (cur.textContent || '').trim();
      if (/^:{3,}\s*$/.test(text)) { endP = cur; break; }
      nodes.push(cur);
      cur = cur.nextElementSibling;
    }
    return { nodes: nodes, endP: endP };
  }

  function buildCallout(marker, collected) {
    var type = CALLOUT[marker.type] ? marker.type : 'info';
    var isAlign = marker.type === 'align';
    var isEpigraph = marker.type === 'epigraph';

    var container = document.createElement(isEpigraph ? 'div' : 'details');
    container.className = isEpigraph
      ? 'lg-epigraph'
      : 'lg-callout lg-' + (isAlign ? 'align' : type);

    if (isAlign) {
      var dir = (marker.flags.match(/[{}]\s*(center|right)\s*[}]/i) || [])[1] || 'center';
      container.className = 'lg-align-' + dir.toLowerCase();
    }

    // 引言直接放内容，不折叠
    if (isEpigraph) {
      var body = document.createElement('div');
      collected.nodes.forEach(function (n) { body.appendChild(n); });
      container.appendChild(body);
      if (marker.title) {
        var cite = document.createElement('span');
        cite.className = 'lg-cite';
        cite.textContent = marker.title;
        container.appendChild(cite);
      }
      return container;
    }

    // 折叠框
    var summary = document.createElement('summary');
    var titleSpan = document.createElement('span');
    titleSpan.className = 'lg-title';
    if (marker.title) {
      // 标题里的 LaTeX 交给 MathJax 处理，用 $...$ 包裹原样写入
      titleSpan.textContent = marker.title;
    } else {
      var labels = { info: '提示', success: '成功', warning: '警告', error: '错误' };
      titleSpan.textContent = labels[type] || '提示';
    }
    summary.appendChild(titleSpan);
    container.appendChild(summary);

    var content = document.createElement('div');
    content.className = 'lg-body';
    collected.nodes.forEach(function (n) { content.appendChild(n); });
    container.appendChild(content);

    if (/\bopen\b/i.test(marker.flags)) container.open = true;
    return container;
  }

  function processParagraphs(root) {
    var paras = Array.prototype.slice.call(root.querySelectorAll(PARA_SELECTOR));
    paras.forEach(function (p) {
      if (!p.isConnected) return;
      var marker = parseMarker((p.textContent || '').trim());
      if (!marker) return;
      if (!CALLOUT[marker.type] && marker.type !== 'epigraph' && marker.type !== 'align') return;

      var collected = collect(p, marker);
      if (!collected.endP) return; // 没有闭合标记，跳过

      var block = buildCallout(marker, collected);
      p.parentNode.insertBefore(block, p);
      p.remove();
      collected.endP.remove();
    });
  }

  function boot() {
    var root = document.querySelector('.markdown-body');
    if (!root) return;

    // 多轮处理以支持嵌套
    for (var i = 0; i < 5; i++) processParagraphs(root);

    // 通知 MathJax 重新排版新插入的公式
    if (window.MathJax && window.MathJax.typesetPromise) {
      window.MathJax.typesetPromise().catch(function () {});
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
