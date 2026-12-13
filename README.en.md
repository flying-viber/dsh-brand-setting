# DSH Brand Setting

[![build](https://img.shields.io/github/actions/workflow/status/flying-viber/dsh-brand-setting/ci.yml?label=build)](https://github.com/flying-viber/dsh-brand-setting/actions)

[简体中文](README.md) · **English**

A community plugin for personalizing the in-app branding and new-session welcome hero inside **DeepSeek Harness Web, its PWA, and the desktop app's shared Web UI**, with a dedicated settings panel.

Features:
- Customize the sidebar brand name, badge, local logo (size & corner radius), and wordmark image
- Customize the **new-session hero title** (default "Into the Unknown" / "探索未至之境") and **session badge** (default "Preview" / "预览版"; leave empty to hide)
- Optional browser page title customization
- Live preview and one-click reset to official defaults

> Extended from [qiweiii/dsh-brand-studio](https://github.com/qiweiii/dsh-brand-studio). Settings stay on the current device and address and are never uploaded.

## Preview

### Before vs. After Comparison

Left: official default UI. Right: custom uploaded PNG logo, custom brand name (`My Studio` / `PRO`), and custom new-session hero title (`开启你的智能工作台`) & badge (`定制版`):

![Before and after comparison](docs/images/00-before-after-comparison.png)

### Branding Settings Panel

Upload a local logo image, preview changes live in **Settings → Branding**, and customize the session title and badge under **Session welcome**:

![Branding settings panel with uploaded logo](docs/images/03-settings-filled.png)

<details>
<summary>More full-size screenshots (Before / After / Saved)</summary>

![Before: default new-session hero](docs/images/01-hero-default.png)

![After: custom logo and session welcome hero](docs/images/05-hero-custom.png)

![Default branding settings panel](docs/images/02-settings-default.png)

![Branding settings saved](docs/images/04-settings-saved.png)

</details>

## Installation

In **Desktop**, open **Plugins → Add plugin**. In **Web/PWA**, open the same dialog in the Web interface.

### GitHub

Enter this repository address:

```text
github:flying-viber/dsh-brand-setting
```

For Web/PWA:

```sh
dsh plugin --profile web add 'github:flying-viber/dsh-brand-setting'
```

After installation, fully quit and reopen **Desktop**, or restart the **Web server** and reload your browser/PWA. Then open **Settings → Branding**.

Desktop and Web use separate profiles; install in each interface you want to customize. A PWA uses its Web server's plugins and needs no separate installation. Manage Desktop plugins through the app's Plugins page; the regular CLI commands above target Web only.

## Usage

Open **Settings → Branding**, edit the name or badge, and choose your images. **Apply** saves the preview; **Cancel** discards pending changes. An empty name restores the official name, and an empty badge hides the badge. **Reset all**, followed by **Apply**, restores all defaults.

Images are processed locally: PNG, JPEG, and static WebP up to 5 MB and 16 megapixels are accepted, then resized to at most 512 pixels per edge. SVG and animated images are rejected. Images and settings are never uploaded by this plugin.

The brand label has **Text / Image** modes; switching modes preserves both choices. The logo also appears in the new-chat view, with adjustable size and rounding.

Page-title customization is enabled by default for new settings and preserves the current session name. Existing saved choices are kept; you can turn it off. Disable other branding/title plugins if they compete for the same area.

### Pair with a custom PWA name and icon

> [!NOTE]
> These steps apply only to a PWA installed from DSH Web, not the official Desktop app.

Use the browser to customize the installed app's name and system icon, and this plugin to customize the branding inside it.

**macOS (Safari, macOS 14 or later)**

1. Open DSH in Safari, choose **File → Add to Dock**, enter an app name, and add it.
2. Open the web app and choose **App name → Settings → General** from the macOS menu bar.
3. Change **Application Name** and click **Icon** to select a local image for the Dock icon. [Apple guide](https://support.apple.com/en-us/104996)

**Windows (Microsoft Edge)**

1. Open DSH in Edge and choose **… → More tools → Apps → Install this site as an app**. Menu locations vary by version.
2. If the installation dialog offers a name field and **Edit** beside the icon, choose your name and image before installing.
3. Open the app's details in `edge://apps` to create a desktop shortcut or pin it to the taskbar. [Edge guide](https://support.microsoft.com/en-us/microsoft-edge/install-manage-or-uninstall-apps-in-microsoft-edge-0c156575-a94a-45e4-a54f-3a84846f6113)

For an existing installation, you can rename its desktop shortcut and select an `.ico` file under **Properties → Shortcut → Change Icon**. This changes the shortcut; the running taskbar icon and registered app name may remain unchanged. If reinstalling to change the name or icon, leave the option to delete app data unchecked when uninstalling. [Windows shortcut guidance](https://learn.microsoft.com/en-us/answers/questions/278976/chromium-edge-install-this-site-as-an-app-modify-i)

### Remove

In Desktop or Web/PWA, open **Plugins**, find **DSH Brand Studio**, choose **Uninstall**, and confirm. To temporarily stop using it, disable it instead.

This is an independent community project, not affiliated with DeepSeek.
