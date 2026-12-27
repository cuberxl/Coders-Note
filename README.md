# Coders-Note

算法竞赛笔记。站点：[cuberxl.github.io/Coders-Note](https://cuberxl.github.io/Coders-Note/)

---

## 这个仓库有什么

- 用 **Markdown** 写的笔记，**Jekyll** 生成网页（GitHub Pages 自动构建）
- 代码块用自定义的**折叠框语法** `:::success[...]`
- 有 **Mermaid 流程图**、**MathJax 公式**
- `stats.html` 是字数/字节统计（每次推送自动更新）

---

## 换电脑后怎么配置

### 1. 装软件

| 软件 | 用途 | 地址 |
| :--- | :--- | :--- |
| **Obsidian** | 写笔记 | https://obsidian.md |
| **Git** | 同步到 GitHub | https://git-scm.com |
| **Watt Toolkit** | 加速访问 GitHub（国内直连不稳定） | 需要自己装 |

### 2. 克隆仓库

```bash
git clone https://github.com/cuberxl/Coders-Note.git
cd Coders-Note
```

### 3. 配置 Git

```bash
git config user.name cuberxl
git config user.email cuberxl@users.noreply.github.com
git config credential.helper store
```

第一次 `git push` 会要求输入：
- **Username**：`cuberxl`
- **Password**：粘贴你的 GitHub Token

> Token 在「GitHub → Settings → Developer settings → Personal access tokens」里生成，
> 需要勾选 `repo` 和 `workflow` 权限。

### 4. 让 Git 信任加速器的证书（重要）

加速器（Watt Toolkit）会用自签名证书，Git 需要指定才能连上：

```bash
git config --local http.sslCAInfo <加速器证书路径>
```

证书文件从加速器的「证书文件夹」里找，或者在打开加速器的电脑上已经生成在本仓库上一级目录（`.mitm-ca.pem`）。

### 5. Obsidian 打开仓库

- 打开 Obsidian
- 左下角选 **打开其他仓库** → **打开文件夹作为仓库**
- 选这个 `Coders-Note` 文件夹

### 6. 装 Git 插件（自动同步）

Obsidian 设置 → **第三方插件** → 关掉安全模式 → **浏览** → 搜 **Git** → 安装 → 启用

插件设置里填：

| 项 | 值 |
| :--- | :--- |
| 用户名 | `cuberxl` |
| 邮箱 | `cuberxl@users.noreply.github.com` |
| 自动拉取 | 建议开 |
| 自动推送 | 建议开 |

---

## 日常写作流程

```
1. 打开 Watt Toolkit → 点「加速」
2. 打开 Obsidian → 写笔记
3. Git 插件自动提交 + 推送（或手动 push）
```

**如果加速器关了**：`git push` 会失败（连不上 github.com）。
此时有两个办法：
- 重新开加速器
- 或者告诉管理员（我），我用 API 帮你推

---

## 笔记的格式规范

写在 `0-格式/` 目录下：

- [折叠框手册](0-格式/折叠框手册.md) —— `:::success[...]` 折叠框语法
- [LaTeX 格式符](0-格式/LaTeX格式符.md)
- [Markdown 格式符](0-格式/Markdown格式符.md)
- [Mermaid 格式符](0-格式/Mermaid格式符.md)
- [代码格式](0-格式/代码格式.md)

---

## 自动化

| 自动化 | 做什么 |
| :--- | :--- |
| `.github/workflows/stats.yml` | 每次推 Markdown 后自动重新生成 `stats.html` |
| `.github/workflows/check.yml` | 检查代码块里有没有会被 Liquid 误解析的双花括号 |

---

## 目录结构（大致）

```
0-格式/          格式参考（附录）
1B-基本语法/     语法基础
2B-基本算法/     排序、二分、前缀和等
3B-数据结构/     链表、栈、队列、KMP、Trie、堆、哈希
3P-数据结构进阶/ 并查集、树状数组、线段树
4B-搜索/          DFS、BFS
4P-搜索进阶/      双端队列 BFS
5B-图论/          最短路、最小生成树
5P-图论进阶/      最短路拓展、树上问题、连通性
6B-动态规划/      背包、线性、区间、状压 DP
6P-动态规划进阶/  各种 DP 模型
7B-贪心/          贪心题目
8B-数学/          数论、线性代数、离散数学
```
