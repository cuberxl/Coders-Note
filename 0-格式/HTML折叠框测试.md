## HTML 折叠框测试

[**返回上一页**](https://cuberxl.github.io/Coders-Note/)

[**返回首页**](https://cuberxl.github.io/Coders-Note/)

---

#### *HTML Details Test*

---

#### $\S$ 测试：标准写法

<details class="lg-callout lg-info">
<summary>提示框</summary>

正文段落。**加粗**、`行内代码`、[链接](https://cuberxl.github.io/Coders-Note/)。

</details>

---

#### $\S$ 测试：含公式

<details class="lg-callout lg-success">
<summary>公式</summary>

设 $f[i]$ 表示前 $i$ 个数的最大和，则

$$
f[i] = \max(f[i-1], f[i-1] + a[i])
$$

这里的 $a[i]$ 是第 $i$ 个数。

</details>

---

#### $\S$ 测试：含代码

<details class="lg-callout lg-warning">
<summary>代码</summary>

```cpp
int main() {
    cout << "hello" << endl;
    return 0;
}
```

</details>

---

#### $\S$ 结论

如果四个框都正常显示，说明「HTML 块 + 空行」这条路径可行。
