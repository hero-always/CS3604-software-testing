# T16-08：浏览器历史切换草稿后，编辑器沿用上一份草稿内容

## 方法与设计依据

白盒状态转换测试，覆盖不同草稿 ID 之间直接切换、复用编辑器组件的路径。
[bookstack.tsx](../../frontend/src/slices/bookstack.tsx) 的 `PageEditor` 第 616–617 行只在首次挂载时用 `initial` 初始化标题和正文；
第 622 行在存在 `initial` 时提前退出，未在草稿对象变更时同步字段。
`PageViewPage` 第 685 行为不同草稿渲染相同的 `PageEditor`，没有按草稿 ID 区分组件身份。
通过浏览器历史一次返回两个条目，使路由从草稿 B 直接切换到草稿 A，覆盖同一组件接收另一份初始数据的路径。

## 需求依据

[需求文档](../../requirements/requirements.yaml) REQ-6.1：已保存的作者草稿可以从所属书籍 Page list 重新打开继续编辑；保存的标题、正文属于对应草稿。
本用例先从同一本书的 Page list 分别打开两份已保存草稿，再通过正常浏览器历史重新访问草稿 A。
不要求系统新增功能，也不依赖另一账号、私有存储注入或数据库修改。

## 与已有测试的区别

[REQ-6.1.spec.ts](../baseline/REQ-6.1.spec.ts) 只验证单份草稿在书籍和首页列表中出现；
[REQ-6.4.spec.ts](../baseline/REQ-6.4.spec.ts) 只检查单个已发布页面的阅读和编辑器初值。
没有建立两份不同内容的草稿，也没有通过历史跳转直接切换草稿身份。
与 T16-01 的收藏/最近浏览过滤、T16-02 的书籍关联以及其他界面缺失问题均不同。

## 前置条件与数据准备

按 [README](README.md) 启动应用，登录基线 `ACCOUNT` 测试账号，使用一个新的浏览器标签页。

1. 点击顶部 Books → Create New Book，Name 填 `T16 Draft Navigation Book`，点击 Save Book。
2. 在书籍详情右侧点击 New Page。
3. Page title 填 `T16 Draft A`，正文填 `Original content of draft A`，点击上方 Save Draft，等待返回书籍。
4. 再点击 New Page，标题填 `T16 Draft B`，正文填 `Original content of draft B`，点击 Save Draft。
5. 确认书籍 Page list 中同时有两份草稿。

## 精确复现步骤

1. 在 Page list 点击 `T16 Draft A`，确认编辑器显示 A 的标题和正文。
2. 记录浏览器地址栏末尾的 `/pages/<A的编号>`。
3. 点击正文输入框下方的 Back to book，回到所属书籍。
4. 在 Page list 点击 `T16 Draft B`，确认编辑器显示 B 的标题和正文。
5. **在 Edge 浏览器左上角的后退箭头上点击鼠标右键**，打开浏览历史菜单。
6. 选择菜单中位于所属书籍记录下方的前一条草稿页面记录，即一次返回两个历史条目。不要连续点击后退两次；中间经过书籍页面会卸载编辑器，无法触发此路径。
7. 确认地址栏已经回到第 2 步记录的 A 的地址，查看编辑器标题和正文。
8. 按 F5 刷新，对比同一地址的编辑器内容。

浏览器历史菜单的页面标题可能相同，可按上面的记录顺序定位：最近一条为书籍，再上一条为草稿 A。
自动脚本使用公开的 `history.go(-2)` 模拟同一浏览器操作，不读取或写入私有应用状态。

## 预期与实际

预期：返回草稿 A 后，Page title 和正文立即对应 A 的已保存数据。

实际：地址已是 A，网络响应也返回 A，但编辑器标题仍为 `T16 Draft B`，正文仍为 `Original content of draft B`。
按 F5 后，同一地址才恢复显示 A 的正确标题和正文。
本用例只证明错误草稿内容显示，未把可能的后续误保存推断当作已验证的数据损坏。

## 证据与自动化

- [跳转前草稿 B](assets/T16-08-before.png)
- [返回 A 后仍显示 B](assets/T16-08.png)
- [刷新后正确显示 A](assets/T16-08-reloaded.png)
- [结构化记录](assets/results.json)：T16-08 记录目标路径、服务器的 A 数据、编辑器的 B 字段和刷新后的 A 字段。
- [复现脚本](reproduce.mjs)：命令和依赖见 [README](README.md)。
