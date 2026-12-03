# T16-02：书架编辑无法关联已有书籍

## 方法与设计依据

白盒测试：沿“已有独立书籍 → 用户创建的书架 → Edit → 编辑关联”路径检查实现。
前端 [bookstack.tsx](../../frontend/src/slices/bookstack.tsx) 的 `ShelfFormPage`（第 282 行起）只保存 `name`、`description`、`tags`，无书籍选择状态或关联控件。
后端 [bookstack.ts](../../backend/src/slices/bookstack.ts) 的 `PUT /api/shelves/:id`（第 268 行更新语句）也只更新这三类元数据。
使用普通书架避开 `is_bootstrap` 禁止编辑分支，先创建一本独立书籍确保存在可关联对象。

## 需求依据

[需求文档](../../requirements/requirements.yaml)：REQ-4 明确包含 related books，REQ-4.5 明确支持 related-book editing。
[书架编辑参考图](../../requirements/reference/edit_shelve.png) 包含 Books on this shelf 和 Add books to this shelf 两个区域，以及添加和移除关联操作。
不要求特定控件标签或拖拽形式，只要求能够修改关联。

## 与已有测试的区别

[REQ-4.5.spec.ts](../baseline/REQ-4.5.spec.ts) 只检查名称、描述等普通元数据的保存和取消；
[REQ-5.6.spec.ts](../baseline/REQ-5.6.spec.ts) 是在书架下新建书籍，不是编辑已有书籍的书架关联。
本用例覆盖书架编辑中选择已有独立书籍的能力。

## 前置条件与复现步骤

匿名浏览器，按 [README](README.md) 启动应用。

1. 点击 Books → Create New Book，Name 填 `T16 Existing Book`，点击 Save Book，确认详情打开。
2. 点击 Shelves → Benchmark Bootstrap Shelf → New Shelf。
3. Name 填 `T16 Editable Shelf`，点击 Save Shelf。
4. 在 Shelf list 点击 `T16 Editable Shelf`，再点击详情右侧 Edit。
5. 检查整个 Edit Shelf 页面，寻找能把已有 `T16 Existing Book` 关联到该书架的入口。

## 预期与实际

预期：能够选择已有书籍作为关联书籍，保存后该书出现在当前书架的 Book list 中。

实际：页面只有 Name、Description、Tags、Cancel、Save Shelf，没有任何书籍关联区域或入口，流程在选择关联时被阻断。
本用例不要求助教点击实现中不存在的按钮，也不把“创建新书”当作编辑已有书籍关联的替代行为。

## 证据与自动化

- [实际完整编辑页](assets/T16-02.png)
- [结构化记录](assets/results.json)：T16-02 列出主区域文字和全部表单控件。
- [复现脚本](reproduce.mjs)：运行方式见 [README](README.md)。
