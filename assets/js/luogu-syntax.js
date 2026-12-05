/**
 * 洛谷风格 Markdown 扩展语法的前端解析器
 *
 * 支持：
 *   :::info[标题]{open}  ...  :::
 *   :::success / :::warning / :::error
 *   :::epigraph[——作者]  ...  :::
 *   :::align{center} / :::align{right}  ...  :::
 *   嵌套：外层比内层多一个冒号，如 ::::warning 包 :::info
 *
 * 原理：kramdown 不认识 :::，会把整段渲染成
 *   <p>:::info[标题]\n正文\n:::</p>
 * 本脚本扫描段落，按行识别标记并重建容器。
 */
(function () {
  'use strict';

  var LABELS = { info: '提示', success: '成功', warning: '警告', error: '错误' };

  // 匹配一行标记：:::type[title]{flags}  或  :::
  function matchOpen(line) {
    var m = line.trim().match(/^(:{3,})([a-zA-Z]+)(?:\[(.*)\])?(\{[^}]*\})?\s*$/);
    if (!m) return null;
    return {
      colons: m[1].length,
      type: m[2].toLowerCase(),
      title: m[3] || '',
      flags: m[4] || ''
    };
  }

  function isClose(line, colons) {
    var m = line.trim().match(/^(:{3,})$/);
    return !!m && m[1].length === colons;
  }

  function makeContainer(open, innerHtml) {
    var type = open.type;
    var el;

    if (type === 'epigraph') {
      el = document.createElement('div');
      el.className = 'lg-epigraph';
      var body = document.createElement('div');
      body.innerHTML = innerHtml;
      el.appendChild(body);
      if (open.title) {
        var cite = document.createElement('span');
        cite.className = 'lg-cite';
        cite.textContent = open.title;
        el.appendChild(cite);
      }
      return el;
    }

    if (type === 'align') {
      var dir = ((open.flags.match(/[{(]\s*(center|right)\s*[})]/i) || [])[1] || 'center').toLowerCase();
      el = document.createElement('div');
      el.className = 'lg-align-' + dir;
      el.innerHTML = innerHtml;
      return el;
    }

    // 折叠框
    el = document.createElement('details');
    el.className = 'lg-callout lg-' + (LABELS[type] ? type : 'info');

    var summary = document.createElement('summary');
    var span = document.createElement('span');
    span.className = 'lg-title';
    span.textContent = open.title || LABELS[type] || '提示';
    summary.appendChild(span);
    el.appendChild(summary);

    var content = document.createElement('div');
    content.className = 'lg-body';
    content.innerHTML = innerHtml;
    el.appendChild(content);

    if (/\bopen\b/i.test(open.flags)) el.open = true;
    return el;
  }

  // 把一个段落内部的 ::: 块抽取出来，返回替换后的节点列表
  function transformParagraph(p) {
    var raw = p.innerHTML;
    var lines = raw.split('\n');
    if (!lines.some(function (l) { return /^:{3,}/.test(l.trim()); })) return false;

    var out = [];
    var i = 0;
    var changed = false;

    while (i < lines.length) {
      var line = lines[i].trim();
      var open = matchOpen(line);

      if (!open) { out.push(lines[i]); i++; continue; }

      // 找到匹配的闭合行
      var depth = 0;
      var j = i + 1;
      var inner = [];
      var closed = false;

      while (j < lines.length) {
        var cur = lines[j].trim();
        var next = matchOpen(cur);
        if (next && next.colons >= open.colons) { depth++; inner.push(lines[j]); j++; continue; }
        if (depth > 0) {
          if (isClose(cur, open.colons + depth)) { depth--; inner.push(lines[j]); j++; continue; }
          inner.push(lines[j]); j++; continue;
        }
        if (isClose(cur, open.colons)) { closed = true; break; }
        inner.push(lines[j]); j++;
      }

      if (!closed) { out.push(lines[i]); i++; continue; }

      var node = makeContainer(open, inner.join('\n'));
      var holder = document.createElement('div');
      holder.appendChild(node);
      out.push('<!--LG-->' + holder.innerHTML + '<!--/LG-->');
      i = j + 1;
      changed = true;
    }

    if (!changed) return false;

    // 把标记替换成真实节点
    var tmp = document.createElement('div');
    tmp.innerHTML = out.join('\n');

    var parent = p.parentNode;
    var frag = document.createDocumentFragment();
    Array.prototype.forEach.call(tmp.childNodes, function (n) {
      if (n.nodeType === 1 && /LG/.test(n.textContent || '') && n.tagName === 'DIV' && n.querySelector('.lg-callout, .lg-epigraph, .lg-align-center, .lg-align-right')) {
        frag.appendChild(n.firstElementChild || n);
      } else {
        frag.appendChild(n);
      }
    });

    parent.replaceChild(frag, p);
    return true;
  }

  function boot() {
    var root = document.querySelector('.markdown-body');
    if (!root) return;

    // kramdown 把 ::: 段落包在 <p> 里
    var paras = Array.prototype.slice.call(root.querySelectorAll('p'));
    paras.forEach(function (p) {
      if (p.isConnected && /^:{3,}/m.test(p.textContent)) transformParagraph(p);
    });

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
