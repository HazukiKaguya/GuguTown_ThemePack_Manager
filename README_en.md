**English** · [中文](README.md)

# GuguTown ThemePack Manager

Switch themes, Kanban characters, portraits and voices in GuguTown. Customize dark mode and the mobile layout. Version 4.1.1 adds a **Scripts** app for managing add-ons by game account.

**[Install or update](https://github.com/HazukiKaguya/GuguTown_ThemePack_Manager/raw/main/GuguTown_ThemePack_Manager.user.js)** · [Download the 4.1.1 bundle](https://github.com/HazukiKaguya/GuguTown_ThemePack_Manager/releases/download/v4.1.1/GuguTown_ThemePack_Manager_4.1.1.zip) · [Release notes](RELEASE_NOTES_4.1.1_en.md) · [Greasy Fork](https://greasyfork.org/scripts/450204)

## Quick start

1. Install or update the manager in a userscript extension such as Tampermonkey. Keep only one copy enabled.
2. Refresh the game and select the gear. Open **ThemePack Manager** to pick or import a theme. **Display**, **Language** and **About** stay in the dock.
3. Check the version in **About**. Settings save immediately. Closing settings reloads the page at most once.

## Scripts and optional plugins

Sign in and open **Scripts**. Paste a direct HTTPS URL or choose a local UTF-8 `.js` or `.user.js` file up to 4 MiB. Review the source, scope and code before installing. Ordinary scripts are stored separately for each game account, site and game directory. Updating the manager does not automatically install add-ons.

| Add-on | What it does |
| --- | --- |
| [Clock example](examples/GuguTownClock.js) | Try script installation and see how a plugin adds its own settings icon. |
| [Account Checklist 1.0.2](plugins/GuguTown_Account_Checklist.user.js) | Manually fill login keys and track daily sorties and card flips. The manager verifies the bundled file and requests separate consent for use across accounts and on the key login page. [中文指南](plugins/README.zh-CN.md) · [日本語](plugins/README.ja.md) |

Install only code you trust. Scripts can read page data and act on your account. Install scripts that require GM privileges or external dependencies in your userscript extension. To recover access, append `#gtp-safe` to the game URL and reload, disable the problematic script, then return to the original URL.

## Themes and developer documentation

Import the [PCR theme](PCR_v0.1.0.GuThemePack) or the [BA 3D Kanban demo](BA_v0.1.0.GuThemePack) under **ThemePack Manager → Theme packs → Install theme**. Use **Assets & cache** to preload files in batches.

[Theme pack development guide](ThemePack_Development_Guide.md) · [English reference](ThemePack_Dev_README.md) · [Settings app API](Settings_App_API.md)

## Sponsor    
If you like this plugin, you can click the below Vultr links and use it.   
[Refer Vultr.com and earn $10 per paid signup](https://www.vultr.com/?ref=7365869)  
[Tell A Friend about Vultr and Earn up to $35 for referring clients!](https://www.vultr.com/?ref=9023177-8H)  

## Functions

![image](https://user-images.githubusercontent.com/35645329/188587101-412da1d5-847f-487d-8432-b47612ec6083.png)![image](https://user-images.githubusercontent.com/35645329/188587287-845ee909-c236-4b7a-9331-15e63a15160d.png)

## Changelogs
**4.1.1** adds the Scripts app for HTTPS and local file installs, supports reverse proxy directories and replaces standard settings dropdowns with navigable lists. The bundle includes the optional Account Checklist 1.0.2 and Clock example. [Full release notes](RELEASE_NOTES_4.1.1_en.md)

**4.1.0** fixes missing opponent portraits in some battles and restores your deployed character when you leave a card preview. Settings save immediately, and the page reloads at most once when you close settings. You can now use two panes in landscape mode and choose how many equipment icons appear per row on mobile. This version also adds 3D Kanban support, improves dark mode, and preloads assets in batches. [Full release notes](RELEASE_NOTES_4.1.0_en.md)

4.0.3 Fixed incorrect asset paths in Ming's test theme; added theme package preloading;   
4.0.2 Decoupled Spine dashboard methods to use an external JS API, Preparatory update for more dashboard types, no behavioral change;   
4.0.1 Adapted to Gugu Town update (added equipment and char replacement);   
4.0.0 refactored setting panel, fix some bugs;   
3.10.2 Adapted to Gugu Town update (added equipment replacement);   
3.10.1 fix a bug;  
3.10.0 Adapted to Gugu Town update (added equipment and item replacement);   
3.9.42 Adapted to Gugu Town update (added monster replacement); fixed some issues;   
3.9.9 Refactored all modules; tweaked menu CSS and copy; added prop replacement; fixed sync-account auto re-login failure after token expiry;   
3.8.0 all modules Refactoring is complete except userTheme module;   
3.7.2 fix a bug;   
3.7.0 Add equipment: Devil Devourer Ring, code refactoring;   
3.6.0 fix some sync bugs;   
3.5.0 fix bugs;   
3.4.2 fix bugs ,add a test;   
3.4.0 add Cloud Sync;   
3.2.2 Add equipment: Starfish Ring;   
3.2.0 Optimize the display in mobile phone view;   
3.1.4 Compatible with 360 browser;   
3.1.2 spine kanban in firefox compatible;   
3.1.0 fix bugs;     
3.0.3 add some new animation;       
3.0.0 Total New Spine-Webgl Based kanban&animations;   
2.1.6 win/lose CG func done,fix bugs;   
2.1.0 optimize menu location, optimize css style;   
2.0.8 optimize codes,fix bugs;   
2.0.0 Voice function done;   
1.4.0 fix bugs;   
1.1.0 optimize css style;    
1.0.0 Char Fgimg function done;   
0.4.2 Theme Equip Name Replace func done;   
0.4.0 optimize json format;   
0.3.0 battlelog plugin compatible,fix bugs;     
0.2.0 optimize css style,fix bugs;   
0.1.0 WebGame GuguTown ThemePack Manager Published.
