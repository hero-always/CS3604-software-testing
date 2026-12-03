# T16-06：登录后的首页缺少 Recent Activity 区域

## 方法与设计依据

黑盒参考界面对照测试：登录后创建书籍并发布页面，再返回首页，检查需求要求的最近活动区域是否存在。
先产生实际内容操作，避免将空数据下是否显示具体活动记录作为争议点。
只判断整个区域缺失，不要求特定活动文案、条数、时间格式或未定义的排序。

## 需求依据

[需求文档](../../requirements/requirements.yaml)：REQ-3 说明登录首页显示 recent activity，REQ-3.1 明确要求 Recent activity and dashboard controls also follow the visual reference。
[登录首页参考图](../../requirements/reference/index_after_login.png) 右侧存在 Recent Activity 独立区域。
测试仅验证 Recent Activity，不把其他控制按钮的缺失合并或拆分计数。

## 与已有测试的区别

[REQ-3.1.spec.ts](../baseline/REQ-3.1.spec.ts) 只循环验证 My Recent Drafts、My Recently Viewed、My Most Viewed Favorites、Recently Updated Pages 四个区域。
未检查参考界面的 Recent Activity。本用例增加第五类首页内容的覆盖，不重复检查原有四个区域。

## 前置条件与复现步骤

按 [README](README.md) 启动应用，点击 Login，使用基线 `ACCOUNT` 测试账号登录。

1. 点击 Books → Create New Book，Name 填 `T16 Activity Book`，点击 Save Book。
2. 书籍详情页点击右侧 New Page。
3. Page title 填 `T16 Activity Page`，正文填 `Team 16 published content`，点击 Save Page。
4. 确认返回 `T16 Activity Book` 的详情页。
5. 点击左上角 BookStack Demo 返回首页，检查整个页面。

## 预期与实际

预期：登录首页包含需求及参考图中的 Recent Activity 区域。

实际：首页仅有草稿、最近浏览、收藏、最近更新四个内容区域，整个 Recent Activity 区域缺失。
发布的页面已出现在 Recently Updated Pages，说明不是发布失败或尚未登录。

## 证据与自动化

- [实际登录首页](assets/T16-06.png)
- [结构化记录](assets/results.json)：T16-06 记录首页全部主区域文字和四个 region 名称。
- [复现脚本](reproduce.mjs)：运行方式见 [README](README.md)。
