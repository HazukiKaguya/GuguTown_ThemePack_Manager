# GuguTown ThemePack Manager 4.x — Custom Theme Pack Developer Guide

Applies to **GuguTown ThemePack Manager 4.1.0**. The [PCR pack](PCR_v0.1.0.GuThemePack) demonstrates image and Spine assets. The [BA pack](BA_v0.1.0.GuThemePack) demonstrates the embedded 3D viewer.

---

## Contents

1. [What a theme pack is](#1-what-a-theme-pack-is)
2. [File format and naming](#2-file-format-and-naming)
3. [Minimal working skeleton](#3-minimal-working-skeleton)
4. [`INF`: basic information](#4-inf-basic-information)
5. [Component overview](#5-component-overview)
6. [Component field reference](#6-component-field-reference)
7. [Styling and night mode](#7-styling-and-night-mode)
8. [Naming and path rules](#8-naming-and-path-rules)
9. [Full example walkthrough (PCR)](#9-full-example-walkthrough-pcr)
10. [Validation checklist and common errors](#10-validation-checklist-and-common-errors)
11. [Suggested workflow](#11-suggested-workflow)
12. [Known non-functional fields](#12-known-non-functional-fields)

---

## 1. What a theme pack is

A theme pack is a **JSON file** that replaces the following in the game *GuguTown*:

| Category | What you can replace |
|---|---|
| **Images** | Character art, CG, portraits, mob art, equipment/item/dessert icons, the Kanban musume |
| **Audio** | Character voices (click, level-up, win, lose, …) |
| **Text** | Character names, equipment names, item names, dessert names |
| **Styling** | Page colours, night-mode colours, icon background sizing, Kanban appearance |

The manager reads the pack and **dynamically swaps** these assets per page. Nothing in the game itself is modified.

---

## 2. File format and naming

### 2.1 Encoding (**the single most important rule**)

- Must be **UTF-8**
- **No BOM**
- The file must **not contain** `�` (U+FFFD, the replacement character)

> The manager scans the whole file first. If it finds `�`, it **refuses to install** and reports an encoding error.
> This exists to catch the classic "saved Chinese text as GBK" mistake, which corrupts the entire file.
> In your editor, choose **"UTF-8 (without BOM)"**.

### 2.2 Extension

`.GuThemePack` is recommended. The install dialog also accepts `.guthemepack` and `.json`.

### 2.3 Suggested file naming

```
<theme-id>_v<major>.<minor>.<patch>.GuThemePack
```

For example `PCR_v0.1.0.GuThemePack`.

> The filename is cosmetic — **the manager only reads `INF.UID` and `INF.Ver` inside the file**.
> `INF.Ver` is used to compare versions, so be sure to bump it on every release.

---

## 3. Minimal working skeleton

This is enough to be recognised and installed:

```json
{
	"INF": {
		"UID": "mytheme",
		"Name": {
			"sc": "我的主题",
			"tc": "我的主題",
			"ja": "マイテーマ",
			"en": "My Theme"
		},
		"Ver": [0, 1, 0],
		"Build": 20250101001,
		"COMP": {
			"CharTachie": false,
			"MobsTachie": false,
			"ImageKanban": false,
			"SpineKanban": false,
			"Model3DKanban": false,
			"CharSounds": false,
			"EquipIcons": false,
			"ItemIcons": false,
			"DessertIcons": false,
			"EquipThemeName": false,
			"ItemThemeName": false,
			"DessertThemeName": false,
			"CharThemeName": false,
			"MobsThemeName": false,
			"Style": false
		}
	}
}
```

**Only four things are required**, all under `INF`: `UID`, `Name`, `Ver`, `COMP`.

Enable the components the theme supplies. Missing switches default to `false`.

> Component flags are coerced to booleans (`t.INF.COMP[k] = !!t.INF.COMP[k]`),
> so `1`, `"true"` or `"checked"` all work — but **use `true` / `false`** for clarity.

---

## 4. `INF`: basic information

| Field | Type | Required | Notes |
|---|---|---|---|
| `UID` | string | ✅ | Unique pack identifier. **Must not collide with a built-in theme**; lowercase ASCII recommended |
| `Name` | object | ✅ | Display name with `sc`/`tc`/`ja`/`en` |
| `Ver` | array | ✅ | Version, **exactly 3 numbers**: `[major, minor, patch]` |
| `Build` | number | Recommended | Build number; a date style like `261003001` works well |
| `COMP` | object | ✅ | Component switches, see below |

### Language fallback for `Name`

Provide **all four languages**. A missing language falls back to `sc`; if even `sc` is
absent, it falls back to `UID`.

### What `Ver` does

The manager **sorts the theme list by it**. Bump it on every release or a newer pack may
be treated as older.

> ⚠️ `Ver` must be a 3-element array. `[1, 0]` or `"1.0.0"` is reset to `[0, 0, 0]`.

### What `UID` does (**do not change it casually**)

- The player's **current selection** is stored as a `UID`; changing it invalidates that selection.
- Install records and the uninstall list are keyed by `UID`.
- Use a **new `UID`** only for a genuinely new theme. For a version update, **keep the same `UID`**.

---

## 5. Component overview

The manager recognises the following component switches.

| Key | Effect | Data block |
|---|---|---|
| `CharTachie` | Character art / CG / portraits | `CharTachie` |
| `MobsTachie` | Mob art | `MobsTachie` |
| `ImageKanban` | Image Kanban musume | `ImageKanban` |
| `SpineKanban` | Spine (skeletal animation) Kanban musume | `SpineKanban` |
| `Model3DKanban` | Embedded 3D model with event-driven animation | `Model3DKanban` (§6.11) |
| `CharSounds` | Character voices | `CharSounds` |
| `EquipIcons` | Equipment icons | `EquipIcons` |
| `ItemIcons` | Item icons | `ItemIcons` |
| `DessertIcons` | Dessert (charm) icons | `DessertIcons` |
| `EquipThemeName` | Equipment name replacement | `EquipThemeName` |
| `ItemThemeName` | Item name replacement | `ItemThemeName` |
| `DessertThemeName` | Dessert name replacement | `DessertThemeName` |
| `CharThemeName` | Character name replacement | `CharName` ⚠️ note the different key |
| `MobsThemeName` | — (see [§12](#12-known-non-functional-fields)) | — |
| `Style` | Colours and appearance | `Style` |

> **Note**: the data block for `CharThemeName` is called **`CharName`**, not `CharThemeName`.
> This is a historical naming quirk; get it wrong and character names will not change.

### Install-time availability warnings

Three checks run after install. Failing one shows an alert (**it does not block installation**):

| Condition | Warning |
|---|---|
| `CharTachie`, `ImageKanban`, `SpineKanban`, `Model3DKanban` all false | no art / Kanban available |
| Both `SpineKanban` and `Model3DKanban` are false | this pack's Spine Kanban is unavailable |
| `CharSounds` is false | this pack's theme voice is unavailable |

---

## 6. Component field reference

### 6.1 `CharTachie` — character art

```json
"CharTachie": {
	"common": "https://example.com/cg/",
	"ext": ".png",
	"uri":      { "默": "mo/", "琳": "lin/" },
	"HeadFG":   { "默": "1",  "琳": "1"  },
	"LeftFG":   { "默": "2",  "琳": "2"  },
	"CG":       { "默": "3",  "琳": "3"  },
	"LeftPKFG": { "默": "4",  "琳": "4"  },
	"RightPKFG":{ "默": "5",  "琳": "5"  }
}
```

| Field | Notes |
|---|---|
| `common` | URL prefix (**must end with `/`**) |
| `ext` | Extension, defaults to `.png` |
| `uri` | **Character key → subdirectory**. Character keys are the game's internal names (`默`, `琳`, …) |
| `HeadFG` | Portrait file (character list, card list) |
| `LeftFG` | Left-side art (character detail page) |
| `CG` | Character CG (large image on the detail page) |
| `LeftPKFG` | Battle page **left** side (player) art |
| `RightPKFG` | Battle page **right** side (enemy) art |

**Final URL formula**:

```
common + uri[character] + table[character] + ext
```

For PCR's `默`:

```
https://p.inari.site/guguicons/test/cg/  +  mo/  +  3  +  .png
= https://p.inari.site/guguicons/test/cg/mo/3.png     ← CG
= https://p.inari.site/guguicons/test/cg/mo/1.png     ← portrait
= https://p.inari.site/guguicons/test/cg/mo/2.png     ← left-side art
```

> The six tables are **independent** — use `1/2/3` or `head/cg/left`, whatever you like.
> If you provide `uri` but omit a table, that usage simply is not replaced (the game's original is kept).

### 6.2 `MobsTachie` — mob art

```json
"MobsTachie": {
	"common": "https://example.com/mob/",
	"ext": ".png",
	"uri": {
		"魔灯之灵（野怪": "deng",
		"六眼飞鱼（野怪": "fish"
	}
}
```

The simplest structure: only `common` / `ext` / `uri`.

> For the `uri` keys, **copy the game's internal name verbatim**. In the reference pack these
> carry a `（野怪` suffix, which comes from the game itself — keeping it as-is is safest.

### 6.3 `ImageKanban` — image Kanban musume

```json
"ImageKanban": {
	"bg": "https://example.com/bg.jpg",
	"asset": {
		"common": "https://example.com/cg/",
		"ext": ".png",
		"resize": "64"
	},
	"uri":  { "默": "mo/", "琳": "lin/" },
	"idle": { "默": "0",  "琳": "0"  },
	"win":  { "默": "0",  "琳": "0"  },
	"lose": { "默": "0",  "琳": "0"  }
}
```

| Field | Notes |
|---|---|
| `bg` | Background image shown on hover; falls back to `Style.kanbanbg` or the built-in image |
| `asset.common` / `asset.ext` | Same URL-prefix/extension structure as `CharTachie` |
| `asset.resize` | **Art size as a percentage of the canvas** (e.g. `"64"` = 64%). 40–70 works well |
| `uri` | Character key → subdirectory |
| `idle` / `win` / `lose` | File names for the idle / win / lose states |

`idle`/`win`/`lose` **must all cover every character present in `uri`**,
otherwise that character fails to resolve in some states (nothing shown, or a 404).

The manager shows `win` or `lose` for three seconds, then restores `idle`.
For a static image, point all three states to the same file.

> `resize` accepts a number or a numeric string. Values above 100 are capped at
> 100%. Missing, invalid or nonpositive values use 64%. The mobile layout sizes
> the canvas to the viewport first, then fits the art with `object-fit: contain`.

### 6.4 `SpineKanban` — Spine Kanban musume (the most complex)

```json
"SpineKanban": {
	"bg": {
		"url": "https://example.com/bg.jpg",
		"config": { "alpha": true, "backgroundColor": "#000000" }
	},
	"assest": {
		"common": "https://example.com/common/",
		"unit": "https://example.com/unit/",
		"ext": ".cysp",
		"type": "_COMMON_BATTLE.cysp",
		"skeleton": "_CHARA_BASE.cysp",
		"skill": "BATTLE.cysp",
		"default": "default",
		"baseId": "000000",
		"substr": "1",
		"sep": "_",
		"texture": { "pos": "texture.atlas", "img": "texture.png" },
		"addAnimations": ["DEAR", "NO_WEAPON", "POSING"],
		"optionList": [["闲置", "idle"], ["攻击", "attack"]],
		"idleCheck": ["idle", "walk", "run"],
		"anim": {
			"click": "000000_dear_smile",
			"multi_standBy": "multi_standBy",
			"_idle": "_idle",
			"stop": "stop",
			"hold": "hold",
			"win": "option[value*=joyResult]",
			"lose": ["damage", "die", "landing"]
		}
	},
	"conf": {
		"fallback": { "uri": "wuu/", "type": "6", "hasRarity6": true, "wi": -330, "hi": -42, "re": 0.8 },
		"默":       { "uri": "mo/",  "type": "7", "hasRarity6": true, "wi": -350, "hi": -42, "re": 0.8 }
	}
}
```

> ⚠️ The field is spelled **`assest`** (a historical typo), **not** `asset`.
> `ImageKanban` uses the correct `asset`. The two differ — an easy mistake.

#### `assest` fields

| Field | Notes |
|---|---|
| `common` | Shared skeleton prefix |
| `unit` | Unit-resource prefix (textures, skills) |
| `ext` | Skeleton extension, normally `.cysp` |
| `type` | Class battle skeleton file name |
| `skeleton` | Character base skeleton file name |
| `skill` | Skill skeleton file name |
| `default` | Default skin name |
| `baseId` | Base unit ID (usually `000000`) |
| `substr` / `sep` | Animation-name concatenation controls (rarely changed) |
| `texture.pos` / `texture.img` | Texture atlas and image file names |
| `addAnimations` | Extra animation names (concatenated into the options) |
| `optionList` | `[display name, animation name]` pairs for the animation dropdown |
| `idleCheck` | Animation names that count as "idle" |
| `anim` | **Special action mapping**, see below |

#### `anim` special actions

| Key | Meaning |
|---|---|
| `click` | Played when the Kanban musume is clicked |
| `multi_standBy` | Co-op (multi) standby |
| `_idle` | Idle suffix |
| `stop` / `hold` | Stop / hold |
| `win` | Selector run at victory; the matched `<option>`'s `value` supplies the animation name |
| `lose` | Animation **array** played on defeat |

#### `conf` per-character entries

| Field | Notes |
|---|---|
| `uri` | Resource subdirectory for that character |
| `type` | **Class type** (`1` = sword, `7` = staff, …) |
| `hasRarity6` | Whether a 6-star skeleton exists |
| `wi` / `hi` | Horizontal / vertical **position offset** (negative moves left/down) |
| `re` | Scale factor (`0.8`–`1.0` is typical) |

> **`conf.fallback` is required**: it is used when a character has no dedicated entry.
> `wi`/`hi`/`re` are **tuned per character** against the actual game screen — expect iteration.

#### Embedding `SpineKanban` on your own page

The standalone module reads the same JSON on any page. Put the complete
`SpineKanban` object in a `data-gt-spine` attribute and load the module used by
ThemePack Manager 4.1.0.

```html
<div data-gt-spine='{
	"bg": { "url": "https://example.com/bg.jpg", "config": { "alpha": true } },
	"assest": { "common": "https://example.com/common/", "unit": "https://example.com/unit/",
	            "ext": ".cysp", "type": "_COMMON_BATTLE.cysp", "skeleton": "_CHARA_BASE.cysp",
	            "skill": "BATTLE.cysp", "baseId": "000000", "substr": "1", "sep": "_",
	            "texture": { "pos": "texture.atlas", "img": "texture.png" },
	            "addAnimations": ["DEAR"], "optionList": [["idle","idle"]], "idleCheck": ["idle"],
	            "anim": { "click": "c", "stop": "stop", "hold": "hold", "win": "w", "lose": ["damage"] } },
	"conf": { "fallback": { "uri": "wuu/", "type": "6", "wi": -330, "hi": -42, "re": 0.8 } }
}'></div>

<script src="https://update.greasyfork.org/scripts/598975/1953300/gt-spine-kanban.js"></script>
```

The module finds the container, creates the `<canvas>`, fetches `spine-webgl` from a CDN
if the page lacks it, and starts rendering. The instance is available on the element:
`document.querySelector('[data-gt-spine]').gtSpineKanban`.

| To control | Add |
|---|---|
| Character (defaults to `conf.fallback`) | `data-gt-character="默"` |
| Class (defaults to the character's own `type`) | `data-gt-class="7"` |
| Supply your own canvas | put a `<canvas>` inside, or add `data-gt-nocanvas="1"` |
| Render elsewhere | `data-gt-target="#some-selector"` |

**The JSON may contain `//` and `/* */` comments** — a hand-edited config will not break
the whole thing. It can also live in a `<script type="application/json">` child, or in
`window.GTSpineKanbanConfig`.

For finer control (switching characters, playing animations, error hooks, dropdown data)
see `Spine看板娘_独立模块说明.md`.

### 6.5 `CharSounds` — character voices

```json
"CharSounds": {
	"common": "https://example.com/vo/",
	"ext": ".mp3",
	"uri": {
		"on": "on",
		"off": "off",
		"默": "mo/",
		"琳": "lin/"
	},
	"conf": {
		"默": {
			"click": ["0", "1", "2", "3"],
			"levelup": "levelup",
			"colle": "colle",
			"change": "change",
			"power": "power",
			"win": "win",
			"lose": "lose",
			"reset": "reset",
			"exp": "exp",
			"battle": "battle"
		}
	}
}
```

- Besides characters, `uri` must contain **`on` / `off`** (the audio on/off cues).
- `conf[character]` maps events to audio file names.
- **`click` is an array** (several clips played in turn/at random); the rest are single strings.
- A character with a `uri` and no cue table uses the conventional event names and click variants `0` through `3`. A `uri` on the character's cue table overrides its default directory.

#### Event reference

| Key | Trigger |
|---|---|
| `click` | Kanban musume clicked (array) |
| `levelup` | Level up |
| `colle` | Collect / obtain |
| `change` | Switch |
| `power` | Enhance |
| `win` / `lose` | Battle won / lost |
| `reset` | Reset |
| `exp` | Experience |
| `battle` | Entering battle |

### 6.6 `EquipIcons` — equipment icons

```json
"EquipIcons": {
	"common": "https://example.com/eq/",
	"ext": ".gif",
	"style": {
		"one": false,
		"mix": "background-blend-mode:normal;background-color:",
		"t1": "#C0C0C0;",
		"t2": "#03B7CD;",
		"t3": "#38B03F;",
		"t4": "#F1A325;",
		"t5": "#EA644A;"
	},
	"defuri": {
		"探险者之剑": "探险者之剑/",
		"饮血魔剑": "饮血魔剑/"
	},
	"olduri": {
		"饮血魔剑": "饮血长枪/"
	}
}
```

| Field | Notes |
|---|---|
| `defuri` | Equipment name → path prefix for current names, e.g. `sword/` or `sword_` |
| `olduri` | Path prefixes for the "use old equipment names" toggle |
| `style.one` | `false` uses numbered quality tiers. `true` loads tier `0` and tints the background by quality. |
| `style.mix` | Blend-mode prefix; normally left as-is |
| `style.t1`–`t5` | Background colours for the five qualities (**must end with `;`**) |

> **The trailing semicolon in colour values is mandatory.** It is concatenated into
> `background-color:#EA644A;background-image:url(...)`; without it the whole CSS
> declaration is discarded by the browser.
> (The `background-blend-mode` part also doubles as the "already replaced" marker.)

The loader appends the tier number and extension directly to the prefix. For example, tier 2 produces `sword/2.gif` or `sword_2.gif`. Keep the trailing slash only when the prefix names a directory.

### 6.7 `DessertIcons` — dessert (charm) icons

```json
"DessertIcons": {
	"common": "https://example.com/eq/",
	"ext": ".gif",
	"style": {
		"one": true,
		"mix": "background-blend-mode:normal;background-color:",
		"t3": "#38B03F;",
		"t4": "#F1A325;",
		"t5": "#EA644A;"
	},
	"uri": {
		"星铜苹果护身符": "apple",
		"蓝银葡萄护身符": "grape",
		"紫晶樱桃护身符": "melon"
	}
}
```

Similar to `EquipIcons`, except:

- Desserts have **three quality tiers**: `稀有` → `t3`, `史诗` → `t4`, `传奇` → `t5`.
- Quality is derived from the **quality prefix in the item name**, so **all three of
  `t3`/`t4`/`t5` must be present**, otherwise that tier gets no colour.
- With `one: true`, only the background colour changes by quality; `uri` points at
  the image of the item itself.

### 6.8 `ItemIcons` — item icons

```json
"ItemIcons": {
	"common": "https://example.com/items/",
	"ext": ".gif",
	"uri": {
		"体能刺激药水": "powerdrug",
		"苹果核": "fruitcore"
	}
}
```

The simplest of all: `common` + `ext` + `uri`.

### 6.9 Name-replacement components

All three share one structure; `intl` selects whether languages are split:

```json
"EquipThemeName": {
	"intl": true,
	"sc": { "def": { "探险者之剑": "旅人剑" }, "old": { "饮血魔剑": "毁灭之伤冥神枪" } },
	"tc": { "def": { ... }, "old": { ... } },
	"ja": { "def": { ... }, "old": { ... } },
	"en": { "def": { ... }, "old": { ... } }
}
```

- `intl: true` → pick the branch matching the current UI language.
- `intl: false` → only the **`sl`** branch is read (single language):
  ```json
  "ItemThemeName": { "intl": false, "sl": { "苹果核": "玛娜" } }
  ```
- `EquipThemeName` has **`def` (current names) and `old` (legacy names)**;
  `ItemThemeName` / `DessertThemeName` are a flat "original → new" map.

`DessertThemeName` is special: it has two levels, `lv` (quality words) and `name` (item names):

```json
"DessertThemeName": {
	"intl": true,
	"sc": {
		"lv":   { "稀有": "普通的", "史诗": "成熟的", "传奇": "优质的" },
		"name": { "星铜苹果护身符": "苹果", "蓝银葡萄护身符": "葡萄" }
	}
}
```

### 6.10 `CharName` — character name replacement

> Gated by **`COMP.CharThemeName`**, but the data block is named **`CharName`**.

```json
"CharName": {
	"intl": true,
	"sc": { "舞": "可可萝", "默": "镜华" },
	"tc": { "舞": "可可蘿", "默": "鏡華" },
	"ja": { "舞": "コッコロ", "默": "キョウカ" },
	"en": { "舞": "Kokkoro", "默": "Kyouka" }
}
```

---

### 6.11 `Model3DKanban` — embedded 3D model (4.1.0)

Set `INF.COMP.Model3DKanban` to `true`. Under `Model3DKanban.conf`, use the game’s original card name as the key, just as in PCR’s `SpineKanban.conf`. Put the default model under `fallback` to cover cards without a dedicated entry. This fragment uses the model from the [upstream embed demo](https://hazukikaguya.github.io/3D_Model_Web_Viewer_and_Kanban/embed-demo.html).

```json
"Model3DKanban": {
  "conf": {
    "fallback": {
      "configUrl": "https://hazukikaguya.github.io/3D_Model_Web_Viewer_and_Kanban/assets/sample.json"
    },
    "舞": {
      "actions": { "tap": ["CH0155_Normal_Callsign"] }
    }
  },
  "actions": {
    "idle": ["CH0155_Cafe_Idle"],
    "tap": ["CH0155_Cafe_Reaction"],
    "press": ["CH0155_Formation_Pickup"],
    "battle": ["CH0155_Normal_Attack_Ing"],
    "win": ["CH0155_Victory_Start"],
    "lose": ["CH0155_Vital_Retreat"]
  }
}
```

`configUrl` requires an absolute HTTPS URL pointing to a **viewer configuration JSON**. The manager resolves `model.url` (GLB) and `model.mouthAtlas` relative to that JSON. Configure model framing, lighting, background and the default animation there. [Upstream model configuration](https://hazukikaguya.github.io/3D_Model_Web_Viewer_and_Kanban/assets/sample.json)

**Preloading and local storage.** The preload button reads every card configuration, including `fallback`, even with the Kanban turned off. It follows the model, mouth atlas, `renderer.textureMap`, inline lilToon texture references, `animation.clips[].url` and `animation.humanoid` URLs. External images and buffers in GLB or glTF files resolve relative to the model. Embedded images stay inside the model. Shared files are downloaded once. For separate texture files, provide explicit mappings in `renderer.textureMap`. A directory such as `textureBase` alone supplies no file list.

Preloading runs in batches. A second run reuses saved assets and retries missing files. Allow cross-origin reads on each CDN, including image, audio and icon hosts. The manager reports browser cache requests separately because an opaque response cannot be saved to IndexedDB or verified on disk.

Serve these files over HTTPS and allow cross-origin reads on every asset host. The manager checks IndexedDB during preload and display, and stores downloaded files under the theme UID, Build and original URL. **Increase `INF.Build` when replacing assets at the same URL**. The existing cache controls clear the current theme or all themes. The viewer JavaScript loads separately.

| Event | When the manager requests it |
|---|---|
| `idle` | The model is ready for normal display |
| `tap` | The player taps the model |
| `press` | The player holds the model. Releasing returns to the previous action |
| `battle` | A battle starts |
| `win`, `lose` | The manager detects the corresponding battle result |

An action can be a clip name, a numeric clip index or an ordered list of candidates. The viewer plays the first match. Record names from the model’s clip list in the embed demo.

The manager uses the clip duration reported by the viewer to play `tap`, `battle`, `win` and `lose` once, then returns to `idle` or the model’s initial animation. A new action takes priority. A long press lasts until release.

Shared `Model3DKanban.actions` apply to every model. Cards that omit `configUrl` use the fallback model and inherit its `conf.fallback.actions`. The card’s own `actions` override individual events last. In the example, `舞` keeps the fallback model and changes only its tap animation. A card with its own `configUrl` uses the shared actions plus its own overrides. This keeps clip names specific to the fallback GLB scoped to that model. To add a second character, give its card entry the HTTPS URL of that character’s configuration and the matching clip names.

If the viewer fails to load a dedicated model, the manager tries the default model once using the shared and fallback actions. If 3D loading still fails, the manager tries `SpineKanban` and then `ImageKanban` when provided.

To try the BA pack, import it in the manager settings, select the theme and enable the Kanban. The BA sample supplies only a 3D Kanban and works with either setting of **Always use IMG Kanban**. When a pack supplies image art, that setting selects the image Kanban.

---

## 7. Styling and night mode

```json
"Style": {
	"old": "0",
	"dfbacksize": "background-size:100% 100%;",
	"eqbacksize": "background-size:100% 100%;",
	"day":   { "bgcr": "", "textcr": "" },
	"night": {
		"bgcr": "#141414",
		"textcr": "#b8b8b8",
		"panelcr": "#1d1d1d",
		"bordercr": "#333333",
		"linkcr": "#4a9eff"
	}
}
```

| Field | Notes |
|---|---|
| `dfbacksize` / `eqbacksize` | The card background `background-size` declaration. **Must be a complete CSS declaration** (property name, value and `;`), e.g. `"background-size:100% 100%;"` |
| `old` | Legacy style marker (string) |
| `day` | Day colours; an empty `""` means "do not override" |
| `night.*` | Night colours: page background, text, panel, border, link |

> **`dfbacksize` / `eqbacksize` are whole declarations, not values.**
> Writing `"100% 100%"` produces a broken `background-size:100% 100%` concatenation,
> which breaks icon backgrounds and quality borders. **Copy the reference pack's form.**

The five night colours: `bgcr` (page background), `textcr` (text), `panelcr` (panel),
`bordercr` (border), `linkcr` (link).

---

## 8. Naming and path rules

### URL formula

```
full URL  =  common  +  uri[key]  +  file name  +  ext
```

### Three hard requirements

1. **`common` must end with `/`**
2. **Each `uri[key]` subdirectory should also end with `/`** (or be empty to place files directly under `common`)
3. The file name **has no extension** (the extension comes from `ext`)

### Examples

| Purpose | common | uri | file | ext | Result |
|---|---|---|---|---|---|
| Character CG | `https://a.com/cg/` | `mo/` | `3` | `.png` | `https://a.com/cg/mo/3.png` |
| Equipment icon | `https://a.com/eq/` | `饮血魔剑/` | `1` | `.gif` | `https://a.com/eq/饮血魔剑/1.gif` |
| Kanban musume | `https://a.com/cg/` | `mo/` | `2` | `.png` | `https://a.com/cg/mo/2.png` |

### About keys

The keys of `uri` / `defuri` / `conf` **must be the game's internal names**
(a theme pack performs no reverse matching):

- Character keys: `舞`, `默`, `琳`, `艾`, `梦`, `薇`, `伊`, `冥`, `命`, `希`, `霞`, `雅`, `绮`
- Equipment/item/dessert keys: the **full original Chinese name**, e.g. `探险者之剑`, `星铜苹果护身符`

> These keys are **language-independent** — the game indexes by its internal Chinese
> names; UI translation is a display-layer concern.

---

## 9. Full example walkthrough (PCR)

`PCR_v0.1.0.GuThemePack` enables the 14 original component switches, including both image and Spine Kanban.

### Key metadata

```json
"INF": {
	"UID": "pcrtheme",
	"Name": { "sc": "公主连结R", "tc": "公主連結R", "ja": "プリコネR", "en": "PCReDive" },
	"Ver": [0, 1, 0],
	"Build": 261003001
}
```

### Scale of each component

| Component | Scale |
|---|---|
| `CharTachie` | 13 characters × 6 uses (uri/HeadFG/LeftFG/CG/LeftPKFG/RightPKFG) |
| `MobsTachie` | 8 mobs |
| `ImageKanban` | 13 characters × 3 states, `resize: "64"` |
| `SpineKanban` | 14 `conf` entries (including `fallback`), 15 animation options |
| `CharSounds` | 2 system cues (`on`/`off`) + 13 characters × 10 event types |
| `EquipIcons` | 30 equipment pieces, `defuri` + `olduri` (6 with legacy names) |
| `ItemIcons` | 10 items |
| `DessertIcons` | 3 desserts, `one: true` with three quality colours |
| Name replacement | Equipment / item / dessert / **character** — all four, all four languages |
| `Style` | day left empty; 5 night colours |

### Patterns worth copying

**① One character key reused across every component** — consistency saves effort:

```
CharTachie.uri["默"]   = "mo/"     → cg/mo/3.png  (CG)
ImageKanban.uri["默"]  = "mo/"     → cg/mo/2.png  (Kanban idle)
SpineKanban.conf["默"] = { uri: "mo/", type: "7", ... }
CharSounds.uri["默"]   = "mo/"     → vo/mo/win.mp3
CharSounds.conf["默"]  = { click: ["0","1","2","3"], ... }
CharName["默"]         = { sc: "镜华", ja: "キョウカ", ... }
```

**② All three quality colours present** (desserts):

```json
"style": { "one": true, "mix": "background-blend-mode:normal;background-color:",
           "t3": "#38B03F;", "t4": "#F1A325;", "t5": "#EA644A;" }
```

**③ Per-character Spine placement values**:

```json
"默": { "uri": "mo/", "type": "7", "hasRarity6": true, "wi": -350, "hi": -42, "re": 0.8 }
```

---

## 10. Validation checklist and common errors

### Pre-flight checklist

- [ ] File is **UTF-8 without BOM** and contains no `�` anywhere
- [ ] JSON **is syntactically valid** (validate it in your editor / a linter; **no comments**)
- [ ] `INF.UID`, `INF.Name`, `INF.Ver` (3 numbers) and `INF.COMP` are present
- [ ] `INF.COMP` enables each component supplied by the pack
- [ ] Each enabled 3D model has a reachable configuration JSON and action names that match its GLB
- [ ] Every `common` **ends with `/`**
- [ ] Every `style.t*` colour **ends with `;`**
- [ ] `dfbacksize` / `eqbacksize` are **complete CSS declarations**
- [ ] If using `CharThemeName`, the data block is named **`CharName`**
- [ ] The `SpineKanban` field is **`assest`** (not `asset`)
- [ ] `SpineKanban.conf.fallback` exists
- [ ] `ImageKanban`'s `idle`/`win`/`lose` cover **every** character in `uri`
- [ ] `Ver` is **greater** than the previous release
- [ ] Image extensions match the real files (don't mix up `.png` / `.gif`)

### Symptom → cause

| Symptom | Cause |
|---|---|
| Encoding error on install | Not UTF-8, or contains `�` |
| Nothing happens / "not a theme pack" | JSON syntax error, or missing `INF.UID` / `INF.COMP` |
| Version shows as `0.0.0` | `INF.Ver` is not a 3-element array |
| All icons the same colour | `style.t3/t4/t5` missing, or colours **lack the trailing `;`** |
| Icon background/border broken | `dfbacksize` / `eqbacksize` written as a *value* instead of a *declaration* |
| Character names not replaced | `COMP` says `CharName` (should be `CharThemeName`), or the block is named `CharThemeName` |
| One Spine character missing | `conf` lacks that character and `fallback`; or `type` class is wrong |
| Spine Kanban entirely broken | Field written as `asset` (should be `assest`) |
| Some Image-Kanban states blank | `idle`/`win`/`lose` do not cover all characters |
| Images 404 | `common` missing its trailing `/`, or a `uri` subdirectory missing `/` |
| No voice | `conf` lacks that character, or `click` is not an array |
| Adding `//` comments breaks the file | JSON **does not support comments** (the reference pack has none) |

---

## 11. Suggested workflow

1. **Start with the skeleton**: write only `INF`, confirm it installs and appears in the theme list.
2. **Enable one component at a time**: add, install, observe — avoid debugging many things at once.
3. **Few images first**: get 1–2 characters working to prove your path rules, then fill in the rest.
4. **Keep keys consistent**: reuse the same character keys across components to reduce typos.
5. **Tune Spine `wi`/`hi`/`re` against the screen**: copy the `fallback` values first, then adjust per character.
6. **Bump the version** on every change so you can compare and roll back.
7. **Keep a known-good backup** so you can switch back instantly when something breaks.

### Debugging tips

- When an image does not show, **open the assembled URL directly in a browser** — that
  immediately separates "wrong path" from "component not active".
- Theme features are toggled **individually** in the settings panel ("use theme
  equipment/item names", "use theme character names", "character art", …). If an effect
  is missing, first check that its toggle is on.
- Equipment icon tinting also depends on the "use old equipment names" toggle (`olduri`).

---

## 12. Known non-functional fields

So you don't write something that silently does nothing:

| Field | Status |
|---|---|
| `COMP.MobsThemeName` | **Not implemented in the current version.** The key is accepted (no error), but the manager **never reads any data for it**. For mob art, use `COMP.MobsTachie` with `MobsTachie`. |

> Background: `MobsThemeName` appears only in the component whitelist; no code consumes
> it, so setting it to `true` has no effect.

---

## Appendix: field-name quick reference

| What you want | Correct field | Easy to write by mistake |
|---|---|---|
| Image Kanban assets | `asset` | ~~assest~~ |
| Spine Kanban assets | **`assest`** | ~~asset~~ |
| Character-name data block | **`CharName`** | ~~CharThemeName~~ |
| Character-name switch | **`COMP.CharThemeName`** | ~~COMP.CharName~~ |
| Equipment legacy names | `olduri` | ~~old~~ |
| Dessert quality colours | `style.t3/t4/t5` | ~~style.t1/t2~~ |
