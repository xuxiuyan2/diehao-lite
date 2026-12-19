# 叠号 Lite（自用精简版）

基于开源项目 [ldjx7/multi-agent-account-manager](https://github.com/ldjx7/multi-agent-account-manager)
v0.9.4（commit 04372a1，Apache-2.0）修改。保留核心的 AI 多账号管理功能，
砍掉一切能操控本机或被远程操控的入口。

## 砍掉了什么（后端硬禁用，界面上打开也无效）

- **电脑操控（Computer Use）**：文件读写、Shell、截屏、键鼠、剪贴板、回传本机文件
  等 10 项桌面工具在执行入口统一拒绝；设置开关强制关闭。
- **远程控电脑**：`allow_remote_control` 强制关闭，同步过来的配置也会被关掉。
- **本地 MCP Server**：永不启动，不再对外开放桌面能力。
- **外部 MCP 扩展**：强制禁用，不会执行本地命令（如 npx 启动的 MCP）。
- **浏览器伴侣桥/扩展**：桥永不启动，扩展目录已从源码中删除；
  设置里的「扩展与通道」标签页已移除。
- **微信 iLink / QQ 机器人通道**：强制禁用，外部消息无法再驱动账号。
- **遥测**：默认关闭且不上报循环；自建版本本来就没有作者服务器地址。

启动时还会把旧配置里已开启的上述开关全部强制关掉，所以即使以前用官方版
开过这些功能，换 Lite 版后也不会生效。

## 保留的核心功能

- Muse / Hark / Cue / 小豆（豆包）/ ChatGPT Dot / Gemini 等多账号隔离登录
- 多账号群聊协作、轻量单聊、额度同步、智能切号
- 每账号独立代理、路由器代理池、订阅解析测速、二级中转
- Cookie 导入登录、自定义站点、API/CLI 成员、内置大脑聊天（无桌面工具）
- 全局笔记本、多端加密同步（局域网直传 / WebDAV / 自建同步服务）
- 托盘、快捷键、消息提醒、应用内更新检查（指向原仓库 Releases）

## 还要注意的

- 账号配置仍明文保存在 `%APPDATA%\com.ldjx.accountmanager\accounts.json`
  （含 API Key、代理订阅等），这是原版设计，Lite 版未改。别让不可信程序读这个目录。
- 界面上「内置大脑」里还能看到电脑控制相关设置项，但开关打开会被后端强制关回，
  AI 调用桌面工具会直接收到拒绝。
- 应用标识与原版相同（`com.ldjx.accountmanager`），数据目录共用，
  和官方版不要同时运行。

## 在 Windows 上运行（不用打包安装包）

需要一次性装好：Node.js 22+、Rust 1.85+（MSVC 工具链）、VS 2022 生成工具。
双击 `安装环境.bat` 可用 winget 自动装（几个 GB，只装一次）。

之后每次双击 `启动.bat` 就行，等价于：

```powershell
npm ci          # 只有首次需要
npm run tauri -- dev
```

说明：Tauri 应用没有「纯脚本运行」模式，dev 模式首次启动时会在后台编译
Rust 依赖（十几分钟），之后增量编译，启动很快。好处是以后改代码方便：
改前端界面自动热刷新，改 Rust 代码自动重新编译，不用每次打包安装包。

如果哪天想要独立安装包：`npm run tauri -- build`，产物在
`src-tauri\target\release\bundle\nsis\`，未签名，SmartScreen 拦截时
点「更多信息 → 仍要运行」。

## 长期最省事：GitHub Actions 云端构建（推荐）

本地什么环境都不用装，GitHub 免费帮你编译出 Windows 安装包：

1. 在 GitHub 新建一个仓库（公开或私有都行，私有仓库每月有免费构建额度）。
2. 把本目录所有文件上传到仓库（网页拖拽上传，或 git push）。
3. 打开仓库的 Actions 标签页，点 `Build Windows` → `Run workflow`。
4. 等十几分钟，构建完成后在该次运行页面底部下载
   `diehao-lite-windows-setup`，里面就是安装包，双击安装即可。

以后要改功能：把改动后的文件上传覆盖到仓库，Actions 会自动重新构建，
下载新安装包覆盖安装即可，账号数据不会丢。

<!-- ci retrigger 2026-12-19 -->
