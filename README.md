# MelonBuild - Figma to Code

从单个组件、一张画板到整份 Figma 设计稿，生成高还原、组件化的生产级代码。

无需逐页拆分，让 AI 用更少的 token 理解整份设计稿，高还原设计、合理封装组件。

MelonBuild 精简冗余数据并保留还原所需的结构、样式与原稿素材，帮助 AI 理解相关页面和交互状态，识别并复用共用组件。

插件接收指向 Figma 选区的链接，在浏览器中打开 MelonBuild。代码由用户自己的 AI 编程工具结合 MelonBuild Skill 实现；需要处理整稿时，也可统筹相关页面、交互状态与跨页组件复用。插件本身不在 Figma 内生成业务代码，不会读取或修改当前设计，也不会自动读取剪贴板。

## 效果案例

- [拾物商城：完整设计稿与实现效果对比](https://www.melonbuild.com/#shiwu-case-title)
- [靠近 · 约会应用：完整设计稿与实现效果对比](https://www.melonbuild.com/#dating-r7-case-title)

## 用户流程

1. 复制 Figma 页面、分区、画板或图层的选区链接，链接需包含 `node-id`。处理整份设计稿时使用包含相关页面与状态的画布页面或分区链接，而不是没有节点标识的文件首页链接。
2. 粘贴到插件，点击「一键生成」。
3. 在浏览器中继续 MelonBuild 的登录、授权和设计处理流程。
4. 按接入指南安装 Skill，在 AI 编程工具中提交设计链接及需求，完成代码实现与验证。

## 界面语言

首次打开默认使用英文。点击右上角的「中文」或「English」可直接切换语言，插件会在本机记住你的选择。生成页和接入指南链接会随当前语言切换，已输入的设计链接不会丢失。

语言设置仅通过 Figma 的本地存储保存，不做 IP 定位，也不调用第三方语言检测服务。

## 本地运行

```sh
npm ci
npm run build
npm run lint
npm test
```

在 Figma 的开发插件菜单中导入本目录的 `manifest.json`。修改 `code.ts` 后需重新运行构建；`ui.html` 为插件界面。

`npm test` 使用 Node.js 内置测试，无需安装额外测试依赖。

对接契约及验收清单见 [官网对接文档](docs/site-integration.md)，中英文社区介绍见 [插件发布说明](docs/plugin-listing.md)。

使用指南：https://www.melonbuild.com/zh/docs

隐私政策：https://www.melonbuild.com/zh/privacy
