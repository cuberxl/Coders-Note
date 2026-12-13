#!/usr/bin/env node
/**
 * 检查 Markdown 里会被 Jekyll/Liquid 误解析的片段。
 *
 * C++ 代码里的 {{ 或 {% 会被 Liquid 当成模板语法，导致构建失败。
 * 本脚本扫描所有代码块，发现这类片段就报错退出（退出码 1），
 * 让 CI 在构建前拦截。
 *
 * 用法：node .github/scripts/check-liquid-risk.js [根目录]
 */
const fs = require('fs');
const path = require('path');

const ROOT = process.argv[2] || '.';
const SKIP = new Set(['.git', '.github', 'assets', '_includes', 'vendor', 'node_modules']);
const FENCE = String.fromCharCode(96, 96, 96);

function walk(dir, base = dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, base, out);
    else if (e.name.endsWith('.md')) out.push(path.relative(base, p).split(path.sep).join('/'));
  }
  return out;
}

const problems = [];

for (const rel of walk(ROOT)) {
  const lines = fs.readFileSync(path.join(ROOT, rel), 'utf8').split('\n');
  let inCode = false;

  lines.forEach((line, i) => {
    if (line.trimStart().startsWith(FENCE)) { inCode = !inCode; return; }
    if (!inCode) return;

    // 已经是安全的写法：{ { 或 { % 有空格
    if (/\{\{|\{%/.test(line)) {
      problems.push({ file: rel, line: i + 1, text: line.trim() });
    }
  });
}

if (problems.length === 0) {
  console.log('✓ 未发现 Liquid 语法风险');
  process.exit(0);
}

console.error('✗ 发现 ' + problems.length + ' 处 Liquid 语法风险：');
console.error('  代码块里的 {{ 或 {% 会被 Jekyll 当成模板语法，导致构建失败。\n');

for (const p of problems) {
  console.error('  ' + p.file + ':' + p.line);
  console.error('      ' + p.text.slice(0, 100));
}

console.error('\n修复方法：在花括号之间加空格，例如 pr{{...}} → pr{ {...} }。');
console.error('（C++ 语义等价，不影响编译）');
process.exit(1);
