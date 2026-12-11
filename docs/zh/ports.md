# 移植与运行时

`bot-avatar` 官方提供 Web 端实现（`@bot-avatar/core`、`@bot-avatar/vue`、`@bot-avatar/react`）。本页收录由社区维护的原生运行时、跨平台移植与其他框架封装，方便在非 Web 环境或其他前端框架中使用 `bot-avatar` 头像包。

> [!NOTE]
> 本页列出的项目均由社区维护，不属于 `bot-avatar` 的官方支持范围。本站文档中的 Web API 可能不适用于它们，支持的头像包特性也可能有所不同；安装、兼容性与问题反馈请前往各自仓库查看。

## 原生运行时

| 项目 | 平台 / 技术栈 | 头像包版本 | 说明 |
| --- | --- | --- | --- |
| [rune-bot-avatar](https://github.com/OvertakeWin/rune-bot-avatar) | [Rune](https://github.com/anomalyco/rune)、Rust、wgpu | v1 | 在原生 Rune 应用中渲染头像包。示例和集成步骤见项目仓库。 |

## 框架封装

| 项目 | 框架 | 说明 |
| --- | --- | --- |
| _暂未收录_ | — | _欢迎参考下方[提交项目](#提交项目)通过 PR 补充。_ |

## 提交项目

如果你为其他平台或框架编写了原生渲染器、移植版或封装，欢迎提 PR 添加到本页：

- 请同时更新 `docs/en/ports.md` 和 `docs/zh/ports.md`（若为首条记录，直接替换占位行即可）。
- 附上仓库链接、目标平台/框架的简要说明，以及所支持的头像包版本或功能范围（见[头像包格式](maker.md#头像包格式)）。
- 请勿在仓库中打包内置示例角色素材（Rin 与抚子），这些素材仅作非商业演示用途（见[开源协议](https://github.com/Jaciezyt/bot-avatar/blob/main/README.zh-CN.md#开源协议)）。
