# GuguTown ThemePack Manager 4.1.0

[中文](RELEASE_NOTES_4.1.0.md) · [Install or update](https://github.com/HazukiKaguya/GuguTown_ThemePack_Manager/raw/main/GuguTown_ThemePack_Manager.user.js)

You can now change several settings in one visit. The game reloads at most once when you close settings. This update also fixes missing opponent portraits in some battles and adds a two-pane landscape view, 3D Kanban support, and batched asset preloading.

## Fixes

### A previewed character stayed on the next page

With **Kanban → Use deployed character** enabled, opening a card’s details temporarily previews that character. Going straight to the beach, home, or another page now restores the deployed character and their voice. You can skip the trip back to the card list.

For example, if 默 is deployed and you preview 琳, the beach shows 默. If you deploy 琳 during the preview, the beach shows 琳. With the setting off, the preview still selects a persistent Kanban. If an earlier version saved the wrong character, visit the card equipment page once after upgrading to refresh the saved selection.

### Missing opponent portraits

Earlier versions read the character name from a fixed position in the battle heading. In a heading like `Test1（舞 Lv.800）`, a five-character nickname caused the script to skip the portrait. A different number of digits in the level could also lead to a mismatch.

Version 4.1.0 reads the character name next to the level marker and looks up each side’s portrait separately. It handles different nickname lengths, level lengths, both full-width and half-width parentheses, and extra spaces. A character name in the player’s nickname no longer interferes with identification.

When you switch battle records, an image that finishes loading late can no longer replace the new opponent’s portrait. If the theme lacks a portrait for that character, the previous opponent’s image is cleared.

If both portraits are missing, check **ThemePack Manager → Artwork → Character artwork** and select a theme that supplies battle portraits, such as the built-in **Test** theme (Princess Connect). The character detail page has a separate CG switch.

Simulated desktop and mobile battle reports covered 13 characters, nicknames of 1–12 characters, and levels of 1–4 digits. **Live PvP results still need confirmation from players.** If a portrait is missing, please include your theme, device type, and the battle heading. Replace the nickname with the same number of placeholder characters and keep the parentheses, character name, and level.

### A reload after every change

Each change is saved immediately. On the battle page, for example, you can turn off all four switches under **Names** and **Character artwork** under **Artwork**. The game reloads just once when you close settings.

- Switching categories, returning to the settings home screen, or opening another plugin’s settings keeps the game page in place.
- Dark mode and equipment icon size take effect immediately. A message at the bottom of settings tells you when a change requires a reload.
- If all changes took effect immediately or you reverted every change that requires a reload, closing settings leaves the page as it is.
- If you press **F5** or visit another game page while settings are open, your saved changes take effect as the page loads. There is no extra reload.

## Settings and mobile layout

Click the gear to open the settings home screen. **ThemePack Manager** groups Theme packs, Kanban, Artwork, Voice, Names, and Assets & cache. **Display**, **Language**, and **About** stay in the bottom dock.

- In landscape orientation, settings open in a **two-pane view** when the available width reaches 640 CSS pixels. Choose a category on the left and edit its settings on the right. Each pane scrolls independently. Rotating the screen preserves the current page and your changes.
- Open **Theme packs → Current theme** to see built-in and custom themes in separate groups. A check mark identifies the selected theme. Removing a custom theme requires confirmation.
- Turn on **Display → Mobile layout** to show five equipment icons per row by default in the warehouse and on the beach. Use the plus and minus buttons or enter a value from 1 to 10. The count survives rotation, and the four equipped items keep their original layout. On narrow screens, the card level and skill slots appear on separate lines, and you can expand or collapse character stats.
- The **Kanban scales automatically** to the width and height of a mobile screen. Desktop layout retains the icon size in pixels and the Kanban scale setting. Each layout remembers where you dragged the Kanban. Image-based Kanban themes can show a victory or defeat image for three seconds before returning to the idle image.
- **Dark mode** improves contrast in navigation, battle controls, card stats, wish bonuses, the gem workshop, and dialogs. Equipment rarity and stat colors are preserved.

## 3D Kanban and the Blue Archive demo

Theme authors can use `Model3DKanban` to assign a model configuration to each card and map idle, tap, long press, battle, victory, and defeat to animations. Cards without a specific configuration can share a default model.

1. Download [BA_v0.1.0.GuThemePack](BA_v0.1.0.GuThemePack) and import it under **ThemePack Manager → Theme packs → Install theme**.
2. Confirm the switch and close settings to apply the theme. To switch later, select **Blue Archive · 3D Kanban** under **Current theme**.
3. Turn on **Kanban → Show Kanban**. You can also preload the files under **Assets & cache** before enabling the Kanban.

The demo uses the CH0155 model to show default animations and a custom tap animation for 舞. It includes the 3D Kanban only, without battle portraits, equipment replacements, or voice clips. The viewer requires WebGL and loads its script separately over the network.

## Assets and caching

| Preload limits | Desktop layout | Mobile layout |
| --- | ---: | ---: |
| Regular assets per batch | 24 | 12 |
| Concurrent regular downloads | 4 | 2 |
| Concurrent 3D downloads | 2 | 1 |

- Preloading combines duplicate URLs and reuses saved files first. If you leave partway through, click **Preload** again to fetch missing assets. Preloading also works with the Kanban turned off.
- Preloading now covers equipment icons for both current and legacy names, standard voice clips, and Spine class animations. Portraits, image-based Kanbans, icons, and voice clips also use the local cache when displayed or played.
- 3D preloading covers the default and per-character model configurations in JSON, GLB and glTF files, external textures, buffers, and animations. Models that share a file only need one download.
- The results distinguish files saved to IndexedDB, files reused, and files that could not be saved. For assets that block cross-origin reads, the script can only try to populate the browser cache. Browser and server caching policies determine whether those files are retained.

## Upgrading and compatibility

- To upgrade from 4.0.3, [update the existing userscript](https://github.com/HazukiKaguya/GuguTown_ThemePack_Manager/raw/main/GuguTown_ThemePack_Manager.user.js) in your userscript manager, refresh the game, and check the version under **About**. Keep only one version enabled.
- Existing settings, installed themes, and the IndexedDB cache format are preserved. There is no need to clear the cache first. Cache entries use the theme’s `UID`, `Build`, and asset URL. Theme authors replacing a file at the same URL should increment `INF.Build`.
- Version 4.0.3 of `gt-spine-kanban.js` remains compatible. With a newer module that provides `storeAssets()`, each write transaction can group up to four files totaling up to 4 MiB. A single file larger than 4 MiB gets its own transaction. The older module still supports batched downloads and cache reuse, writing one file at a time.
- Other userscripts can register a settings app with `window.GuguTownSettings.register()`. The API supports switches, numbers, choices, buttons, and custom interfaces. Each plugin saves its own settings. See the [Settings app API](Settings_App_API.md) for examples and the [theme pack development guide](ThemePack_Development_Guide.md) for theme fields and model configuration.
