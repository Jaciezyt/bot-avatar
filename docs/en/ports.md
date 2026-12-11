# Ports and runtimes

`bot-avatar` officially ships for the web (`@bot-avatar/core`, `@bot-avatar/vue`, `@bot-avatar/react`). This page collects community-maintained native runtimes, ports, and framework wrappers for using `bot-avatar` packs in other environments.

> [!NOTE]
> Projects listed on this page are maintained by the community and are not officially supported by `bot-avatar`. The web APIs documented on this site may not apply to them, and supported pack features can differ. Check each project's repository for setup, compatibility, and support.

## Native runtimes

| Project | Platform / Stack | Pack format | Notes |
| --- | --- | --- | --- |
| [rune-bot-avatar](https://github.com/OvertakeWin/rune-bot-avatar) | [Rune](https://github.com/anomalyco/rune), Rust, wgpu | v1 | Renders avatar packs in native Rune apps. See the repository for the demo and integration instructions. |

## Framework wrappers

| Project | Framework | Notes |
| --- | --- | --- |
| _None yet_ | — | _Open a PR to add yours — see [Adding a project](#adding-a-project)._ |

## Adding a project

Built a native renderer, port, or wrapper for another framework? Pull requests adding it to this page are welcome. Please:

- Update both `docs/en/ports.md` and `docs/zh/ports.md` (replace the placeholder row if it is the first entry).
- Include a link to the repository, a short description of the target platform or framework, and note which pack version or features it supports (see [Pack format](maker.md#pack-format)).
- Do not bundle the demo character art (Rin and Nadeshiko) in your repository — those assets are for non-commercial demonstration only (see [License](https://github.com/Jaciezyt/bot-avatar#license)).
