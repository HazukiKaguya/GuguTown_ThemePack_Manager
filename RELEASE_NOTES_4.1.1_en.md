# GuguTown ThemePack Manager 4.1.1

[中文](RELEASE_NOTES_4.1.1.md) · [Install or update to 4.1.1](https://github.com/HazukiKaguya/GuguTown_ThemePack_Manager/raw/v4.1.1/GuguTown_ThemePack_Manager.user.js)

The new **Scripts** app on the settings home screen lets you install scripts from a URL or a local file and manage them by game account. Updating the manager does not automatically install any add-ons.

## Install your first script

1. Update the existing manager and refresh the game. Sign in, click the gear and open **Scripts**.
2. Paste a direct HTTPS script URL and select **Load**, or select **Choose a local file**. Both methods accept UTF-8 `.js` and `.user.js` files up to 4 MiB. Local files stay on your device. If the host blocks cross-origin requests, download the file first and import it locally.
3. Review the source, site, directory, matching pages and code. Previewing a script does not run it. Select **Install and enable** and close settings to reload the page.

## Manage scripts and recover access

- Toggle a script to enable or disable it. Select its name to inspect the code or uninstall it. To replace a script, import the new version with the same name and namespace and confirm the change. Plain JS files without a userscript header are identified by filename.
- The browser stores the reviewed code in IndexedDB and loads that copy on subsequent visits. Updates are manual. Clearing the theme cache leaves scripts in place. Uninstalling a script preserves data the script created.
- If a script disrupts the page, append `#gtp-safe` to the game URL and reload. Disable or uninstall the affected script under **Scripts**, remove the fragment and reload again. This pauses scripts loaded by the manager. Disable standalone scripts in the extension that runs them.

## Scope and compatibility

Ordinary scripts run on game pages after you sign in to the current account. Each host, port and game directory has its own installation list. For HTTPS reverse proxies, allow only trusted game addresses in your userscript extension. The manager adapts matching and exclusion rules for official domains to the current game directory. Network addresses inside the script stay unchanged.

The app supports plain JavaScript and userscripts that need no extension privileges. Use Tampermonkey or another userscript extension for scripts requiring GM privileges, `@require`, `@resource`, regular-expression matching or `document-start`. **Scripts can read game data, act on your account and send data online. Install only code you trust.**

## Settings navigation

Standard settings apps now open choices in a separate list with a check mark beside the current value. Keyboard navigation is supported. Going back or cancelling preserves unsaved form entries. Custom apps can handle navigation within child pages using `context.onBack()`.
