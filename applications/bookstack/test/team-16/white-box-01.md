# T16-01：收藏后的已浏览书籍从最近浏览列表消失

## 方法与设计依据

白盒路径测试：先访问书籍建立浏览记录，再收藏同一对象，覆盖“浏览记录与首页收藏集合有交集”的路径。
后端 [bookstack.ts](../../backend/src/slices/bookstack.ts) 的 `/api/home` 处理器在第 210–216 行建立 `favoriteKeys`，
随后将 `recentlyViewed` 中出现在收藏集合里的对象过滤掉，并把过滤结果返回给前端。
本测试使过滤条件命中，而不是只验证独立的浏览或收藏流程。

## 需求依据

[需求文档](../../requirements/requirements.yaml)：REQ-7.1 要求登录用户访问的内容在 My Recently Viewed 中每个身份出现一次，最多十条；REQ-8.1 规定收藏行为。
测试仅访问一本书，不涉及超过十条后的淘汰顺序或时间并列规则。
收藏不应取消已经建立的浏览记录。参考 [登录首页](../../requirements/reference/index_after_login.png) 中，
`Admins Only Book` 同时出现在 My Recently Viewed 和 My Most Viewed Favourites，直接支持两个列表可以重叠。

## 与已有测试的区别

[REQ-7.1.spec.ts](../baseline/REQ-7.1.spec.ts) 仅访问、重开未收藏的书架；
[REQ-8.1.spec.ts](../baseline/REQ-8.1.spec.ts) 验证收藏按钮和取消收藏后的持久化；
[REQ-8.2.spec.ts](../baseline/REQ-8.2.spec.ts) 从收藏列表打开书籍。
它们均未断言收藏后同一对象仍存在于最近浏览列表。

## 前置条件与复现步骤

使用新初始化的应用，按 [README](README.md) 准备环境。通过 Login 登录基线 `ACCOUNT` 测试账号。

1. 点击顶部 Books → Create New Book。
2. Name 填 `T16 Recent Favorite`，Description 填 `Team 16 reference description`，点击 Save Book。
3. 书籍详情加载完成后，点击左上角 BookStack Demo 返回首页。
4. 确认 My Recently Viewed 中恰好有一条 `T16 Recent Favorite`。
5. 点击该条目返回书籍详情，点击 Favorite，等待按钮变为 Unfavorite。
6. 点击 BookStack Demo 返回首页，再刷新浏览器。
7. 分别检查 My Recently Viewed 和 My Most Viewed Favorites。

## 预期与实际

预期：两个列表均包含同一本书，最近浏览中的条目仍然恰好一条。

实际：收藏列表有该书，但最近浏览从收藏前的 **1 条变为 0 条**，并显示尚未浏览任何内容；刷新无法恢复。

## 证据与自动化

- [收藏前截图](assets/T16-01-before.png)
- [收藏后截图](assets/T16-01.png)
- [结构化记录](assets/results.json)：T16-01 的 `before=1`、`after=0`。
- [复现脚本](reproduce.mjs)：运行命令、依赖见 [README](README.md)。
