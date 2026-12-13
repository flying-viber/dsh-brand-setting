# DSH Brand Setting

[![构建状态](https://img.shields.io/github/actions/workflow/status/flying-viber/dsh-brand-setting/ci.yml?label=build)](https://github.com/flying-viber/dsh-brand-setting/actions)

**简体中文** · [English](README.en.md)

一个社区插件，通过独立设置面板，自定义 **DeepSeek Harness 网页、PWA，以及桌面应用内共用的 Web 界面**中的品牌展示与会话欢迎页。

支持自定义：
- 侧边栏品牌名称、徽章、本地 Logo（大小/圆角）和字标图片
- **新会话框标题**（默认“探索未至之境”）与**会话框徽标**（默认“预览版”，支持自定义文字或留空隐藏）
- 可选的浏览器页面标题自定义
- 即时预览与一键恢复官方外观

> 本项目基于 [qiweiii/dsh-brand-studio](https://github.com/qiweiii/dsh-brand-studio) 扩展开发。配置仅保存在当前设备和访问地址中，不会上传或跨设备同步。

## 效果预览

### 设置前 vs 设置后对比

左侧为官方默认外观，右侧为上传自定义 Logo 图标并设置品牌名称（`My Studio` / `PRO`）与会话框标题（`开启你的智能工作台` / `定制版`）后的效果：

![设置前与设置后对比效果图](docs/images/00-before-after-comparison.png)

### 品牌设置面板

在**设置 → 品牌**中上传本地 Logo 图标、实时预览修改，并在「会话框展示」分组中自定义会话框标题与会话框徽标：

![品牌设置面板（已上传图标并填写）](docs/images/03-settings-filled.png)

<details>
<summary>更多大图（设置前 / 设置后 / 保存状态）</summary>

![设置前：默认新会话页](docs/images/01-hero-default.png)

![设置后：自定义 Logo 与会话框标题/徽标](docs/images/05-hero-custom.png)

![品牌设置面板（默认）](docs/images/02-settings-default.png)

![品牌设置已保存](docs/images/04-settings-saved.png)

</details>

## 安装

**桌面端**：在应用内打开**插件 → 添加插件**。**网页/PWA**：在网页界面打开同一入口。

### GitHub

输入仓库地址：

```text
github:flying-viber/dsh-brand-setting
```

网页/PWA 的命令行安装方式：

```sh
dsh plugin --profile web add 'github:flying-viber/dsh-brand-setting'
```

安装后，**桌面端**完全退出再重新打开；**网页/PWA**重启网页服务并刷新页面。随后进入**设置 → 品牌**。

桌面端和网页使用独立 profile，需要分别安装。PWA 使用所在网页服务的插件，无需单独安装。桌面端插件请通过应用内的插件页面管理；上面的常规 CLI 命令仅用于网页 profile。

## 使用

进入**设置 → 品牌**，修改名称、徽章或选择图片。**应用**保存预览中的修改，**取消**放弃尚未保存的修改。名称留空恢复官方名称，徽章留空则隐藏徽章。点击**全部重置**后，再点击**应用**恢复所有默认设置。

图片在本地处理：支持不超过 5 MB、1600 万像素的 PNG、JPEG 和静态 WebP，并缩放至每边最多 512 像素。不支持 SVG 和动态图。本插件不会上传图片或配置。

品牌文字区域提供**文字 / 图片**两种模式，切换时保留原有内容。Logo 同时显示在新会话中，可调整大小和圆角。

新配置默认开启页面标题自定义，保留当前会话名称，也可以关闭。已有配置会保留原来的选择。如果其他品牌或标题插件修改同一区域，请先停用它们。

### 搭配自定义 PWA 名称和图标

> [!NOTE]
> 以下操作仅适用于 DSH 网页安装的 PWA，不适用于官方桌面应用。

用浏览器设置应用名称和系统图标，再用本插件设置应用内的品牌，两者可以搭配使用。

**macOS（Safari，macOS 14 或更新版本）**

1. 在 Safari 打开 DSH 网页，选择**文件 → 添加到程序坞**，输入应用名称并添加。
2. 打开该网页应用，在 macOS 菜单栏选择**应用名称 → 设置 → 通用**。
3. 修改**应用程序名称**，点击**图标**选择本地图片，即可自定义程序坞中的外观。[Apple 操作指南](https://support.apple.com/en-us/104996)

**Windows（Microsoft Edge）**

1. 在 Edge 打开 DSH 网页，选择 **… → 更多工具 → 应用 → 将此站点作为应用安装**。菜单位置可能随版本不同。
2. 如果安装对话框提供名称输入框和图标旁的**编辑**，在安装前设置名称并选择图片。
3. 在 `edge://apps` 中打开应用详情，创建桌面快捷方式或固定到任务栏。[Edge 操作指南](https://support.microsoft.com/en-us/microsoft-edge/install-manage-or-uninstall-apps-in-microsoft-edge-0c156575-a94a-45e4-a54f-3a84846f6113)

已安装的应用也可以通过桌面快捷方式**重命名**，并在**属性 → 快捷方式 → 更改图标**中选择 `.ico` 文件。这只修改快捷方式，不保证运行中的任务栏图标或系统登记的应用名称同步变化。如果重新安装以更换名称或图标，卸载时不要选择清除应用数据。[Windows 快捷方式说明](https://learn.microsoft.com/en-us/answers/questions/278976/chromium-edge-install-this-site-as-an-app-modify-i)

### 卸载

在桌面端或网页/PWA 打开**插件**页面，找到 **DSH Brand Studio**，点击**卸载**并确认。如果只是暂时不用，可以选择禁用。

本项目为独立社区项目，与 DeepSeek 官方无关联。
