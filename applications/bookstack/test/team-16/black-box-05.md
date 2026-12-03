# T16-07：登录首页缺少显示控制项

## 方法与设计依据

黑盒界面对照测试：使用登录首页参考图作为需求依据，检查首页显示控制项是否存在。
将 Toggle Details 和 Dark Mode 两个同一区域的控制项合并为一条用例，不拆开计数。
只检查控制项是否可用，不推断需求未规定的切换动画、主题配色、持久化规则。

## 需求依据

[需求文档](../../requirements/requirements.yaml) REQ-3.1 明确写出：Recent activity and dashboard controls also follow the visual reference。
[登录首页参考图](../../requirements/reference/index_after_login.png) 在内容卡片上方分别显示 Toggle Details 和 Dark Mode。
本用例只针对 dashboard controls；T16-06 针对 Recent Activity 内容区域，二者是不同的需求能力。

## 与已有测试的区别

[REQ-3.1.spec.ts](../baseline/REQ-3.1.spec.ts) 仅验证四个内容 region，没有检查首页控制项。
本用例不重复本组 T16-06 的活动区域检查，也不把图标、间距或像素差异作为失败理由。

## 前置条件与复现步骤

按 [README](README.md) 启动 BookStack，打开浏览器。

1. 点击顶部 Login，用基线 `helpers.ts` 中的 `ACCOUNT` 测试账号填写 Email 和 Password，点击表单的 Login。
2. 等待首页显示 BookStack User 和 My Recent Drafts，确认登录成功。
3. 查看顶栏下方、各内容卡片上方以及整个首页，检查参考图中的 Toggle Details 和 Dark Mode 控制项或等效入口。

## 预期与实际

预期：登录首页提供需求参考图中的显示控制项。

实际：顶栏下方直接出现内容卡片，没有上述控制项或等效入口。主内容区的按钮仅为列表条目按钮；截图和控件清单可供人工复核。
不要求助教点击不存在的按钮，失败发生在进入显示控制操作之前。

## 证据与自动化

- [实际登录首页](assets/T16-07.png)
- [结构化记录](assets/results.json)：T16-07 的首页文字、主区域操作控件及两个控制项检查结果。
- [复现脚本](reproduce.mjs)：运行方式见 [README](README.md)。自动检查名称，并以整页截图和人工界面对照确认缺失。
