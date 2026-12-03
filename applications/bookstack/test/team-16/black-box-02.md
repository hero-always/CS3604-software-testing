# T16-04：无法为书籍设置可选封面

## 方法与设计依据

黑盒功能测试：覆盖“用户希望设置封面”这一可选功能分支，检查创建及编辑表单是否能进入封面设置流程。
“可选”表示用户可以不填写，不表示实现可以完全省略该功能。

## 需求依据

[需求文档](../../requirements/requirements.yaml)：REQ-5.3 规定书籍可以有可选封面，REQ-5.4 规定编辑时保留可选封面及其保存、取消规则。
[创建书籍参考图](../../requirements/reference/create_book.png) 明确显示 Cover image 入口。
本测试不规定文件格式、大小、裁切方式或存储方式；这些规则未被需求定义。

## 与已有测试的区别

[REQ-5.3.spec.ts](../baseline/REQ-5.3.spec.ts) 和 [REQ-5.4.spec.ts](../baseline/REQ-5.4.spec.ts) 仅输入 Name、Description、Tags，始终不设置封面。
本用例检查封面分支，不重复普通元数据保存，也不重复描述富文本或默认模板测试。

## 前置条件与复现步骤

匿名浏览器，按 [README](README.md) 启动应用。无需准备图片文件，因为失败发生在选择图片之前。

1. 点击 Books → Create New Book。
2. 检查整个表单，寻找封面设置入口，包括折叠区域、图片选择、文件输入或其他等效操作。
3. Name 填 `T16-04 Book`，点击 Save Book。
4. 详情页点击右侧 Edit，再检查整个表单是否提供封面设置入口。

## 预期与实际

预期：用户能够选择进入封面设置流程；也能够选择不设置封面。

实际：新建、编辑表单均只有 Name、Description、Tags 和保存/取消按钮，没有封面入口，无法执行设置封面的分支。
不将新建和编辑的同一功能缺失拆为两个测试。

## 证据与自动化

- [新建表单](assets/T16-04-create.png)、[编辑表单](assets/T16-04.png)
- [结构化记录](assets/results.json)：T16-04 的完整控件清单中没有图片/文件/封面控件。
- [复现脚本](reproduce.mjs)：运行方式见 [README](README.md)。
