# T16-03：书籍描述不支持富文本编辑

## 方法与设计依据

黑盒功能测试：按照需求和参考界面，检查创建、编辑书籍时能否为描述中的一段文字设置格式，例如加粗。
不将某种 HTML 输入语法、编辑器实现或工具栏标签作为需求，只检查是否提供富文本编辑能力。

## 需求依据

[需求文档](../../requirements/requirements.yaml)：REQ-5.3 明确说明 Description supports rich text；REQ-5.4 要求编辑保留富文本描述。
[创建书籍参考图](../../requirements/reference/create_book.png) 的 Description 区域有加粗、斜体、链接和列表格式工具。

## 与已有测试的区别

[REQ-5.3.spec.ts](../baseline/REQ-5.3.spec.ts) 和 [REQ-5.4.spec.ts](../baseline/REQ-5.4.spec.ts) 均只输入普通文字描述，检查创建、编辑或取消。
没有选择带格式内容，也没有验证富文本编辑能力。本用例与封面和模板测试使用不同的需求能力及判定条件。

## 前置条件与复现步骤

匿名浏览器，按 [README](README.md) 启动应用。

1. 点击 Books → Create New Book。
2. 检查 Description 区域及整个表单，寻找富文本格式操作入口。
3. 在 Description 输入 `Team 16 formatted description`，选中其中 `formatted`，检查是否能将选中文字设为加粗。
4. Name 填 `T16-03 Book`，点击 Save Book。
5. 详情页点击右侧 Edit，再检查 Description 是否提供富文本编辑能力。

## 预期与实际

预期：能够编辑带格式的描述，例如将选中的文字加粗，并能保存、重新编辑此描述。

实际：新建和编辑页均只有一个普通多行文本框，没有格式工具、富文本编辑区域或其他格式编辑入口。
流程在格式编辑阶段被阻断，不是要求系统接受任意 HTML 代码。

## 证据与自动化

- [新建表单](assets/T16-03-create.png)、[编辑表单](assets/T16-03.png)
- [结构化记录](assets/results.json)：T16-03 列出创建和编辑的所有控件；富文本可编辑区域和 iframe 数量为零。
- [复现脚本](reproduce.mjs) 对两种表单做控件检查，不执行手动步骤中的文字选择；完整运行方式见 [README](README.md)。
