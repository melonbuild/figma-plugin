# 插件发布说明草案

## 名称

MelonBuild - Figma to Code

## 中文简述

无需逐页拆分，让 AI 用更少的 token 理解整份设计稿，高还原设计、合理封装组件。

## 中文详细说明

从单个组件、一张画板到整份 Figma 设计稿，MelonBuild 帮助你的 AI 编程工具生成高还原、合理封装组件的生产级代码。

处理多页面、多状态的设计时，还能结合完整设计上下文统筹相关页面，识别跨页面的共用结构并封装复用。整稿理解是额外能力，不是使用门槛。

MelonBuild 将设计结构、样式与原稿素材交给你的 AI 工具，支持按需选择框架、组件方案与代码规范。

在交给 AI 之前，隐藏图层、冗余样式和重复子树会被清理，重复结构以模板表达，同时保留用于还原的布局、样式与素材信息，减少无效上下文对 token 的占用。

### 为什么使用 MelonBuild

- 高还原设计：关注布局、字体、原稿图片与图标，以及裁剪、蒙版、渐变和多样式文字等细节。
- 合理封装组件：识别重复结构，结合项目已有组件库进行封装与复用，减少重复实现。
- 从组件到整稿：支持组件、画板、分区及多页画布，需要时可结合整稿上下文统筹页面、状态与跨页组件复用。
- 更精简的上下文：清理无效信息，复用重复结构，减少 token 消耗，把上下文留给设计理解与代码实现。
- 按需实现：支持指定技术栈、样式方案、实现范围、输出位置与交互要求。
- 不必先整理设计稿：不要求设计师预先做好 Auto Layout 或 Figma 组件化，已有的自动布局和组件也会被利用。
- 以 Skill 方式提供：接入你使用的 AI 工具，不绑定特定平台或模型。

### 如何使用

1. 复制 Figma 页面、分区或画板的选区链接，链接需包含 `node-id`。处理整稿时，选择包含相关页面与状态的画布页面或分区。
2. 粘贴到插件，点击「一键生成」，在浏览器中继续 MelonBuild 流程。
3. 按接入指南安装 MelonBuild Skill。
4. 将设计链接和开发需求交给你的 AI 编程工具，完成代码实现与验证。

插件是工作流入口，不在 Figma 内直接生成业务代码。代码实现由你选择的 AI 编程工具结合 MelonBuild Skill 完成；生成结果仍需要按项目要求检查与测试。

插件不修改当前设计，不自动读取剪贴板。提交时会将你输入的 Figma 链接传递给 MelonBuild 官网。MelonBuild 的设计转换过程不代调用大模型；后续 AI 编码适用你选择的工具及服务商的数据处理规则。

使用指南：https://www.melonbuild.com/zh/docs

隐私政策：https://www.melonbuild.com/zh/privacy

## English Short Description

High-fidelity, component-based code, from single frames to entire designs.

## English Description

Turn Figma designs into high-fidelity, component-based, production-quality code, from a single component or frame to an entire design.

For designs spanning multiple screens and interaction states, MelonBuild also provides full-design context to coordinate related screens and reuse shared components. Whole-design support is an additional capability, not a requirement to get started.

MelonBuild supplies design structure, styles, and original assets so your agent can use your chosen framework, components, and code conventions.

Before your agent reads the design, hidden layers, redundant styles, and duplicated subtrees are removed, and repeated structures are represented as templates. Layout, styling, and asset information needed for reconstruction remain available, reducing irrelevant context and token consumption.

- Preserve design details, including layout, typography, images, icons, crops, masks, gradients, and mixed text styles.
- Identify repeated structures and help your agent encapsulate and reuse components.
- Start with a component or frame, or use full-design context when you need to coordinate multiple screens and states.
- Reduce token consumption by removing irrelevant data and representing repeated structures as reusable templates.
- Use your chosen framework, styling approach, and component library.
- Start without first restructuring the design into Auto Layout or Figma components.
- Provided as a Skill for your AI workflow, without tying you to a specific platform or model.

### Getting Started

1. Copy a Figma page, section, or frame link containing `node-id`. For a full design, use a canvas page or section containing the related screens and states.
2. Paste the link into the plugin and click the generate button to continue in your browser.
3. Install the MelonBuild Skill using the guide.
4. Share the design link and implementation requirements with your AI coding agent, then review and test the result.

This plugin is an entry point to the workflow; it does not generate application code inside Figma. Your chosen AI coding agent implements the code using the MelonBuild Skill.

The plugin does not modify your current design or read the clipboard automatically. Submitting sends the Figma link you entered to the MelonBuild website. MelonBuild's design conversion does not call an AI model; subsequent AI coding follows the data-handling terms of your chosen agent and provider.

Guide: https://www.melonbuild.com/docs

Privacy: https://www.melonbuild.com/privacy
