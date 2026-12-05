## HTML 折叠框测试

[**返回上一页**](https://cuberxl.github.io/Coders-Note/)

[**返回首页**](https://cuberxl.github.io/Coders-Note/)

---

#### *HTML Details Test*

---

#### $\S$ 测试一：只有文字

<details class="lg-callout lg-info" open>
<summary>提示框</summary>
<div class="lg-body">

这是一条普通提示。**加粗**、`行内代码`、[链接](https://cuberxl.github.io/Coders-Note/) 都应该正常。

</div>
</details>

---

#### $\S$ 测试二：包含公式

<details class="lg-callout lg-success">
<summary>公式也能渲染</summary>
<div class="lg-body">

设 $f[i]$ 表示前 $i$ 个数的最大和，则

$$
f[i] = \max(f[i-1], f[i-1] + a[i])
$$

这里的 $a[i]$ 是第 $i$ 个数。

</div>
</details>

---

#### $\S$ 测试三：包含代码块

<details class="lg-callout lg-warning">
<summary>代码块</summary>
<div class="lg-body">

```cpp
int main() {
    cout << "hello" << endl;
    return 0;
}
```

</div>
</details>

---

#### $\S$ 测试四：包含列表

<details class="lg-callout lg-error">
<summary>列表</summary>
<div class="lg-body">

- 第一项
- 第二项
  - 嵌套项

</div>
</details>

---

#### $\S$ 结论

如果上面四个框都正常显示、内容也正常渲染，说明这条路可行。
