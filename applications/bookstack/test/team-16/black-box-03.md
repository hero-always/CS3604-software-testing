# T16-05：无法选择书籍的默认页面模板

## 方法与设计依据

黑盒功能测试：覆盖“选择默认页面模板”分支，检查新建和编辑书籍时能否进入模板选择流程。
与封面、描述格式分别验证不同的业务能力，不要求特定模板名称、模板数量或菜单形式。

## 需求依据

[需求文档](../../requirements/requirements.yaml)：REQ-5.3 规定可以选择默认页面模板，REQ-5.4 规定编辑时保留所选默认页面模板，并遵循保存和取消的持久化规则。
[创建书籍参考图](../../requirements/reference/create_book.png) 明确显示 Default Page Template 入口。
需求没有规定模板目录内容，本测试不提出任何特定模板必须存在的要求。

## 与已有测试的区别

[REQ-5.3.spec.ts](../baseline/REQ-5.3.spec.ts) 和 [REQ-5.4.spec.ts](../baseline/REQ-5.4.spec.ts) 均不选择模板，只填写三个基础元数据字段。
本测试新增模板选择能力的覆盖；同一缺失在创建、编辑两种模式下合并报告。

## 前置条件与复现步骤

匿名浏览器，按 [README](README.md) 启动应用。

1. 点击 Books → Create New Book。
2. 检查整个表单，寻找默认页面模板的选择入口或折叠区域。
3. Name 填 `T16-05 Book`，点击 Save Book。
4. 详情页点击右侧 Edit，再检查是否提供默认页面模板选择入口。

## 预期与实际

预期：有可用的默认页面模板选择流程，用户能够配置该书籍的默认页面模板。

实际：新建和编辑页面只有 Name、Description、Tags、Cancel、Save Book，没有模板入口，流程在选择阶段被阻断。
此处未测试某个未规定的具体模板，也未推断模板对页面正文的未规定生成规则。

## 证据与自动化

- [新建表单](assets/T16-05-create.png)、[编辑表单](assets/T16-05.png)
- [结构化记录](assets/results.json)：T16-05 的创建、编辑控件列表。
- [复现脚本](reproduce.mjs)：运行方式见 [README](README.md)。
