# BookStack — Team 16

组员：刘今、赵浩然、熊佳鑫。组长网站用户名：30778。

本目录提交 8 个测试，全部针对课程提供的 BookStack 实现，不修改应用源码或基线测试。
需求依据来自仓库的 `requirements/requirements.yaml` 和其中引用的参考截图；未连接外部参考系统，也未假设需求之外的功能。

## 测试索引

| 编号 | 测试 | 方法 | 需求 |
| --- | --- | --- | --- |
| T16-01 | [收藏导致最近浏览记录消失](white-box-01.md) | 白盒：跨列表过滤路径 | REQ-7.1、REQ-8.1 |
| T16-02 | [无法编辑书架关联书籍](white-box-02.md) | 白盒：编辑保存路径 | REQ-4、REQ-4.5 |
| T16-03 | [书籍描述缺少富文本编辑](black-box-01.md) | 黑盒：功能覆盖 | REQ-5.3、REQ-5.4 |
| T16-04 | [无法设置书籍封面](black-box-02.md) | 黑盒：可选功能覆盖 | REQ-5.3、REQ-5.4 |
| T16-05 | [无法选择默认页面模板](black-box-03.md) | 黑盒：可选功能覆盖 | REQ-5.3、REQ-5.4 |
| T16-06 | [登录首页缺少最近活动区域](black-box-04.md) | 黑盒：参考界面对照 | REQ-3、REQ-3.1 |
| T16-07 | [登录首页缺少显示控制项](black-box-05.md) | 黑盒：参考界面对照 | REQ-3.1 |
| T16-08 | [历史切换草稿后显示上一份草稿内容](white-box-03.md) | 白盒：组件复用与状态转换 | REQ-6.1 |

T16-03/04/05 分别验证描述格式、封面、模板三个独立能力；创建和编辑两个入口合并为各自的一条测试，不将同一问题重复计数。
当前仓库 baseline 未覆盖这些失败条件。有效性和最终计分由课程审核确定。

## 自动复现

已验证环境：Windows、Node.js 24.20.0、Microsoft Edge 158.0.4370.45，Playwright 1.58.2。
测试对象基于提交 `cfacdb1322043bbd3b34b90ac74ad65fef9595c7`。

在仓库根目录打开 PowerShell，依次运行：

```powershell
cd applications/bookstack
npm.cmd ci --include=dev --include=optional
npm.cmd run build
cd ../../tools/whitebox-demo
npm.cmd ci --include=dev --include=optional
cd ../..
node applications/bookstack/test/team-16/reproduce.mjs
```

`npm.cmd ci` 按各目录的锁文件安装依赖；`npm.cmd run build` 构建被测应用；最后一条命令执行本组测试。
脚本依赖 Windows 已安装的 Edge，默认使用 `msedge` channel。其他 Chromium 浏览器可用 `TEAM16_BROWSER` 环境变量指定其可执行文件绝对路径。

脚本自动启动本地服务、选择空闲端口，使用独立内存数据库和新的浏览器上下文。
所有业务数据通过页面操作创建，不注入私有浏览器存储或数据库记录；登录使用仓库 `test/baseline/helpers.ts` 中的公开测试账号，脚本不打印账号密码、cookie 或会话令牌。
同一轮八条测试共享服务中的初始化账号和业务数据，名称各不相同；每次重新执行都会启动全新的内存数据库。
结束后关闭浏览器和服务，不影响手动运行应用已有的数据库。

现有实现预期输出 **8 条 FAIL**，进程退出码为 **1**，表示按需求编写的断言揭露了缺陷。
请核对 [results.json](assets/results.json) 中的具体失败原因，页面启动、定位超时等环境错误不能算发现缺陷。
T16-02 至 T16-05 的自动断言是针对当前界面与参考界面进行的功能入口检查，附带完整控件列表和人工截图证据；未来若 UI 入口名称或交互形式变化，应依据需求人工重新核对。

证据包括每条用例的完整页面截图，T16-01 的收藏前截图、T16-03/04/05 的新建表单截图，以及 T16-08 的历史跳转前、跳转后与刷新后对照。再次运行会更新本目录中的证据。

## 手动复现准备

在 `applications/bookstack` 目录安装依赖后执行 `.\start.bat`，打开终端实际输出的网址，不预设端口。
每条用例的具体按钮和操作写在对应文档中。登录使用仓库基线 `helpers.ts` 的 `ACCOUNT` 测试账号；不要使用个人账号。
如果使用已有数据库，为用例名称附加自己的唯一后缀，并在整条用例中保持一致。

## PR 信息

建议标题：`[BookStack][Team 16] Add fault-revealing tests`。

PR 描述可参考 [PR-description.md](PR-description.md)。粘贴到 GitHub PR 时，将其中的相对文件链接替换为 Fork 提交分支中的文件链接。
