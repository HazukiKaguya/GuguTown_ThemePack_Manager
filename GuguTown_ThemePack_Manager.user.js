// ==UserScript==
// @name        GuguTown ThemePack Manager
// @name:zh-CN  咕咕镇主题包管理器
// @name:zh-TW  咕咕鎮主題包管理器
// @name:ja     咕咕镇テーマパックマネージャー
// @namespace   https://github.com/HazukiKaguya/GuguTown_ThemePack
// @homepage    https://github.com/HazukiKaguya/GuguTown_ThemePack_Manager
// @version     4.1.2
// @description WebGame GuguTown ThemePack Manager.
// @description:zh-CN 气人页游 咕咕镇 主题包管理器。
// @description:zh-TW 氣人頁遊 咕咕鎮 主題包管理器。
// @description:ja オンラインゲーム 咕咕镇 テーマパック マネージャー。
// @icon        https://sticker.inari.site/favicon.ico
// @author      Hazuki Kaguya
// @copyright   2022- Hazukikaguya
// @match       https://*.guguzhen.com/*
// @match       https://*.momozhen.com/*
// @run-at      document-end
// @require     https://update.greasyfork.org/scripts/450822/1098282/spine-webgl.js
// @require     https://update.greasyfork.org/scripts/598975/1953300/gt-spine-kanban.js
// @downloadURL https://github.com/HazukiKaguya/GuguTown_ThemePack_Manager/raw/main/GuguTown_ThemePack_Manager.user.js
// @updateURL   https://github.com/HazukiKaguya/GuguTown_ThemePack_Manager/raw/main/GuguTown_ThemePack_Manager.user.js
// @license     MIT License
// @grant       none
// ==/UserScript==
/* eslint-env jquery */
'use strict';
if (window.location.pathname.indexOf('php') == -1 && window.location.pathname != '/') {
    if (!window.location.pathname.endsWith('/') || !document.querySelector?.('input#xemi')) { return; }
};

/*
  插件基础资产
  Basic Assets
*/
let PluginVersion = '4.1.2', timeCheck = new Date().getTime(), LAConf, User;
const nullimg = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==',
    defConf = {
        "ThemePack": "testmain001",
        "IconSize": "50",
        "IconColumns": "5",
        "KanbanSize": "100",
        "OldName": "checked",
        "ThemeName": "checked",
        "CharName": "checked",
        "OriName": "checked",
        "AutoNight": "checked",
        "NightMode": "",
        "MobileLayout": "",
        "ForceEquippedKanban": "checked",
        "Kanban": "checked",
        "AIKanban": "",
        "CharFGCG": "checked",
        "DetailCG": "checked",
        "Voice": "checked",
        "Ver": "4.0.0",
        "NowCard": "舞",
        "NowEquip": 0
    },
    maxIconColumns = 10,
    langConf = {
        "language": "sc",
        "sc": {
            "title": "语言设置",
            "name": "简体中文"
        },
        "tc": {
            "title": "語言設置",
            "name": "繁體中文"
        },
        "ja": {
            "title": "語言設置",
            "name": "日本語"
        },
        "en": {
            "title": "Languages",
            "name": "English"
        },
    },
    lang = {
        "sc": {
            "menu": {
                "Settings": "设置",
                "Back": "返回",
                "Close": "关闭",
                "Help": "帮助",
                "Home": "主屏幕",
                "Manager": "主题包管理器",
                "Scripts": "脚本",
                "ScriptNew": "添加脚本",
                "ScriptURL": "脚本直链",
                "ScriptFetch": "读取",
                "ScriptFile": "从本机选择文件",
                "ScriptLocal": "仅在本机读取，不会上传。",
                "ScriptList": "已安装",
                "ScriptEmpty": "尚未安装脚本",
                "ScriptScope": "普通脚本仅用于当前账号。支持普通 JS 和无需扩展权限的用户脚本。",
                "ScriptReview": "安装前确认",
                "ScriptOrigin": "来源",
                "ScriptSite": "仅在此站点和目录运行",
                "ScriptPages": "适用页面",
                "ScriptExclude": "排除",
                "ScriptGame": "本站游戏页面",
                "ScriptTrust": "脚本可读取游戏数据、操作账号并访问网络。请核对源码，只安装可信脚本。",
                "ScriptCode": "查看源码",
                "ScriptInstall": "安装并启用",
                "ScriptReplace": "替换并启用",
                "ScriptSame": "已安装相同内容",
                "ScriptCancel": "取消",
                "ScriptRemove": "卸载脚本",
                "ScriptDelete": "确定从本机卸载此脚本？",
                "ScriptLoading": "正在读取…",
                "ScriptTooLarge": "脚本不能超过 4 MiB。",
                "ScriptBadURL": "请填写 HTTPS 脚本直链。",
                "ScriptNetwork": "无法读取直链。请检查地址或下载 JS 文件后从本机选择。",
                "ScriptInvalid": "无法读取脚本。请选择有效的 UTF-8 JavaScript 文件。",
                "ScriptUnsupported": "此脚本不适用于本机运行环境。请核对适用站点，或使用 Tampermonkey 等扩展安装。",
                "ScriptExternal": "用扩展打开安装链接",
                "ScriptStorage": "脚本存储失败。请检查浏览器存储空间并重试。",
                "ScriptConflict": "脚本已在其他页面更改，请重新打开。",
                "ScriptLogin": "请先登录游戏。",
                "ScriptSafe": "已停用本页的所有附加脚本。",
                "ScriptFailed": "脚本未能正常加载。",
                "ScriptOn": "启用",
                "ScriptOff": "停用",
                "ArtGroup": "立绘",
                "VoiceGroup": "语音",
                "LanguageGroup": "语言",
                "About": "关于",
                "Author": "作者",
                "VoiceUnavailable": "当前主题没有提供语音。",
                "AppError": "无法打开此插件的设置。",
                "ActionError": "操作失败，请重试。",
                "KanbanGroup": "看板娘",
                "NamesGroup": "名称",
                "DisplayGroup": "显示",
                "CacheGroup": "素材与缓存",
                "Title": "主题包",
                "Theme": "当前主题",
                "ChooseTheme": "选择主题",
                "SelectedTheme": "已选主题",
                "ReloadOnClose": "已保存，关闭设置后将刷新页面。",
                "StandardThemes": "内置主题",
                "CardStats": "角色属性",
                "Themes": {
                    "Classic": "经典",
                    "Original": "原生",
                    "testmain001": "测试"
                },
                "OldName": "使用旧版装备名",
                "ThemeName": "使用主题装备和物品名",
                "CharName": "使用主题角色名",
                "OriName": "同时显示原始装备名",
                "CharFGCG": "角色立绘",
                "DetailCG": "角色详情页显示CG",
                "Kanban": "显示看板娘",
                "ForceEquippedKanban": "固定为上阵角色",
                "AIKanban": "优先使用图片看板娘",
                "Voice": "主题语音",
                "IconSize": "装备图标大小",
                "EquipmentIcons": "装备图标",
                "IconColumns": "每行显示数量",
                "FewerIcons": "减少每行的装备图标",
                "MoreIcons": "增加每行的装备图标",
                "KanbanSize": "看板娘大小",
                "AutoNight": "跟随系统外观",
                "NightMode": "夜间模式",
                "FollowBrowser": "跟随系统夜间模式",
                "MobileLayout": "移动端布局",
                "UsrInstall": "安装主题包",
                "UsrUninstall": "卸载主题包",
                "MoreThemes": "自定义主题",
                "NoCustom": "暂无已安装的自定义主题",
                "NotSelected": "未选择项目",
                "InstallBtn": "安装"
            },
            "msg": {
                "loadtime": "加载完成/中止，耗时：",
                "unlogin": "用户未登录游戏。",
                "initstop": "当前页面不存在或游戏服务器正在维护，咕咕镇主题包管理器已停止加载。",
                "now": "(当前)",
                "nofgimg": "此自定义主题包立绘功能不可用！",
                "nospine": "此自定义主题包Spine看板娘功能不可用！",
                "novoice": "此自定义主题包语音功能不可用！",
                "preloadTitle": "资源预加载",
                "preload": "预加载",
                "cacheClear": "清缓存",
                "cacheClearAll": "清全部",
                "cacheLoading": "本地缓存：读取中…",
                "cacheEmpty": "本地缓存为空",
                "cacheEntries": "本地缓存 {n} 项 / {size} MB（{themes}）",
                "cacheStorage": "　站点存储 {used}",
                "preloadProgress": "{n}/{total}",
                "preloadDone": "资源预加载完成 {ok}/{total}（可读取 {read}, 浏览器预热 {warm}{fail}{miss}{skip}, {secs}s）",
                "preloadFailPart": ", 失败 {n}",
                "preloadMissPart": ", 缺失 {n}",
                "preloadSkipPart": ", 跳过 {n}",
                "preloadWarmNote": "{warm} 项仅尝试浏览器缓存，无法确认是否已写入磁盘。",
                "preloadWarmFail": "有 {fail} 个资源预加载失败，下次预加载会自动重试。",
                "preloadErrors": "前几个有问题的资源：",
                "preloadCacheWrite": "本地缓存 写入 {stored}/{tried}（写失败 {putFailed}）",
                "preloadModelCache": "已在本地缓存 3D 素材 {stored}/{total} 项。",
                "preloadLocal": "IndexedDB 已保存 {stored} 项（复用 {hits} 项），未写入 {unsaved} 项。",
                "preloadCacheOff": "  [!] 缓存已关闭：{reason}",
                "preloadCacheLastErr": "  最后错误：{err}",
                "preloadNoScope": "没有缓存作用域（主题缺 INF.UID？），只暖了 HTTP 缓存。",
                "preloadNoModule": "看板模块没加载，无法预加载。",
                "preloadNoTheme": "还没有主题，跳过预加载。",
                "preloadNoInventory": "缺少资源清单函数。",
                "preloadInventoryFail": "读取主题资源清单失败。",
                "preloadNothing": "这个主题没有可预加载的资源。",
                "preloadMissing": "有 {n} 个资源服务器上确实没有（主题包声明了但没上传）。",
                "preloadSkipped": "跳过 {n} 个主题未提供的可选资源（装备图标档位等）。",
                "preloadStorageLine": "站点存储用量 {used}",
                "cacheCleared": "已清除本地资源缓存 {n} 项{which}",
                "cacheClearedTheme": "（主题 {uid}）",
                "cacheClearedAll": "（全部主题）",
                "preloadNote": "分批预加载并复用已保存的素材。无法读取的跨域素材只尝试浏览器缓存。"

            },
            "errors": {
                "code": "> Error Code\n    ",
                "info": "\n> Information\n    ",
                "K": {
                    "MA": {
                        "_001": "Theme Kanban Unavailable !"
                    },
                    "SP": {
                        "_001": "WebGL is Unavailable !"
                    }
                },
                "M": {
                    "FG": "此自定义主題包立绘功能不可用！",
                    "VO": "此自定义主题包语音功能不可用！",
                    "SP": "此自定义主题包Spine看板娘功能不可用！",
                    "UOT": "这个主题包数据不是 4.x 架构的 JSON，请更新主题包！",
                    "UNU": "未找到该主题包数据，主题包未启用！",
                    "UBN": "该主题包 UID 与内置主题包冲突，请修改主题包 UID！",
                    "UFG": "此自定义主题包立绘功能不可用！",
                    "UVO": "此自定义主题包语音功能不可用！",
                    "USP": "此自定义主题包Spine看板娘功能不可用！",
                    "DECF": "编码错误或文本包含�，请上传使用 UTF-8 编码的不含�的主题包文件！"
                }
            },
            "dessert": {
                "lv": {
                    "稀有": "稀有",
                    "史诗": "史诗",
                    "传奇": "传奇"
                },
                "name": {
                    "星铜苹果护身符": "星铜苹果护身符",
                    "蓝银葡萄护身符": "蓝银葡萄护身符",
                    "紫晶樱桃护身符": "紫晶樱桃护身符"
                },
            },
            "items": {
                "体能刺激药水": "体能刺激药水",
                "锻造材料箱": "锻造材料箱",
                "灵魂药水": "灵魂药水",
                "随机装备箱": "随机装备箱",
                "宝石原石": "宝石原石",
                "光环天赋石": "光环天赋石",
                "苹果核": "苹果核",
                "蓝锻造石": "蓝锻造石",
                "绿锻造石": "绿锻造石",
                "金锻造石": "金锻造石"
            },
            "equips": {
                "def": {
                    "探险者之剑": "探险者之剑",
                    "探险者短弓": "探险者短弓",
                    "探险者短杖": "探险者短杖",
                    "狂信者的荣誉之刃": "狂信者的荣誉之刃",
                    "反叛者的刺杀弓": "反叛者的刺杀弓",
                    "幽梦匕首": "幽梦匕首",
                    "光辉法杖": "光辉法杖",
                    "荆棘盾剑": "荆棘盾剑",
                    "陨铁重剑": "陨铁重剑",
                    "饮血魔剑": "饮血魔剑",
                    "彩金长剑": "彩金长剑",
                    "清澄长杖": "清澄长杖",

                    "探险者手环": "探险者手环",
                    "命师的传承手环": "命师的传承手环",
                    "秃鹫手环": "秃鹫手环",
                    "海星戒指": "海星戒指",
                    "噬魔戒指": "噬魔戒指",
					"折光戒指": "折光戒指",

                    "探险者铁甲": "探险者铁甲",
                    "探险者皮甲": "探险者皮甲",
                    "探险者布甲": "探险者布甲",
                    "旅法师的灵光袍": "旅法师的灵光袍",
                    "战线支撑者的荆棘重甲": "战线支撑者的荆棘重甲",
                    "复苏战衣": "复苏战衣",
                    "挑战斗篷": "挑战斗篷",

                    "探险者耳环": "探险者耳环",
                    "占星师的耳饰": "占星师的耳饰",
                    "萌爪耳钉": "萌爪耳钉",
                    "猎魔耳环": "猎魔耳环",
					"凶神耳环": "凶神耳环"
                },
                "old": {
                    "荆棘盾剑": "荆棘剑盾",
                    "饮血魔剑": "饮血长枪",
                    "探险者手环": "探险者手套",
                    "秃鹫手环": "秃鹫手套",
                    "复苏战衣": "复苏木甲",
                    "探险者耳环": "探险者头巾",
                    "占星师的耳饰": "占星师的发饰",
                    "萌爪耳钉": "天使缎带"
                }
            },
            "chars": {
                "舞": "舞",
                "默": "默",
                "琳": "琳",
                "艾": "艾",
                "梦": "梦",
                "薇": "薇",
                "伊": "伊",
                "冥": "冥",
                "命": "命",
                "希": "希",
                "霞": "霞",
                "雅": "雅",
				"绮": "绮"
            },
            "mobs": {
                "魔灯之灵（野怪": "魔灯之灵（野怪",
                "六眼飞鱼（野怪": "六眼飞鱼（野怪",
                "铁皮木人（野怪": "铁皮木人（野怪",
                "迅捷魔蛛（野怪": "迅捷魔蛛（野怪",
                "食铁兽（野怪": "食铁兽（野怪",
                "晶刺豪猪（野怪": "晶刺豪猪（野怪",
                "六边形战士（野怪": "六边形战士（野怪",
                "营养均衡的史莱姆（野怪": "营养均衡的史莱姆（野怪"
            }
        },
        "tc": {
            "menu": {
                "Settings": "設定",
                "Back": "返回",
                "Close": "關閉",
                "Help": "說明",
                "Home": "主畫面",
                "Manager": "主題包管理器",
                "Scripts": "腳本",
                "ScriptNew": "新增腳本",
                "ScriptURL": "腳本直連網址",
                "ScriptFetch": "讀取",
                "ScriptFile": "從本機選擇檔案",
                "ScriptLocal": "僅在本機讀取，不會上傳。",
                "ScriptList": "已安裝",
                "ScriptEmpty": "尚未安裝腳本",
                "ScriptScope": "一般腳本僅用於目前帳號。支援一般 JS 與無需擴充權限的使用者腳本。",
                "ScriptReview": "安裝前確認",
                "ScriptOrigin": "來源",
                "ScriptSite": "僅在此網站和目錄執行",
                "ScriptPages": "適用頁面",
                "ScriptExclude": "排除",
                "ScriptGame": "本站遊戲頁面",
                "ScriptTrust": "腳本可讀取遊戲資料、操作帳號並存取網路。請核對原始碼，只安裝可信腳本。",
                "ScriptCode": "檢視原始碼",
                "ScriptInstall": "安裝並啟用",
                "ScriptReplace": "取代並啟用",
                "ScriptSame": "已安裝相同內容",
                "ScriptCancel": "取消",
                "ScriptRemove": "移除腳本",
                "ScriptDelete": "確定要從本機移除此腳本嗎？",
                "ScriptLoading": "正在讀取…",
                "ScriptTooLarge": "腳本不可超過 4 MiB。",
                "ScriptBadURL": "請填寫 HTTPS 腳本直連網址。",
                "ScriptNetwork": "無法讀取直連網址。請檢查網址或下載 JS 檔案後從本機選擇。",
                "ScriptInvalid": "無法讀取腳本。請選擇有效的 UTF-8 JavaScript 檔案。",
                "ScriptUnsupported": "此腳本不適用於本機執行環境。請核對適用網站，或使用 Tampermonkey 等擴充功能安裝。",
                "ScriptExternal": "使用擴充功能開啟安裝連結",
                "ScriptStorage": "腳本儲存失敗。請檢查瀏覽器儲存空間並重試。",
                "ScriptConflict": "腳本已在其他頁面變更，請重新開啟。",
                "ScriptLogin": "請先登入遊戲。",
                "ScriptSafe": "本頁已停用所有附加腳本。",
                "ScriptFailed": "腳本未能正常載入。",
                "ScriptOn": "啟用",
                "ScriptOff": "停用",
                "ArtGroup": "立繪",
                "VoiceGroup": "語音",
                "LanguageGroup": "語言",
                "About": "關於",
                "Author": "作者",
                "VoiceUnavailable": "目前的主題沒有提供語音。",
                "AppError": "無法打開此外掛的設定。",
                "ActionError": "操作失敗，請重試。",
                "KanbanGroup": "看板娘",
                "NamesGroup": "名稱",
                "DisplayGroup": "顯示",
                "CacheGroup": "素材與快取",
                "Title": "主題包",
                "Theme": "目前主題",
                "ChooseTheme": "選擇主題",
                "SelectedTheme": "已選主題",
                "ReloadOnClose": "已儲存，關閉設定後將重新載入頁面。",
                "StandardThemes": "內建主題",
                "CardStats": "角色屬性",
                "Themes": {
                    "Classic": "經典",
                    "Original": "原生",
                    "testmain001": "測試"
                },
                "OldName": "使用舊版裝備名",
                "ThemeName": "使用主題裝備和物品名",
                "OriName": "同時顯示原始裝備名",
                "CharName": "使用主題角色名",
                "CharFGCG": "角色立繪",
                "DetailCG": "角色詳情頁顯示CG",
                "Kanban": "顯示看板娘",
                "ForceEquippedKanban": "固定為上陣角色",
                "AIKanban": "優先使用圖片看板娘",
                "Voice": "主題語音",
                "IconSize": "裝備圖示大小",
                "EquipmentIcons": "裝備圖示",
                "IconColumns": "每行顯示數量",
                "FewerIcons": "減少每行的裝備圖示",
                "MoreIcons": "增加每行的裝備圖示",
                "KanbanSize": "看板娘大小",
                "AutoNight": "跟隨系統外觀",
                "NightMode": "夜間模式",
                "FollowBrowser": "跟隨系統夜間模式",
                "MobileLayout": "行動版面配置",
                "UsrInstall": "安裝主題包",
                "UsrUninstall": "解除安裝主題包",
                "MoreThemes": "自訂主題",
                "NoCustom": "暫無已安裝的自定義主題",
                "NotSelected": "未選擇項目",
                "InstallBtn": "安裝"
            },
            "msg": {
                "loadtime": "加載完成/中止，耗時：",
                "initstop": "未登入遊戲或遊戲伺服器正在維護，咕咕鎮主題包管理器已停止加載。",
                "now": "(當前)",
                "nofgimg": "此自定義主題包立繪功能不可用！",
                "nospine": "此自定義主題包Spine看板娘功能不可用！",
                "novoice": "此自定義主題包語音功能不可用！",
                "preloadTitle": "資源預載",
                "preload": "預載",
                "cacheClear": "清快取",
                "cacheClearAll": "清全部",
                "cacheLoading": "本地快取：讀取中…",
                "cacheEmpty": "本地快取為空",
                "cacheEntries": "本地快取 {n} 項 / {size} MB（{themes}）",
                "cacheStorage": "　站點儲存 {used}",
                "preloadProgress": "{n}/{total}",
                "preloadDone": "資源預載完成 {ok}/{total}（可讀取 {read}, 瀏覽器預載 {warm}{fail}{miss}{skip}, {secs}s）",
                "preloadFailPart": ", 失敗 {n}",
                "preloadMissPart": ", 缺失 {n}",
                "preloadSkipPart": ", 跳過 {n}",
                "preloadWarmNote": "{warm} 項僅嘗試瀏覽器快取，無法確認是否已寫入磁碟。",
                "preloadWarmFail": "有 {fail} 個資源預載失敗，下次預載會自動重試。",
                "preloadErrors": "前幾個有問題的資源：",
                "preloadCacheWrite": "本地快取 寫入 {stored}/{tried}（寫入失敗 {putFailed}）",
                "preloadModelCache": "已在本機快取 3D 素材 {stored}/{total} 項。",
                "preloadLocal": "IndexedDB 已儲存 {stored} 項（重用 {hits} 項），未寫入 {unsaved} 項。",
                "preloadCacheOff": "  [!] 快取已關閉：{reason}",
                "preloadCacheLastErr": "  最後錯誤：{err}",
                "preloadNoScope": "沒有快取作用域（主題缺 INF.UID？），只暖了 HTTP 快取。",
                "preloadNoModule": "看板模組未載入，無法預載。",
                "preloadNoTheme": "還沒有主題，跳過預載。",
                "preloadNoInventory": "缺少資源清單函式。",
                "preloadInventoryFail": "讀取主題資源清單失敗。",
                "preloadNothing": "這個主題沒有可預載的資源。",
                "preloadMissing": "有 {n} 個資源伺服器上確實沒有（主題包宣告了但沒上傳）。",
                "preloadSkipped": "跳過 {n} 個主題未提供的可選資源（裝備圖示檔位等）。",
                "preloadStorageLine": "網站儲存空間用量 {used}",
                "cacheCleared": "已清除本地資源快取 {n} 項{which}",
                "cacheClearedTheme": "（主題 {uid}）",
                "cacheClearedAll": "（全部主題）",
                "preloadNote": "分批預載並重用已儲存的素材。無法讀取的跨網域素材只嘗試瀏覽器快取。"

            },
            "errors": {
                "code": "> Error Code\n    ",
                "info": "\n> Information\n    ",
                "K": {
                    "MA": {
                        "_001": "Theme Kanban is Unavailable !"
                    },
                    "SP": {
                        "_001": "WebGL is Unavailable !"
                    }
                },
                "M": {
                    "FG": "此自定義主題包立繪功能不可用！",
                    "VO": "此自定義主題包語音功能不可用！",
                    "SP": "此自定義主題包Spine看板娘功能不可用！",
                    "UOT": "該主題包數據不是 4.x 架構的 JSON，請更新主題包！",
                    "UNU": "未找到該主題包數據，主題包未啟用！",
                    "UBN": "該主題包 UID 與內置主題包衝突，請修改主題包 UID！",
                    "UFG": "此自定義主題包立繪功能不可用！",
                    "UVO": "此自定義主題包語音功能不可用！",
                    "USP": "此自定義主題包Spine看板娘功能不可用！",
                    "DECF": "編碼錯誤或文本包含�，請上載使用 UTF-8 編碼的不含�的主題包文件！"
                }
            },
            "dessert": {
                "lv": {
                    "稀有": "稀有",
                    "史詩": "史詩",
                    "傳奇": "傳奇"
                },
                "name": {
                    "星銅蘋果護身符": "星銅蘋果護身符",
                    "藍銀葡萄護身符": "藍銀葡萄護身符",
                    "紫晶櫻桃護身符": "紫晶櫻桃護身符"
                },
            },
            "items": {
                "体能刺激药水": "體能刺激藥水",
                "锻造材料箱": "鍛造材料箱",
                "灵魂药水": "靈魂藥水",
                "随机装备箱": "隨機裝備箱",
                "宝石原石": "寶石原石",
                "光环天赋石": "光圈天賦石",
                "苹果核": "蘋果核",
                "蓝锻造石": "藍鍛造石",
                "绿锻造石": "綠鍛造石",
                "金锻造石": "金鍛造石"
            },
            "equips": {
                "def": {
                    "探险者之剑": "探險者之劍",
                    "探险者短弓": "探險者短弓",
                    "探险者短杖": "探險者短杖",
                    "狂信者的荣誉之刃": "狂信者的榮譽之刃",
                    "反叛者的刺杀弓": "反叛者的刺殺弓",
                    "幽梦匕首": "幽夢匕首",
                    "光辉法杖": "光輝法杖",
                    "荆棘盾剑": "荊棘盾劍",
                    "陨铁重剑": "隕鐵重劍",
                    "饮血魔剑": "飲血魔劍",
                    "彩金长剑": "彩金長劍",
                    "清澄长杖": "清澄長杖",

                    "探险者手环": "探險者手環",
                    "命师的传承手环": "命師的傳承手環",
                    "秃鹫手环": "禿鷲手環",
                    "海星戒指": "海星戒指",
                    "噬魔戒指": "噬魔戒指",
					"折光戒指": "折光戒指",

                    "探险者铁甲": "探險者鐵甲",
                    "探险者皮甲": "探險者皮甲",
                    "探险者布甲": "探險者布甲",
                    "旅法师的灵光袍": "旅法師的靈光袍",
                    "战线支撑者的荆棘重甲": "戰線支撐者的荊棘重甲",
                    "复苏战衣": "復蘇戰衣",
                    "挑战斗篷": "挑戰鬥篷",

                    "探险者耳环": "探險者耳環",
                    "占星师的耳饰": "占星師的耳飾",
                    "萌爪耳钉": "萌爪耳釘",
                    "猎魔耳环": "獵魔耳環",
					"凶神耳环": "凶神耳環"
                },
                "old": {
                    "荆棘盾剑": "荊棘劍盾",
                    "饮血魔剑": "飲血長槍",
                    "探险者手环": "探險者手套",
                    "秃鹫手环": "禿鷲手套",
                    "复苏战衣": "復蘇木甲",
                    "探险者耳环": "探險者頭巾",
                    "占星师的耳饰": "占星師的髮飾",
                    "萌爪耳钉": "天使緞帶"
                }
            },
            "chars": {
                "舞": "舞",
                "默": "默",
                "琳": "琳",
                "艾": "艾",
                "梦": "夢",
                "薇": "薇",
                "伊": "伊",
                "冥": "冥",
                "命": "命",
                "希": "希",
                "霞": "霞",
                "雅": "雅",
				"绮": "綺"
            },
            "mobs": {
                "魔灯之灵（野怪": "魔燈之靈（野怪",
                "六眼飞鱼（野怪": "六眼飛魚（野怪",
                "铁皮木人（野怪": "鐵皮木人（野怪",
                "迅捷魔蛛（野怪": "迅捷魔蛛（野怪",
                "食铁兽（野怪": "食鐵獸（野怪",
                "晶刺豪猪（野怪": "晶刺豪豬（野怪",
                "六边形战士（野怪": "六邊形戰士（野怪",
                "营养均衡的史莱姆（野怪": "營養均衡的史萊姆（野怪"
            }
        },
        "ja": {
            "menu": {
                "Settings": "設定",
                "Back": "戻る",
                "Close": "閉じる",
                "Help": "ヘルプ",
                "Home": "ホーム",
                "Manager": "テーマパックマネージャー",
                "Scripts": "スクリプト",
                "ScriptNew": "スクリプトを追加",
                "ScriptURL": "スクリプトの直接URL",
                "ScriptFetch": "読み込む",
                "ScriptFile": "端末からファイルを選択",
                "ScriptLocal": "端末内で読み取り、外部に送信しません。",
                "ScriptList": "インストール済み",
                "ScriptEmpty": "まだインストールされていません",
                "ScriptScope": "一般のスクリプトは現在のアカウントで動作します。通常のJSと拡張機能の権限が不要なユーザースクリプトに対応します。",
                "ScriptReview": "インストールの確認",
                "ScriptOrigin": "提供元",
                "ScriptSite": "実行するサイト・ディレクトリ",
                "ScriptPages": "対象ページ",
                "ScriptExclude": "除外",
                "ScriptGame": "このサイトのゲーム画面",
                "ScriptTrust": "スクリプトはゲーム情報の読み取り、アカウント操作、外部通信ができます。コードを確認し、信頼できるものだけを導入してください。",
                "ScriptCode": "コードを表示",
                "ScriptInstall": "インストールして有効化",
                "ScriptReplace": "置き換えて有効化",
                "ScriptSame": "同じ内容がインストール済みです",
                "ScriptCancel": "キャンセル",
                "ScriptRemove": "アンインストール",
                "ScriptDelete": "端末からこのスクリプトを削除しますか？",
                "ScriptLoading": "読み込み中…",
                "ScriptTooLarge": "4 MiB以下のスクリプトを選んでください。",
                "ScriptBadURL": "HTTPSのスクリプトURLを入力してください。",
                "ScriptNetwork": "取得できません。URLを確認するか、ダウンロードしたJSファイルを選択してください。",
                "ScriptInvalid": "UTF-8の有効なJavaScriptファイルを指定してください。",
                "ScriptUnsupported": "このアプリでは実行できません。対象サイトを確認するか、Tampermonkeyなどで導入してください。",
                "ScriptExternal": "拡張機能用のインストールリンクを開く",
                "ScriptStorage": "保存領域にアクセスできません。ブラウザの空き容量を確認してください。",
                "ScriptConflict": "別のページで変更されました。開き直してください。",
                "ScriptLogin": "ゲームにログインしてください。",
                "ScriptSafe": "このページでは追加スクリプトの実行を停止しています。",
                "ScriptFailed": "スクリプトを読み込めませんでした。",
                "ScriptOn": "有効",
                "ScriptOff": "無効",
                "ArtGroup": "立ち絵",
                "VoiceGroup": "ボイス",
                "LanguageGroup": "言語",
                "About": "情報",
                "Author": "作者",
                "VoiceUnavailable": "このテーマにはボイスが含まれていません。",
                "AppError": "このプラグインの設定を開けませんでした。",
                "ActionError": "操作に失敗しました。もう一度お試しください。",
                "KanbanGroup": "看板娘",
                "NamesGroup": "名称",
                "DisplayGroup": "画面表示",
                "CacheGroup": "素材とキャッシュ",
                "Title": "テーマパック",
                "Theme": "使用中のテーマ",
                "ChooseTheme": "テーマを選択",
                "SelectedTheme": "選択したテーマ",
                "ReloadOnClose": "保存しました。設定を閉じると再読み込みします。",
                "StandardThemes": "標準テーマ",
                "CardStats": "キャラクターの能力値",
                "Themes": {
                    "Classic": "クラシック",
                    "Original": "オリジナル",
                    "testmain001": "テスト"
                },
                "OldName": "旧装備名を使う",
                "ThemeName": "テーマの装備・アイテム名",
                "OriName": "元の装備名も表示",
                "CharName": "テーマのキャラクター名",
                "CharFGCG": "キャラクターの立ち絵",
                "DetailCG": "詳細画面でCGを表示",
                "Kanban": "看板娘を表示",
                "ForceEquippedKanban": "出撃中のキャラに固定",
                "AIKanban": "画像の看板娘を優先",
                "Voice": "キャラクターボイス",
                "IconSize": "装備アイコンのサイズ",
                "EquipmentIcons": "装備アイコン",
                "IconColumns": "1行あたりの表示個数",
                "FewerIcons": "1行の装備アイコンを減らす",
                "MoreIcons": "1行の装備アイコンを増やす",
                "KanbanSize": "看板娘のサイズ",
                "AutoNight": "システムの外観に合わせる",
                "NightMode": "ダークモード",
                "FollowBrowser": "システム設定に従う",
                "MobileLayout": "モバイルレイアウト",
                "UsrInstall": "テーマを追加",
                "UsrUninstall": "テーマを削除",
                "MoreThemes": "カスタムテーマ",
                "NoCustom": "インストール済みのカスタムテーマはありません",
                "NotSelected": "選択されていません",
                "InstallBtn": "インストール"
            },
            "msg": {
                "loadtime": "マウント完了/停止，経過時間：",
                "initstop": "無効なログイン状態またはゲームサーバは現在メンテナンス中で、テーマパック マネージャーのロードは停止しています。",
                "now": "(現在)",
                "nofgimg": "このカスタムテーマパックの立ち絵機能は使用できません！",
                "nospine": "このカスタムテーマパックのSpine看板娘機能は使用できません！",
                "novoice": "このカスタムテーマパックのボイス機能は使用できません！",
                "preloadTitle": "アセットの先読み",
                "preload": "先読み",
                "cacheClear": "キャッシュ削除",
                "cacheClearAll": "すべて削除",
                "cacheLoading": "ローカルキャッシュ：読み込み中…",
                "cacheEmpty": "ローカルキャッシュは空です",
                "cacheEntries": "ローカルキャッシュ {n} 件 / {size} MB（{themes}）",
                "cacheStorage": "　サイトストレージ {used}",
                "preloadProgress": "{n}/{total}",
                "preloadDone": "アセットの先読み完了 {ok}/{total}（読み取り {read}, ブラウザ先読み {warm}{fail}{miss}{skip}, {secs}秒）",
                "preloadFailPart": ", 失敗 {n} 件",
                "preloadMissPart": ", 欠落 {n}",
                "preloadSkipPart": ", スキップ {n}",
                "preloadWarmNote": "{warm} 件はブラウザに先読みを依頼しました。ディスクへの保存は確認できません。",
                "preloadWarmFail": "{fail} 件の先読みに失敗しました。次回の先読み時に再試行します。",
                "preloadErrors": "問題のあるアセット（先頭のみ）：",
                "preloadCacheWrite": "ローカルキャッシュ 書き込み {stored}/{tried}（失敗 {putFailed}）",
                "preloadModelCache": "3D 素材のローカル保存済み件数 {stored}/{total} 件",
                "preloadLocal": "IndexedDB 保存済み {stored} 件（再利用 {hits} 件）、未保存 {unsaved} 件。",
                "preloadCacheOff": "  [!] キャッシュは無効です：{reason}",
                "preloadCacheLastErr": "  最後のエラー：{err}",
                "preloadNoScope": "キャッシュスコープがありません（テーマに INF.UID がない？）。HTTP キャッシュのみ温めました。",
                "preloadNoModule": "カンバンモジュールが読み込まれていないため、先読みできません。",
                "preloadNoTheme": "テーマがまだないため、先読みをスキップします。",
                "preloadNoInventory": "アセット一覧の関数がありません。",
                "preloadInventoryFail": "テーマのアセット一覧の読み取りに失敗しました。",
                "preloadNothing": "このテーマに先読みできるアセットはありません。",
                "preloadMissing": "{n} 件のアセットがサーバー上に存在しません（テーマが宣言しているが未アップロード）。",
                "preloadSkipped": "テーマが提供していない任意アセットを {n} 件スキップしました（装備アイコンの段階など）。",
                "preloadStorageLine": "サイトのストレージ使用量 {used}",
                "cacheCleared": "ローカルアセットキャッシュを {n} 件削除しました{which}",
                "cacheClearedTheme": "（テーマ {uid}）",
                "cacheClearedAll": "（すべてのテーマ）",
                "preloadNote": "素材を分割して先読みし、保存済みのものは再利用します。読み取りが制限された素材はブラウザのキャッシュを使います。"

            },
            "errors": {
                "code": "> Error Code\n    ",
                "info": "\n> Information\n    ",
                "K": {
                    "MA": {
                        "_001": "Theme Kanban is Unavailable !"
                    },
                    "SP": {
                        "_001": "WebGL is Unavailable !"
                    }
                },
                "M": {
                    "FG": "このテーマパックの立ち絵機能は使用できません！",
                    "VO": "このテーマパックのボイス機能は使用できません！",
                    "SP": "このテーマパックのSpine看板娘機能は使用できません！",
                    "UOT": "このテーマパックのデータは 4.x 形式の JSON ではありません。テーマパックを更新してください！",
                    "UNU": "このテーマパックのデータが見つかりません。テーマパックは有効になっていません！",
                    "UBN": "このテーマパックの UID は内蔵テーマパックと衝突しています。UID を変更してください！",
                    "UFG": "このカスタムテーマパックの立ち絵機能は使用できません！",
                    "UVO": "このカスタムテーマパックのボイス機能は使用できません！",
                    "USP": "このカスタムテーマパックのSpine看板娘機能は使用できません！",
                    "DECF": "エンコードエラー/テキストは�を含む、UTF-8でエンコードされた�を含まないテーマパックファイルをアップロードしてください！"
                }
            },
            "dessert": {
                "lv": {
                    "稀有": "レア",
                    "史诗": "大作",
                    "传奇": "伝説"
                },
                "name": {
                    "星铜苹果护身符": "星銅林檎お守り",
                    "蓝银葡萄护身符": "藍銀葡萄お守り",
                    "紫晶樱桃护身符": "紫水晶桜ん坊お守り"
                },
            },
            "items": {
                "体能刺激药水": "身体刺激剤",
                "锻造材料箱": "鍛造用材料箱",
                "灵魂药水": "魂の薬",
                "随机装备箱": "ランダム装備箱",
                "宝石原石": "宝石原石",
                "光环天赋石": "光輪天賦石",
                "苹果核": "リンゴ核",
                "蓝锻造石": "青鍛造石",
                "绿锻造石": "緑鍛造石",
                "金锻造石": "金鍛造石"
            },
            "equips": {
                "def": {
                    "探险者之剑": "探検家の剣",
                    "探险者短弓": "探検家の弓",
                    "探险者短杖": "探検家の杖",
                    "狂信者的荣誉之刃": "狂信者の栄光刃",
                    "反叛者的刺杀弓": "反逆者の暗殺弓",
                    "幽梦匕首": "ダークドリーム匕首",
                    "光辉法杖": "輝く杖",
                    "荆棘盾剑": "いばら盾剣",
                    "陨铁重剑": "流星鉄のエペの剣",
                    "饮血魔剑": "血に飢えた魔剣",
                    "彩金长剑": "彩金長剣",
                    "清澄长杖": "清澄長杖",

                    "探险者手环": "探検家の腕輪",
                    "命师的传承手环": "命の師匠の継承腕輪",
                    "秃鹫手环": "ハゲタカ腕輪",
                    "海星戒指": "海星指輪",
                    "噬魔戒指": "デビル・デバウラー指輪",
					"折光戒指": "屈折の指輪",

                    "探险者铁甲": "探検家の鎧",
                    "探险者皮甲": "探検家の革",
                    "探险者布甲": "探検家の衣",
                    "旅法师的灵光袍": "旅法師のローブ",
                    "战线支撑者的荆棘重甲": "フロントサポーターのトゲアーマー",
                    "复苏战衣": "蘇るスーツ",
                    "挑战斗篷": "挑戦者のマント",

                    "探险者耳环": "探検家の耳飾り",
                    "占星师的耳饰": "占星術師の耳飾り",
                    "萌爪耳钉": "萌え猫爪耳飾り",
                    "猎魔耳环": "猎魔耳飾り",
					"凶神耳环": "凶神耳飾り"
                },
                "old": {
                    "荆棘盾剑": "いばら剣盾",
                    "饮血魔剑": "血に飢えた槍",
                    "探险者手环": "探検家の手袋",
                    "秃鹫手环": "ハゲタカ手袋",
                    "复苏战衣": "蘇るウッドアーマー",
                    "探险者耳环": "探検家のマフラー",
                    "占星师的耳饰": "占星術師の髪飾り",
                    "萌爪耳钉": "天使のリボン"
                }
            },
            "chars": {
                "舞": "舞",
                "默": "黙",
                "琳": "琳",
                "艾": "艾",
                "梦": "夢",
                "薇": "薇",
                "伊": "伊",
                "冥": "冥",
                "命": "命",
                "希": "希",
                "霞": "霞",
                "雅": "雅",
				"绮": "綺"
            },
            "mobs": {
                "魔灯之灵（野怪": "魔灯の霊（野怪",
                "六眼飞鱼（野怪": "六眼飛魚（野怪",
                "铁皮木人（野怪": "ブリキの木人（野怪",
                "迅捷魔蛛（野怪": "迅捷魔蛛（野怪",
                "食铁兽（野怪": "食鉄獣（野怪",
                "晶刺豪猪（野怪": "晶刺ヤマアラシ（野怪",
                "六边形战士（野怪": "各方面の能力の高い戦士（野怪",
                "营养均衡的史莱姆（野怪": "栄養バランスのスライム（野怪"
            }

        },
        "en": {
            "menu": {
                "Settings": "Settings",
                "Back": "Back",
                "Close": "Close",
                "Help": "Help",
                "Home": "Home",
                "Manager": "ThemePack Manager",
                "Scripts": "Scripts",
                "ScriptNew": "Add a script",
                "ScriptURL": "Direct script URL",
                "ScriptFetch": "Load",
                "ScriptFile": "Choose a local file",
                "ScriptLocal": "Files stay on this device.",
                "ScriptList": "Installed",
                "ScriptEmpty": "No scripts installed yet",
                "ScriptScope": "Ordinary scripts run on this account. Supports plain JS and userscripts that need no extension privileges.",
                "ScriptReview": "Review script",
                "ScriptOrigin": "Source",
                "ScriptSite": "Restricted to this site and directory",
                "ScriptPages": "Runs on",
                "ScriptExclude": "Excludes",
                "ScriptGame": "Game pages on this site",
                "ScriptTrust": "Scripts can read game data, act on your account and send data online. Review the code and install only scripts you trust.",
                "ScriptCode": "View source",
                "ScriptInstall": "Install and enable",
                "ScriptReplace": "Replace and enable",
                "ScriptSame": "This exact script is already installed.",
                "ScriptCancel": "Cancel",
                "ScriptRemove": "Uninstall",
                "ScriptDelete": "Remove this script from this device?",
                "ScriptLoading": "Loading…",
                "ScriptTooLarge": "Choose a script up to 4 MiB.",
                "ScriptBadURL": "Enter an HTTPS URL for the script.",
                "ScriptNetwork": "Could not load the script. Check the URL or download the JS file and choose it locally.",
                "ScriptInvalid": "Select a valid UTF-8 JavaScript file.",
                "ScriptUnsupported": "Unsupported here. Check the target site or use a userscript manager such as Tampermonkey.",
                "ScriptExternal": "Open userscript install link",
                "ScriptStorage": "Cannot access script storage. Check available browser storage.",
                "ScriptConflict": "Changed on another page. Reopen the app.",
                "ScriptLogin": "Sign in to the game first.",
                "ScriptSafe": "Additional scripts are paused on this page.",
                "ScriptFailed": "The script could not start.",
                "ScriptOn": "Enabled",
                "ScriptOff": "Disabled",
                "ArtGroup": "Artwork",
                "VoiceGroup": "Voice",
                "LanguageGroup": "Language",
                "About": "About",
                "Author": "Author",
                "VoiceUnavailable": "This theme has no voice clips.",
                "AppError": "This plugin’s settings could not be opened.",
                "ActionError": "The action failed. Please try again.",
                "KanbanGroup": "Kanban",
                "NamesGroup": "Names",
                "DisplayGroup": "Display",
                "CacheGroup": "Assets & cache",
                "Title": "Theme packs",
                "Theme": "Current theme",
                "ChooseTheme": "Choose theme",
                "SelectedTheme": "Selected theme",
                "ReloadOnClose": "Saved. The page will reload when you close settings.",
                "StandardThemes": "Built-in themes",
                "CardStats": "Character stats",
                "Themes": {
                    "Classic": "Classic",
                    "Original": "Original",
                    "testmain001": "Test"
                },
                "OldName": "Use legacy equipment names",
                "ThemeName": "Theme equipment and item names",
                "OriName": "Also show original equipment names",
                "CharName": "Theme character names",
                "CharFGCG": "Character artwork",
                "DetailCG": "Show CG on the card detail page",
                "Kanban": "Show Kanban",
                "ForceEquippedKanban": "Use deployed character",
                "AIKanban": "Prefer image Kanban",
                "Voice": "Character voice",
                "IconSize": "Equipment icon size",
                "EquipmentIcons": "Equipment icons",
                "IconColumns": "Icons per row",
                "FewerIcons": "Fewer equipment icons per row",
                "MoreIcons": "More equipment icons per row",
                "KanbanSize": "Kanban size",
                "AutoNight": "Follow system appearance",
                "NightMode": "Dark mode",
                "FollowBrowser": "Follow System DarkMode",
                "MobileLayout": "Mobile layout",
                "UsrInstall": "Install theme",
                "UsrUninstall": "Remove theme",
                "MoreThemes": "Custom themes",
                "NoCustom": "No Custom ThemePack Installed",
                "NotSelected": "Not Selected",
                "InstallBtn": "Install"
            },
            "msg": {
                "loadtime": "Load Finished/Discontinued! Takes ",
                "initstop": "Invalid login status or Game Server is currently under maintenance,Themepack Manager Loading stopped.",
                "now": "(current)",
                "nofgimg": "The FG/CG Function in this Custom ThemePack is unavailable !",
                "nospine": "The Spine Kanban Function in this Custom ThemePack is unavailable !",
                "novoice": "The Voice Function in this Custom ThemePack is unavailable !",
                "preloadTitle": "Resource Preload",
                "preload": "Preload",
                "cacheClear": "Clear Cache",
                "cacheClearAll": "Clear All",
                "cacheLoading": "Local cache: loading…",
                "cacheEmpty": "Local cache is empty",
                "cacheEntries": "Local cache {n} items / {size} MB ({themes})",
                "cacheStorage": "　Site storage {used}",
                "preloadProgress": "{n}/{total}",
                "preloadDone": "Preload finished {ok}/{total} (read {read}, browser warm-ups {warm}{fail}{miss}{skip}, {secs}s)",
                "preloadFailPart": ", failed {n}",
                "preloadMissPart": ", missing {n}",
                "preloadSkipPart": ", skipped {n}",
                "preloadWarmNote": "Requested browser caching for {warm} items. Disk storage is not guaranteed.",
                "preloadWarmFail": "Preload failed for {fail} assets. The next preload will retry them.",
                "preloadErrors": "First few problematic assets:",
                "preloadCacheWrite": "Local cache wrote {stored}/{tried} (failed {putFailed})",
                "preloadModelCache": "3D assets stored locally {stored}/{total}.",
                "preloadLocal": "IndexedDB holds {stored} items ({hits} reused). {unsaved} readable items were not saved.",
                "preloadCacheOff": "  [!] Cache is off: {reason}",
                "preloadCacheLastErr": "  last error: {err}",
                "preloadNoScope": "No cache scope (theme has no INF.UID?), so only the HTTP cache was warmed.",
                "preloadNoModule": "The kanban module is not loaded, so preloading is unavailable.",
                "preloadNoTheme": "No theme yet, skipping the preload.",
                "preloadNoInventory": "The asset inventory function is missing.",
                "preloadInventoryFail": "Failed to read the theme asset inventory.",
                "preloadNothing": "This theme has no assets to preload.",
                "preloadMissing": "{n} assets are genuinely absent from the server (declared by the theme but not uploaded).",
                "preloadSkipped": "Skipped {n} optional assets the theme does not provide (equipment icon tiers, etc.).",
                "preloadStorageLine": "Site storage used {used}",
                "cacheCleared": "Cleared {n} locally cached assets{which}",
                "cacheClearedTheme": " (theme {uid})",
                "cacheClearedAll": " (all themes)",
                "preloadNote": "Preload in batches and reuse saved assets. Restricted sources use the browser cache when available."

            },
            "errors": {
                "code": "> Error Code\n    ",
                "info": "\n> Information\n    ",
                "K": {
                    "MA": {
                        "_001": "Theme Kanban is Unavailable !"
                    },
                    "SP": {
                        "_001": "WebGL is Unavailable !"
                    }
                },
                "M": {
                    "FG": "The FG/CG Function in this ThemePack is unavailable!",
                    "VO": "The Voice Function in this ThemePack is unavailable!",
                    "SP": "The Spine Kanban Function in this ThemePack is unavailable!",
                    "UOT": "The Data of this ThemePack is not 4.x schema JSON, please update the ThemePack !",
                    "UNU": "The Data of this ThemePack is non-existent! ThemePack not activated!",
                    "UBN": "This ThemePack UID conflicts with a built-in ThemePack, please change the UID !",
                    "UFG": "The FG/CG Function in this Custom ThemePack is unavailable !",
                    "UVO": "The Voice Function in this Custom ThemePack is unavailable !",
                    "USP": "The Spine Kanban Function in this Custom ThemePack is unavailable !",
                    "DECF": "Encoding Error or text contains �! Please Upload UTF-8 Encoding and no � ThemePack File!"
                }
            },
            "dessert": {
                "lv": {
                    "稀有": "Rare ",
                    "史诗": "Epic ",
                    "传奇": "Legend "
                },
                "name": {
                    "星铜苹果护身符": "Star-Copper Apple Amulet",
                    "蓝银葡萄护身符": "Blue-Silver Grape Amulet",
                    "紫晶樱桃护身符": "Amethyst Cherry Amulet"
                },
            },
            "items": {
                "体能刺激药水": "Stamina Stimulant Potion",
                "锻造材料箱": "Forge Material Box",
                "灵魂药水": "Soul potion",
                "随机装备箱": "Random Equipment Chest",
                "宝石原石": "Original Gem Stone",
                "光环天赋石": "Halo Talent Stone",
                "苹果核": "Fruit Core",
                "蓝锻造石": "Blue Forge Stone",
                "绿锻造石": "Green Forge Stone",
                "金锻造石": "Gold Forge Stone"
            },
            "equips": {
                "def": {
                    "探险者之剑": "Explorer's Sword",
                    "探险者短弓": "Explorer's Bow",
                    "探险者短杖": "Explorer's Staff",
                    "狂信者的荣誉之刃": "Honor Blade of Crazy Believer",
                    "反叛者的刺杀弓": "Rebel's Assassination Bow",
                    "幽梦匕首": "Faint Dream Dagger",
                    "光辉法杖": "Shining Staff",
                    "荆棘盾剑": "Thorny Shield Sword",
                    "陨铁重剑": "Meteoric Iron Epee Sword",
                    "饮血魔剑": "Bloodthirsty Demon Sword",
                    "彩金长剑": "Lottery Gold Sword",
                    "清澄长杖": "Limpid Long Staff",

                    "探险者手环": "Explorer's Bracelet",
                    "命师的传承手环": "Life's Bracelet from her Shifu",
                    "秃鹫手环": "Vulture Bracelet",
                    "海星戒指": "Starfish Ring",
                    "噬魔戒指": "Devil Devourer Ring",
					"折光戒指": "Refraction Ring",

                    "探险者铁甲": "Explorer's Armor",
                    "探险者皮甲": "Explorer's Leather",
                    "探险者布甲": "Explorer's Cloth",
                    "旅法师的灵光袍": "Magician's Aura Robe",
                    "战线支撑者的荆棘重甲": "Thorny Armor of the Front Supporter",
                    "复苏战衣": "Recovery Suit",
                    "挑战斗篷": "Challenger's Cloak",

                    "探险者耳环": "Explorer's Earrings",
                    "占星师的耳饰": "Astrologer's Earrings",
                    "萌爪耳钉": "Neko Claw Earrings",
                    "猎魔耳环": "Hunt Devil Earrings",
					"凶神耳环": "Evil God Earrings"
                },
                "old": {
                    "荆棘盾剑": "Thorny Sword Shield",
                    "饮血魔剑": "Bloodthirsty Lance",
                    "探险者手环": "Explorer's Glove",
                    "秃鹫手环": "Vulture Glove",
                    "复苏战衣": "Recovery Wood Armour",
                    "探险者耳环": "Explorer's Scarf",
                    "占星师的耳饰": "Astrologer's Hair Ornament",
                    "萌爪耳钉": "Angel's Ribbon"
                }
            },
			"chars": {
				"舞": "Dance",
				"默": "Silence",
				"琳": "Rin",
				"艾": "Aya",
				"梦": "Dream",
				"薇": "Vivi",
				"伊": "Eve",
				"冥": "Nyx",
				"命": "Fate",
				"希": "Hope",
				"霞": "Aurora",
				"雅": "Grace",
				"绮": "Splendor"
			},
            "mobs": {
                "魔灯之灵（野怪": "MagicLamp's Spirit（Mob",
                "六眼飞鱼（野怪": "SixEyed FlyingFish（Mob",
                "铁皮木人（野怪": "Iron Wooden Man（Mob",
                "迅捷魔蛛（野怪": "Quick Magic Spider（Mob",
                "食铁兽（野怪": "Iron Eater（Mob",
                "晶刺豪猪（野怪": "Jingthorn Porcupine（Mob",
                "六边形战士（野怪": "Hexagonal Warrior（Mob",
                "营养均衡的史莱姆（野怪": "Nutritional balance's Slime（Mob"
            }

        }
    },
    mobCheck = [
        "魔灯之灵（野怪",
        "六眼飞鱼（野怪",
        "铁皮木人（野怪",
        "迅捷魔蛛（野怪",
        "食铁兽（野怪",
        "晶刺豪猪（野怪",
        "六边形战士（野怪",
        "营养均衡的史莱姆（野怪"
    ],
    testmain001 = {
        "INF": {
            "UID": "testmain001",
            "Name": {
                "sc": "测_公主连结R",
                "tc": "測_公主連結R",
                "ja": "測_プリコネR",
                "en": "test_PCReDive",
            },
            "Ver": [0, 1, 0],
            "Build": 261003001,
            "COMP": {
                "CharTachie": true,
                "MobsTachie": true,
                "ImageKanban": true,
                "SpineKanban": true,
                "CharSounds": true,
                "EquipIcons": true,
                "ItemIcons": true,
                "DessertIcons": true,
                "EquipThemeName": true,
                "ItemThemeName": true,
                "DessertThemeName": true,
                "CharThemeName": true,
                "MobsThemeName": true,
                "Style": true,
            },

        },
        "MobsTachie": {
            "common": "https://p.inari.site/guguicons/test/mob/",
            "ext": ".png",
            "uri": {
                "魔灯之灵（野怪": "deng",
                "六眼飞鱼（野怪": "fish",
                "铁皮木人（野怪": "mu",
                "迅捷魔蛛（野怪": "zhu",
                "食铁兽（野怪": "shou",
                "晶刺豪猪（野怪": "nzhu",
                "六边形战士（野怪": "liu",
                "营养均衡的史莱姆（野怪": "slime"
            },
        },
        "CharTachie": {
            "common": "https://p.inari.site/guguicons/test/cg/",
            "ext": ".png",
            "uri": {
                "舞": "wuu/",
                "默": "mo/",
                "琳": "lin/",
                "艾": "ai/",
                "梦": "meng/",
                "薇": "wei/",
                "伊": "yi/",
                "冥": "ming/",
                "命": "life/",
                "希": "xii/",
                "霞": "xia/",
                "雅": "ya/",
				"绮": "qi/"
            },
            "HeadFG": {
                "舞": "1",
                "默": "1",
                "琳": "1",
                "艾": "1",
                "梦": "1",
                "薇": "1",
                "伊": "1",
                "冥": "1",
                "命": "1",
                "希": "1",
                "霞": "1",
                "雅": "1",
				"绮": "1"
            },
            "LeftFG": {
                "舞": "2",
                "默": "2",
                "琳": "2",
                "艾": "2",
                "梦": "2",
                "薇": "2",
                "伊": "2",
                "冥": "2",
                "命": "2",
                "希": "2",
                "霞": "2",
                "雅": "2",
				"绮": "2"
            },
            "CG": {
                "舞": "3",
                "默": "3",
                "琳": "3",
                "艾": "3",
                "梦": "3",
                "薇": "3",
                "伊": "3",
                "冥": "3",
                "命": "3",
                "希": "3",
                "霞": "3",
                "雅": "3",
				"绮": "3"
            },
            "LeftPKFG": {
                "舞": "4",
                "默": "4",
                "琳": "4",
                "艾": "4",
                "梦": "4",
                "薇": "4",
                "伊": "4",
                "冥": "4",
                "命": "4",
                "希": "4",
                "霞": "4",
                "雅": "4",
				"绮": "4"
            },
            "RightPKFG": {
                "舞": "5",
                "默": "5",
                "琳": "5",
                "艾": "5",
                "梦": "5",
                "薇": "5",
                "伊": "5",
                "冥": "5",
                "命": "5",
                "希": "5",
                "霞": "5",
                "雅": "5",
				"绮": "5"
            }
        },
        "ImageKanban": {
            "bg": "https://sticker.inari.site/api/bg.jpg",
            "asset": {
                "common": "https://p.inari.site/guguicons/test/cg/",
                "ext": ".png",
				"resize":"64"
            },
            "uri": {
				"舞": "wuu/",
                "默": "mo/",
                "琳": "lin/",
                "艾": "ai/",
                "梦": "meng/",
                "薇": "wei/",
                "伊": "yi/",
                "冥": "ming/",
                "命": "life/",
                "希": "xii/",
                "霞": "xia/",
                "雅": "ya/",
				"绮": "qi/"
            },
            "idle": {
                "舞": "2",
                "默": "2",
                "琳": "2",
                "艾": "2",
                "梦": "2",
                "薇": "2",
                "伊": "2",
                "冥": "2",
                "命": "2",
                "希": "2",
                "霞": "2",
                "雅": "2",
				"绮": "2"
            },
            "win":  {
                "舞": "2",
                "默": "2",
                "琳": "2",
                "艾": "2",
                "梦": "2",
                "薇": "2",
                "伊": "2",
                "冥": "2",
                "命": "2",
                "希": "2",
                "霞": "2",
                "雅": "2",
				"绮": "2"
            },
            "lose":  {
                "舞": "2",
                "默": "2",
                "琳": "2",
                "艾": "2",
                "梦": "2",
                "薇": "2",
                "伊": "2",
                "冥": "2",
                "命": "2",
                "希": "2",
                "霞": "2",
                "雅": "2",
				"绮": "2"
            }
        },
        "SpineKanban": {
            "bg": {
                "url": "https://sticker.inari.site/api/bg.jpg",
                "config": {
                    alpha: true,
                    backgroundColor: "#000000"
                },
            },
            "assest": {
                "common": "https://sticker.inari.site/api/common/",
                "unit": "https://sticker.inari.site/api/unit/",
                "ext": ".cysp",
                "type": "_COMMON_BATTLE.cysp",
                "skeleton": "_CHARA_BASE.cysp",
                "skill": "BATTLE.cysp",
                "default": "default",
                "baseId": "000000",
                "substr": "1",
                "sep": "_",
                "texture": {
                    "pos": "texture.atlas",
                    "img": "texture.png"
                },
                "addAnimations": [
                    'DEAR',
                    'NO_WEAPON',
                    'POSING',
                    'RACE',
                    'RUN_JUMP',
                    'SMILE'
                ],
                "optionList": [
                    ['闲置', 'idle'],
                    ['准备', 'standBy'],
                    ['走', 'walk'],
                    ['跑', 'run'],
                    ['跑（入场）', 'run_gamestart'],
                    ['落地', 'landing'],
                    ['攻击', 'attack'],
                    ['攻击（扫荡）', 'attack_skipQuest'],
                    ['庆祝-短', 'joy_short,hold,joy_short_return'],
                    ['庆祝-长', 'joy_long,hold,joy_long_return'],
                    ['受伤', 'damage'],
                    ['死亡', 'die,stop'],
                    ['合作-准备', 'multi_standBy'],
                    ['合作-闲置', 'multi_idle_standBy'],
                    ['合作-闲置（无武器）', 'multi_idle_noWeapon']
                ],
                "idleCheck": [
                    'multi_idle_standBy',
                    'multi_idle_noWeapon',
                    'idle',
                    'walk',
                    'run',
                    'run_gamestart'
                ],
                "anim": {
                    "click": "000000_dear_smile",
                    "multi_standBy": "multi_standBy",
                    "_idle": "_idle",
                    "stop": "stop",
                    "hold": "hold",
                    "win": "option[value*=joyResult]",
                    "lose": ['damage', 'die', 'landing']
                }
            },
            "conf": {
                "fallback": {
                    "uri": "wuu/",
                    "type": "6",
                    "hasRarity6": true,
                    "wi": -330,
                    "hi": -42,
                    "re": 0.8
                },
                "舞": {
                    "uri": "wuu/",
                    "type": "6",
                    "hasRarity6": true,
                    "wi": -330,
                    "hi": -42,
                    "re": 0.8
                },
                "默": {
                    "uri": "mo/",
                    "type": "7",
                    "hasRarity6": true,
                    "wi": -350,
                    "hi": -42,
                    "re": 0.8
                },
                "琳": {
                    "uri": "lin/",
                    "type": "5",
                    "hasRarity6": true,
                    "wi": -330,
                    "hi": -42,
                    "re": 0.8
                },
                "艾": {
                    "uri": "ai/",
                    "type": "8",
                    "hasRarity6": true,
                    "wi": -320,
                    "hi": -64,
                    "re": 0.8
                },
                "梦": {
                    "uri": "meng/",
                    "type": "4",
                    "hasRarity6": false,
                    "wi": -320,
                    "hi": -42,
                    "re": 0.8
                },
                "薇": {
                    "uri": "wei/",
                    "type": "1",
                    "hasRarity6": true,
                    "wi": -360,
                    "hi": -42,
                    "re": 0.8
                },
                "伊": {
                    "uri": "yi/",
                    "type": "8",
                    "hasRarity6": false,
                    "wi": -380,
                    "hi": -92,
                    "re": 0.8
                },
                "冥": {
                    "uri": "ming/",
                    "type": "3",
                    "hasRarity6": true,
                    "wi": -350,
                    "hi": -48,
                    "re": 0.8
                },
                "命": {
                    "uri": "life/",
                    "type": "1",
                    "hasRarity6": false,
                    "wi": -360,
                    "hi": -36,
                    "re": 1.0
                },
                "希": {
                    "uri": "xii/",
                    "type": "10",
                    "hasRarity6": false,
                    "wi": -370,
                    "hi": -64,
                    "re": 0.8
                },
                "霞": {
                    "uri": "xia/",
                    "type": "7",
                    "hasRarity6": false,
                    "wi": -370,
                    "hi": -64,
                    "re": 0.8
                },
                "雅": {
                    "uri": "ya/",
                    "type": "7",
                    "hasRarity6": false,
                    "wi": -370,
                    "hi": -64,
                    "re": 0.8
                },
				"绮": {
                    "uri": "qi/",
                    "type": "8",
                    "hasRarity6": false,
                    "wi": -380,
                    "hi": -92,
                    "re": 0.8
                },
            }
        },
        "CharSounds": {
            "common": "https://p.inari.site/guguicons/test/vo/",
            "ext": ".mp3",
            "uri": {
                "on": "on",
                "off": "off",
                "舞": "wuu/",
                "默": "mo/",
                "琳": "lin/",
                "艾": "ai/",
                "梦": "meng/",
                "薇": "wei/",
                "伊": "yi/",
                "冥": "ming/",
                "命": "life",
                "希": "xii/",
                "霞": "xia/",
                "雅": "ya/",
				"绮":"qi/"
            },
            "conf": {
                "舞": {
					"uri":"wuu/",
					"click":["0","1","2","3"],
					"levelup":"levelup",
					"colle":"colle",
					"change":"change",
					"power":"power",
					"win":"win",
					"lose":"lose",
					"reset":"reset",
					"exp":"exp",
					"battle":"battle"
				},
                "默":  {
					"click":["0","1","2","3"],
					"levelup":"levelup",
					"colle":"colle",
					"change":"change",
					"power":"power",
					"win":"win",
					"lose":"lose",
					"reset":"reset",
					"exp":"exp",
					"battle":"battle"
				},
                "琳":  {
					"click":["0","1","2","3"],
					"levelup":"levelup",
					"colle":"colle",
					"change":"change",
					"power":"power",
					"win":"win",
					"lose":"lose",
					"reset":"reset",
					"exp":"exp",
					"battle":"battle"
				},
                "艾":  {
					"click":["0","1","2","3"],
					"levelup":"levelup",
					"colle":"colle",
					"change":"change",
					"power":"power",
					"win":"win",
					"lose":"lose",
					"reset":"reset",
					"exp":"exp",
					"battle":"battle"
				},
                "梦":  {
					"click":["0","1","2","3"],
					"levelup":"levelup",
					"colle":"colle",
					"change":"change",
					"power":"power",
					"win":"win",
					"lose":"lose",
					"reset":"reset",
					"exp":"exp",
					"battle":"battle"
				},
                "薇":  {
					"click":["0","1","2","3"],
					"levelup":"levelup",
					"colle":"colle",
					"change":"change",
					"power":"power",
					"win":"win",
					"lose":"lose",
					"reset":"reset",
					"exp":"exp",
					"battle":"battle"
				},
                "伊":  {
					"click":["0","1","2","3"],
					"levelup":"levelup",
					"colle":"colle",
					"change":"change",
					"power":"power",
					"win":"win",
					"lose":"lose",
					"reset":"reset",
					"exp":"exp",
					"battle":"battle"
				},
                "冥":  {
					"click":["0","1","2","3"],
					"levelup":"levelup",
					"colle":"colle",
					"change":"change",
					"power":"power",
					"win":"win",
					"lose":"lose",
					"reset":"reset",
					"exp":"exp",
					"battle":"battle"
				},
                "命":  {
					"click":["0","1","2","3"],
					"levelup":"levelup",
					"colle":"colle",
					"change":"change",
					"power":"power",
					"win":"win",
					"lose":"lose",
					"reset":"reset",
					"exp":"exp",
					"battle":"battle"
				},
                "希":  {
					"click":["0","1","2","3"],
					"levelup":"levelup",
					"colle":"colle",
					"change":"change",
					"power":"power",
					"win":"win",
					"lose":"lose",
					"reset":"reset",
					"exp":"exp",
					"battle":"battle"
				},
                "霞":  {
					"click":["0","1","2","3"],
					"levelup":"levelup",
					"colle":"colle",
					"change":"change",
					"power":"power",
					"win":"win",
					"lose":"lose",
					"reset":"reset",
					"exp":"exp",
					"battle":"battle"
				},
                "雅":  {
					"click":["0","1","2","3"],
					"levelup":"levelup",
					"colle":"colle",
					"change":"change",
					"power":"power",
					"win":"win",
					"lose":"lose",
					"reset":"reset",
					"exp":"exp",
					"battle":"battle"
				},
				"绮":  {
					"click":["0","1","2","3"],
					"levelup":"levelup",
					"colle":"colle",
					"change":"change",
					"power":"power",
					"win":"win",
					"lose":"lose",
					"reset":"reset",
					"exp":"exp",
					"battle":"battle"
				}
            }
        },
        "EquipIcons": {
            "common": "https://p.inari.site/guguicons/test/eq/",
            "ext": ".gif",
            /*"style":{
                "mix":"normal"

            },*/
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
                "探险者短弓": "探险者短弓/",
                "探险者短杖": "探险者短杖/",
                "狂信者的荣誉之刃": "狂信者的荣誉之刃/",
                "反叛者的刺杀弓": "反叛者的刺杀弓/",
                "幽梦匕首": "幽梦匕首/",
                "光辉法杖": "光辉法杖/",
                "荆棘盾剑": "荆棘盾剑/",
                "陨铁重剑": "陨铁重剑/",
                "饮血魔剑": "饮血魔剑/",
                "彩金长剑": "彩金长剑/",
                "清澄长杖": "清澄长杖/",

                "探险者手环": "探险者手环/",
                "命师的传承手环": "命师的传承手环/",
                "秃鹫手环": "秃鹫手环/",
                "海星戒指": "海星戒指/",
                "噬魔戒指": "噬魔戒指/",
				"折光戒指": "折光戒指/",

                "探险者铁甲": "探险者铁甲/",
                "探险者皮甲": "探险者皮甲/",
                "探险者布甲": "探险者布甲/",
                "旅法师的灵光袍": "旅法师的灵光袍/",
                "战线支撑者的荆棘重甲": "战线支撑者的荆棘重甲/",
                "复苏战衣": "复苏战衣/",
                "挑战斗篷": "挑战斗篷/",

                "探险者耳环": "探险者耳环/",
                "占星师的耳饰": "占星师的耳饰/",
                "萌爪耳钉": "萌爪耳钉/",
                "猎魔耳环": "猎魔耳环/",
				"凶神耳环": "凶神耳环/"
            },
            "olduri": {
                "饮血魔剑": "饮血长枪/",
                "探险者手环": "探险者手套/",
                "秃鹫手环": "秃鹫手套/",
                "探险者耳环": "探险者头巾/",
                "占星师的耳饰": "占星师的发饰/",
                "萌爪耳钉": "天使缎带/"
            }
        },
        "ItemIcons": {
            "common": "https://p.inari.site/guguicons/test/items/",
            "ext": ".gif",
            "uri": {
                "体能刺激药水": "powerdrug",
                "锻造材料箱": "forgebox",
                "灵魂药水": "souldrug",
                "随机装备箱": "eqchest",
                "宝石原石": "gemchest",
                "光环天赋石": "halostone",
                "苹果核": "fruitcore",
                "蓝锻造石": "loforge",
                "绿锻造石": "miforge",
                "金锻造石": "hiforge"
            }

        },
        "DessertIcons": {
            "common": "https://p.inari.site/guguicons/test/eq/",
            "ext": ".gif",
            /*"style":{
                "mix":"normal"

            },*/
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
            },
        },
        "ItemThemeName": {
            "intl": true,
            "sc": {
                "体能刺激药水": "体力药剂",
                "锻造材料箱": "自选锻造材料",
                "灵魂药水": "经验药水",
                "随机装备箱": "随机装备箱",
                "宝石原石": "自选概率宝石箱",
                "光环天赋石": "光环天赋石",
                "苹果核": "玛娜",
                "蓝锻造石": "低级锻造石",
                "绿锻造石": "中级锻造石",
                "金锻造石": "高级锻造石"
            },
            "tc": {
                "体能刺激药水": "體力藥劑",
                "锻造材料箱": "自選鍛造材料",
                "灵魂药水": "經驗藥水",
                "随机装备箱": "隨機裝備箱",
                "宝石原石": "自選概率寶石箱",
                "光环天赋石": "光環天賦石",
                "苹果核": "瑪娜",
                "蓝锻造石": "低級鍛造石",
                "绿锻造石": "中級鍛造石",
                "金锻造石": "高級鍛造石"
            },
            "ja": {
                "体能刺激药水": "体力薬剤",
                "锻造材料箱": "自選鍛造材料",
                "灵魂药水": "経験薬",
                "随机装备箱": "ランダム装備箱",
                "宝石原石": "自選確率宝石箱",
                "光环天赋石": "光輪の天賦向上",
                "苹果核": "マナ",
                "蓝锻造石": "下級鍛造石",
                "绿锻造石": "中級鍛造石",
                "金锻造石": "上級鍛造石"
            },
            "en": {
                "体能刺激药水": "Stamina Potion",
                "锻造材料箱": "Optional Forging Material",
                "灵魂药水": "Experience potion",
                "随机装备箱": "Random Equipment Chest",
                "宝石原石": "Optional Probability Gem Chest",
                "光环天赋石": "Halo Talent Stone",
                "苹果核": "Mana",
                "蓝锻造石": "Primary Forge Stone",
                "绿锻造石": "Intermediate Forge Stone",
                "金锻造石": "Superior Forge Stone"
            }
        },
        "DessertThemeName": {
            "intl": true,
            "sc": {
                "lv": {
                    "稀有": "普通的",
                    "史诗": "成熟的",
                    "传奇": "优质的"
                },
                "name": {
                    "星铜苹果护身符": "苹果",
                    "蓝银葡萄护身符": "葡萄",
                    "紫晶樱桃护身符": "西瓜"
                },
            },
            "tc": {
                "lv": {
                    "稀有": "普通的",
                    "史诗": "成熟的",
                    "传奇": "優質的"
                },
                "name": {
                    "星铜苹果护身符": "蘋果",
                    "蓝银葡萄护身符": "葡萄",
                    "紫晶樱桃护身符": "西瓜"
                }
            },
            "ja": {
                "lv": {
                    "稀有": "普通の",
                    "史诗": "熟した",
                    "传奇": "上質な"
                },
                "name": {
                    "星铜苹果护身符": "林檎",
                    "蓝银葡萄护身符": "ぶどう",
                    "紫晶樱桃护身符": "スイカ"
                }
            },
            "en": {
                "lv": {
                    "稀有": "Common   ",
                    "史诗": "Mature   ",
                    "传奇": "Superior "
                },
                "name": {
                    "星铜苹果护身符": "Apple",
                    "蓝银葡萄护身符": "Grape",
                    "紫晶樱桃护身符": "Watermelon"
                }
            }
        },
        "EquipThemeName": {
            "intl": true,
            "sc": {
                "def": {
                    "探险者之剑": "旅人剑",
                    "探险者短弓": "猎人弓",
                    "探险者短杖": "香木法杖",
                    "狂信者的荣誉之刃": "妖刀血鸦",
                    "反叛者的刺杀弓": "深渊之弓",
                    "幽梦匕首": "黑曜石天黑剑",
                    "光辉法杖": "棒棒糖手杖",
                    "荆棘盾剑": "盖亚之斧",
                    "陨铁重剑": "勇气星核剑",
                    "饮血魔剑": "混沌之刃",
                    "彩金长剑": "辉光剑征服者",
                    "清澄长杖": "冰树杖弗洛斯特斯塔弗",

                    "探险者手环": "旅者手镯",
                    "命师的传承手环": "睿智手镯",
                    "秃鹫手环": "朋克手镯",
                    "海星戒指": "永恒绿戒",
                    "噬魔戒指": "深结晶变异水晶",
					"折光戒指": "雪華晶的戒指",

                    "探险者铁甲": "重金属护甲",
                    "探险者皮甲": "皮革工作服",
                    "探险者布甲": "旅者长袍",
                    "旅法师的灵光袍": "魔导师的长袍",
                    "战线支撑者的荆棘重甲": "霸王树之棘针铠",
                    "复苏战衣": "翠绿灵衣",
                    "挑战斗篷": "黑玛瑙之祈装衣",

                    "探险者耳环": "旅者耳环",
                    "占星师的耳饰": "海神耳饰",
                    "萌爪耳钉": "精灵王护石",
                    "猎魔耳环": "狱天耳环",
					"凶神耳环": "妖精晶翅瓦哈"
                },
                "old": {
                    "饮血魔剑": "毁灭之伤冥神枪",
                    "探险者手环": "旅者拳套",
                    "秃鹫手环": "深红爪",
                    "探险者耳环": "旅者头巾",
                    "占星师的耳饰": "樱花月夜簪",
                    "萌爪耳钉": "细冰姬的蝴蝶结"
                }
            },
            "tc": {
                "def": {
                    "探险者之剑": "旅人劍",
                    "探险者短弓": "獵人弓",
                    "探险者短杖": "檀香之杖",
                    "狂信者的荣誉之刃": "妖刀血鴉",
                    "反叛者的刺杀弓": "深淵之弓",
                    "幽梦匕首": "天黑劍奧比修斯",
                    "光辉法杖": "棒棒糖手杖",
                    "荆棘盾剑": "蓋亞之斧",
                    "陨铁重剑": "星核劍艾爾茲修奈德",
                    "饮血魔剑": "渾沌之劍",
                    "彩金长剑": "輝光劍雅德瑪斯",
                    "清澄长杖": "冰樹杖冰霜權杖",

                    "探险者手环": "旅者手镯",
                    "命师的传承手环": "睿智手镯",
                    "秃鹫手环": "龐克棘刺手環",
                    "海星戒指": "常青之綠戒",
                    "噬魔戒指": "深結晶變異水晶",
					"折光戒指": "雪華晶の指輪",

                    "探险者铁甲": "重金屬盔甲",
                    "探险者皮甲": "皮革工作服",
                    "探险者布甲": "旅行長袍",
                    "旅法师的灵光袍": "魔導師的長袍",
                    "战线支撑者的荆棘重甲": "霸王樹之棘針鎧",
                    "复苏战衣": "翠綠靈衣",
                    "挑战斗篷": "黑瑪瑙祈裝衣",

                    "探险者耳环": "旅者耳環",
                    "占星师的耳饰": "海神耳飾",
                    "萌爪耳钉": "精靈王護石",
                    "猎魔耳环": "獄天耳飾",
					"凶神耳环": "妖精晶翅瓦哈"
                },
                "old": {
                    "饮血魔剑": "冥神槍毀滅苦痛",
                    "探险者手环": "旅者拳套",
                    "秃鹫手环": "深紅之爪",
                    "探险者耳环": "旅者頭巾",
                    "占星师的耳饰": "櫻花月夜簪",
                    "萌爪耳钉": "細冰姬的蝴蝶結"
                }
            },
            "ja": {
                "def": {
                    "探险者之剑": "旅立ちの剣",
                    "探险者短弓": "狩人の弓",
                    "探险者短杖": "香木の杖",
                    "狂信者的荣誉之刃": "妖刀血鴉",
                    "反叛者的刺杀弓": "アビスボウ",
                    "幽梦匕首": "天黒剣オブシウス",
                    "光辉法杖": "ロリポップステッキ",
                    "荆棘盾剑": "ガイアアクス",
                    "陨铁重剑": "星核剣エルツシュナイド",
                    "饮血魔剑": "カオスブレード",
                    "彩金长剑": "輝光剣アダマス",
                    "清澄长杖": "氷樹杖フロストスタッフ",

                    "探险者手环": "旅立ちのミサンガ",
                    "命师的传承手环": "ソフォスブレスレット",
                    "秃鹫手环": "パンクニードルバングル",
                    "海星戒指": "常盤の緑環",
                    "噬魔戒指": "深結晶ゼノクリスタル",
					"折光戒指": "雪華晶の指輪",

                    "探险者铁甲": "ヘビーメタルアーマー",
                    "探险者皮甲": "革のサロペット",
                    "探险者布甲": "旅立ちのローブ",
                    "旅法师的灵光袍": "魔導師のローブ",
                    "战线支撑者的荆棘重甲": "覇王樹の棘針鎧",
                    "复苏战衣": "翠緑の霊衣",
                    "挑战斗篷": "黒瑪瑙の祈装衣",

                    "探险者耳环": "旅立ちの耳環",
                    "占星师的耳饰": "海神の耳飾り",
                    "萌爪耳钉": "精霊王の護石",
                    "猎魔耳环": "獄天の耳飾り",
					"凶神耳环": "妖精晶翅ヴァハ"
                },
                "old": {
                    "饮血魔剑": "冥神槍ドゥームペイン",
                    "探险者手环": "旅立ちのパンチ",
                    "秃鹫手环": "クリムゾンクロー",
                    "探险者耳环": "旅立ちの頭巾",
                    "占星师的耳饰": "桜花の月夜簪",
                    "萌爪耳钉": "細氷姫の結び紐"
                }
            },
            "en": {
                "def": {
                    "探险者之剑": "Iron Blade",
                    "探险者短弓": "Hunter's Bow",
                    "探险者短杖": "Fragrant Wood Wand",
                    "狂信者的荣誉之刃": "Blood Raven Demon Blade",
                    "反叛者的刺杀弓": "Abyss Bow",
                    "幽梦匕首": "Heavenly Black Obsidian Sword",
                    "光辉法杖": "Lolipop Stick",
                    "荆棘盾剑": "Gaia Axe",
                    "陨铁重剑": "Star Core Sword - Erst Schneide",
                    "饮血魔剑": "Chaos Blade",
                    "彩金长剑": "Brilliant Sword - Adamas",
                    "清澄长杖": "IceTree Frost Staff",

                    "探险者手环": "Journey Bracelet",
                    "命师的传承手环": "Sophos Bracelet",
                    "秃鹫手环": "Punk Bangle",
                    "海星戒指": "Evergreen Ring",
                    "噬魔戒指": "Deep Crystalized Xenocrystal",
					"折光戒指": "Snow Crystal Ring",

                    "探险者铁甲": "Heavy Metal Armor",
                    "探险者皮甲": "Leather Overalls",
                    "探险者布甲": "Journey Robe",
                    "旅法师的灵光袍": "Magician's Robe",
                    "战线支撑者的荆棘重甲": "Thorn of the Great Tree Armor",
                    "复苏战衣": "Viridian Spiritual Dress",
                    "挑战斗篷": "Black Agate Prayer Dress",

                    "探险者耳环": "Journey Earrings",
                    "占星师的耳饰": "Ocean God's Earrings",
                    "萌爪耳钉": "Fairy King's Guardian Stone",
                    "猎魔耳环": "Heaven Hell Earrings",
					"凶神耳环": "Fairy Crystal Wings Vaha"
                },
                "old": {
                    "饮血魔剑": "Nether God Spear, Doom Pain",
                    "探险者手环": "Journey Punches",
                    "秃鹫手环": "Crimson Claw",
                    "探险者耳环": "Journey Hood",
                    "占星师的耳饰": "Moonlight Blossom Hairpin",
                    "萌爪耳钉": "Ice Princess Ribbon"
                }
            }
        },
        "CharName": {
            "intl": true,
            "sc": {
                "舞": "可可萝",
                "默": "镜华",
                "琳": "佩可莉姆",
                "艾": "璃乃",
                "梦": "忍",
                "薇": "碧",
                "伊": "伊莉亚",
                "冥": "布丁",
                "命": "宫子",
                "希": "克莉丝提娜",
                "霞": "香澄",
				"雅": "凯露",
				"绮": "智",
            },
            "tc": {
                "舞": "可可蘿",
                "默": "鏡華",
                "琳": "貪吃佩可",
                "艾": "璃乃",
                "梦": "忍",
                "薇": "碧",
                "伊": "伊莉亞",
                "冥": "布丁",
                "命": "宮子",
                "希": "克莉絲提娜",
                "霞": "霞",
                "雅": "凱留",
				"绮": "智",
            },
            "ja": {
                "舞": "コッコロ",
                "默": "キョウカ",
                "琳": "ペコリーヌ",
                "艾": "リノ",
                "梦": "シノブ",
                "薇": "アオイ",
                "伊": "イリヤ",
                "冥": "プリン",
                "命": "ミヤコ",
                "希": "クリスティーナ",
                "霞": "カスミ",
                "雅": "キャル",
				"绮": "トモ",
            },
            "en": {
                "舞": "Kokkoro",
                "默": "Kyouka",
                "琳": "Pecorine",
                "艾": "Rino",
                "梦": "Shinobu",
                "薇": "Aoi",
                "伊": "Ilya",
                "冥": "Pudding",
                "命": "Miyako",
                "希": "Christina",
                "霞": "Kasumi",
                "雅": "Kyaru",
				"绮": "Tomo",
            }
        },
        "Style": {
            "old": "0",
            "dfbacksize": "background-size:100% 100%;",
            "eqbacksize": "background-size:100% 100%;",
            "day": {
                "bgcr": "",
                "textcr": "",
            },
            "night": {
                "bgcr": "#141414",
                "textcr": "#b8b8b8",
                "panelcr": "#1d1d1d",
                "bordercr": "#333333",
                "linkcr": "#4a9eff"
            }
        }
    },
    /*
      内置主题包 Classic / Original
      Built-in ThemePacks

      Classic 对应 3.10.x 的 classicTheme（旧版风格主题包）:
      图标使用 inari old 图源，装备/物品/护身符使用主题名称，
      角色立绘、语音、Spine 看板娘均不可用。
    */
    Classic = {
        "INF": {
            "UID": "Classic",
            "Name": {
                "sc": "经典",
                "tc": "經典",
                "ja": "典型",
                "en": "Classic",
            },
            "Ver": [3, 10, 2],
            "Build": 250925001,
            "COMP": {
                "CharTachie": false,
                "MobsTachie": false,
                "ImageKanban": false,
                "SpineKanban": false,
                "CharSounds": false,
                "EquipIcons": true,
                "ItemIcons": true,
                "DessertIcons": true,
                "EquipThemeName": true,
                "ItemThemeName": true,
                "DessertThemeName": true,
                "CharThemeName": false,
                "MobsThemeName": false,
                "Style": true,
            },

        },
        "Style": {
            "old": "",
            "dfbacksize": "background-size:80% 80%;",
            "eqbacksize": "background-size:80% 80%;",
            "day": {
                "bgcr": "",
                "textcr": "",
            },
            "night": {
                "bgcr": "#141414",
                "textcr": "#b8b8b8",
                "panelcr": "#1d1d1d",
                "bordercr": "#333333",
                "linkcr": "#4a9eff"
            }
        },
        "EquipIcons": {
            "common": "https://p.inari.site/guguicons/old/",
            "ext": ".gif",
            "style": {
                "one": false,
                "mix": "background-blend-mode:overlay;background-color:",
                "t1": "#C0C0C0;",
                "t2": "#03B7CD;",
                "t3": "#38B03F;",
                "t4": "#F1A325;",
                "t5": "#EA644A;"
            },
            "defuri": {
                "探险者之剑": "sword_",
                "探险者短弓": "bow_",
                "探险者短杖": "staff_",
                "狂信者的荣誉之刃": "knife_",
                "反叛者的刺杀弓": "bow_",
                "幽梦匕首": "knife_",
                "光辉法杖": "staff_",
                "荆棘盾剑": "sword_",
                "陨铁重剑": "sword_",
                "饮血魔剑": "sword_",
                "彩金长剑": "sword_",
                "清澄长杖": "staff_",

                "探险者手环": "bracelet_",
                "命师的传承手环": "bracelet_",
                "秃鹫手环": "bracelet_",
                "海星戒指": "bracelet_",
                "噬魔戒指": "bracelet_",
				"折光戒指": "bracelet_",

                "探险者铁甲": "armour_",
                "探险者皮甲": "clothes_",
                "探险者布甲": "clothes_",
                "旅法师的灵光袍": "gown_",
                "战线支撑者的荆棘重甲": "armour_",
                "复苏战衣": "gown_",
                "挑战斗篷": "clothes_",

                "探险者耳环": "earring_",
                "占星师的耳饰": "earring_",
                "萌爪耳钉": "neko_",
                "猎魔耳环": "earring_",
				"凶神耳环": "earring_"
            },
            "olduri": {
                "饮血魔剑": "spear_",
                "探险者手环": "gloves_",
                "秃鹫手环": "gloves_",
                "探险者耳环": "swirl_",
                "占星师的耳饰": "swirl_",
                "萌爪耳钉": "swirl_"
            }
        },
        "ItemIcons": {
            "common": "https://p.inari.site/guguicons/old/",
            "ext": ".gif",
            "uri": {
                "体能刺激药水": "powerdrug",
                "锻造材料箱": "forgebox",
                "灵魂药水": "souldrug",
                "随机装备箱": "eqchest",
                "宝石原石": "gem",
                "光环天赋石": "halo",
                "苹果核": "fruitcore",
                "蓝锻造石": "loforge",
                "绿锻造石": "miforge",
                "金锻造石": "hiforge"
            }

        },
        "DessertIcons": {
            "common": "https://p.inari.site/guguicons/old/",
            "ext": ".gif",
            "style": {
                "one": true,
                "mix": "background-blend-mode:overlay;background-color:",
                "t3": "#38B03F;",
                "t4": "#F1A325;",
                "t5": "#EA644A;"
            },
            "uri": {
                "星铜苹果护身符": "apple",
                "蓝银葡萄护身符": "grape",
                "紫晶樱桃护身符": "cherry"
            },
        },
        "EquipThemeName": {
            "intl": true,
            "sc": {
                "def": {
                    "探险者之剑": "探险者之剑",
                    "探险者短弓": "探险者短弓",
                    "探险者短杖": "探险者短杖",
                    "狂信者的荣誉之刃": "狂信者的荣誉之刃",
                    "反叛者的刺杀弓": "反叛者的刺杀弓",
                    "幽梦匕首": "幽梦匕首",
                    "光辉法杖": "光辉法杖",
                    "荆棘盾剑": "荆棘盾剑",
                    "陨铁重剑": "陨铁重剑",
                    "饮血魔剑": "饮血魔剑",
                    "彩金长剑": "彩金长剑",
                    "清澄长杖": "清澄长杖",

                    "探险者手环": "探险者手环",
                    "命师的传承手环": "命师的传承手环",
                    "秃鹫手环": "秃鹫手环",
                    "海星戒指": "海星戒指",
                    "噬魔戒指": "噬魔戒指",
					"折光戒指": "折光戒指",

                    "探险者铁甲": "探险者铁甲",
                    "探险者皮甲": "探险者皮甲",
                    "探险者布甲": "探险者布甲",
                    "旅法师的灵光袍": "旅法师的灵光袍",
                    "战线支撑者的荆棘重甲": "战线支撑者的荆棘重甲",
                    "复苏战衣": "复苏战衣",
                    "挑战斗篷": "挑战斗篷",

                    "探险者耳环": "探险者耳环",
                    "占星师的耳饰": "占星师的耳饰",
                    "萌爪耳钉": "萌爪耳钉",
                    "猎魔耳环": "猎魔耳环",
					"凶神耳环": "凶神耳环"
                },
                "old": {
                    "荆棘盾剑": "荆棘剑盾",
                    "饮血魔剑": "饮血长枪",
                    "探险者手环": "探险者手套",
                    "秃鹫手环": "秃鹫手套",
                    "复苏战衣": "复苏木甲",
                    "探险者耳环": "探险者头巾",
                    "占星师的耳饰": "占星师的发饰",
                    "萌爪耳钉": "天使缎带"
                }
            },
            "tc": {
                "def": {
                    "探险者之剑": "探險者之劍",
                    "探险者短弓": "探險者短弓",
                    "探险者短杖": "探險者短杖",
                    "狂信者的荣誉之刃": "狂信者的榮譽之刃",
                    "反叛者的刺杀弓": "反叛者的刺殺弓",
                    "幽梦匕首": "幽夢匕首",
                    "光辉法杖": "光輝法杖",
                    "荆棘盾剑": "荊棘盾劍",
                    "陨铁重剑": "隕鐵重劍",
                    "饮血魔剑": "飲血魔劍",
                    "彩金长剑": "彩金長劍",
                    "清澄长杖": "清澄長杖",

                    "探险者手环": "探險者手環",
                    "命师的传承手环": "命師的傳承手環",
                    "秃鹫手环": "禿鷲手環",
                    "海星戒指": "海星戒指",
                    "噬魔戒指": "噬魔戒指",
					"折光戒指": "折光戒指",

                    "探险者铁甲": "探險者鐵甲",
                    "探险者皮甲": "探險者皮甲",
                    "探险者布甲": "探險者布甲",
                    "旅法师的灵光袍": "旅法師的靈光袍",
                    "战线支撑者的荆棘重甲": "戰線支撐者的荊棘重甲",
                    "复苏战衣": "復蘇戰衣",
                    "挑战斗篷": "挑戰鬥篷",

                    "探险者耳环": "探險者耳環",
                    "占星师的耳饰": "占星師的耳飾",
                    "萌爪耳钉": "萌爪耳釘",
                    "猎魔耳环": "獵魔耳環",
					"凶神耳环": "凶神耳環"
                },
                "old": {
                    "荆棘盾剑": "荊棘劍盾",
                    "饮血魔剑": "飲血長槍",
                    "探险者手环": "探險者手套",
                    "秃鹫手环": "禿鷲手套",
                    "复苏战衣": "復蘇木甲",
                    "探险者耳环": "探險者頭巾",
                    "占星师的耳饰": "占星師的髮飾",
                    "萌爪耳钉": "天使緞帶"
                }
            },
            "ja": {
                "def": {
                    "探险者之剑": "探検家の剣",
                    "探险者短弓": "探検家の弓",
                    "探险者短杖": "探検家の杖",
                    "狂信者的荣誉之刃": "狂信者の栄光刃",
                    "反叛者的刺杀弓": "反逆者の暗殺弓",
                    "幽梦匕首": "ダークドリーム匕首",
                    "光辉法杖": "輝く杖",
                    "荆棘盾剑": "いばら盾剣",
                    "陨铁重剑": "流星鉄のエペの剣",
                    "饮血魔剑": "血に飢えた魔剣",
                    "彩金长剑": "彩金長剣",
                    "清澄长杖": "澄み渡る長杖",

                    "探险者手环": "探検家の腕輪",
                    "命师的传承手环": "命の師匠の継承腕輪",
                    "秃鹫手环": "ハゲタカ腕輪",
                    "海星戒指": "海星指輪",
                    "噬魔戒指": "デビル・デバウラー指輪",
					"折光戒指": "屈折の指輪",

                    "探险者铁甲": "探検家の鎧",
                    "探险者皮甲": "探検家の革",
                    "探险者布甲": "探検家の衣",
                    "旅法师的灵光袍": "旅法師のローブ",
                    "战线支撑者的荆棘重甲": "フロントサポーターのトゲアーマー",
                    "复苏战衣": "蘇るスーツ",
                    "挑战斗篷": "挑戦者のマント",

                    "探险者耳环": "探検家のイヤリング",
                    "占星师的耳饰": "占星術師のイヤリング",
                    "萌爪耳钉": "萌え猫爪耳飾り",
                    "猎魔耳环": "獄天耳飾り",
					"凶神耳环": "凶神耳飾り",
                },
                "old": {
                    "荆棘盾剑": "いばら剣盾",
                    "饮血魔剑": "血に飢えた槍",
                    "探险者手环": "探検家の手袋",
                    "秃鹫手环": "ハゲタカ手袋",
                    "复苏战衣": "蘇るウッドアーマー",
                    "探险者耳环": "探検家のマフラー",
                    "占星师的耳饰": "占星術師の髪飾り",
                    "萌爪耳钉": "天使のリボン"
                }
            },
            "en": {
                "def": {
                    "探险者之剑": "Explorer's Sword",
                    "探险者短弓": "Explorer's Bow",
                    "探险者短杖": "Explorer's Staff",
                    "狂信者的荣誉之刃": "Honor Blade of crazy believer",
                    "反叛者的刺杀弓": "Rebel's assassination Bow",
                    "幽梦匕首": "Faint Dream Dagger",
                    "光辉法杖": "Shining Staff",
                    "荆棘盾剑": "Thorny shield Sword",
                    "陨铁重剑": "Meteoric iron Epee Sword",
                    "饮血魔剑": "Bloodthirsty demon Sword",
                    "彩金长剑": "Lottery Gold Sword",
                    "清澄长杖": "Clear Long Staff",

                    "探险者手环": "Explorer's Bracelet",
                    "命师的传承手环": "Sophos Bracelet",
                    "秃鹫手环": "Vulture Bracelet",
                    "海星戒指": "Starfish Ring",
                    "噬魔戒指": "Devil Devourer Ring",
					"折光戒指": "Refraction Ring",

                    "探险者铁甲": "Explorer's Armor",
                    "探险者皮甲": "Explorer's Leather",
                    "探险者布甲": "Explorer's Cloth",
                    "旅法师的灵光袍": "Magician's aura Robe",
                    "战线支撑者的荆棘重甲": "Thorny Armor of the front supporter",
                    "复苏战衣": "Recovery suit",
                    "挑战斗篷": "Challenger's Cloak",

                    "探险者耳环": "Explorer's Earrings",
                    "占星师的耳饰": "Astrologer's Earrings",
                    "萌爪耳钉": "Neko Claw Earrings",
                    "猎魔耳环": "Hunt Devil Earrings",
					"凶神耳环": "Evil God Earrings"
                },
                "old": {
                    "荆棘盾剑": "Thorny sword Shield",
                    "饮血魔剑": "Bloodthirsty Lance",
                    "探险者手环": "Explorer's Glove",
                    "秃鹫手环": "Vulture Glove",
                    "复苏战衣": "Revived wood armour",
                    "探险者耳环": "Explorer's Scarf",
                    "占星师的耳饰": "Astrologer's hair ornament",
                    "萌爪耳钉": "Angel's Ribbon"
                }
            }
        },
        "DessertThemeName": {
            "intl": true,
            "sc": {
                "lv": {
                    "稀有": "稀有",
                    "史诗": "史诗",
                    "传奇": "传奇"
                },
                "name": {
                    "星铜苹果护身符": "苹果护身符",
                    "蓝银葡萄护身符": "葡萄护身符",
                    "紫晶樱桃护身符": "樱桃护身符"
                },
            },
            "tc": {
                "lv": {
                    "稀有": "稀有",
                    "史诗": "史詩",
                    "传奇": "傳奇"
                },
                "name": {
                    "星铜苹果护身符": "蘋果護身符",
                    "蓝银葡萄护身符": "葡萄護身符",
                    "紫晶樱桃护身符": "櫻桃護身符"
                }
            },
            "ja": {
                "lv": {
                    "稀有": "レア",
                    "史诗": "大作",
                    "传奇": "伝説"
                },
                "name": {
                    "星铜苹果护身符": "林檎お守り",
                    "蓝银葡萄护身符": "葡萄お守り",
                    "紫晶樱桃护身符": "桜ん坊お守り"
                }
            },
            "en": {
                "lv": {
                    "稀有": "Rare   ",
                    "史诗": "Epic   ",
                    "传奇": "Legend "
                },
                "name": {
                    "星铜苹果护身符": "apple amulet",
                    "蓝银葡萄护身符": "grape amulet",
                    "紫晶樱桃护身符": "cherry amulet"
                }
            }
        },
        "ItemThemeName": {
            "intl": true,
            "sc": {
                "体能刺激药水": "体能刺激药水",
                "锻造材料箱": "锻造材料箱",
                "灵魂药水": "灵魂药水",
                "随机装备箱": "随机装备箱",
                "宝石原石": "宝石原石",
                "光环天赋石": "光环天赋石",
                "苹果核": "苹果核",
                "蓝锻造石": "蓝锻造石",
                "绿锻造石": "绿锻造石",
                "金锻造石": "金锻造石"
            },
            "tc": {
                "体能刺激药水": "體能刺激藥水",
                "锻造材料箱": "鍛造材料箱",
                "灵魂药水": "靈魂藥水",
                "随机装备箱": "隨機裝備箱",
                "宝石原石": "寶石原石",
                "光环天赋石": "光環天賦石",
                "苹果核": "蘋果核",
                "蓝锻造石": "藍鍛造石",
                "绿锻造石": "綠鍛造石",
                "金锻造石": "金鍛造石"
            },
            "ja": {
                "体能刺激药水": "身体刺激剤",
                "锻造材料箱": "鍛造用材料箱",
                "灵魂药水": "魂の薬",
                "随机装备箱": "ランダム装備箱",
                "宝石原石": "宝石原石",
                "光环天赋石": "光輪天賦石",
                "苹果核": "リンゴ核",
                "蓝锻造石": "青鍛造石",
                "绿锻造石": "緑鍛造石",
                "金锻造石": "金鍛造石"
            },
            "en": {
                "体能刺激药水": "Stamina Stimulant Potion",
                "锻造材料箱": "Forge Material Box",
                "灵魂药水": "Soul potion",
                "随机装备箱": "Random Equipment Chest",
                "宝石原石": "Original Gem Stone",
                "光环天赋石": "Halo Talent Stone",
                "苹果核": "Fruit Core",
                "蓝锻造石": "Blue Forge Stone",
                "绿锻造石": "Green Forge Stone",
                "金锻造石": "Gold Forge Stone"
            }
        }
    },
    /*
      Original 对应 3.10.x 的 originTheme（原生主题包）:
      所有主题组件均关闭，游戏原生图标与文案原样保留。
    */
    Original = {
        "INF": {
            "UID": "Original",
            "Name": {
                "sc": "原生",
                "tc": "原生",
                "ja": "ネイティブ",
                "en": "Original",
            },
            "Ver": [3, 10, 2],
            "Build": 250925001,
            "COMP": {
                "CharTachie": false,
                "MobsTachie": false,
                "ImageKanban": false,
                "SpineKanban": false,
                "CharSounds": false,
                "EquipIcons": false,
                "ItemIcons": false,
                "DessertIcons": false,
                "EquipThemeName": false,
                "ItemThemeName": false,
                "DessertThemeName": false,
                "CharThemeName": false,
                "MobsThemeName": false,
                "Style": true,
            },

        },
        "Style": {
            "old": "1",
            "dfbacksize": "background-size:80% 80%;",
            "eqbacksize": "background-size:100% 100%;",
            "day": {
                "bgcr": "",
                "textcr": "",
            },
            "night": {
                "bgcr": "#141414",
                "textcr": "#b8b8b8",
                "panelcr": "#1d1d1d",
                "bordercr": "#333333",
                "linkcr": "#4a9eff"
            }
        }
    };


/* 内置主题包注册表 Built-in ThemePack Registry */
const BuiltInThemes = {
    "testmain001": testmain001,
    "Classic": Classic,
    "Original": Original
};


/*
 游戏页面运行检测
 Game Page Running Check
*/
/* 插件国际化 Intl */
if (!localStorage.getItem("LangConf")) {
    LAConf = langConf.language;
    localStorage.setItem("LangConf", JSON.stringify(LAConf));
}
else {
    LAConf = JSON.parse(localStorage.getItem("LangConf"));
};

/* 插件加载时长检测 Loading Time Check */
function pluginLoadTime() {
    let loadTime = new Date().getTime() - timeCheck;
    console.log(lang[LAConf].msg.loadtime + loadTime + "ms");
};

/* 是否继续运行插件检测 Continue or Not Check */
let serverMaintenance = document.getElementsByClassName("row").length;
if (serverMaintenance == 0) {
    console.log(lang[LAConf].msg.initstop);
    pluginLoadTime();
    return;
};
if (($('.row>.panel>.panel-heading')[0] || {}).innerHTML == '\n\t登录\n\t') {
    console.log(lang[LAConf].msg.unlogin);
};


/*
  插件日间&夜间模式切换
  Day&Night Mode Switch
*/
let browserNightMode = false;

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', event => {
    if (event.matches) {
        browserNightMode = true;
    }
    else {
        browserNightMode = false;
    };
    /* 自动夜间模式开启时跟随系统实时切换 */
    if (MGRConf && MGRConf.AutoNight == "checked" && typeof nightCssSwitch == "function") {
        nightCssSwitch();
    };
});


/*
  环境变量初始化
  ENV Init
*/
/* 获取用户名 Get Username */
if ($("button[class*='btn btn-lg'][onclick*='fyg_index.php']").length == 0) {
    User = "_";
}
else {
    User = $("button[class*='btn btn-lg'][onclick*='fyg_index.php']")[0].innerText;
};

/* 从本地存储读取的部分 LocalStorage Part */
let MGRConf, nowTheme, playVoice = false, voiceConf = {};
if (!localStorage.getItem("MGR_β3_" + User + "_Conf")) {
    MGRConf = { ...defConf };
    localStorage.setItem("MGR_β3_" + User + "_Conf", JSON.stringify(MGRConf));
}
else {
    MGRConf = JSON.parse(localStorage.getItem("MGR_β3_" + User + "_Conf"));
};
/* 配置键补齐与迁移 Config Key Repair & Migration */
let MGRConfDirty = false;
if (MGRConf.DarkModeON !== undefined) {
    /* 旧版本误用 DarkModeON 存储夜间模式开关，统一迁移到 NightMode */
    if (MGRConf.NightMode === undefined || MGRConf.NightMode === "") {
        MGRConf.NightMode = MGRConf.DarkModeON;
    };
    delete MGRConf.DarkModeON;
    MGRConfDirty = true;
};
Object.keys(defConf).forEach(function (k) {
    if (MGRConf[k] === undefined) {
        MGRConf[k] = defConf[k];
        MGRConfDirty = true;
    };
});
const storedColumns = typeof MGRConf.IconColumns === 'string' ? Number(MGRConf.IconColumns) : MGRConf.IconColumns;
const initialColumns = Number.isInteger(storedColumns) && storedColumns >= 1 && storedColumns <= maxIconColumns
    ? String(storedColumns) : defConf.IconColumns;
if (MGRConf.IconColumns !== initialColumns) {
    MGRConf.IconColumns = initialColumns;
    MGRConfDirty = true;
}
if (!isBuiltInTheme(MGRConf.ThemePack) && !localStorage.getItem("GTP_β3_" + MGRConf.ThemePack)) {
    /* 主题包失效（自定义主题被清除 / 名称变更）：回退到测试主题包 */
    MGRConf.ThemePack = testmain001.INF.UID;
    MGRConfDirty = true;
};
if (MGRConfDirty) {
    localStorage.setItem("MGR_β3_" + User + "_Conf", JSON.stringify(MGRConf));
};
if (!localStorage.getItem("LangConf_" + User)) {
    LAConf = langConf.language;
    localStorage.setItem("LangConf_" + User, JSON.stringify(LAConf));
}
else {
    LAConf = JSON.parse(localStorage.getItem("LangConf_" + User));
};
/* 主题包解析 Resolve ThemePack */
nowTheme = resolveThemePack(MGRConf.ThemePack, true);
if (nowTheme.INF.UID != MGRConf.ThemePack) {
    MGRConf.ThemePack = nowTheme.INF.UID;
    localStorage.setItem("MGR_β3_" + User + "_Conf", JSON.stringify(MGRConf));
};

/* Keep the active theme and locale stable until the page is reloaded.
   The saved configuration and the picker already reflect the user's choices. */
const appliedSettings = { ...MGRConf };
const originalPackData = isBuiltInTheme(MGRConf.ThemePack) ? null : localStorage.getItem(themeKey(MGRConf.ThemePack));
let selectedTheme = nowTheme, selectedLanguage = LAConf, activeThemeReplaced = false;
let settingsPanel = null, reloadNotice = null;

/* Honor explicit layout choices. Keep the user's desktop placement independent of touch layouts. */
const useMobileLayout = MGRConf.MobileLayout === "checked" ||
    (MGRConf.MobileLayout !== "" && /Android|Phone|iPad|iPod|Mobile/i.test(navigator.userAgent));
const kanbanPositionKey = useMobileLayout ? "IMGPosMobile" : "IMGPos";
let IMGPos;
try { IMGPos = JSON.parse(localStorage.getItem(kanbanPositionKey)); }
catch (error) { IMGPos = null; }
if (!Number.isFinite(IMGPos?.X) || !Number.isFinite(IMGPos?.Y)) {
    IMGPos = { X: 10, Y: useMobileLayout ? 70 : 10 };
    localStorage.setItem(kanbanPositionKey, JSON.stringify(IMGPos));
}


/* 初始化 Init */
let SelLang = {
    "menu": lang[LAConf].menu,
    "msg": lang[LAConf].msg,
    "errors": lang[LAConf].errors,
    "dessert": lang[LAConf].dessert,
    "items": lang[LAConf].items,
    "equips": lang[LAConf].equips.def,
    "chars": lang[LAConf].chars,
    "mobs": lang[LAConf].mobs
};
let equips, dessert, items, chars = lang[LAConf].chars;
if (MGRConf.ThemeName == "") {
    equips = lang[LAConf].equips.def;
    dessert = lang[LAConf].dessert;
    items = lang[LAConf].items;

    if (MGRConf.OldName == "checked") {
        equips.荆棘盾剑 = lang[LAConf].equips.old.荆棘盾剑;
        equips.饮血魔剑 = lang[LAConf].equips.old.饮血魔剑;
        equips.探险者手环 = lang[LAConf].equips.old.探险者手环;
        equips.秃鹫手环 = lang[LAConf].equips.old.秃鹫手环;
        equips.复苏战衣 = lang[LAConf].equips.old.复苏战衣;
        equips.探险者耳环 = lang[LAConf].equips.old.探险者耳环;
        equips.占星师的耳饰 = lang[LAConf].equips.old.占星师的耳饰;
        equips.萌爪耳钉 = lang[LAConf].equips.old.萌爪耳钉;
    };
}
else if (MGRConf.ThemeName == "checked" &&
    nowTheme.INF.COMP.EquipThemeName && nowTheme.EquipThemeName &&
    nowTheme.INF.COMP.ItemThemeName && nowTheme.ItemThemeName &&
    nowTheme.INF.COMP.DessertThemeName && nowTheme.DessertThemeName) {
    let tempOldEqName;
    if (nowTheme.EquipThemeName.intl) {
        equips = nowTheme.EquipThemeName[LAConf].def;
        tempOldEqName = nowTheme.EquipThemeName[LAConf].old;

    }
    else {
        equips = nowTheme.EquipThemeName.sl.def;
        tempOldEqName = nowTheme.EquipThemeName.sl.old;
    };
    nowTheme.DessertThemeName.intl ? dessert = nowTheme.DessertThemeName[LAConf] : dessert = nowTheme.DessertThemeName.sl;
    nowTheme.ItemThemeName.intl ? items = nowTheme.ItemThemeName[LAConf] : items = nowTheme.ItemThemeName.sl;
    if (MGRConf.OldName == "checked") {
        if (tempOldEqName.荆棘盾剑) equips.荆棘盾剑 = tempOldEqName.荆棘盾剑;
        if (tempOldEqName.饮血魔剑) equips.饮血魔剑 = tempOldEqName.饮血魔剑;
        if (tempOldEqName.探险者手环) equips.探险者手环 = tempOldEqName.探险者手环;
        if (tempOldEqName.秃鹫手环) equips.秃鹫手环 = tempOldEqName.秃鹫手环;
        if (tempOldEqName.复苏战衣) equips.复苏战衣 = tempOldEqName.复苏战衣;
        if (tempOldEqName.探险者耳环) equips.探险者耳环 = tempOldEqName.探险者耳环;
        if (tempOldEqName.占星师的耳饰) equips.占星师的耳饰 = tempOldEqName.占星师的耳饰;
        if (tempOldEqName.萌爪耳钉) equips.萌爪耳钉 = tempOldEqName.萌爪耳钉;
    };
}
else {
    /* 主题包未提供主题名称组件：回退到语言内置名称 */
    equips = lang[LAConf].equips.def;
    dessert = lang[LAConf].dessert;
    items = lang[LAConf].items;
    if (MGRConf.OldName == "checked") {
        equips.荆棘盾剑 = lang[LAConf].equips.old.荆棘盾剑;
        equips.饮血魔剑 = lang[LAConf].equips.old.饮血魔剑;
        equips.探险者手环 = lang[LAConf].equips.old.探险者手环;
        equips.秃鹫手环 = lang[LAConf].equips.old.秃鹫手环;
        equips.复苏战衣 = lang[LAConf].equips.old.复苏战衣;
        equips.探险者耳环 = lang[LAConf].equips.old.探险者耳环;
        equips.占星师的耳饰 = lang[LAConf].equips.old.占星师的耳饰;
        equips.萌爪耳钉 = lang[LAConf].equips.old.萌爪耳钉;
    };
};
if (MGRConf.CharName == "checked" && nowTheme.INF.COMP.CharThemeName && nowTheme.CharName) {
    nowTheme.CharName.intl ? chars = nowTheme.CharName[LAConf] : chars = nowTheme.CharName.sl;
}
SelLang.equips = equips;
SelLang.dessert = dessert;
SelLang.items = items;
SelLang.chars = chars;
let err = SelLang.errors;
/* All Kanban Pre init */




function themeGetClass(type) {
    if (typeof GTSpineKanban != "undefined" && GTSpineKanban && typeof GTSpineKanban.getClass == "function") {
        return GTSpineKanban.getClass(type);
    };
    /* The engine pads numeric classes, but keeps a special unit's URI intact. */
    return (type < 10 ? '0' : '') + type;
};
/* The six URLs for one character, using the same formulas spineload() uses. */
function assetUrlsFor(assest, uri, info, cls) {
    if (!assest || !uri) { return []; };
    let baseId = info && info.hasSpecialBase ? uri : assest.baseId;
    let urls = [assest.common + baseId + assest.skeleton];
    let list = assest.addAnimations || [];
    for (let i = 0; i < list.length; i++) {
        urls.push(assest.common + baseId + '_' + list[i] + assest.ext);
    };
    const anim = info && info.hasSpecialBase ? uri : cls;
    urls.push(assest.common + themeGetClass(anim) + assest.type);
    urls.push(assest.unit + uri + assest.skill);
    urls.push(assest.unit + uri + assest.texture.pos);
    urls.push(assest.unit + uri + assest.texture.img);
    return urls;
};

function themeAssetUrls(theme, opts) {
    opts = opts || {};
    const inventory = new Map();
    function add(u, optional, model3d) {
        if (!u || typeof u !== 'string' || /^(data|blob):/i.test(u)) { return; }
        let entry = inventory.get(u);
        if (!entry) {
            entry = { u, optional: !!optional };
            inventory.set(u, entry);
        } else if (!optional) {
            entry.optional = false;
        }
        if (model3d) { entry.model3d = model3d; }
    };
    function addAll(list, optional) {
        for (let i = 0; i < list.length; i++) { add(list[i], optional); };
    };
    if (!theme) { return []; };
    let COMP = (theme.INF && theme.INF.COMP) || {};
    let names = opts.names || null;

    /* Configs are roots. Their models and textures are discovered during preload. */
    if (COMP.Model3DKanban && theme.Model3DKanban) {
        const conf = theme.Model3DKanban.conf || {};
        const cards = names ? ['fallback', ...names] : Object.keys(conf);
        for (const card of cards) {
            const path = conf[card] && conf[card].configUrl;
            if (typeof path !== 'string') { continue; }
            try {
                const url = new URL(path);
                if (url.protocol === 'https:') { add(url.href, false, 'config'); }
            } catch (e) { /* An invalid card does not block the rest of the theme. */ }
        }
    }

    /* ---- spine kanban ---- */
    if (COMP.SpineKanban && theme.SpineKanban && theme.SpineKanban.assest) {
        let assest = theme.SpineKanban.assest;
        let conf = theme.SpineKanban.conf || {};
        let list = names || Object.keys(conf);
        let usesCommonClasses = false;
        for (let i = 0; i < list.length; i++) {
            let info = conf[list[i]] || conf.fallback || {};
            if (!info.uri) { continue; }
            let cls = parseInt(info.type);
            if (!(cls > 0)) { cls = parseInt(assest.baseId) || 1; }
            addAll(assetUrlsFor(assest, info.uri, info, cls));
            if (!info.hasSpecialBase) { usesCommonClasses = true; }
        };
        // The class file is shared, so only enumerate it once. Include the initial
        // class and the classes reachable through weaponIconClass (both naming modes).
        if (usesCommonClasses) {
            const classes = opts.classes || [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
            for (const value of classes) {
                const cls = Number(value);
                if (Number.isInteger(cls) && cls > 0) { add(assest.common + themeGetClass(cls) + assest.type); }
            }
        }
        if (theme.SpineKanban.bg && theme.SpineKanban.bg.url) { add(theme.SpineKanban.bg.url); };
    };

    /* ---- character tachie (立绘) ---- */
    if (COMP.CharTachie && theme.CharTachie && theme.CharTachie.uri) {
        let t = theme.CharTachie;
        let keys = names || Object.keys(t.uri);
        for (let i = 0; i < keys.length; i++) {
            let k = keys[i];
            if (!t.uri[k]) { continue; };
            let base = t.common + t.uri[k];
            /* every pose table the theme declares, so one pass covers them all */
            let poses = ['HeadFG', 'LeftFG', 'CG', 'LeftPKFG', 'RightPKFG'];
            for (let p = 0; p < poses.length; p++) {
                let v = t[poses[p]] && t[poses[p]][k];
                if (v !== undefined && v !== null) { add(base + v + (t.ext || '')); };
            };
        };
    };

    /* ---- creature art ---- */
    if (COMP.MobsTachie && theme.MobsTachie && theme.MobsTachie.uri) {
        let t = theme.MobsTachie;
        for (let k of Object.keys(t.uri)) { add(t.common + t.uri[k] + (t.ext || '')); };
    };

    /* ---- voice ---- */
    if (COMP.CharSounds && theme.CharSounds && theme.CharSounds.uri) {
        let t = theme.CharSounds;
        let ext = t.ext || '.mp3';
        if (t.uri.on) { add(t.common + t.uri.on + ext); };
        if (t.uri.off) { add(t.common + t.uri.off + ext); };
        let conf = t.conf || {};
        const keys = names || new Set([...Object.keys(conf), ...Object.keys(t.uri)]);
        let cues = ['levelup', 'colle', 'change', 'power', 'win', 'lose', 'reset', 'exp', 'battle'];
        for (const k of keys) {
            if (k === 'on' || k === 'off') { continue; }
            let entry = conf[k];
            let uri = (entry && typeof entry == 'object' && entry.uri) ? entry.uri : t.uri[k];
            if (!uri || typeof uri !== 'string') { continue; };
            let base = t.common + uri;
            if (base.charAt(base.length - 1) != '/') { base += '/'; };
            const declared = entry && typeof entry === 'object' ? Object.keys(entry).filter(type => type !== 'uri') : [];
            if (declared.length) {
                for (const type of declared) {
                    let v = entry[type];
                    /* a list means variants of one cue: warm them all */
                    for (const clip of Array.isArray(v) ? v : [v]) {
                        if ((typeof clip === 'string' && clip) || Number.isFinite(clip)) { add(base + clip + ext); }
                    }
                };
            }
            else {
                /* no per-character table: the conventional cue names still apply */
                for (let c = 0; c < cues.length; c++) { add(base + cues[c] + ext); };
                for (let n = 0; n < 4; n++) { add(base + n + ext); };
            };
        };
    };

    let ICON_LEVELS = ['0', '1', '2', '3', '4', '5'];      /* equipment colour tiers */
    let DESSERT_VARIANTS = ['', '_1', '_2', '_3'];          /* base + three qualities */
    /* style.one === true 表示「每项单图」：额外的档位/品质变体根本不存在，
       主题配置已经说清了形状，不该再去生成、更不该请求 —— 每探一个就是一条 404。 */
    function isOneStyle(info) {
        return !!(info && info.style && info.style.one === true);
    };

    /* eqiRep concatenates each prefix as declared: PCR uses directories,
       while Classic uses filename prefixes such as sword_ and bracelet_. */
    if (COMP.EquipIcons && theme.EquipIcons) {
        let t = theme.EquipIcons;
        let ext = t.ext || '.gif';
        let one = isOneStyle(t);
        /* 单图只有 0 档；否则 0..5（0 素色，1-5 颜色档） */
        let levels = one ? ['0'] : ICON_LEVELS;
        for (let tableName of ['defuri', 'olduri']) {
            let table = t[tableName];
            if (!table) { continue; };
            for (let k of Object.keys(table)) {
                const prefix = table[k];
                if (!prefix || typeof prefix !== 'string') { continue; }
                for (let n = 0; n < levels.length; n++) {
                    /* 单图模式主题必须提供；多档模式允许只出部分档位 */
                    add(t.common + prefix + levels[n] + ext, !one);
                };
            };
        };
    };

    /* desserts: 表里存的是**文件名主干**（不是目录），后面按需接品质后缀。
       真实包: common = ".../test/eq/", uri['星铜苹果护身符'] = "apple", style.one = true,
       实际文件是 eq/apple.gif。（早期版本把它当目录又重新拼了一次，生成
       eq/apple/apple.gif —— 12 条必然 404；下面的 ItemIcons 一直是对的。） */
    if (COMP.DessertIcons && theme.DessertIcons && theme.DessertIcons.uri) {
        let t = theme.DessertIcons;
        let ext = t.ext || '.gif';
        let one = isOneStyle(t);
        let variants = one ? [''] : DESSERT_VARIANTS;
        for (let k of Object.keys(t.uri)) {
            let stem = String(t.uri[k]);
            for (let n = 0; n < variants.length; n++) {
                /* 品质变体同样：非单图时才存在，且仍算可选（包可能只提供部分品质） */
                add(t.common + stem + variants[n] + ext, !one && n > 0);
            };
        };
    };

    /* items: the table already holds the filename stem */
    if (COMP.ItemIcons && theme.ItemIcons && theme.ItemIcons.uri) {
        let t = theme.ItemIcons;
        let ext = t.ext || '.gif';
        for (let k of Object.keys(t.uri)) { add(t.common + t.uri[k] + ext); };
    };

    /* ---- image kanban + background ---- */
    if (COMP.ImageKanban && theme.ImageKanban && theme.ImageKanban.uri) {
        let t = theme.ImageKanban;
        let a = t.asset || {};
        let keys = names || Object.keys(t.uri);
        for (let i = 0; i < keys.length; i++) {
            let k = keys[i];
            if (!t.uri[k]) { continue; };
            let poses = ['idle', 'win', 'lose'];
            for (let p = 0; p < poses.length; p++) {
                let v = t[poses[p]] && t[poses[p]][k];
                if (v !== undefined && v !== null) {
                    add(a.common + t.uri[k] + v + (a.ext || ''));
                };
            };
        };
    };
    if (theme.ImageKanban && theme.ImageKanban.bg) { add(theme.ImageKanban.bg); };
    if (theme.Style && theme.Style.kanbanbg) { add(theme.Style.kanbanbg); };

    return Array.from(inventory.values());
};

/* Shared v1 read path for published Spine modules and the embedded 3D viewer.
   Checking keys never materializes large textures or GLBs on a repeated preload. */
const GTAssetCache = (function () {
    let generation = 0;
    const pageSize = 24;
    function scope() {
        return nowTheme.INF.UID + '|' + (nowTheme.INF.Build ?? 0) + '|';
    }

    function yieldToPage() {
        if (typeof scheduler !== 'undefined' && scheduler.yield) { return scheduler.yield(); }
        if (typeof setTimeout === 'function') { return new Promise(resolve => setTimeout(resolve, 0)); }
        return Promise.resolve();
    }

    let database;

    // The deployed gt-spine-kanban 4.0.3 exposes storeAsset, stats and clear, but no reader.
    // Use its v1 store and key format, including when 3D is the first component to open it.
    function openDatabase() {
        if (database) { return database; }
        database = new Promise(function (resolve) {
            if (typeof indexedDB === 'undefined' || !indexedDB) { resolve(null); return; }
            let abandoned = false;
            const open = indexedDB.open('gt-spine-assets', 1);
            open.onupgradeneeded = function () {
                if (!open.result.objectStoreNames.contains('a')) {
                    open.result.createObjectStore('a', { keyPath: 'k' });
                }
            };
            open.onerror = open.onblocked = () => { abandoned = true; resolve(null); };
            open.onsuccess = function () {
                const db = open.result;
                if (abandoned) { db.close(); return; }
                db.onversionchange = function () { db.close(); database = null; };
                db.onclose = function () { database = null; };
                resolve(db);
            };
        }).catch(() => null);
        return database;
    }

    async function cachedBytes(key) {
        try {
            const db = await openDatabase();
            if (!db) { return null; }
            return await new Promise(function (resolve) {
                const tx = db.transaction('a', 'readonly');
                const req = tx.objectStore('a').get(key);
                req.onsuccess = () => resolve(req.result && req.result.buf);
                req.onerror = tx.onabort = () => resolve(null);
            });
        } catch (e) { return null; }
    }

    async function storedUrls(prefix, urls) {
        if (!urls.length) { return new Set(); }
        const db = await openDatabase();
        if (!db) { return null; }
        const found = new Set();
        try {
            for (let i = 0; i < urls.length; i += pageSize) {
                if (i) { await yieldToPage(); }
                const batch = urls.slice(i, i + pageSize);
                await new Promise((resolve, reject) => {
                    const tx = db.transaction('a', 'readonly');
                    const store = tx.objectStore('a');
                    tx.oncomplete = resolve;
                    tx.onabort = reject;
                    for (const url of batch) {
                        const req = store.getKey(prefix + url);
                        req.onsuccess = () => { if (req.result !== undefined) { found.add(url); } };
                    }
                });
            }
            return found;
        } catch (e) { return null; }
    }

    return {
        scope, storedUrls, cachedBytes, yieldToPage, pageSize,
        get generation() { return generation; },
        invalidate() { generation++; }
    };
})();

/* 3D assets. The inventory and the viewer follow the same links, keyed by the original URL. */
const GTModel3DAssets = (function () {
    const pending = new Map();
    async function countStored({ scope, urls }) {
        const found = await GTAssetCache.storedUrls(scope, Array.from(urls));
        return found ? found.size : 0;
    }

    const materialTextures = new Set(['url', 'tex', 'maskTex', 'noiseTex', 'vectorTex', 'widthMask',
        'blendMask', 'bumpMap', 'scaleMask', 'dissolveMask', 'dissolveNoiseMask']);

    // Legacy inline lilToon settings can include per-material texture overrides.
    function mapMaterial(group, visit) {
        for (const [key, value] of Object.entries(group)) {
            if (typeof value === 'string' && materialTextures.has(key)) { group[key] = visit(value); }
            else if (value && typeof value === 'object' && !Array.isArray(value)) { mapMaterial(value, visit); }
        }
    }

    // Resolve only asset fields. Names, event keys and other user strings are not URLs.
    function mapConfig(config, visit) {
        const model = config.model;
        model.url = visit(model.url, 'model');
        if (model.mouthAtlas) { model.mouthAtlas = visit(model.mouthAtlas); }
        const renderer = config.renderer || {};
        const textures = renderer.textureMap || {};
        for (const key of Object.keys(textures)) { textures[key] = visit(textures[key]); }
        if (renderer.lilToon) { mapMaterial(renderer.lilToon, visit); }
        const anim = config.animation || {};
        if (typeof anim.humanoid === 'string') { anim.humanoid = visit(anim.humanoid); }
        if (Array.isArray(anim.clips)) {
            for (const clip of anim.clips) {
                if (clip && clip.url) { clip.url = visit(clip.url); }
            }
        }
    }

    function mapGltf(doc, visit) {
        for (const list of [doc.buffers, doc.images]) {
            if (!Array.isArray(list)) { continue; }
            for (const item of list) {
                if (item && item.uri) { item.uri = visit(item.uri); }
            }
        }
    }

    function describe(entry, bytes) {
        if (!bytes || !bytes.byteLength) { throw new Error('Empty asset'); }
        const file = { bytes, links: [] };
        function resolve(path, kind = 'asset') {
            if (typeof path !== 'string' || !path || /^(data|blob):/i.test(path)) { return path; }
            const url = new URL(path, entry.u);
            if (url.protocol !== 'https:') { return url.href; }
            file.links.push({ u: url.href, model3d: kind });
            return url.href;
        }
        if (entry.model3d === 'config') {
            const config = JSON.parse(new TextDecoder().decode(bytes));
            if (!config || typeof config.model?.url !== 'string' || !config.model.url.trim()) {
                throw new Error('Missing model.url');
            }
            mapConfig(config, resolve);
            if (config.renderer?.textureBase) {
                config.renderer.textureBase = new URL(config.renderer.textureBase, entry.u).href;
            }
            file.doc = config;
        } else if (entry.model3d === 'model') {
            const header = new DataView(bytes);
            const glb = bytes.byteLength >= 4 && header.getUint32(0, true) === 0x46546c67;
            if (glb) {
                // GLB 2.0: only inspect the JSON chunk. Embedded textures stay in the binary chunk.
                if (bytes.byteLength < 20 || header.getUint32(4, true) !== 2 ||
                    header.getUint32(8, true) !== bytes.byteLength || header.getUint32(16, true) !== 0x4e4f534a) {
                    throw new Error('Invalid GLB header');
                }
                file.binaryOffset = 20 + header.getUint32(12, true);
                file.doc = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 20, file.binaryOffset - 20)));
            } else if (/\.gltf(?:[?#]|$)/i.test(entry.u) || new TextDecoder().decode(bytes.slice(0, 64)).trimStart().startsWith('{')) {
                file.doc = JSON.parse(new TextDecoder().decode(bytes));
            } else if (/\.glb(?:[?#]|$)/i.test(entry.u)) {
                throw new Error('Invalid GLB file');
            }
            if (file.doc) { mapGltf(file.doc, resolve); }
        }
        return file;
    }

    async function read(entry, scope, epoch) {
        const key = scope + entry.u;
        const requestKey = epoch + '|' + key;
        if (pending.has(requestKey)) { return pending.get(requestKey); }
        const task = (async function () {
            const cached = await GTAssetCache.cachedBytes(key);
            if (cached) {
                try { return { ...describe(entry, cached), cached: true }; }
                catch (e) { /* Re-fetch a truncated or invalid cached document. */ }
            }
            let res;
            try { res = await fetch(entry.u, { mode: 'cors', credentials: 'omit', cache: 'no-cache' }); }
            catch (error) { throw Object.assign(new Error(error.message), { network: true }); }
            if (!res.ok) { throw Object.assign(new Error('HTTP ' + res.status), { http: res.status }); }
            const file = describe(entry, await res.arrayBuffer());
            if (epoch === GTAssetCache.generation && scope === GTAssetCache.scope()) { await storeAsset(entry.u, file.bytes); }
            return file;
        })();
        pending.set(requestKey, task);
        try { return await task; }
        finally { pending.delete(requestKey); }
    }

    // A display needs all bytes. During preload only configs/models need parsing:
    // already persisted textures, clips and buffers are terminal dependencies.
    async function walk(roots, { discovered, loaded, failed, active, preload = false, limit = 4 }) {
        const scope = GTAssetCache.scope(), epoch = GTAssetCache.generation;
        const queue = roots.slice();
        const seen = new Set(roots.map(entry => entry.u));
        let cursor = 0;
        while (cursor < queue.length) {
            if (active && !active()) { return; }
            const batch = queue.slice(cursor, cursor + limit);
            cursor += batch.length;
            const leaves = preload ? batch.filter(entry => entry.model3d === 'asset').map(entry => entry.u) : [];
            const hits = leaves.length ? await GTAssetCache.storedUrls(scope, leaves) : null;
            const results = await Promise.allSettled(batch.map(entry =>
                hits?.has(entry.u) ? { cached: true, links: [] } : read(entry, scope, epoch)));
            if (active && !active()) { return; }
            for (let i = 0; i < batch.length; i++) {
                const entry = batch[i], result = results[i];
                if (result.status === 'rejected') {
                    await failed(entry, result.reason);
                    continue;
                }
                for (const child of result.value.links) {
                    if (seen.has(child.u)) { continue; }
                    seen.add(child.u);
                    queue.push(child);
                    if (discovered) { discovered(child); }
                }
                loaded(entry, result.value);
            }
            if (preload && cursor < queue.length) { await GTAssetCache.yieldToPage(); }
        }
        return { scope, urls: seen };
    }

    // Blob URLs have no usable model directory. Rebase external glTF images and buffers in
    // the temporary display copy, preserving the original bytes in IndexedDB.
    function modelBlob(file, local) {
        if (!file.links.length) { return new Blob([file.bytes]); }
        const doc = structuredClone(file.doc);
        mapGltf(doc, local);
        const json = new TextEncoder().encode(JSON.stringify(doc));
        if (!file.binaryOffset) { return new Blob([json], { type: 'model/gltf+json' }); }
        const header = new DataView(file.bytes.slice(0, 20));
        const padding = ' '.repeat((4 - json.length % 4) % 4);
        const tail = new Uint8Array(file.bytes, file.binaryOffset);
        const length = json.length + padding.length;
        header.setUint32(8, 20 + length + tail.byteLength, true);
        header.setUint32(12, length, true);
        return new Blob([header, json, padding, tail], { type: 'model/gltf-binary' });
    }

    async function prepare(configUrl, active) {
        syncCacheScope();
        const blobs = new Map();
        const local = url => blobs.get(url) || url;
        function dispose() {
            for (const blob of blobs.values()) { URL.revokeObjectURL(blob); }
            blobs.clear();
        }
        let config, model;
        try {
            await walk([{ u: configUrl, model3d: 'config' }], {
                active,
                loaded(entry, file) {
                    if (entry.model3d === 'config') { config = structuredClone(file.doc); }
                    else if (entry.model3d === 'model') { model = file; }
                    else { blobs.set(entry.u, URL.createObjectURL(new Blob([file.bytes]))); }
                },
                failed(entry, error) {
                    if (entry.model3d !== 'asset') { throw error; }
                    // A missing optional map or clip must not prevent displaying the model.
                    console.warn('Model3DKanban:', entry.u, error);
                }
            });
            if (!active()) { dispose(); return null; }
            const modelName = config.model.url;
            if (model) { blobs.set(modelName, URL.createObjectURL(modelBlob(model, local))); }
            mapConfig(config, local);
            return {
                options: { config, modelName, textureMap: config.renderer?.textureMap, textureBase: config.renderer?.textureBase },
                dispose
            };
        } catch (error) {
            dispose();
            throw error;
        }
    }

    return { walk, prepare, countStored, invalidate: GTAssetCache.invalidate };
})();

/* ==========================================================================
   资源预加载 / 本地缓存 Resource Preload + Cache
   --------------------------------------------------------------------------
   预加载的全部逻辑都在这里。看板模块只提供通用缓存能力：
     · storeAsset(url, bytes) —— 把已经下载到的字节写进本地缓存
     · storeAssets(entries) —— 4.0.4 模块可将一小批资源写入同一个事务
     · setCacheScopeFromTheme(theme) —— 告诉缓存当前的键前缀
   下载策略（并发、CORS 降级、统计口径）属于宿主，不属于看板 API。

   文案全部走 SelLang.msg（见 lang 表的 preload* / cache* 键），与插件其余部分一致。

   为什么需要降级：有些 CDN 不返回 Access-Control-Allow-Origin，文件照样 200 送达，
   但 JS 读不到响应体。这时改用 no-cors 请求（甚至 Image 元素）仍能让浏览器把文件
   存进 HTTP 缓存 —— 预加载的目的只是「让文件进缓存」，不是「读到内容」。
   ========================================================================== */

/* 取一条本地化文案并填充 {占位符}。文案缺失时回退到键名，绝不抛异常。 */
function tpmT(key, vars) {
    let s = (SelLang && SelLang.msg && SelLang.msg[key]);
    if (typeof s != "string") { return key; };
    if (vars) {
        for (let k in vars) {
            if (Object.prototype.hasOwnProperty.call(vars, k)) {
                s = s.split("{" + k + "}").join(String(vars[k]));
            };
        };
    };
    return s;
};

/* 把缓存作用域指向当前主题：模块用它拼缓存键。读不到 UID 时视为「不缓存」。 */
function syncCacheScope() {
    if (typeof GTSpineKanban == "undefined" || !GTSpineKanban || typeof GTSpineKanban.setCacheScopeFromTheme != "function") {
        return null;
    };
    return GTSpineKanban.setCacheScopeFromTheme(nowTheme);
};

/* 把已读到的字节写进本地缓存（模块负责存储，我们负责决定写什么）。
   写失败不能冒泡成未处理的 rejection —— 缓存出问题绝不该影响看板娘。 */
function storeAsset(url, buf) {
    if (typeof GTSpineKanban == "undefined" || !GTSpineKanban || typeof GTSpineKanban.storeAsset != "function") {
        return false;
    };
    try {
        return Promise.resolve(GTSpineKanban.storeAsset(url, buf)).catch(function () { return false; });
    } catch (e) { return false; };
};

/* 不需要读响应体，只要让浏览器把文件抓进缓存 */
function warmNoCors(url) {
    return fetch(url, { mode: "no-cors", credentials: "omit" })
        /* 只在真的拿到 opaque 响应时才算成功。连接被重置 / 被中止时 fetch 会 reject，
           不能把它记成「已暖缓存」—— 那会把失败说成成功。 */
        .then(function (res) { return !!(res && res.type == "opaque"); })
        ["catch"](function () { return false; });
};

/* 最后兜底：图片加载是普通请求，同样会进 HTTP 缓存 */
function warmImage(url) {
    if (typeof Image != "function") { return Promise.resolve(false); };
    return new Promise(function (resolve) {
        let img = new Image(), done = false;
        let timer;
        function finish(ok) {
            if (done) { return; }
            done = true;
            if (timer) { clearTimeout(timer); }
            img.onload = img.onerror = null;
            resolve(ok);
        }
        img.onload = function () { finish(true); };
        img.onerror = function () { finish(false); };
        timer = setTimeout(function () { finish(false); }, 8000);
        img.src = url;
    });
};

/* Run bounded waves. At most one wave of response buffers is retained until
   its writes finish. The next chunk starts after yielding to browser input. */
async function preloadUrls(urls, onProgress, readOptional = false) {
    const mobile = typeof useMobileLayout !== 'undefined' && useMobileLayout;
    const parallel = mobile ? 2 : 4;
    const chunk = Math.min(GTAssetCache.pageSize, parallel * 6);
    const scope = GTAssetCache.scope(), epoch = GTAssetCache.generation;
    const active = () => epoch === GTAssetCache.generation && scope === GTAssetCache.scope();
    const plain = new Map(), models = new Map();
    for (const value of urls) {
        const entry = typeof value === 'string' ? { u: value } : value;
        if (!entry?.u) { continue; }
        if (entry.model3d) {
            models.set(entry.u, entry);
            plain.delete(entry.u);
        } else if (!models.has(entry.u)) {
            const old = plain.get(entry.u);
            if (!old || (old.optional && !entry.optional)) { plain.set(entry.u, entry); }
        }
    }
    const result = { done: 0, hits: 0, stored: 0, warmed: 0, missing: 0, skipped: 0, blocked: 0,
        failedWarm: 0, total: models.size + plain.size, errors: [] };
    let processed = 0;
    function record(url, kind, why) {
        result[kind]++;
        if (why && result.errors.length < 20) { result.errors.push({ url, why }); }
        processed++;
        if (typeof onProgress === 'function') { onProgress(processed, result.total, url); }
    }

    if (models.size) {
        const inventory = await GTModel3DAssets.walk([...models.values()], {
            preload: true, limit: mobile ? 1 : 2, active,
            discovered(entry) { if (!plain.delete(entry.u)) { result.total++; } },
            loaded(entry, file) {
                if (file.cached) { result.hits++; }
                record(entry.u, 'done');
            },
            async failed(entry, error) {
                const kind = error.http ? 'missing' : error.network && await warmNoCors(entry.u) ? 'warmed' : 'failedWarm';
                record(entry.u, kind, error.message);
            }
        });
        if (inventory) {
            result.modelCount = inventory.urls.size;
            result.modelStored = await GTModel3DAssets.countStored(inventory);
            result.stored += result.modelStored;
        }
    }

    // Use an actual asset as the first CORS request per origin. Other requests
    // wait for its headers, never for a second probe or a large response body.
    const readable = new Map();
    function originOf(url) {
        try { return new URL(url, typeof location === 'undefined' ? undefined : location.href).origin; }
        catch (e) { return ''; }
    }
    async function warm(entry, fallback) {
        const url = entry.u;
        const ok = await warmNoCors(url) || (fallback && await warmImage(url));
        if (ok) { record(url, 'warmed'); }
        else if (entry.optional) { record(url, 'skipped'); }
        else { record(url, 'failedWarm', tpmT('preloadWarmFail', { fail: 1 })); }
    }
    async function download(entry) {
        const url = entry.u, origin = originOf(url);
        if (entry.warmOnly) { return warm(entry, false); }
        const known = readable.get(origin);
        if (known && !(await known)) { return warm(entry, false); }
        if (!active()) { return; }
        // Direct callers can request a quiet, speculative HTTP warm-up for optional entries.
        if (!known && entry.optional && !readOptional) { return warm(entry, false); }
        let decide;
        if (!known) { readable.set(origin, new Promise(resolve => { decide = resolve; })); }
        let res;
        try {
            res = await fetch(url, { mode: 'cors', credentials: 'omit', cache: 'no-cache' });
        } catch (error) {
            decide?.(false);
            return warm(entry, !entry.optional);
        }
        decide?.(true);
        const contentType = res.headers?.get?.('content-type') || '';
        if (res.status >= 400 || !res.ok || /^text\/html\b/i.test(contentType)) {
            if (entry.optional) { record(url, 'skipped'); }
            else { record(url, 'missing', res.ok ? 'Unexpected HTML' : 'HTTP ' + res.status); }
            return;
        }
        let buf;
        try { buf = await res.arrayBuffer(); }
        catch (error) { return warm(entry, !entry.optional); }
        if (!buf?.byteLength) {
            record(url, entry.optional ? 'skipped' : 'missing', 'Empty response');
            return;
        }
        return { url, buf };
    }

    // Keep the old @require working. Its single-write return value is the original
    // buffer even on quota failure, so check the committed keys, not truthiness.
    async function storeWave(files) {
        if (!files.length || !active()) { return; }
        if (typeof GTSpineKanban !== 'undefined' && typeof GTSpineKanban?.storeAssets === 'function') {
            try { await GTSpineKanban.storeAssets(files); return; }
            catch (e) { /* Fall back to the single-asset API. */ }
        }
        await Promise.all(files.map(({ url, buf }) => storeAsset(url, buf)));
    }

    // Required media establishes readability for optional variants on the same CDN.
    const rest = [...plain.values()].sort((a, b) => Number(!!a.optional) - Number(!!b.optional));
    for (let start = 0; start < rest.length && active(); start += chunk) {
        const batch = rest.slice(start, start + chunk);
        const keys = await GTAssetCache.storedUrls(scope, batch.map(e => e.u));
        const missing = [], writing = [];
        for (const entry of batch) {
            if (!keys?.has(entry.u)) { missing.push(entry); continue; }
            result.hits++;
            result.stored++;
            record(entry.u, 'done');
        }
        for (let j = 0; j < missing.length && active(); j += parallel) {
            const files = (await Promise.all(missing.slice(j, j + parallel).map(download))).filter(Boolean);
            await storeWave(files);
            for (const { url } of files) { writing.push(url); record(url, 'done'); }
        }
        if (writing.length && active()) {
            const saved = await GTAssetCache.storedUrls(scope, writing);
            result.stored += saved?.size || 0;
        }
        if (start + chunk < rest.length && active()) { await GTAssetCache.yieldToPage(); }
    }
    if (!active()) { result.cancelled = true; }
    return result;
};

/* Browser origin storage usage and quota. */
function fetchStorageEstimate() {
    if (typeof navigator == "undefined" || !navigator.storage || typeof navigator.storage.estimate != "function") {
        return Promise.resolve(null);
    };
    return navigator.storage.estimate().then(function (e) {
        return { usage: e.usage || 0, quota: e.quota || 0 };
    })["catch"](function () { return null; });
};

function storageLine(e) {
    if (!e) { return "n/a"; };
    return (e.usage / 1048576).toFixed(1) + " MB / "
        + (e.quota / 1073741824).toFixed(1) + " GB";
};

/* Keep cache clearing and preload writes mutually exclusive. The controls can
   be closed or moved between panes without interrupting the active operation. */
let cacheBusy = false;
function setCacheBusy(value) {
    cacheBusy = value;
    $(".tpmSetting#KanbanPreload, .tpmSetting#KanbanCacheClear, .tpmSetting#KanbanCacheClearAll").prop('disabled', value);
}

function preloadThemeAssets() {
    if (cacheBusy) { return; }
    if (typeof GTSpineKanban == "undefined" || !GTSpineKanban) {
        console.warn("ThemePack: " + tpmT("preloadNoModule"));
        return;
    };
    if (!nowTheme) { console.log("ThemePack: " + tpmT("preloadNoTheme")); return; };
    if (typeof themeAssetUrls != "function") { console.warn("ThemePack: " + tpmT("preloadNoInventory")); return; };

    syncCacheScope();
    let urls;
    try { urls = themeAssetUrls(nowTheme); }
    catch (e) { console.warn("ThemePack: " + tpmT("preloadInventoryFail"), e); return; };
    if (!urls.length) { console.log("ThemePack: " + tpmT("preloadNothing")); return; };

    let $btn = $(".tpmSetting#KanbanPreload");
    setCacheBusy(true);
    let $row = $(".tpmSetting#KanbanPreloadNote");
    let label = $btn.length ? $btn[0].value : null;
    let t0 = Date.now();
    let lastPaint = 0;
    if ($btn.length) { $btn[0].value = tpmT("preloadProgress", { n: 0, total: urls.length }); };

    return preloadUrls(urls, function (n, total) {
        const now = Date.now();
        if (n < total && now - lastPaint < 100) { return; }
        lastPaint = now;
        /* 按钮与菜单行都跟着进度更新，用户不开控制台也能看到在动 */
        let txt = tpmT("preloadProgress", { n: n, total: total });
        if ($btn.length) { $btn[0].value = txt; };
        if ($row.length) { $row[0].textContent = txt; };
    }, true).then(function (r) {
        let secs = ((Date.now() - t0) / 1000).toFixed(1);
        let fail = r.failedWarm ? tpmT("preloadFailPart", { n: r.failedWarm }) : "";
        let miss = r.missing ? tpmT("preloadMissPart", { n: r.missing }) : "";
        let skip = r.skipped ? tpmT("preloadSkipPart", { n: r.skipped }) : "";
        let summary = tpmT("preloadDone", { ok: r.done + r.warmed,
            total: r.total, read: r.done, warm: r.warmed, fail: fail, miss: miss, skip: skip, secs: secs });
        summary += "\n" + tpmT("preloadLocal", { stored: r.stored, hits: r.hits, unsaved: r.done - r.stored });
        if (r.modelStored != null) {
            summary += " " + tpmT("preloadModelCache", { stored: r.modelStored, total: r.modelCount });
        }
        console.log("ThemePack: " + summary);
        /* An opaque response is not proof of a committed IndexedDB record. */
        if (r.warmed) { console.log("ThemePack: " + tpmT("preloadWarmNote", { warm: r.warmed })); };
        if (r.failedWarm) { console.warn("ThemePack: " + tpmT("preloadWarmFail", { fail: r.failedWarm })); };
        if (r.errors.length) {
            console.log("ThemePack: " + tpmT("preloadErrors"));
            r.errors.slice(0, 6).forEach(function (e) { console.log("   " + e.why + "  " + e.url); });
        };
        /* 报告本地缓存的实际写入情况（模块侧统计） */
        if (typeof GTSpineKanban.cacheDiag == "function") {
            let d = GTSpineKanban.cacheDiag();
            console.log("ThemePack: " + tpmT("preloadCacheWrite", { stored: d.stored, tried: d.tried, putFailed: d.putFailed })
                + (d.off ? tpmT("preloadCacheOff", { reason: d.offReason }) : "")
                + (d.lastError ? tpmT("preloadCacheLastErr", { err: d.lastError }) : ""));
            if (!d.scope) { console.warn("ThemePack: " + tpmT("preloadNoScope")); };
        };
        if ($row.length) { $row[0].textContent = summary; }
        if (r.missing) { console.warn("ThemePack: " + tpmT("preloadMissing", { n: r.missing })); };
        if (r.skipped) { console.log("ThemePack: " + tpmT("preloadSkipped", { n: r.skipped })); };
        /* 把浏览器分配到的配额也报出来：进不了本地库与配额无关。 */
        fetchStorageEstimate().then(function (est) {
            console.log("ThemePack: " + tpmT("preloadStorageLine", { used: storageLine(est) }));
        });
        return r;
    }).catch(function (error) {
        if ($row.length) { $row[0].textContent = tpmT("preloadInventoryFail"); }
        console.warn("ThemePack: " + tpmT("preloadInventoryFail"), error);
    }).finally(function () {
        setCacheBusy(false);
        if ($btn.length) { $btn[0].value = label; }
        refreshCacheInfo(true);
    });
};

/* 报告本地缓存占用，并顺手申请一次持久化存储（浏览器可能拒绝，不影响功能）。 */
const cacheReadout = { pending: null, updated: 0, requested: false };
function refreshCacheInfo(force = false) {
    if (typeof GTSpineKanban == "undefined" || !GTSpineKanban) { return; };
    if (!force && (cacheReadout.pending || Date.now() - cacheReadout.updated < 5000)) {
        return cacheReadout.pending;
    }
    let $info = $(".tpmSetting#KanbanCacheInfo");
    if (!cacheReadout.requested && typeof GTSpineKanban.requestPersistentStorage == "function") {
        cacheReadout.requested = true;
        Promise.resolve(GTSpineKanban.requestPersistentStorage()).catch(() => {});
    };
    if (typeof GTSpineKanban.cacheStats != "function") { return; };
    const reading = Promise.all([GTSpineKanban.cacheStats(), fetchStorageEstimate()]).then(function ([s, est]) {
        if (cacheReadout.pending !== reading) { return; }
        let mb = (s.bytes / 1048576).toFixed(1);
        let themes = Object.keys(s.byTheme || {}).join(", ");
        if ($info.length) {
            $info[0].textContent = (s.entries
                ? tpmT("cacheEntries", { n: s.entries, size: mb, themes: themes })
                : tpmT("cacheEmpty")) + "\n" + tpmT("cacheStorage", { used: storageLine(est) }).trim();
        }
        cacheReadout.updated = Date.now();
    }).finally(function () {
        if (cacheReadout.pending === reading) { cacheReadout.pending = null; }
    });
    cacheReadout.pending = reading;
    return reading;
};

/* 清掉本地缓存。默认只清当前主题；清完下次加载会重新联网。 */
function clearAssetCache(allThemes) {
    if (cacheBusy) { return; }
    if (typeof GTSpineKanban == "undefined" || typeof GTSpineKanban.clearCache != "function") { return; };
    let uid = null;
    if (!allThemes && nowTheme && nowTheme.INF && nowTheme.INF.UID) { uid = String(nowTheme.INF.UID); };
    setCacheBusy(true);
    GTModel3DAssets.invalidate();
    GTThemeMedia.releaseDetached(true);
    return GTSpineKanban.clearCache(uid).then(function (n) {
        const message = tpmT("cacheCleared", { n: n,
            which: uid ? tpmT("cacheClearedTheme", { uid: uid }) : tpmT("cacheClearedAll") });
        console.log("ThemePack: " + message);
        $(".tpmSetting#KanbanPreloadNote").text(message);
        refreshCacheInfo(true);
    }).finally(() => setCacheBusy(false));
};
/* Reuse readable, preloaded media in the actual page. No global fetch hooks.
   Read only requested URLs and share one Blob URL among matching elements. */
const GTThemeMedia = (function () {
    const pending = new Map(), bindings = new WeakMap(), live = new Map();
    const types = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif',
        webp: 'image/webp', avif: 'image/avif', mp3: 'audio/mpeg', ogg: 'audio/ogg', wav: 'audio/wav', m4a: 'audio/mp4' };
    let draining = false;

    function releaseDetached(clear = false) {
        for (const [key, item] of live) {
            for (const node of item.nodes) {
                if (clear || !node.isConnected || bindings.get(node)?.key !== key) { item.nodes.delete(node); }
            }
            if (!item.nodes.size) {
                URL.revokeObjectURL(item.src);
                live.delete(key);
            }
        }
    }

    function applySource(task, item) {
        const { node, url, apply } = task;
        task.ready = true;
        if (item) {
            item.nodes.add(node);
            if (node.tagName === 'IMG' || node.tagName === 'AUDIO') {
                task.onError = () => {
                    if (bindings.get(node) !== task || node.getAttribute('src') !== item.src) { return; }
                    bindings.delete(node);
                    apply(url);
                    releaseDetached();
                };
                node.addEventListener('error', task.onError, { once: true });
            }
        }
        apply(item ? item.src : url);
    }

    function deliver(job, data) {
        if (job.epoch !== GTAssetCache.generation || job.scope !== GTAssetCache.scope()) { data = null; }
        for (const task of job.tasks) {
            const { node } = task;
            if (bindings.get(node) !== task || !node.isConnected) { continue; }
            let item = live.get(task.key);
            if (!item && data?.byteLength) {
                try {
                    const ext = job.url.split(/[?#]/, 1)[0].split('.').pop().toLowerCase();
                    const type = types[ext] || '';
                    item = { src: URL.createObjectURL(new Blob([data], { type })), nodes: new Set() };
                    live.set(task.key, item);
                } catch (e) { /* Fall through to the remote URL. */ }
            }
            applySource(task, item);
        }
    }

    async function drain() {
        try {
            const limit = useMobileLayout ? 2 : 4;
            while (pending.size) {
                const batch = [];
                for (const job of pending.values()) {
                    batch.push(job);
                    if (batch.length === GTAssetCache.pageSize) { break; }
                }
                const found = await GTAssetCache.storedUrls(batch[0].scope, batch.map(job => job.url));
                const hits = [];
                for (const job of batch) {
                    if (found?.has(job.url)) { hits.push(job); continue; }
                    pending.delete(job.key);
                    deliver(job, null);
                }
                for (let i = 0; i < hits.length; i += limit) {
                    await Promise.all(hits.slice(i, i + limit).map(async job => {
                        const data = await GTAssetCache.cachedBytes(job.scope + job.url);
                        pending.delete(job.key);
                        deliver(job, data);
                    }));
                }
                if (pending.size) { await GTAssetCache.yieldToPage(); }
            }
        } finally {
            draining = false;
            releaseDetached();
        }
    }

    // A later card change or voice cue supersedes this element's outstanding read.
    function bind(node, url, apply) {
        if (!node) { return false; }
        const previous = bindings.get(node);
        if (previous?.onError) { node.removeEventListener('error', previous.onError); }
        bindings.delete(node);
        if (!url || /^(data|blob):/i.test(url) || typeof URL === 'undefined' || !URL.createObjectURL) { return false; }
        try { if (typeof indexedDB === 'undefined' || !indexedDB) { return false; } }
        catch (e) { return false; }
        const scope = GTAssetCache.scope(), epoch = GTAssetCache.generation;
        const key = epoch + '|' + scope + url;
        const task = { key, url, node, apply, ready: false };
        bindings.set(node, task);
        const cached = live.get(key);
        if (cached) {
            applySource(task, cached);
            return true;
        }
        if (!pending.has(key)) { pending.set(key, { key, scope, epoch, url, tasks: [] }); }
        pending.get(key).tasks.push(task);
        if (!draining) {
            draining = true;
            Promise.resolve().then(drain);
        }
        return true;
    }

    function image(target, url) {
        const node = target[0];
        const apply = src => target.attr('src', src);
        if (!bind(node, url, apply)) { apply(url); }
    }

    function background(node, url) {
        // A cleared battle panel also cancels any outstanding read for its old opponent.
        const apply = src => { node.style.backgroundImage = src ? 'url(' + JSON.stringify(src) + ')' : ''; };
        if (!bind(node, url, apply)) { apply(url); }
    }

    function iconStyle(node, style) {
        if (!style || !node?.style) { return style; }
        const match = /background-image\s*:\s*url\(\s*(['"]?)(.*?)\1\s*\)/i.exec(style);
        if (!match) { return style; }
        const url = match[2];
        // jQuery writes the returned style after this callback. Defer the URL assignment.
        if (!bind(node, url, src => {
            Promise.resolve().then(() => {
                if (node.style.backgroundImage === 'none') { node.style.backgroundImage = 'url(' + JSON.stringify(src) + ')'; }
            });
        })) { return style; }
        return style.replace(match[0], 'background-image:none');
    }

    function play(node, url) {
        const apply = src => {
            node.src = src;
            node.play().catch(function () {});
        };
        if (!bind(node, url, apply)) { apply(url); }
    }

    return { image, background, iconStyle, play, releaseDetached, loading(node) { return bindings.get(node)?.ready === false; } };
})();

/* drag component: shared by every kanban kind; judge by hold >= 0.2s or move > 2px */
const KANBAN_DRAG_HOLD_MS = 200;
function dragfunc(obj, hooks) {
    hooks = hooks || {};
    if (!obj) { return; };
    let rt = IMGPos.X, bo = IMGPos.Y, ww, wh, start = null;

    obj.onmousedown = function (event) {
        event = event || window.event;
        if (typeof hooks.onHit == "function" && !hooks.onHit(event.clientX, event.clientY)) { return; };
        obj.setCapture && obj.setCapture();
        /* re-arm the once-per-drag hook for THIS press */
        let once = hooks.onDragStart;
        let ol = event.clientX - obj.offsetLeft,
            ot = event.clientY - obj.offsetTop,
            cw = obj.clientWidth,
            ch = obj.clientHeight,
            downX = event.clientX,
            downY = event.clientY,
            moved = false;
        ww = $(window).width();
        wh = $(window).height();
        start = { t: Date.now(), rt: rt, bo: bo, cx: event.clientX, cy: event.clientY };

        document.onmousemove = function (event) {
            event = event || window.event;
            if (Math.abs(event.clientX - downX) > 2 || Math.abs(event.clientY - downY) > 2) {
                moved = true;
            };
            rt = ww + ol - event.clientX - cw;
            bo = wh + ot - event.clientY - ch;
            if (ol - event.clientX > 0) { rt = ww - cw; };
            if (ot - event.clientY > 0) { bo = wh - ch; };
            if (rt < 200 - cw && rt < 0) { rt = 200 - cw; };
            if (bo < 200 - ch && bo < 0) { bo = 200 - ch; };
            obj.style.right = rt + "px";
            obj.style.bottom = bo + "px";
            if (moved && once) { let f = once; once = null; f(); };
        };

        document.onmouseup = function () {
            document.onmousemove = null; document.onmouseup = null;
            obj.releaseCapture && obj.releaseCapture();
            let held = Date.now() - start.t;
            if (moved || held >= KANBAN_DRAG_HOLD_MS) {
                if (typeof hooks.onDragEnd == "function") { hooks.onDragEnd(rt, bo); };
            }
            else {
                /* 位置未变化 => 视为点击。把按下点交给宿主：
                   宿主可能要靠它判断「点中的是不是角色」（见 hitTest）。 */
                if (typeof hooks.onClick == "function") { hooks.onClick(start.cx, start.cy); };
            };
            start = null;
        };
        return false;
    };

    // Follow the finger from its grab point. A tap still reaches the normal click path.
    let touchStart = null;
    obj.addEventListener('touchstart', function (event) {
        if (event.touches.length !== 1) { return; }
        const touch = event.touches[0];
        if (hooks.onHit && !hooks.onHit(touch.clientX, touch.clientY)) { return; }
        const box = obj.getBoundingClientRect();
        const width = document.documentElement.clientWidth, height = document.documentElement.clientHeight;
        touchStart = {
            x: touch.clientX, y: touch.clientY, right: width - box.right, bottom: height - box.bottom,
            maxX: width - box.width, maxY: height - box.height, moved: false
        };
    }, { passive: true });
    obj.addEventListener('touchmove', function (event) {
        if (!touchStart || event.touches.length !== 1) { return; }
        const dx = event.touches[0].clientX - touchStart.x, dy = event.touches[0].clientY - touchStart.y;
        if (!touchStart.moved && Math.max(Math.abs(dx), Math.abs(dy)) < 4) { return; }
        if (event.cancelable) { event.preventDefault(); }
        if (!touchStart.moved) { touchStart.moved = true; hooks.onDragStart?.(); }
        rt = Math.max(0, Math.min(touchStart.maxX, touchStart.right - dx));
        bo = Math.max(0, Math.min(touchStart.maxY, touchStart.bottom - dy));
        obj.style.right = rt + "px";
        obj.style.bottom = bo + "px";
    }, { passive: false });
    function finishTouch() {
        if (touchStart?.moved) { hooks.onDragEnd?.(rt, bo); }
        touchStart = null;
    }
    obj.addEventListener('touchend', finishTouch, { passive: true });
    obj.addEventListener('touchcancel', finishTouch, { passive: true });
};

function spineLibReady() {
    return typeof spine != "undefined" && !!spine && !!spine.webgl;
};
/* 看板模块是否就绪（@require 失败时为 undefined，此时不启用 Spine 看板娘） */
function spineModuleReady() {
    return typeof GTSpineKanban != "undefined" && !!GTSpineKanban && typeof GTSpineKanban.attach == "function";
};
/* Embedded 3D kanban. Keep the viewer pinned here; theme packs supply data only. */
const GTModel3DKanban = (function () {
    const viewerModuleUrl = 'https://cdn.jsdelivr.net/gh/HazukiKaguya/3D_Model_Web_Viewer_and_Kanban@a6026563640b54c1b5ccd9cea84a7db8af784f01/dist/3d-viewer.min.js';

    function attach({ container, theme, character, onError, onTap, prepareAssets, dragContainer = true }) {
        const conf = theme && theme.conf || {};
        const fallback = conf.fallback || {};
        let current = null;
        let destroyed = false;

        function idle(state) {
            if (!play('idle')) { state.viewer.playAction(state.defaultAction); }
        }

        // The viewer loops each clip. Event reactions should play for one cycle.
        function returnAfterClip(state, name) {
            const duration = state.durations.get(name);
            if (!(duration > 0 && Number.isFinite(duration))) { return; }
            state.returnTimer = setTimeout(function () {
                if (current === state && state.currentAction === name) { idle(state); }
            }, duration * 1000);
        }

        function play(event) {
            const state = current;
            if (!state) { return null; }
            if (!state.ready) {
                state.pendingEvent = event;
                return null;
            }
            const candidates = state.actions[event];
            if (candidates == null) { return null; }
            const name = state.viewer.playAction(candidates);
            if (name && event !== 'idle' && event !== 'press') { returnAfterClip(state, name); }
            return name;
        }

        function bindInteractions(state) {
            const stage = state.stage;
            stage.addEventListener('ba3d:action', function (e) {
                clearTimeout(state.returnTimer);
                state.returnTimer = null;
                state.held = false;
                state.currentAction = e.detail.name;
            });
            stage.addEventListener('ba3d:click', function (e) {
                if (current !== state || !state.ready || e.detail.button !== 0) { return; }
                play('tap');
                if (onTap) { onTap(); }
            });
            stage.addEventListener('ba3d:press', function (e) {
                if (current !== state || !state.ready || e.detail.button !== 0) { return; }
                state.beforePress = state.currentAction;
                state.resumeOnce = state.returnTimer != null;
                state.held = !!play('press');
            });
            stage.addEventListener('ba3d:pointerup', function (e) {
                if (current !== state || !state.held || e.detail.button !== 0 || !e.detail.pressed) { return; }
                state.held = false;
                const name = state.viewer.playAction(state.beforePress || undefined);
                if (name && state.resumeOnce) { returnAfterClip(state, name); }
            });
        }

        function dispose(state) {
            try {
                if (state.viewer) { state.viewer.dispose(); }
            } finally {
                if (state.assets) { state.assets.dispose(); }
                state.viewer = state.assets = null;
            }
        }

        function retire() {
            const state = current;
            current = null;
            if (!state) { return; }
            clearTimeout(state.returnTimer);
            if (state.stage) { state.stage.remove(); }
            // The upstream load() cannot be cancelled and continues to allocate GPU resources.
            // Its dispose() is one-shot, so dispose a loading viewer in mount()'s finally.
            if (!state.loading) { dispose(state); }
        }

        async function mount(state) {
            try {
                const configUrl = state.configUrl;
                if (typeof configUrl !== 'string') { throw new Error('Model3DKanban: missing configUrl'); }
                const url = new URL(configUrl);
                if (url.protocol !== 'https:') { throw new Error('Model3DKanban: configUrl requires HTTPS'); }
                const { createViewer } = await import(viewerModuleUrl);
                if (current !== state) { return; }
                if (prepareAssets) {
                    state.assets = await prepareAssets(url.href, () => current === state);
                    if (current !== state) { return; }
                }
                const stage = container.ownerDocument.createElement('div');
                state.stage = stage;
                stage.style.cssText = 'position:relative;width:100%;height:100%;touch-action:none';
                container.appendChild(stage);
                bindInteractions(state);
                const previousHook = window.play3dmodelaction;
                try {
                    const source = state.assets ? state.assets.options : { configUrl: url.href };
                    state.viewer = createViewer(stage, { ...source, dragContainer, backgroundTransparent: true });
                } finally {
                    // createViewer installs a global convenience hook. Keep any host-owned hook.
                    if (previousHook !== undefined) { window.play3dmodelaction = previousHook; }
                }
                await state.viewer.load();
                if (current !== state) { return; }
                state.defaultAction = state.currentAction || state.viewer.getDefaultAction();
                state.durations = new Map(state.viewer.getAnimations().map(clip => [clip.name, clip.duration]));
                state.ready = true;
                play('idle');
                if (state.pendingEvent && state.pendingEvent !== 'idle') { play(state.pendingEvent); }
            } catch (error) {
                if (current !== state) { return; }
                retire();
                if (!state.ready && fallback.configUrl && state.configUrl !== fallback.configUrl) {
                    // Use only clips mapped for the fallback model. Keep the latest game event.
                    console.warn('Model3DKanban: using fallback for', state.card, error);
                    startModel(state.card, fallback.configUrl, actionsFor(fallback), state.pendingEvent);
                } else if (onError) {
                    onError(error);
                }
            } finally {
                state.loading = false;
                if (current !== state) { dispose(state); }
            }
        }

        function actionsFor(entry) {
            return Object.assign(Object.create(null), theme && theme.actions,
                entry.configUrl ? null : fallback.actions, entry.actions);
        }

        function startModel(card, configUrl, actions, pendingEvent) {
            const state = { card, configUrl, actions, pendingEvent, loading: true, ready: false };
            current = state;
            // Report invalid configuration asynchronously too; attach() always returns first.
            Promise.resolve().then(function () { if (current === state) { return mount(state); } });
        }

        function switchCharacter(card) {
            if (destroyed) { return; }
            const entry = Object.prototype.hasOwnProperty.call(conf, card) && conf[card] || {};
            const configUrl = entry.configUrl || fallback.configUrl;
            const actions = actionsFor(entry);
            if (current && current.configUrl === configUrl) {
                current.actions = actions;
                if (current.card !== card) {
                    current.card = card;
                    current.held = false;
                    current.pendingEvent = null;
                    if (current.ready) { idle(current); }
                }
                return;
            }
            retire();
            startModel(card, configUrl, actions);
        }

        switchCharacter(character);
        return {
            switchCharacter, play,
            destroy: function () { destroyed = true; retire(); }
        };
    }

    return { attach };
})();
/* End embedded 3D kanban */
/* 由 insKanbanHTML() 在图/骨模式之间选择后绑定，供战斗与换人等钩子调用。 */
let spineKanban = null;
let model3dKanban = null;
let kanbanGeneration = 0, kanbanIdleTimer;

/* 看板娘 DOM，以及"当前这块看板娘"的资源/动画配置。
   KanbanAssest / CharStatus 在两套看板娘里含义不同：
     - Spine 模式：主题的 SpineKanban.assest / conf[角色]，但引擎真正用的是模块自己那份，
                   这里的副本只供点击/胜负动作取 anim 常量与图片模式拼 URL。
     - 图片模式：主题的 ImageKanban.asset / idle。
   Spine 引擎的其余运行时状态（pagetype / loading / 动画缓存 …）
   现在完全归 gt-spine-kanban 模块所有，通过 spineKanban 实例的方法读写，
   这里不再保留副本（保留只会是永不生效的假状态）。 */
let KanbanSel, KanbanBG, KanbanCommon, KanbanSkill, KanbanCharUri, KanbanAssest, CharStatus;
let spinePagetype = 0;




/*
  核心组件
  Core COMP
*/

/* 自定义主题组件 Custom COMP */
function cloneJSON(v) {
    return JSON.parse(JSON.stringify(v));
};

/* JSON 文本校验 JSON String Check */
function isJSON(str) {
    if (typeof str != "string") { return false; };
    try {
        let obj = JSON.parse(str);
        return (typeof obj == "object" && obj) ? true : false;
    } catch (e) {
        return false;
    };
};

/* 主题包版本比较 ThemePack Version Compare，返回 1 / 0 / -1 */
function compareThemeVer(a, b) {
    let av = (a && a.INF && a.INF.Ver) || [0, 0, 0],
        bv = (b && b.INF && b.INF.Ver) || [0, 0, 0];
    for (let i = 0; i < 3; i++) {
        let x = parseInt(av[i]) || 0, y = parseInt(bv[i]) || 0;
        if (x > y) { return 1; };
        if (x < y) { return -1; };
    };
    let ab = parseInt(a && a.INF && a.INF.Build) || 0,
        bb = parseInt(b && b.INF && b.INF.Build) || 0;
    if (ab > bb) { return 1; };
    if (ab < bb) { return -1; };
    return 0;
};

/* 主题包存储键 ThemePack Storage Key */
function themeKey(uid) {
    return "GTP_β3_" + uid;
};
function themeRegistryKey() {
    return "GTP_β3_" + User + "_Registry";
};
function isBuiltInTheme(uid) {
    return Object.prototype.hasOwnProperty.call(BuiltInThemes, uid);
};

/* 是否为 4.x 架构的主题包数据 Is 4.x Schema */
function isThemePack(theme) {
    return !!(theme && typeof theme === "object" && theme.INF &&
        typeof theme.INF.UID === "string" && theme.INF.UID.length > 0 &&
        theme.INF.COMP && typeof theme.INF.COMP === "object");
};

/* 主题包规范化 ThemePack Normalize：补齐缺失字段，保证组件不缺席 */
function normTheme(theme) {
    let t = cloneJSON(theme), src = theme;
    t.INF = t.INF || {};
    t.INF.UID = String(t.INF.UID);
    t.INF.Name = t.INF.Name || {};
    ["sc", "tc", "ja", "en"].forEach(function (l) {
        if (!t.INF.Name[l]) {
            t.INF.Name[l] = t.INF.Name.sc || t.INF.UID;
        };
    });
    t.INF.Ver = (t.INF.Ver && t.INF.Ver.length == 3) ? t.INF.Ver : [0, 0, 0];
    t.INF.Build = parseInt(t.INF.Build) || 0;
    t.INF.COMP = t.INF.COMP || {};
    [
        "CharTachie", "MobsTachie", "ImageKanban", "SpineKanban", "Model3DKanban", "CharSounds",
        "EquipIcons", "ItemIcons", "DessertIcons",
        "EquipThemeName", "ItemThemeName", "DessertThemeName",
        "CharThemeName", "MobsThemeName", "Style"
    ].forEach(function (k) {
        t.INF.COMP[k] = !!t.INF.COMP[k];
    });

    /* Style 底层样式：3.x 的 backsize / wqbacksize / old 迁移到 4.x Style */
    t.Style = t.Style || {};
    if (!t.Style.dfbacksize) {
        t.Style.dfbacksize = src.backsize || testmain001.Style.dfbacksize;
    };
    if (!t.Style.eqbacksize) {
        t.Style.eqbacksize = src.wqbacksize || src.backsize || testmain001.Style.eqbacksize;
    };
    if (typeof t.Style.old !== "string") {
        t.Style.old = (t.Style.old === undefined || t.Style.old === null)
            ? (src.old === undefined ? "" : String(src.old))
            : String(t.Style.old);
    };
    t.Style.day = t.Style.day || { bgcr: "", textcr: "" };
    t.Style.night = t.Style.night || {};
    ["bgcr", "textcr", "panelcr", "bordercr", "linkcr"].forEach(function (k) {
        if (t.Style.night[k] === undefined && testmain001.Style.night[k] !== undefined) {
            t.Style.night[k] = testmain001.Style.night[k];
        };
    });

    /* Style 组件开启时，主题名称组件才会被使用，其余组件按数据存在与否判断 */
    if (t.INF.COMP.EquipIcons) {
        t.EquipIcons = t.EquipIcons || {};
        t.EquipIcons.common = t.EquipIcons.common || "";
        t.EquipIcons.ext = t.EquipIcons.ext || src.ext || ".gif";
        t.EquipIcons.style = t.EquipIcons.style || {
            one: false,
            mix: "background-blend-mode:normal;background-color:",
            t1: "#C0C0C0;", t2: "#03B7CD;", t3: "#38B03F;", t4: "#F1A325;", t5: "#EA644A;"
        };
        t.EquipIcons.defuri = t.EquipIcons.defuri || {};
        t.EquipIcons.olduri = t.EquipIcons.olduri || {};
        Object.keys(testmain001.EquipIcons.defuri).forEach(function (k) {
            if (!t.EquipIcons.defuri[k]) { t.EquipIcons.defuri[k] = testmain001.EquipIcons.defuri[k]; };
        });
    };
    if (t.INF.COMP.ItemIcons) {
        t.ItemIcons = t.ItemIcons || {};
        t.ItemIcons.common = t.ItemIcons.common || "";
        t.ItemIcons.ext = t.ItemIcons.ext || src.ext || ".gif";
        t.ItemIcons.uri = t.ItemIcons.uri || {};
        Object.keys(testmain001.ItemIcons.uri).forEach(function (k) {
            if (!t.ItemIcons.uri[k]) { t.ItemIcons.uri[k] = testmain001.ItemIcons.uri[k]; };
        });
    };
    if (t.INF.COMP.DessertIcons) {
        t.DessertIcons = t.DessertIcons || {};
        t.DessertIcons.common = t.DessertIcons.common || "";
        t.DessertIcons.ext = t.DessertIcons.ext || src.ext || ".gif";
        t.DessertIcons.style = t.DessertIcons.style || {
            one: true,
            mix: "background-blend-mode:normal;background-color:",
            t3: "#38B03F;", t4: "#F1A325;", t5: "#EA644A;"
        };
        t.DessertIcons.uri = t.DessertIcons.uri || {};
        Object.keys(testmain001.DessertIcons.uri).forEach(function (k) {
            if (!t.DessertIcons.uri[k]) { t.DessertIcons.uri[k] = testmain001.DessertIcons.uri[k]; };
        });
    };

    /* 主题名称组件：补齐各语言分支 */
    [["EquipThemeName", testmain001.EquipThemeName],
    ["ItemThemeName", testmain001.ItemThemeName],
    ["DessertThemeName", testmain001.DessertThemeName]].forEach(function (p) {
        let key = p[0];
        if (!t.INF.COMP[key]) { return; };
        t[key] = t[key] || {};
        if (t[key].intl === undefined) { t[key].intl = true; };
        if (t[key].intl) {
            ["sc", "tc", "ja", "en"].forEach(function (l) {
                if (!t[key][l]) { t[key][l] = cloneJSON(t[key].sc || p[1].sc); };
            });
            if (key == "DessertThemeName") {
                ["sc", "tc", "ja", "en"].forEach(function (l) {
                    let d = t[key][l];
                    d.lv = d.lv || {};
                    d.name = d.name || {};
                    Object.keys(p[1][l].lv).forEach(function (k) {
                        if (!d.lv[k]) { d.lv[k] = p[1][l].lv[k]; };
                    });
                    Object.keys(p[1][l].name).forEach(function (k) {
                        if (!d.name[k]) { d.name[k] = p[1][l].name[k]; };
                    });
                });
            }
            else {
                ["sc", "tc", "ja", "en"].forEach(function (l) {
                    Object.keys(p[1][l]).forEach(function (k) {
                        if (!t[key][l][k]) { t[key][l][k] = p[1][l][k]; };
                    });
                });
            };
        }
        else {
            t[key].sl = t[key].sl || cloneJSON(t[key].sc || p[1].sc);
        };
    });

    if (t.INF.COMP.CharThemeName) {
        t.CharName = t.CharName || {};
        if (t.CharName.intl === undefined) { t.CharName.intl = true; };
        if (t.CharName.intl) {
            ["sc", "tc", "ja", "en"].forEach(function (l) {
                if (!t.CharName[l]) { t.CharName[l] = cloneJSON(t.CharName.sc || testmain001.CharName.sc); };
            });
        }
        else {
            t.CharName.sl = t.CharName.sl || cloneJSON(t.CharName.sc || testmain001.CharName.sc);
        };
    };

    if (t.INF.COMP.CharTachie) {
        t.CharTachie = t.CharTachie || {};
        t.CharTachie.common = t.CharTachie.common || "";
        t.CharTachie.ext = t.CharTachie.ext || ".png";
        ["uri", "HeadFG", "LeftFG", "CG", "LeftPKFG", "RightPKFG"].forEach(function (k) {
            t.CharTachie[k] = t.CharTachie[k] || {};
        });
    };
    if (t.INF.COMP.MobsTachie) {
        t.MobsTachie = t.MobsTachie || {};
        t.MobsTachie.common = t.MobsTachie.common || "";
        t.MobsTachie.ext = t.MobsTachie.ext || ".png";
        t.MobsTachie.uri = t.MobsTachie.uri || {};
    };
    if (t.INF.COMP.CharSounds) {
        t.CharSounds = t.CharSounds || {};
        t.CharSounds.common = t.CharSounds.common || "";
        t.CharSounds.ext = t.CharSounds.ext || ".mp3";
        t.CharSounds.uri = t.CharSounds.uri || {};
        t.CharSounds.conf = t.CharSounds.conf || {};
    };
    if (t.INF.COMP.ImageKanban) {
        t.ImageKanban = t.ImageKanban || {};
        t.ImageKanban.bg = t.ImageKanban.bg || t.Style.kanbanbg || testmain001.ImageKanban.bg;
        t.ImageKanban.asset = t.ImageKanban.asset || { common: "", ext: ".png" };
        t.ImageKanban.uri = t.ImageKanban.uri || {};
        t.ImageKanban.idle = t.ImageKanban.idle || {};
        t.ImageKanban.win = t.ImageKanban.win || {};
        t.ImageKanban.lose = t.ImageKanban.lose || {};
    };
    if (t.INF.COMP.SpineKanban) {
        t.SpineKanban = t.SpineKanban || {};
        t.SpineKanban.bg = t.SpineKanban.bg || {
            url: t.Style.kanbanbg || testmain001.SpineKanban.bg.url,
            config: {
                alpha: true,
                backgroundColor: "#000000"
			}
        };
        t.SpineKanban.assest = t.SpineKanban.assest || cloneJSON(testmain001.SpineKanban.assest);
        t.SpineKanban.conf = t.SpineKanban.conf || {};
        t.SpineKanban.conf.fallback = t.SpineKanban.conf.fallback || cloneJSON(testmain001.SpineKanban.conf.fallback);
    };
    return t;
};

/* 自定义主题组件 Custom COMP：校验 / 规范化 / 安装 / 卸载 */
function usTheme(UserJSON, action) {
    let tempTheme;
    if (typeof UserJSON === "string") {
        if (!isJSON(UserJSON)) {
            alert(err.code + 'init-008' + err.info + err.M.UOT);
            return false;
        };
        tempTheme = JSON.parse(UserJSON);
    }
    else if (UserJSON && typeof UserJSON === "object") {
        tempTheme = cloneJSON(UserJSON);
    }
    else {
        alert(err.code + 'init-003' + err.info + err.M.UNU);
        return false;
    };
    if (!isThemePack(tempTheme)) {
        alert(err.code + 'init-005' + err.info + err.M.UOT);
        return false;
    };
    if (tempTheme.INF.UID == testmain001.INF.UID) {
        tempTheme.INF.UID = "Custom_" + testmain001.INF.UID;
    };
    if (isBuiltInTheme(tempTheme.INF.UID)) {
        alert(err.code + 'init-006' + err.info + err.M.UBN);
        return false;
    };
    let theme = normTheme(tempTheme);
    if (action == false) {
        return theme;
    };
    installTheme(theme);
    return theme;
};

/* 安装主题包 Install ThemePack
   内置主题包只落盘数据，不进入「自定义主题」注册表 */
function installTheme(theme) {
    let t = normTheme(theme);
    localStorage.setItem(themeKey(t.INF.UID), JSON.stringify(t));
    if (!isBuiltInTheme(t.INF.UID)) {
        let reg = customThemes();
        if (reg.indexOf(t.INF.UID) == -1) { reg.push(t.INF.UID); };
        localStorage.setItem(themeRegistryKey(), JSON.stringify(reg));
    };
    return t;
};

/* 卸载主题包 Uninstall ThemePack */
function uninstallTheme(uid) {
    if (isBuiltInTheme(uid)) { return false; };
    localStorage.removeItem(themeKey(uid));
    let reg = customThemes().filter(function (i) { return i != uid; });
    localStorage.setItem(themeRegistryKey(), JSON.stringify(reg));
    return true;
};

/* 取 CSS 声明的值 Extract Declaration Value
   4.x 主题包的 Style.dfbacksize / eqbacksize 存的是整条声明（如
   "background-size:100% 100%;"），部分主题也可能只存裸值（如 "80% 80%"）。
   本函数两种写法都能接受，统一返回值部分，避免生成
   "background-size:background-size:100% 100%;" 这种被浏览器整条丢弃的非法声明。
   必须定义在 GTPCssCommon 模板串求值之前。 */
function cssDeclValue(decl, fallback) {
    if (typeof decl != "string" || decl.trim() === "") { return fallback || "100% 100%"; };
    let v = decl.trim();
    let m = /^[a-zA-Z-]+\s*:\s*([\s\S]*?)\s*;?\s*$/.exec(v);
    if (m) { v = m[1].trim(); };
    return v === "" ? (fallback || "100% 100%") : v;
};

/* 已安装的自定义主题列表 Installed Custom Themes */
function customThemes() {
    /* 注册表键固定为 GTP_β3_<User>_Registry，主题键为 GTP_β3_<UID>；
       注册表键含双下划线，故按前缀 + 后缀判定，避免误收注册表自身。 */
    let regKey = themeRegistryKey();
    let reg = localStorage.getItem(regKey), list;
    if (reg) {
        try { list = JSON.parse(reg); } catch (e) { list = null; };
    };
    if (!Array.isArray(list)) {
        /* 首次运行：从 localStorage 中扫描 GTP_β3_<uid> 形式的主题包 */
        list = [];
        for (let i = 0; i < localStorage.length; i++) {
            let k = localStorage.key(i);
            if (!k || k.indexOf("GTP_β3_") !== 0 || k == regKey) { continue; };
            let uid = k.slice(8);
            if (!uid || isBuiltInTheme(uid)) { continue; };
            try {
                let t = JSON.parse(localStorage.getItem(k));
                if (isThemePack(t)) { list.push(t.INF.UID); };
            } catch (e) { /* 忽略损坏数据 */ };
        };
        localStorage.setItem(regKey, JSON.stringify(list));
    }
    else {
        /* 清理历史注册表中混入的内置主题包 */
        let cleaned = list.filter(function (uid) { return !isBuiltInTheme(uid); });
        if (cleaned.length != list.length) {
            localStorage.setItem(regKey, JSON.stringify(cleaned));
        };
        list = cleaned;
    };
    return list.filter(function (uid) {
        return !isBuiltInTheme(uid) && localStorage.getItem(themeKey(uid)) != null;
    });
};

/* 主题包显示名 ThemePack Display Name */
function themePackName(theme) {
    let n = theme.INF.Name || {};
    return n[LAConf] || n.sc || theme.INF.UID;
};
function themePackNameByUID(uid) {
    let t = readTheme(uid);
    return t ? themePackName(t) : uid;
};

/* Theme names and plugin labels come from external files. */
function settingsText(value) {
    return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;")
        .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function installedThemeLabels() {
    return customThemes().map(uid => ({
        uid, name: settingsText(themePackNameByUID(uid))
    }));
}

function themeSelectOptions(custom = installedThemeLabels()) {
    function choice({ uid, name }) {
        const current = uid === MGRConf.ThemePack;
        return `<button type="button" class="gtp-row gtp-themeChoice" aria-pressed="${current}" value="${settingsText(uid)}">
            <span class="gtp-copy">${name}</span>
        </button>`;
    }
    const builtIns = Object.keys(BuiltInThemes).map(uid => choice({ uid, name: settingsText(themePackNameByUID(uid)) }));
    const added = custom.length ? custom.map(choice).join('') : `<div class="gtp-row gtp-meta">${SelLang.menu.NoCustom}</div>`;
    return `<h3>${SelLang.menu.StandardThemes}</h3><div class="gtp-list">${builtIns.join('')}</div>
        <h3>${SelLang.menu.MoreThemes}</h3><div class="gtp-list">${added}</div>`;
}

function themeUninstallOptions(custom = installedThemeLabels()) {
    if (!custom.length) { return `<div class="gtp-row gtp-meta">${SelLang.menu.NoCustom}</div>`; }
    return custom.map(({ uid, name }) => `<button type="button" class="gtp-row gtp-removeTheme" value="${settingsText(uid)}">
        <span class="gtp-copy">${name}${uid === MGRConf.ThemePack ? settingsText(SelLang.msg.now) : ''}</span>
        <i class="gtp-value" aria-hidden="true">−</i></button>`).join('');
}

let themeOptionsReady = false;
function refreshThemeUI() {
    const custom = installedThemeLabels();
    $("#gtp-themeChoices").html(themeSelectOptions(custom));
    $("#gtp-removeChoices").html(themeUninstallOptions(custom));
    const uninstall = $(".tpmSetting#UsrUninstall")[0];
    if (uninstall) { uninstall.hidden = !custom.length; }
    themeOptionsReady = true;
}

/* 自定义主题组件可用性检查 Custom ThemePack Component Check */
function checkThemeComp(theme) {
    let missing = [], comp = theme.INF.COMP;
    if (!comp.CharTachie && !comp.ImageKanban && !comp.SpineKanban && !comp.Model3DKanban) { missing.push(SelLang.msg.nofgimg); };
    if (!comp.SpineKanban && !comp.Model3DKanban) { missing.push(SelLang.msg.nospine); };
    if (!comp.CharSounds) { missing.push(SelLang.msg.novoice); };
    return missing;
};

/* 主题包安装入口 ThemePack Install：解析 .guthemepack / JSON 文件 */
function themePackInstall(fileString) {
    if (fileString.indexOf("�") > -1) {
        alert(SelLang.errors.M.DECF);
        return false;
    };
    let theme = usTheme(fileString, true);
    if (!theme) { return false; };
    let missing = checkThemeComp(theme);
    if (missing.length > 0) { alert(missing.join("\n")); };
    const activate = confirm(SelLang.menu.UsrInstall + "\n" + themePackName(theme) + "\n\n" + SelLang.menu.Theme + " ?");
    if (activate || MGRConf.ThemePack === theme.INF.UID) {
        selectSettingsTheme(theme);
    } else {
        refreshThemeUI();
    }
    return true;
};

/* 读取主题包 Read ThemePack：内置优先，其次本地存储 */
function readTheme(uid) {
    if (isBuiltInTheme(uid)) { return BuiltInThemes[uid]; };
    let raw = localStorage.getItem(themeKey(uid));
    if (!raw) { return null; };
    try {
        let t = JSON.parse(raw);
        return isThemePack(t) ? t : null;
    } catch (e) {
        return null;
    };
};

/* 主题包解析 Resolve ThemePack：取版本较新者，必要时回写本地存储 */
function resolveThemePack(uid, install) {
    let theme = readTheme(uid), base = isBuiltInTheme(uid) ? BuiltInThemes[uid] : null;
    if (theme && base && compareThemeVer(base, theme) > 0) {
        /* 内置主题包版本更新：以内置数据为准 */
        theme = install ? installTheme(base) : cloneJSON(base);
    }
    else if (theme) {
        theme = normTheme(theme);
        if (base && install) { localStorage.setItem(themeKey(uid), JSON.stringify(theme)); };
    }
    else if (base) {
        theme = install ? installTheme(base) : normTheme(cloneJSON(base));
    };
    if (!theme) {
        /* 主题包缺失：回退到测试主题包 */
        theme = install ? installTheme(testmain001) : normTheme(cloneJSON(testmain001));
    };
    return theme;
};

function doThemeUpdate(NewThemePack, LocalThemePack) {
    if (compareThemeVer(NewThemePack, LocalThemePack) > 0) {
        localStorage.setItem(themeKey(NewThemePack.INF.UID), JSON.stringify(NewThemePack));
        return NewThemePack;
    };
    return LocalThemePack;
};

/* Persist immediately. Only the page reload is deferred. */
let lastStoredTheme;
function upLocal() {
    localStorage.setItem("MGR_β3_" + User + "_Conf", JSON.stringify(MGRConf));
    if (lastStoredTheme !== selectedTheme) {
        localStorage.setItem("MGR_β3_" + User + "_nowTheme", JSON.stringify(selectedTheme));
        lastStoredTheme = selectedTheme;
    }
    if (settingsPanel) { updateReloadNotice(); }
};

/* 重命名组件 Rename COMP */
function eqtRep(n, v) {
    if (typeof v != "string") { return v; };
    let eqn = SelLang.equips;
    if (!eqn) { return v; };
    if (MGRConf.ThemeName == "checked" && MGRConf.OriName == "checked") {
        n = v
            .replace(new RegExp("探险者之剑", 'g'), eqn.探险者之剑 + `(探险者之剑)`)
            .replace(new RegExp("探险者短弓", 'g'), eqn.探险者短弓 + `(探险者短弓)`)
            .replace(new RegExp("探险者短杖", 'g'), eqn.探险者短杖 + `(探险者短杖)`)
            .replace(new RegExp("狂信者的荣誉之刃", 'g'), eqn.狂信者的荣誉之刃 + `(狂信者的荣誉之刃)`)
            .replace(new RegExp("反叛者的刺杀弓", 'g'), eqn.反叛者的刺杀弓 + `(反叛者的刺杀弓)`)
            .replace(new RegExp("幽梦匕首", 'g'), eqn.幽梦匕首 + `(幽梦匕首)`)
            .replace(new RegExp("光辉法杖", 'g'), eqn.光辉法杖 + `(光辉法杖)`)
            .replace(new RegExp("荆棘盾剑", 'g'), eqn.荆棘盾剑 + `(荆棘盾剑)`)
            .replace(new RegExp("陨铁重剑", 'g'), eqn.陨铁重剑 + `(陨铁重剑)`)
            .replace(new RegExp("饮血魔剑", 'g'), eqn.饮血魔剑 + `(饮血魔剑)`)
            .replace(new RegExp("彩金长剑", 'g'), eqn.彩金长剑 + `(彩金长剑)`)
            .replace(new RegExp("清澄长杖", 'g'), eqn.清澄长杖 + `(清澄长杖)`)

            .replace(new RegExp("探险者手环", 'g'), eqn.探险者手环 + `(探险者手环)`)
            .replace(new RegExp("命师的传承手环", 'g'), eqn.命师的传承手环 + `(命师的传承手环)`)
            .replace(new RegExp("秃鹫手环", 'g'), eqn.秃鹫手环 + `(秃鹫手环)`)
            .replace(new RegExp("海星戒指", 'g'), eqn.海星戒指 + `(海星戒指)`)
            .replace(new RegExp("噬魔戒指", 'g'), eqn.噬魔戒指 + `(噬魔戒指)`)
			.replace(new RegExp("折光戒指", 'g'), eqn.折光戒指 + `(折光戒指)`)

            .replace(new RegExp("探险者铁甲", 'g'), eqn.探险者铁甲 + `(探险者铁甲)`)
            .replace(new RegExp("探险者皮甲", 'g'), eqn.探险者皮甲 + `(探险者皮甲)`)
            .replace(new RegExp("探险者布甲", 'g'), eqn.探险者布甲 + `(探险者布甲)`)
            .replace(new RegExp("旅法师的灵光袍", 'g'), eqn.旅法师的灵光袍 + `(旅法师的灵光袍)`)
            .replace(new RegExp("战线支撑者的荆棘重甲", 'g'), eqn.战线支撑者的荆棘重甲 + `(战线支撑者的荆棘重甲)`)
            .replace(new RegExp("复苏战衣", 'g'), eqn.复苏战衣 + `(复苏战衣)`)
            .replace(new RegExp("挑战斗篷", 'g'), eqn.挑战斗篷 + `(挑战斗篷)`)

            .replace(new RegExp("探险者耳环", 'g'), eqn.探险者耳环 + `(探险者耳环)`)
            .replace(new RegExp("占星师的耳饰", 'g'), eqn.占星师的耳饰 + `(占星师的耳饰)`)
            .replace(new RegExp("萌爪耳钉", 'g'), eqn.萌爪耳钉 + `(萌爪耳钉)`)
            .replace(new RegExp("猎魔耳环", 'g'), eqn.猎魔耳环 + `(猎魔耳环)`)
			.replace(new RegExp("凶神耳环", 'g'), eqn.凶神耳环 + `(凶神耳环)`);
    }
    else {
        n = v
            .replace(new RegExp("探险者之剑", 'g'), eqn.探险者之剑)
            .replace(new RegExp("探险者短弓", 'g'), eqn.探险者短弓)
            .replace(new RegExp("探险者短杖", 'g'), eqn.探险者短杖)
            .replace(new RegExp("狂信者的荣誉之刃", 'g'), eqn.狂信者的荣誉之刃)
            .replace(new RegExp("反叛者的刺杀弓", 'g'), eqn.反叛者的刺杀弓)
            .replace(new RegExp("幽梦匕首", 'g'), eqn.幽梦匕首)
            .replace(new RegExp("光辉法杖", 'g'), eqn.光辉法杖)
            .replace(new RegExp("荆棘盾剑", 'g'), eqn.荆棘盾剑)
            .replace(new RegExp("陨铁重剑", 'g'), eqn.陨铁重剑)
            .replace(new RegExp("饮血魔剑", 'g'), eqn.饮血魔剑)
            .replace(new RegExp("彩金长剑", 'g'), eqn.彩金长剑)
            .replace(new RegExp("清澄长杖", 'g'), eqn.清澄长杖)

            .replace(new RegExp("探险者手环", 'g'), eqn.探险者手环)
            .replace(new RegExp("命师的传承手环", 'g'), eqn.命师的传承手环)
            .replace(new RegExp("秃鹫手环", 'g'), eqn.秃鹫手环)
            .replace(new RegExp("海星戒指", 'g'), eqn.海星戒指)
            .replace(new RegExp("噬魔戒指", 'g'), eqn.噬魔戒指)
			.replace(new RegExp("折光戒指", 'g'), eqn.折光戒指)

            .replace(new RegExp("探险者铁甲", 'g'), eqn.探险者铁甲)
            .replace(new RegExp("探险者皮甲", 'g'), eqn.探险者皮甲)
            .replace(new RegExp("探险者布甲", 'g'), eqn.探险者布甲)
            .replace(new RegExp("旅法师的灵光袍", 'g'), eqn.旅法师的灵光袍)
            .replace(new RegExp("战线支撑者的荆棘重甲", 'g'), eqn.战线支撑者的荆棘重甲)
            .replace(new RegExp("复苏战衣", 'g'), eqn.复苏战衣)
            .replace(new RegExp("挑战斗篷", 'g'), eqn.挑战斗篷)

            .replace(new RegExp("探险者耳环", 'g'), eqn.探险者耳环)
            .replace(new RegExp("占星师的耳饰", 'g'), eqn.占星师的耳饰)
            .replace(new RegExp("萌爪耳钉", 'g'), eqn.萌爪耳钉)
            .replace(new RegExp("猎魔耳环", 'g'), eqn.猎魔耳环)
			.replace(new RegExp("凶神耳环", 'g'), eqn.凶神耳环);
    }


    return n;
};
function dstRep(n, v) {
    /* 调用方常以未初始化的 temp 作为首参，实际来源是第二参 v；
       v 不是字符串时原样返回，避免整个替换流程抛错中断。 */
    if (typeof v != "string") { return v; };
    let dsn = SelLang.dessert;
    if (!dsn || !dsn.lv || !dsn.name) { return v; };
    n = v
        .replace(new RegExp("稀有星铜苹果护身符", 'g'), dsn.lv.稀有 + dsn.name.星铜苹果护身符)
        .replace(new RegExp("稀有蓝银葡萄护身符", 'g'), dsn.lv.稀有 + dsn.name.蓝银葡萄护身符)
        .replace(new RegExp("稀有紫晶樱桃护身符", 'g'), dsn.lv.稀有 + dsn.name.紫晶樱桃护身符)
        .replace(new RegExp("史诗星铜苹果护身符", 'g'), dsn.lv.史诗 + dsn.name.星铜苹果护身符)
        .replace(new RegExp("史诗蓝银葡萄护身符", 'g'), dsn.lv.史诗 + dsn.name.蓝银葡萄护身符)
        .replace(new RegExp("史诗紫晶樱桃护身符", 'g'), dsn.lv.史诗 + dsn.name.紫晶樱桃护身符)
        .replace(new RegExp("传奇星铜苹果护身符", 'g'), dsn.lv.传奇 + dsn.name.星铜苹果护身符)
        .replace(new RegExp("传奇蓝银葡萄护身符", 'g'), dsn.lv.传奇 + dsn.name.蓝银葡萄护身符)
        .replace(new RegExp("传奇紫晶樱桃护身符", 'g'), dsn.lv.传奇 + dsn.name.紫晶樱桃护身符);
    return n;
};
function ittRep(n, v) {
    if (typeof v != "string") { return v; };
    let itn = SelLang.items;
    if (!itn) { return v; };
    n = v
        .replace(new RegExp("体能刺激药水", 'g'), itn.体能刺激药水)
        .replace(new RegExp("锻造材料箱", 'g'), itn.锻造材料箱)
        .replace(new RegExp("灵魂药水", 'g'), itn.灵魂药水)
        .replace(new RegExp("随机装备箱", 'g'), itn.随机装备箱)
        .replace(new RegExp("宝石原石", 'g'), itn.宝石原石)
        .replace(new RegExp("光环天赋石", 'g'), itn.光环天赋石)
        .replace(new RegExp("苹果核", 'g'), itn.苹果核)
        .replace(new RegExp("蓝锻造石", 'g'), itn.蓝锻造石)
        .replace(new RegExp("绿锻造石", 'g'), itn.绿锻造石)
        .replace(new RegExp("金锻造石", 'g'), itn.金锻造石);

    return n;
};
function cntRep(n, v) {
    if (typeof v != "string") { return v; };
    let cnt = SelLang.chars;
    if (!cnt) { return v; };
    n = v

        .replace(new RegExp("舞", 'g'), cnt.舞)
        .replace(new RegExp("默", 'g'), cnt.默)
        .replace(new RegExp("琳", 'g'), cnt.琳)
        .replace(new RegExp("艾", 'g'), cnt.艾)
        .replace(new RegExp("梦", 'g'), cnt.梦)
        .replace(new RegExp("薇", 'g'), cnt.薇)
        .replace(new RegExp("伊", 'g'), cnt.伊)
        .replace(new RegExp("冥", 'g'), cnt.冥)
        .replace(new RegExp("命", 'g'), cnt.命)
        .replace(new RegExp("希", 'g'), cnt.希)
        .replace(new RegExp("霞", 'g'), cnt.霞)
        .replace(new RegExp("雅", 'g'), cnt.雅)
		.replace(new RegExp("绮", 'g'), cnt.绮);

    return n;
};
function alltRep() {
    let turi = window.location.href;

    if (MGRConf.ThemeName == "checked" || MGRConf.OldName == "checked" || LAConf != "sc") {
        /* Index Rep 首页替换 */
        if (turi.indexOf("fyg_index.php") > -1) {

            if ($("div.col-sm-12").length > 0) {
                let $this = $("div.col-sm-12");
                for (let i = 0; i < $this.length; i++) {
                    if (!$this[i].getAttribute("unique")) {
                        let temp;
                        $this[i].setAttribute("unique", $this[i].innerHTML);
                        $this[i].innerHTML = ittRep(temp, $this[i].innerHTML);
                    };
                };
            };

            if ($(".modal-body.fyg_f14>.btn.fyg_mp5[onclick*='25']").length > 0) {
                let $this = $(".modal-body.fyg_f14>.btn.fyg_mp5[onclick*='25']");
                for (let i = 0; i < $this.length; i++) {
                    if (!$this[i].getAttribute("unique")) {
                        let temp;
                        $this[i].setAttribute("unique", $this[i].innerHTML);
                        $this[i].innerHTML = eqtRep(temp, $this[i].innerHTML);
                    };
                };
            };

            if ($(".modal-body.fyg_f14>p").length > 0) {
                let $this = $(".modal-body.fyg_f14>p");
                for (let i = 0; i < $this.length; i++) {
                    if (!$this[i].getAttribute("unique") && !$this[i].innerHTML.indexOf('<button class=') > -1) {
                        let temp;
                        $this[i].setAttribute("unique", $this[i].innerHTML);
                        $this[i].innerHTML = ittRep(temp, $this[i].innerHTML);
                    };
                };
            };

            if ($("p.with-padding[class*='fyg_colpz']").length > 0) {
                let $this = $("p.with-padding[class*='fyg_colpz']");
                for (let i = 0; i < $this.length; i++) {
                    if (!$this[i].getAttribute("unique")) {
                        let temp;
                        $this[i].setAttribute("unique", $this[i].innerHTML);
                        $this[i].innerHTML = eqtRep(temp, $this[i].innerHTML);
                    };
                };
            };

            if ($(".modal-body.fyg_f14>p").length > 0) {
                let $this = $("div.col-sm-12");
                for (let i = 0; i < $this.length; i++) {
                    if (!$this[i].getAttribute("unique")) {
                        let temp;
                        $this[i].setAttribute("unique", $this[i].innerHTML);
                        $this[i].innerHTML = ittRep(temp, $this[i].innerHTML);
                    };
                };
            };

        };

        /* Beach&Equip Rep 沙滩页&卡片装备页替换 */
        if (turi.indexOf("fyg_beach.php") > -1 ||
            turi.indexOf("fyg_equip.php") > -1) {
            if ($("button[class='btn fyg_colpzbg fyg_mp3']").length > 0) {
                let $this = $("button[class='btn fyg_colpzbg fyg_mp3']");
                for (let i = 0; i < $this.length; i++) {
                    if (!$this[i].getAttribute("unique")) {
                        let temp;
                        $this[i].setAttribute("unique", $this[i].getAttribute("data-original-title"));
                        temp = $this[i].getAttribute("data-original-title");
                        if (temp.indexOf("fyg_f18") > -1) {
                            temp = eqtRep(temp, $this[i].getAttribute("data-original-title"));
                        }
                        else {
                            temp = dstRep(temp, $this[i].getAttribute("data-original-title"));
                        };
                        $this[i].setAttribute("data-original-title", temp);
                    };
                };

            };

            if ($("button[class='btn fyg_colpzbg fyg_mp3 fyg_tc']").length > 0) {
                let $this = $("button[class='btn fyg_colpzbg fyg_mp3 fyg_tc']");
                for (let i = 0; i < $this.length; i++) {
                    if (!$this[i].getAttribute("unique")) {
                        let temp;
                        $this[i].setAttribute("unique", $this[i].getAttribute("data-original-title"));
                        temp = ittRep(temp, $this[i].getAttribute("data-original-title"));
                        $this[i].setAttribute("data-original-title", temp);
                    };
                };

            };

            if ($("button.btn.fyg_colpzbg.fyg_mp3[class*='fyg_colpz0']").length > 0) {
                let $this = $("button.btn.fyg_colpzbg.fyg_mp3[class*='fyg_colpz0']");
                for (let i = 0; i < $this.length; i++) {
                    if (!$this[i].getAttribute("unique") && $this[i].getAttribute("data-original-title")) {
                        let temp;
                        $this[i].setAttribute("unique", $this[i].getAttribute("data-original-title"));
                        temp = eqtRep(temp, $this[i].getAttribute("data-original-title"));
                        $this[i].setAttribute("data-original-title", temp);
                    };
                };
            };

            if ($(".modal-body.fyg_f14>.row>.col-md-6>div").length > 0) {
                let $this = $(".modal-body.fyg_f14>.row>.col-md-6>div");
                for (let i = 0; i < $this.length; i++) {
                    if (!$this[i].getAttribute("unique")) {
                        let temp;
                        $this[i].setAttribute("unique", $this[i].innerHTML);
                        $this[i].innerHTML = eqtRep(temp, $this[i].innerHTML);
                    };
                };
            };
        };

        /* PK Rep 争夺战场页替换 */
        if (turi.indexOf("fyg_pk.php") > -1) {
            if ($(".fyg_colpzbg.fyg_mp3").length > 0) {
                let $this = $(".fyg_colpzbg.fyg_mp3");
                for (let i = 0; i < $this.length; i++) {
                    if (!$this[i].getAttribute("unique")) {
                        let title = $this[i].getAttribute("data-original-title"), temp;
                        $this[i].setAttribute("unique", title);
                        $this[i].setAttribute("data-original-title", eqtRep(temp, title));
                    }
                };
            };

            if ($(".col-md-3>.alert.fyg_f18.fyg_tc>img").length > 0) {
                let $this = $(".col-md-3>.alert.fyg_f18.fyg_tc>img");
                for (let i = 0; i < $this.length; i++) {
                    if (!$this[i].getAttribute("unique")) {
                        let title = $this[i].getAttribute("title"), temp;
                        $this[i].setAttribute("unique", title);
                        $this[i].setAttribute("title", eqtRep(temp, title));
                    }
                };
            };
        };

        /* Gem Rep 宝石工坊页替换 */
        if (turi.indexOf("fyg_gem.php") > -1) {
            if ($(".modal-body.fyg_f14>p").length > 0) {
                let $this = $("div.col-sm-12");
                for (let i = 0; i < $this.length; i++) {
                    if (!$this[i].getAttribute("unique")) {
                        let temp;
                        $this[i].setAttribute("unique", $this[i].innerHTML);
                        $this[i].innerHTML = ittRep(temp, $this[i].innerHTML);
                    };
                };
            };
        };

    };

    if (MGRConf.CharName == "checked" || LAConf != "sc") {
        if (turi.indexOf("fyg_index.php") > -1) {
            if ($("[onclick*='fyg_equip.php?eid=2']>.text-info.fyg_f24").length > 0) {
                let $this = $("[onclick*='fyg_equip.php?eid=2']>.text-info.fyg_f24")[0], cn;
                if (!$this.getAttribute("unique")) {
                    $this.setAttribute("unique", $this.innerHTML);
                    $this.innerHTML = cntRep(cn, $this.innerHTML);
                };
            };

            if ($(".btn.btn-block.fyg_mp5").length > 0) {
                let $this = $(".btn.btn-block.fyg_mp5"), cn;
                for (let i = 0; i < $this.length; i++) {
                    if (!$this[i].getAttribute("unique")) {
                        let oricn = $this[i].innerHTML;
                        $this[i].setAttribute("unique", oricn);
                        $this[i].innerHTML = cntRep(cn, $this[i].innerHTML);
                    }
                };
            };

            if ($(".alert.fyg_mp8.fyg_f14[class*='alert-']").length > 0) {
                let $this = $(".alert.fyg_mp8.fyg_f14[class*='alert-']"), cn;
                for (let i = 0; i < $this.length; i++) {
                    if (!$this[i].getAttribute("unique")) {
                        let oricn = $this[i].innerHTML;
                        $this[i].setAttribute("unique", oricn);
                        $this[i].innerHTML = cntRep(cn, $this[i].innerHTML);
                    }
                };
            };

        };

        if (turi.indexOf("fyg_equip.php") > -1) {
            /* 角色名替换（角色列表 + 角色详情预览）。
               实测角色名是 class 恰为 fyg_f24 的 span：
                 列表项： <div class="col-sm-2 fyg_lh60"><span class=" fyg_f24" unique="舞">可可萝</span>
                 详情项： <div class="col-md-3"><span class="fyg_f24" ...>名字</span>
               都不带 text-info，因此 3.x 的
                 .text-info.fyg_f24.fyg_lh60>span[style*='font-size:42px;']
                 .col-md-3>.text-info.fyg_f24
               两个选择器在装备页恒为 0 —— 这就是详情名字一直没被替换的原因。
               等级格是 .fyg_f24.fyg_colpz01，必须排除。 */
            if ($(".fyg_f24:not(.fyg_colpz01)").length > 0) {
                let $names = $(".fyg_f24:not(.fyg_colpz01)"), cn;
                for (let i = 0; i < $names.length; i++) {
                    if (hasUnique($names[i])) { continue; };
                    $names[i].setAttribute("unique", $names[i].innerText);
                    $names[i].innerHTML = cntRep(cn, $names[i].innerHTML);
                };
            };
            /* 出战角色名（左栏 #carding 面板）：
               .col-md-3>.panel-primary>#carding>.row>.text-info.fyg_f18.fyg_lh60>span
               这一格是 fyg_f18（不是 fyg_f24），所以必须单独替换；
               取 :first-child 只为避开同容器里 pull-right 的
               「Lv.800 Exp57.5%」那个 span。 */
            if ($("#carding .text-info.fyg_f18.fyg_lh60>span:first-child").length > 0) {
                let $eq = $("#carding .text-info.fyg_f18.fyg_lh60>span:first-child"), cn;
                for (let i = 0; i < $eq.length; i++) {
                    if (hasUnique($eq[i])) { continue; };
                    $eq[i].setAttribute("unique", $eq[i].innerText);
                    $eq[i].innerHTML = cntRep(cn, $eq[i].innerHTML);
                };
            };
            /* 兼容 3.x 结构（若游戏改回带 span 的写法） */
            if ($(".text-info.fyg_f24.fyg_lh60>span[style='font-size:42px;']").length > 0) {
                let $this = $(".text-info.fyg_f24.fyg_lh60>span[style='font-size:42px;']")[0], cn;
                if (!hasUnique($this)) {
                    $this.setAttribute("unique", $this.innerHTML);
                    $this.innerHTML = cntRep(cn, $this.innerHTML);
                };
            };
        };
    };
};


/* 图标替换组件 Icon Replace COMP */
/* 从元素上取出「品质原文」（稀有/史诗/传奇）。
   注意：**不能**从 style 字符串里找品质 —— style 只有图标路径（ys/icon/z/z9xx），
   品质在名称里，而名称挂在另一个属性上：
     unique              = 原始中文名（如「稀有星铜苹果护身符」），不受语言影响
     data-original-title = 已翻译的显示名（随语言变化，不适合做比较）
   优先用 unique，回退到 data-original-title。 */
function dessertQualityRaw($el) {
    if (!$el || typeof $el.getAttribute != "function") { return ""; };
    let raw = $el.getAttribute("unique") || $el.getAttribute("data-original-title") || "";
    return String(raw);
};
/* style.one 模式（每个道具一张图、按品质改背景色）下的「品质 → 颜色档」定位。
   原实现有两处错误：
     1) 在 style 字符串里找「稀有/史诗/传奇」——style 里只有路径，永远找不到；
     2) 三个分支都写成 indexOf(...) == -1（即「不含该品质」才套用该品质颜色），
        条件与意图完全相反。
   结果三个分支恒为真、且最后一段覆盖前面，于是所有品质都变成 t5(#EA644A)。
   现在：拿品质原文 → 用主题三档标签（可能已被 intl 改写）在原文里定位，
   取**最长命中**那档，避免子串误判。 */
function dessertQualityTier(raw, tstyle) {
    if (!raw) { return ""; };
    let hit = "", hitLen = 0;
    ["t5", "t4", "t3"].forEach(function (k) {
        let lab = tstyle[k + "lv"];
        if (lab == null || lab === "") { return; };
        lab = String(lab);
        if (raw.indexOf(lab) > -1 && lab.length > hitLen) { hit = k; hitLen = lab.length; };
    });
    if (hit) { return hit; };
    /* 主题未声明分档标签时，按默认中文标签兜底 */
    if (raw.indexOf("传奇") > -1) { return "t5"; };
    if (raw.indexOf("史诗") > -1) { return "t4"; };
    if (raw.indexOf("稀有") > -1) { return "t3"; };
    return "";
};

function IconMixMode(n, v, Type, rawQuality) {
    n = v;
    if (nowTheme.INF.COMP[Type]) {
        let tmix = nowTheme[Type].style.mix
            , tstyle = nowTheme[Type].style
            , tbg = "background-image";
        if (v.indexOf(tmix) > -1) {
            return n;
        };
        if (Type === "EquipIcons") {
            const quality = v.match(/_([1-5])\.gif/i);
            if (quality) { n = n.replace(/background-image/g, tmix + tstyle['t' + quality[1]] + tbg); }
        }
        if (Type == "DessertIcons" && nowTheme.DessertIcons.style.one) {
            /* 按品质套用对应背景色。品质改从元素属性读取（见 dessertQualityRaw），
               用最长命中定位档位，命不中就保持原样式不动。 */
            let tier = dessertQualityTier(rawQuality, tstyle);
            if (tier && tstyle[tier]) {
                n = v.replace(/background-image/g, tmix + tstyle[tier] + tbg);
            };
        };
        if (Type == "DessertIcons" && !nowTheme.DessertIcons.style.one) {
            /* 非 one 模式：同一道具按品质分文件（_1/_2/_3），同样按品质档取色 */
            let tier = dessertQualityTier(rawQuality, tstyle);
            if (tier && tstyle[tier]) {
                let sfx = (tier == "t3") ? "_1.gif" : (tier == "t4" ? "_2.gif" : "_3.gif");
                n = v.replace(/background-image/g, tmix + tstyle[tier] + tbg).replace(/.gif/g, sfx);
            };
        };
    };
    return n;
};

function eqiRep(n, v) {
    /* 主题包未声明装备图标组件时原样返回 */
    if (!nowTheme.INF.COMP.EquipIcons || !nowTheme.EquipIcons) { return v; };
    let tEqIcons = nowTheme.EquipIcons.defuri
        , toEqIcons = nowTheme.EquipIcons.olduri
        , eUrl = nowTheme.EquipIcons.common;
    if (!tEqIcons || !eUrl) { return v; };
    if (MGRConf.OldName) {
        // A display preference must never remove the default variants from the inventory.
        tEqIcons = { ...tEqIcons };
        if (toEqIcons && toEqIcons.荆棘盾剑) tEqIcons.荆棘盾剑 = toEqIcons.荆棘盾剑;
        if (toEqIcons && toEqIcons.饮血魔剑) tEqIcons.饮血魔剑 = toEqIcons.饮血魔剑;
        if (toEqIcons && toEqIcons.探险者手环) tEqIcons.探险者手环 = toEqIcons.探险者手环;
        if (toEqIcons && toEqIcons.秃鹫手环) tEqIcons.秃鹫手环 = toEqIcons.秃鹫手环;
        if (toEqIcons && toEqIcons.复苏战衣) tEqIcons.复苏战衣 = toEqIcons.复苏战衣;
        if (toEqIcons && toEqIcons.探险者耳环) tEqIcons.探险者耳环 = toEqIcons.探险者耳环;
        if (toEqIcons && toEqIcons.占星师的耳饰) tEqIcons.占星师的耳饰 = toEqIcons.占星师的耳饰;
        if (toEqIcons && toEqIcons.萌爪耳钉) tEqIcons.萌爪耳钉 = toEqIcons.萌爪耳钉;
    };

    // Match the same tier-zero URL as themeAssetUrls for single-image packs.
    if (nowTheme.EquipIcons.style?.one) { v = v.replace(/_[1-5](?=\.gif)/gi, '_0'); }
    n = v.replace(/\.gif/gi, nowTheme.EquipIcons.ext)

        .replace(/ys\/icon\/z\/z2101_/g, eUrl + tEqIcons.探险者之剑)
        .replace(/ys\/icon\/z\/z2102_/g, eUrl + tEqIcons.探险者短弓)
        .replace(/ys\/icon\/z\/z2103_/g, eUrl + tEqIcons.探险者短杖)
        .replace(/ys\/icon\/z\/z2104_/g, eUrl + tEqIcons.狂信者的荣誉之刃)
        .replace(/ys\/icon\/z\/z2105_/g, eUrl + tEqIcons.反叛者的刺杀弓)
        .replace(/ys\/icon\/z\/z2106_/g, eUrl + tEqIcons.幽梦匕首)
        .replace(/ys\/icon\/z\/z2107_/g, eUrl + tEqIcons.光辉法杖)
        .replace(/ys\/icon\/z\/z2108_/g, eUrl + tEqIcons.荆棘盾剑)
        .replace(/ys\/icon\/z\/z2109_/g, eUrl + tEqIcons.陨铁重剑)
        .replace(/ys\/icon\/z\/z2110_/g, eUrl + tEqIcons.饮血魔剑)
        .replace(/ys\/icon\/z\/z2111_/g, eUrl + tEqIcons.彩金长剑)
        .replace(/ys\/icon\/z\/z2112_/g, eUrl + tEqIcons.清澄长杖)

        .replace(/ys\/icon\/z\/z2201_/g, eUrl + tEqIcons.探险者手环)
        .replace(/ys\/icon\/z\/z2202_/g, eUrl + tEqIcons.命师的传承手环)
        .replace(/ys\/icon\/z\/z2203_/g, eUrl + tEqIcons.秃鹫手环)
        .replace(/ys\/icon\/z\/z2204_/g, eUrl + tEqIcons.海星戒指)
        .replace(/ys\/icon\/z\/z2205_/g, eUrl + tEqIcons.噬魔戒指)
		.replace(/ys\/icon\/z\/z2206_/g, eUrl + tEqIcons.折光戒指)

        .replace(/ys\/icon\/z\/z2301_/g, eUrl + tEqIcons.探险者铁甲)
        .replace(/ys\/icon\/z\/z2302_/g, eUrl + tEqIcons.探险者皮甲)
        .replace(/ys\/icon\/z\/z2303_/g, eUrl + tEqIcons.探险者布甲)
        .replace(/ys\/icon\/z\/z2304_/g, eUrl + tEqIcons.旅法师的灵光袍)
        .replace(/ys\/icon\/z\/z2305_/g, eUrl + tEqIcons.战线支撑者的荆棘重甲)
        .replace(/ys\/icon\/z\/z2306_/g, eUrl + tEqIcons.复苏战衣)
        .replace(/ys\/icon\/z\/z2307_/g, eUrl + tEqIcons.挑战斗篷)

        .replace(/ys\/icon\/z\/z2401_/g, eUrl + tEqIcons.探险者耳环)
        .replace(/ys\/icon\/z\/z2402_/g, eUrl + tEqIcons.占星师的耳饰)
        .replace(/ys\/icon\/z\/z2403_/g, eUrl + tEqIcons.萌爪耳钉)
        .replace(/ys\/icon\/z\/z2404_/g, eUrl + tEqIcons.猎魔耳环)
		.replace(/ys\/icon\/z\/z2405_/g, eUrl + tEqIcons.凶神耳环)
    return n;
};
function dsiRep(n, v) {
    if (!nowTheme.INF.COMP.DessertIcons || !nowTheme.DessertIcons || !nowTheme.DessertIcons.uri) { return v; };
    let dUrl = nowTheme.DessertIcons.common, tDsIcons = nowTheme.DessertIcons.uri;
    if (!dUrl) { return v; };
    n = v.replace(/.gif/g, nowTheme.DessertIcons.ext)
        .replace(/ys\/icon\/z\/z901/g, dUrl + tDsIcons.紫晶樱桃护身符)
        .replace(/ys\/icon\/z\/z902/g, dUrl + tDsIcons.蓝银葡萄护身符)
        .replace(/ys\/icon\/z\/z903/g, dUrl + tDsIcons.星铜苹果护身符);

    return n;
};
function itiRep(n, v) {
    if (!nowTheme.INF.COMP.ItemIcons || !nowTheme.ItemIcons || !nowTheme.ItemIcons.uri) { return v; };
    let iUrl = nowTheme.ItemIcons.common, tItIcons = nowTheme.ItemIcons.uri;
    if (!iUrl) { return v; };
    n = v.replace(/.gif/g, nowTheme.ItemIcons.ext)
        .replace(/ys\/icon\/i\/it001/g, iUrl + tItIcons.体能刺激药水)
        .replace(/ys\/icon\/i\/it002/g, iUrl + tItIcons.锻造材料箱)
        .replace(/ys\/icon\/i\/it003/g, iUrl + tItIcons.灵魂药水)
        .replace(/ys\/icon\/i\/it004/g, iUrl + tItIcons.随机装备箱)
        .replace(/ys\/icon\/i\/it005/g, iUrl + tItIcons.宝石原石)
        .replace(/ys\/icon\/i\/it310/g, iUrl + tItIcons.光环天赋石)
        .replace(/ys\/icon\/i\/it309/g, iUrl + tItIcons.苹果核)
        .replace(/ys\/icon\/i\/it301/g, iUrl + tItIcons.蓝锻造石)
        .replace(/ys\/icon\/i\/it302/g, iUrl + tItIcons.绿锻造石)
        .replace(/ys\/icon\/i\/it303/g, iUrl + tItIcons.金锻造石);

    return n;
};
function alliRep() {
    $("button[style*='ys/icon/z/z2']").attr("style", function (n, v) {
        n = IconMixMode(n, v, "EquipIcons");
        n = eqiRep(n, n);
        return n === v ? n : GTThemeMedia.iconStyle(this, n);
    });
    $(".fyg_tc>img[src*='ys/icon/z/z2']").each(function () {
        const before = this.getAttribute('src');
        const src = eqiRep(null, before);
        if (src !== before) { GTThemeMedia.image($(this), src); }
    });
    $("img.img-rounded[src*='ys/icon/z/z2']").each(function () {
        const before = this.getAttribute('src');
        const src = eqiRep(null, before);
        if (src !== before) { GTThemeMedia.image($(this), src); }
    });
    $("button[style*='ys/icon/z/z9']").attr("style", function (n, v) {
        /* 品质在 unique（原文）上，不在 style 里 —— 必须从这里取出来传进去，
           否则 IconMixMode 无从判断品质，所有护符会被套用同一个颜色。 */
        n = IconMixMode(n, v, "DessertIcons", dessertQualityRaw(this));
        n = dsiRep(n, n);
        return n === v ? n : GTThemeMedia.iconStyle(this, n);
    });

    $("button[style*='ys/icon/i/it']").attr("style", function (n, v) {
        n = itiRep(n, v);
        return n === v ? n : GTThemeMedia.iconStyle(this, n);
    });
    $(".fyg_f18>img[src*='ys/icon/i/it']").each(function () {
        const before = this.getAttribute('src');
        const src = itiRep(null, before);
        if (src !== before) { GTThemeMedia.image($(this), src); }
    });
};

/* 当前装备获取组件 Now Equip Get COMP
   对应 3.10.x 的 themeIcon()/.fyg_tc>img 分支：从当前武器图标反推职介类别，
   供 Spine 看板娘按武器加载对应职介动画。
   3.x 的映射（z2101..z2111 -> 职介 1..10）原样保留；
   装备名/图标替换保持 4.x 的 alliRep() 职责，这里只做读取，不写 DOM。 */
let nowEquip = MGRConf.NowEquip;
/* 当前武器图标编号 Current Weapon Icon Id */
const EquipClassMap = {
    "01": 4, "02": 8, "03": 7, "04": 2,
    "06": 9, "07": 7, "08": 3, "09": 5
};
/* 旧版武器名（饮血长枪 / 荆棘剑盾 / 探险者手套 / 秃鹫手套 / 复苏木甲 / 探险者头巾 /
   占星师的发饰 / 天使缎带）在主题包里对应独立图标 id，需按 OldName 开关区分 */
function weaponIconClass(v) {
    let m = /z21(\d\d)_/.exec(v);
    if (!m) { return 0; };
    let id = m[1];
    if (EquipClassMap[id]) { return EquipClassMap[id]; };
    if (id == "10") { return (MGRConf.OldName == "checked") ? 6 : 10; };
    return 0;
};
function getNowEquip() {
    /* 与 getNowCard 一致：图片看板娘模式 / 主题包无 Spine 时不涉及职介动画 */
    if (MGRConf.Kanban != "checked") { return; };
    if (!nowTheme.INF.COMP.SpineKanban || model3dKanban || (MGRConf.AIKanban && !spineKanban)) { return; };
    let $wp = $(".fyg_tc>img[src*='ys/icon/z/z21']");
    if ($wp.length == 0) { return; };
    let src = $wp[0].getAttribute ? $wp[0].getAttribute("src") : $wp[0].src;
    if (!src) { return; };
    let cls = weaponIconClass(src);
    if (!cls) { return; };
    nowEquip = cls;
    MGRConf.NowEquip = nowEquip;
    upLocal();
    /* 职介变化才重新加载骨架，避免重复请求 */
    if (spinePagetype == cls) { return; };
    spinePagetype = cls;
    /* 职介/角色变了让模块重新加载骨架。
       注意公开 API 里这个名字是 switchCharacter —— `load` 只存在于模块**内层**实例上，
       宿主拿到的是 attach() 返回的公开包装对象，它没有 load（调用会抛
       "spineKanban.load is not a function"）。switchCharacter 内部就是转调 inst.load。 */
    if (spineKanban && typeof spineKanban.switchCharacter == "function") {
        spineKanban.switchCharacter(nowTheme.SpineKanban.conf[nowCard] || nowTheme.SpineKanban.conf.fallback, spinePagetype);
    };
};


/* 角色页立绘添加组件 Char FG/CG add COMP */
/* 获取当前角色组件 */
/* nowCard 跟随当前画面。固定上阵角色时，NowCard 只记录已确认的出战角色。 */
let nowCard = MGRConf.NowCard;
/* 角色键列表 Card Key List
   优先用已初始化的 chars（可能已被主题包改名），
   否则回退到语言定义，保证早期调用也能工作。 */
function cardKeyList() {
    let own = function (o) {
        let out = [];
        if (!o) { return out; };
        for (let k in o) {
            if (Object.prototype.hasOwnProperty.call(o, k)) { out.push(k); };
        };
        return out;
    };
    /* chars 可能已被主题包改名，优先用它；未初始化时回退到语言定义。
       两者都用 typeof 探测，避免在词法声明前访问触发 TDZ 抛错。 */
    let list = (typeof chars != "undefined") ? own(chars) : [];
    if (list.length > 0) { return list; };
    if (typeof lang != "undefined" && lang && lang[LAConf] && lang[LAConf].chars) {
        return own(lang[LAConf].chars);
    };
    return [];
};
/* 角色名归一 Name Normalize：把各种写法收敛成主题包里的角色键 */
function normCardName(t) {
    if (t == null) { return null; };
    t = String(t).trim();
    if (!t) { return null; };
    let cardList = cardKeyList();
    for (let i = 0; i < cardList.length; i++) {
        if (t == cardList[i]) { return t; };
    };
    if (/^[\u4e00-\u9fa5]$/.test(t)) { return t; };
    if (/出战/.test(t) && cardList.length > 0) {
        let m = t.match(new RegExp('(' + cardList.join('|') + ')'));
        if (m) { return m[1]; };
    };
    return null;
};
/* 从一组元素里取第一个可识别的角色名 First Readable Card Name
   元素自身可能没有文本（真实标记里角色名在子 <span> 内，
   例如 #carding .text-info.fyg_f18.fyg_lh60>span），
   因此自身取不到时再尝试第一个子元素。 */
function readCardName(selectors) {
    for (let i = 0; i < selectors.length; i++) {
        let $els = $(selectors[i]);
        for (let j = 0; j < $els.length; j++) {
            let n = cardKeyDeep($els[j]);
            if (n) { return n; };
        };
    };
    return null;
};
/* 出战角色名解析 Equipped Card Name Resolve
   出战角色显示在装备页左侧「角色卡片」面板（#carding 里的
   .text-info.fyg_f18.fyg_lh60>span），这是服务端直出、不随预览变化。
   另备角色列表 / 出战中 等回退标记，全部失败时返回 null。 */
function detectEquippedCard() {
    return readCardName([
        "#carding .text-info.fyg_f18.fyg_lh60>span",
        "#carding .text-info.fyg_f18.fyg_lh60",
        "#carding .text-info>span[style*='font-size:42px']",
        "#carding .text-info.fyg_f18>span",
        "#carding .text-info",
        ".col-md-3>.text-info.fyg_f18.fyg_lh60>span"
    ]);
};
/* 预览角色名解析 Previewed Card Name Resolve
   3.10.x 用 .text-info.fyg_f24.fyg_lh60>span[style*='font-size:42px;']，
   游戏改版后该标记会缺失或变形，这里按可靠性依次尝试多种标记。 */
function detectPreviewCard() {
    return readCardName([
        ".text-info.fyg_f24.fyg_lh60>span[style='font-size:42px;']",
        ".text-info.fyg_f24.fyg_lh60>span[style*='font-size:42px']",
        ".text-info.fyg_f24.fyg_lh60>span",
        ".text-info.fyg_f24>span",
        ".text-info.fyg_f24",
        ".col-md-3>.text-info.fyg_f24"
    ]);
};
/* 是否处于角色专属详情预览 Is Card Detail Preview
   该视图由 xxcard() 渲染：角色卡片页签处于激活状态，
   且 #backpacks 里是单个角色的详情（角色名标记为 fyg_f24）。 */
function isCardDetailPreview() {
    if ($("#eqli2.active").length == 0) { return false; };
    return $(".text-info.fyg_f24").length > 0;
};
/* 看板角色解析 Resolve Kanban Card
   「强制上阵角色为看板娘」开启时：
     - 角色专属详情预览页 -> 跟随预览角色（便于逐个查看）
     - 其它页面           -> 固定使用出战角色
   关闭时维持原逻辑：由当前页面的角色标记决定，并在预览页永久切换看板。 */
function resolveKanbanCard(equipped = detectEquippedCard()) {
    if (MGRConf.ForceEquippedKanban == "checked") {
        if (isCardDetailPreview()) {
            let preview = detectPreviewCard();
            if (preview) { return preview; };
        };
        return equipped || MGRConf.NowCard || null;
    };
    return detectPreviewCard();
};
function getNowCard() {
    const fixed = MGRConf.ForceEquippedKanban === "checked";
    const equipped = fixed ? detectEquippedCard() : null;
    const card = resolveKanbanCard(equipped);
    const saved = fixed ? equipped : card;
    /* 预览中点击上阵时画面不变，也要保存新的出战角色。 */
    if (saved && saved !== MGRConf.NowCard) {
        MGRConf.NowCard = saved;
        upLocal();
    }
    if (!card || card === nowCard) { return; }
    nowCard = card;
    if (model3dKanban) {
        model3dKanban.switchCharacter(nowCard);
    } else {
        if (spineKanban) { spinePagetype = spineKanban.getAnimClass() || spinePagetype; };
        removeKanban();
        insKanbanHTML();
    };
};
/* 角色页面立绘CG添加组件 CharPage FG/CG Add COMP
   关键词替换遵循 unique 约定：元素首次被替换时把「未替换的原文」写入
   unique 属性，innerHTML 保存替换后的显示文本。
   因此一切「取角色名」都必须优先读 unique：innerHTML 可能已被替换成
   主题角色名（如 舞 -> 可可萝），再用显示文本去查主题包就会查不到。
   游戏改版后标记可能缺失或结构变形（元素无子节点等），全程逐层判空。 */
function fst(el) {
    if (!el) { return null; };
    let c = el.children;
    if (!c || c.length == 0) { return null; };
    return c[0];
};
/* unique 属性三态：null=未标记过，""=标记为原文为空，其余=原文 */
function hasUnique(el) {
    if (!el || !el.getAttribute) { return false; };
    return el.getAttribute("unique") !== null;
};
function uniqueOf(el) {
    if (!el || !el.getAttribute) { return null; };
    let v = el.getAttribute("unique");
    return (v === null || v === "") ? null : v;
};
/* 按 unique 约定取「角色原始键」 Card Key By Convention
   优先 unique，其次才对未替换过的显示文本做归一。 */
function cardKeyOf(el) {
    if (!el) { return null; };
    let n = normCardName(uniqueOf(el));
    if (n) { return n; };
    if (hasUnique(el)) { return null; };   /* 已替换过，显示文本不再可信 */
    return normCardName(el.innerText);
};
/* 元素自身或其后代里第一个可识别的角色键 First Card Key In Subtree
   实测角色名常常在子 <span> 内（例如出战面板
   #carding .text-info.fyg_f18.fyg_lh60 > span[style=font-size:42px]），
   而祖先元素的 innerText 也会拼进等级/经验等文字，
   因此必须逐层遍历后代，不能只看一层。 */
function cardKeyIn(el, depth) {
    let n = cardKeyOf(el);
    if (n) { return n; };
    if (!el || !el.children || depth > 4) { return null; };
    for (let i = 0; i < el.children.length; i++) {
        n = cardKeyIn(el.children[i], depth + 1);
        if (n) { return n; };
    };
    /* 纯文本节点形式（无子元素）时，用去掉空白后的整体文本兜底 */
    let t = (el.innerText != null ? String(el.innerText) : '').trim();
    if (t && !hasUnique(el)) {
        let m = t.match(/[\u4e00-\u9fa5]/g);
        if (m && m.length == 1) { return normCardName(m[0]); };
    };
    return null;
};
function cardKeyDeep(el) {
    return cardKeyIn(el, 0);
};
function cgImgAdd() {
    let tChar = nowTheme.CharTachie;
    /* 未启用角色立绘（或主题包不支持 / 非装备页）：只做列表缩进微调 */
    if (window.location.href.indexOf("fyg_equip.php") < 0 || nowTheme.INF.COMP.CharTachie != true || MGRConf.CharFGCG == "") {
        let $list = $(".col-sm-2.fyg_lh60>.fyg_f24");
        for (let i = 0; i < $list.length; i++) {
            let el = $list[i];
            if (!el || !cardKeyOf(el)) { continue; };
            let p = el.parentNode;
            if (!p || !p.style) { continue; };
            p.style.textAlign = "left";
            p.style.textIndent = MGRConf.CharName ? "2em" : "8em";
        };
        return;
    };
    if (!tChar) { return; };
    let charName = null;
    /* 详情视图左侧的角色立绘（LeftFG）。
       实测装备页根本不存在 .text-info.fyg_f24*（那是 3.x 的标记）——
       角色名面板实际是 #carding .text-info.fyg_f18.fyg_lh60。
       立绘挂在「出战中角色名面板」之后，保证落在左栏内而不是面板外。 */
    let $panel = $("#carding .text-info.fyg_f18.fyg_lh60");
    if ($panel.length == 0) { $panel = $("#carding .text-info"); };
    let panelKey = null;
    for (let i = 0; i < $panel.length; i++) {
        let k = cardKeyDeep($panel[i]);
        if (k) { panelKey = k; break; };
    };
    if (panelKey && tChar.LeftFG && tChar.LeftFG[panelKey] != null &&
        tChar.uri && tChar.uri[panelKey] && $("#leftFGimg").length == 0 && $panel.length > 0) {
        $(`<p id="leftFGimg1"></p>
            <img id="leftFGimg"
            alt=""
            style="cursor: pointer;">
            <p id="leftFGimg2"></p>`).insertAfter($($panel[0]));
        GTThemeMedia.image($("#leftFGimg"), tChar.common + tChar.uri[panelKey] + tChar.LeftFG[panelKey] + tChar.ext);
    };
    if ($("#eqli2.active").length == 1) {
        if ($("#CGimg").length == 0) {
            $(`<p id="CGimg"></p><img class="main" id="CGimg" src="${nullimg}">
            <img class="sub" id="CGimg" src="${nullimg}">`)
                .insertBefore("#backpacks");
        };
        $("img.main#CGimg").hide();
        $("img.sub#CGimg").hide();
        /* CG 取角色键。
           规则（与「强制上阵角色为看板娘」的语义一致）：
             - 列表/非详情：用**出战角色**（#carding 面板）的 CG
             - 角色详情预览：#backpacks 里只剩当前预览角色，用它的 CG
           原实现「取第一个能识别的 .fyg_f24」在列表状态下会命中列表首项
           （可可萝/舞），于是非详情时 CG 恒为列表第一个角色，而不是出战角色。
           注意这里必须用 cardKeyOf（只看该元素自身/unique），
           不能用 cardKeyDeep —— 那会先命中外层行容器并返回别的角色。 */
        let cgKey = null;
        let $names = $(".fyg_f24:not(.fyg_colpz01)");
        let nameCount = 0, $first = null;
        for (let i = 0; i < $names.length; i++) {
            if (cardKeyOf($names[i])) { nameCount++; if (!$first) { $first = $names[i]; }; };
        };
        if (nameCount >= 2) {
            /* 角色列表：非详情 -> 用出战角色 */
            cgKey = panelKey;
        }
        else if (nameCount == 1) {
            /* 详情预览：#backpacks 里只剩当前预览角色 */
            cgKey = cardKeyOf($first) || cardKeyOf($first ? $first.parentNode : null) || panelKey;
        }
        else {
            cgKey = panelKey;
        };
        charName = cgKey;
        /* nameCount == 1 即「角色详情预览」：此时 #backpacks 里只剩当前预览角色。
           「角色详情页显示CG」关闭时，详情页不显示 CG（换成内置占位图），
           角色卡片列表页的显示不受影响。 */
        let isDetail = (nameCount == 1);
        if (isDetail && MGRConf.DetailCG != "checked") {
            $("img.main#CGimg").attr('src', nullimg);
            GTThemeMedia.image($("img.sub#CGimg"), nullimg);
            $("img.main#CGimg").removeAttr('data-cgcard');
            $("img.sub#CGimg").removeAttr('data-cgcard');
            $("img.sub#CGimg").hide();
        }
        else if (cgKey && tChar.uri && tChar.uri[cgKey] && tChar.CG && tChar.CG[cgKey]) {
            let src = tChar.common + tChar.uri[cgKey] + tChar.CG[cgKey] + tChar.ext;
            GTThemeMedia.image($("img.sub#CGimg"), src);
            /* 把角色键记在元素上：点击时用「这张 CG 的角色」而不是当时的出战角色 */
            $("img.main#CGimg").attr('data-cgcard', cgKey);
            $("img.sub#CGimg").attr('data-cgcard', cgKey);
            $("img.sub#CGimg").show();
        }
        else {
            $("img.sub#CGimg").removeAttr('data-cgcard');
            $("img.sub#CGimg").hide();
        };
        /* 角色列表头像。
           实测每个角色行里有两个 .col-sm-2.fyg_lh60：
             名字格 .col-sm-2.fyg_lh60            <- 要处理的
             等级格 .col-sm-2.fyg_tl.fyg_lh60     <- 也会被宽松选择器命中
           原来用 $(".col-sm-2.fyg_lh60") 会同时匹配两者，循环下标 i 每行 +2，
           而头像文件名取自下标（HeadFG[key] 与主题包「第几项」），于是从第 2 行
           起头像整体错位、并出现重复。改为直接选角色名 span，一行一次。
           另外：角色详情预览页已经有 CG 大图，不再叠加小头像
           （原实现会插到名字前，导致「头像 + 换行 + 名字」的错位断行）。 */
        /* 仅角色列表需要小头像；详情预览只有一个名字且已有 CG，跳过。 */
        let $list = $(".col-sm-2.fyg_lh60>.fyg_f24");
        let listCount = 0;
        for (let i = 0; i < $list.length; i++) { if (cardKeyOf($list[i])) { listCount++; }; };
        if (listCount < 2) { $list = []; };
        for (let i = 0; i < $list.length; i++) {
            let nameEl = $list[i];
            let key = cardKeyOf(nameEl);
            if (!key) { continue; };
            let host = nameEl.parentNode || null;
            let cell = host;
            if (cell && cell.style) { cell.style.textAlign = "left"; };
            let first = fst(cell) || nameEl;
            /* 幂等：该格已有头像就不再叠加（Ajax 重绘会反复调用） */
            if (cell && $(cell).find("img.HeadFG").length > 0) { continue; };
            let src, spanId;
            if (!tChar.uri || !tChar.uri[key] || !tChar.HeadFG || tChar.HeadFG[key] == null) {
                src = nullimg; spanId = "HeadFGNull";
            }
            else {
                src = tChar.common + tChar.uri[key] + tChar.HeadFG[key] + tChar.ext;
                spanId = "HeadFG1_" + i;
            };
            if (first) {
                $(`<img class="HeadFG" id="HeadFG_${i}"
                    alt=""
                    style="vertical-align:top !important;">
                    <span id="${spanId}">&nbsp;&nbsp;</span>`)
                    .insertBefore(first);
                GTThemeMedia.image($("#HeadFG_" + i), src);
            };
        };
    }
    else {
        if ($("img#CGimg").length != 0) {
            GTThemeMedia.image($("img.sub#CGimg"), nullimg);
            $("img.main#CGimg").attr('src', nullimg);
            $("img#CGimg").hide();
        };
    };
};


/* A translated title may keep the original on the whole heading or a single
   nested span. Preserve the nickname/card boundaries when reading the latter. */
function rawTextOf(el) {
    if (!el) { return null; }
    const original = uniqueOf(el);
    if (original) { return original.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' '); }
    if (el.tagName === 'BR') { return ' '; }
    if (el.firstElementChild) { return Array.from(el.childNodes, rawTextOf).join(''); }
    return el.textContent ?? el.innerText ?? null;
}

/* Game headings are mirrored: （Lv.800 舞）Player vs Player（舞 Lv.800）.
   Match the card next to Lv., never a character somewhere in a player's name. */
function battleCardToken(text, right) {
    if (right) {
        const matches = text.matchAll(/\(\s*([^()]+?)\s*Lv\s*\.?\s*\d+\s*\)/gi);
        let token;
        for (const match of matches) { token = match[1]; }
        if (token) { return token.trim(); }
        return text.match(/(?:^|[\s(])([^\s()]+)\)?\s+Lv\s*\.?\s*\d+$/i)?.[1];
    }
    const card = text.match(/\(\s*Lv\s*\.?\s*\d+\s*([^()]+?)\s*\)/i);
    if (card) { return card[1].trim(); }
    return text.match(/^Lv\s*\.?\s*\d+\s+\(?([^\s()]+)/i)?.[1];
}

function battlePortraitUrl(panel, right) {
    const normalize = el => (rawTextOf(el) || '').normalize('NFKC')
        .replace(/[\u200b\ufeff]/g, '').replace(/\s+/g, ' ').trim();
    const line = panel.querySelector(':scope > p') || fst(panel) || panel;
    // The title may share a paragraph with other values, or its card and
    // level may occupy separate spans. Prefer the smallest complete heading.
    const title = !uniqueOf(line) && line.querySelector?.('span.fyg_f18');
    let text = normalize(title || line);
    let token = battleCardToken(text, right);
    if (!token && title) {
        text = normalize(line);
        token = battleCardToken(text, right);
    }
    const comp = nowTheme.INF.COMP;
    if (right && (!token || token === '野怪')) {
        const mobs = comp.MobsTachie && nowTheme.MobsTachie;
        if (!mobs?.uri) { return null; }
        const name = mobCheck.find(key => text.includes(key.normalize('NFKC')));
        const file = name && mobs.uri[name];
        return file != null && file !== '' ? mobs.common + file + mobs.ext : null;
    }
    const art = comp.CharTachie && nowTheme.CharTachie;
    if (!token || !art?.uri) { return null; }
    let key = token;
    if (!Object.prototype.hasOwnProperty.call(art.uri, key)) {
        // Some add-ons translate the visible role without providing an original.
        const aliases = Object.keys(art.uri).filter(k => SelLang.chars?.[k] === token || lang[LAConf].chars?.[k] === token);
        if (aliases.length !== 1) { return null; }
        key = aliases[0];
    }
    const file = (right ? art.RightPKFG : art.LeftPKFG)?.[key];
    if (!art.uri[key] || file == null || file === '') { return null; }
    return art.common + art.uri[key] + file + art.ext;
}

/* A battle log may reuse a panel, including while its previous image is still
   being read from IndexedDB. Restore only styles previously set by the manager. */
const battlePortraits = new WeakMap();
function renderBattlePortrait(panel, right) {
    const url = battlePortraitUrl(panel, right);
    const previous = battlePortraits.get(panel);
    const style = panel.style;
    if (!url) {
        if (previous) {
            GTThemeMedia.background(panel, null);
            Object.assign(style, previous.original);
            battlePortraits.delete(panel);
        }
        return;
    }
    if (previous?.url === url && previous.generation === GTAssetCache.generation &&
        (style.backgroundImage || GTThemeMedia.loading(panel))) { return; }
    const original = previous?.original || {
        backgroundImage: style.backgroundImage, backgroundPosition: style.backgroundPosition,
        backgroundRepeat: style.backgroundRepeat, backgroundSize: style.backgroundSize, height: style.height
    };
    battlePortraits.set(panel, { original, url, generation: GTAssetCache.generation });
    if (previous) { style.backgroundImage = ''; }
    style.backgroundSize = 'contain';
    style.backgroundPosition = right ? 'right top' : 'left top';
    style.backgroundRepeat = 'no-repeat';
    style.height = '100%';
    GTThemeMedia.background(panel, url);
}

function pkImgAdd() {
    if (!window.location.href.includes('fyg_pk.php') || !MGRConf.CharFGCG) { return; }
    const comp = nowTheme.INF.COMP;
    if (!comp.CharTachie && !comp.MobsTachie) { return; }
    for (const panel of document.querySelectorAll('.col-md-6 > .alert.alert-danger .col-md-7.fyg_tr')) {
        renderBattlePortrait(panel, false);
    }
    for (const panel of document.querySelectorAll('.col-md-6 > .alert.alert-info .col-md-7.fyg_tl')) {
        renderBattlePortrait(panel, true);
    }
};

/*
  主题语音组件 Theme Voice COMP
  对应 3.10.x 的 themeVoice()，音源来自主题包的 CharSounds 组件。
*/
/* 主题语音可用性 Theme Voice Available */
function voiceAvailable(theme) {
    return !!(theme.INF.COMP.CharSounds && theme.CharSounds && theme.CharSounds.uri);
};
/* 取某角色的语音前缀 Character Voice Prefix */
function voicePrefix(cardname) {
    let t = nowTheme;
    if (!voiceAvailable(t)) { return null; };
    let card = cardname || nowCard || MGRConf.NowCard;
    const uri = t.CharSounds.conf?.[card]?.uri || t.CharSounds.uri[card];
    if (!uri) { return null; };
    return t.CharSounds.common + (uri.charAt(uri.length - 1) == "/" ? uri : uri + "/");
};
/* 主题语音播放 Theme Voice Play
   type: on / off / click / levelup / colle / change / power / win / lose / reset / exp / battle
   cardname: 指定角色，缺省使用当前角色 */
function charVoice(type, cardname) {
    let t = nowTheme;
    if (!t || !voiceAvailable(t)) { return false; };
    let $audio = $(".tpmSetting#themeSoundPlay");
    if ($audio.length == 0) {
        $audio = $(`<audio id="themeSoundPlay" class="tpmSetting" controls src="${nullimg}" type="audio/mp3" style="display:none"></audio>`);
        $audio.appendTo('body');
    };
    let node = $audio[0];
    /* 开关提示音不受语音开关限制 */
    if (type == "on") {
        node.loop = false;
        GTThemeMedia.play(node, t.CharSounds.common + t.CharSounds.uri.on + t.CharSounds.ext);
        playVoice = true;
        return node;
    };
    if (type == "off") {
        if (!playVoice) { return false; };
        node.loop = false;
        GTThemeMedia.play(node, t.CharSounds.common + t.CharSounds.uri.off + t.CharSounds.ext);
        playVoice = false;
        return node;
    };
    if (MGRConf.Voice != "checked") { return false; };
    let prefix = voicePrefix(cardname);
    if (!prefix) { return false; };
    // Use the same event and variant names as the preload inventory.
    const card = cardname || nowCard || MGRConf.NowCard;
    let clip = t.CharSounds.conf?.[card]?.[type];
    if (Array.isArray(clip)) { clip = clip[Math.floor(Math.random() * clip.length)]; }
    if (clip == null || clip === '') {
        if (type === 'click') { clip = Math.floor(Math.random() * 4); }
        else if (['levelup', 'colle', 'change', 'power', 'win', 'lose', 'reset', 'exp', 'battle'].includes(type)) { clip = type; }
        else { return false; }
    }
    const source = prefix + clip + t.CharSounds.ext;
    node.loop = false;
    /* 播前归零：同一 src 连续触发时保证从头重播 */
    try {
        node.pause();
        node.currentTime = 0;
    }
    catch (e) { };
    GTThemeMedia.play(node, source);
    /* 返回播放节点：调用方据此判断「是否正在播」，
       以便把结果语音/看板动作排到出击语音之后。 */
    return node;
};
/* 主题语音是否正在播放（用于排「出击语音 -> 结果语音」的顺序） */
function voicePlaying() {
    let $audio = $(".tpmSetting#themeSoundPlay");
    if ($audio.length == 0) { return false; };
    let node = $audio[0];
    return !!(node && (GTThemeMedia.loading(node) || (!node.paused && !node.ended && node.currentTime > 0)));
};


/*
  插件页面资产
  Page Assets
*/

/* CSS */
const SettingCssCommon = `
/* Settings are isolated from the game's typography and user theme colours. */
#settingIconBox, .gtp-settings {
    --blue: #4394ff;
    --ink: #f6f7fb;
    --muted: #a6aebb;
    --card: #21232c;
    --line: #363944;
    --surface: #12141c;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Yu Gothic UI", "Microsoft YaHei", sans-serif;
    -webkit-text-size-adjust: 100%;
    color-scheme: dark;
    text-align: left;
    color: var(--ink);
    box-sizing: border-box;
    -webkit-tap-highlight-color: transparent;
    zoom: var(--gtp-scale, 1);
}
#settingIconBox {
    position: fixed;
    touch-action: manipulation;
    z-index: 980;
    right: calc(var(--gtp-view-right, 0px) + max(16px, env(safe-area-inset-right)));
    bottom: calc(var(--gtp-view-bottom, 0px) + max(16px, env(safe-area-inset-bottom)));
    display: grid;
    place-items: center;
    border: 1px solid #ffffff30;
    border-radius: 50%;
    width: 48px;
    height: 48px;
    margin: 0;
    padding: 0;
    background: #222632f5;
    box-shadow: 0 3px 13px #080d223b;
    cursor: pointer;
}
#settingIconBox svg { width: 25px; height: 25px; fill: currentColor; pointer-events: none; }
#settingIconBox[aria-expanded=true] { visibility: hidden; }
#gtpSettingsShade {
    position: fixed;
    inset: 0;
    z-index: 2147483600;
    background: rgb(9 14 26 / 30%);
    touch-action: none;
}
.gtp-settings.settingBox {
    position: fixed;
    z-index: 2147483601;
    right: 18px;
    bottom: 18px;
    width: min(420px, 100% - 36px);
    height: 700px;
    max-height: calc(100% - 36px);
    max-height: calc(100dvh - 36px);
    display: flex;
    flex-direction: column;
    isolation: isolate;
    overflow: hidden;
    background: var(--surface);
    border: 6px solid #080a10;
    border-radius: 36px;
    box-shadow: 0 0 0 1px #535764, 0 18px 55px #0c11294d, 0 5px 14px #0003;
    margin: 0;
    padding: 0;
    font-size: 15px;
    line-height: 1.45;
    font-weight: 400;
    overflow-wrap: anywhere;
    overscroll-behavior: contain;
}
.gtp-settings, .gtp-settings * { box-sizing: border-box; }
.gtp-settings [hidden] { display: none !important; }
.gtp-settings :is(button, input, select, span, p):not(:where(.gtp-custom *)) {
    font: inherit;
    font-size: inherit !important;
    margin: 0;
}
.gtp-settings :is(button, input, select):not(:where(.gtp-custom *)) {
    color: inherit !important;
    border: 0;
    padding: 0;
    background: transparent !important;
    box-shadow: none;
    text-transform: none;
    border-radius: 0;
    touch-action: manipulation;
}
.gtp-settings :is(button, input[type=button], label, select, input[type=checkbox], input[type=radio]) {
    cursor: pointer;
}
#settingIconBox:focus-visible, .gtp-settings :focus-visible {
    outline: 3px solid #77b5ff;
    outline-offset: -3px;
}
.gtp-settings :focus:not(:focus-visible) { outline: none; }
.gtp-settings svg { display: block; flex: none; width: 21px; height: 21px; pointer-events: none; }
.gtp-settings .settingBoxHeader {
    touch-action: none;
    flex: none;
    display: grid;
    grid-template-columns: 44px 1fr 44px;
    align-items: start;
    gap: 5px;
    padding: 13px 12px 19px;
    min-height: 62px;
    background: var(--surface);
}
.gtp-settings .gtp-title {
    min-width: 0;
    margin: 0;
    color: var(--ink);
    text-align: center;
    font-family: inherit;
    font-weight: 650;
    font-size: 19px !important;
    line-height: 1.3;
    overflow-wrap: anywhere;

    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
}
.gtp-settings:focus { outline: 0; }
.gtp-settings .gtp-title span {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
}
.gtp-settings .settingBoxHeader .gtp-title { padding-top: 19px; }
.gtp-settings[data-gtp-parent] .settingBoxHeader {
    align-items: center;
    padding-block: 8px;
    box-shadow: inset 0 -1px 0 #ffffff0c;
}
.gtp-settings[data-gtp-parent] .gtp-title {
    flex-direction: row;
    justify-content: center;
    padding: 0;
    font-size: 17px !important;
}
.gtp-settings[data-gtp-parent] .gtp-tile,
.gtp-settings .gtp-category .gtp-tile { --icon-size: 32px; }
.gtp-settings .gtp-row.gtp-category { min-height: 58px; gap: 13px; touch-action: pan-y; }
.gtp-settings .gtp-row.gtp-category + .gtp-category::after { left: 60px; }
.gtp-settings .gtp-category .gtp-copy { line-height: 1.4; }
.gtp-settings .gtp-category .gtp-copy small {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
}
.gtp-settings .gtp-nav {
    border-radius: 50%;
    width: 44px;
    height: 44px;
    display: grid;
    place-items: center;
}
.gtp-settings .settingBoxBack svg { color: #79b3ff; width: 26px; height: 26px; }
.gtp-settings .settingBoxClose svg {
    box-sizing: content-box;
    border-radius: 50%;
    padding: 7px;
    width: 16px;
    height: 16px;
    color: #c6cbd6;
    background: #2b2e39;
}
.gtp-settings .settingBoxMain {
    position: relative;
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    overflow-x: hidden;
    overscroll-behavior-y: contain;
    -webkit-overflow-scrolling: touch;
    touch-action: pan-y;
    padding: 16px 16px 20px;
    scrollbar-width: thin;
    scrollbar-color: #515663 transparent;
    scroll-padding-block: 14px;
}
.gtp-settings .settingBoxMain.gtpDragging { cursor: grabbing; user-select: none; }
.gtp-settings .gtp-list {
    background: var(--card);
    border-radius: 18px;
    overflow: hidden;
}
.gtp-settings .gtp-row {
    width: 100%;
    min-width: 0;
    min-height: 51px;
    display: flex;
    gap: 12px;
    text-align: left;
    justify-content: space-between;
    align-items: center;
    padding: 9px 15px;
    margin: 0;
    font-weight: 450;
    color: var(--ink);
    position: relative;
    user-select: none;
}
.gtp-settings .gtp-row + .gtp-row::after {
    content: "";
    position: absolute;
    inset: 0 0 auto 15px;
    height: 1px;
    background: var(--line);
    pointer-events: none;
}
.gtp-settings .gtp-row .gtp-copy { flex: 1; min-width: 0; }
.gtp-settings .gtp-copy strong { display: block; font-weight: 550; }
.gtp-settings .gtp-copy small, .gtp-settings .gtp-meta {
    display: block;
    color: var(--muted);
    font-size: 13px;
    line-height: 1.45;
    margin-top: 3px;
    overflow-wrap: anywhere;
}
.gtp-settings .gtp-row > svg { color: #8992a5; width: 18px; height: 18px; }
.gtp-settings .gtp-note { padding: 0 15px 15px; color: var(--muted); font-size: 13px; }
.gtp-settings .gtp-reloadNotice {
    flex: none;
    margin: 0 14px 12px;
    padding: 8px 12px;
    border-radius: 12px;
    background: #20314e;
    color: #d2e4ff;
    font-size: 13px;
    line-height: 1.4;
    text-align: center;
}
.gtp-settings .gtp-list a.gtp-row { color: var(--ink) !important; text-decoration: none; }
.gtp-settings .gtp-tile {
    --icon-size: 62px;
    width: var(--icon-size);
    height: var(--icon-size);
    border-radius: 25%;
    flex: none;
    display: grid;
    place-items: center;
    overflow: hidden;
    background: linear-gradient(155deg, var(--tile-start), var(--tile-end));
    box-shadow: inset 0 1px 1px #ffffff52, inset 0 -2px 4px #0001, 0 4px 10px #08133238;
    color: white;
    font: normal 30px/1 "Segoe UI Emoji", "Apple Color Emoji", sans-serif;
    font-size: calc(var(--icon-size) * .52) !important;
}
.gtp-settings .gtp-tile svg { width: 58%; height: 58%; }
.gtp-settings .gtp-theme { --tile-start: #55afff; --tile-end: #4051ea; }
.gtp-settings .gtp-scripts { --tile-start: #42d8ab; --tile-end: #087073; }
.gtp-settings .gtp-kanban { --tile-start: #39dfa9; --tile-end: #008880; }
.gtp-settings .gtp-art { --tile-start: #ffa75b; --tile-end: #fc485d; }
.gtp-settings .gtp-voice { --tile-start: #ff6389; --tile-end: #da2364; }
.gtp-settings .gtp-names { --tile-start: #b17cff; --tile-end: #7946dc; }
.gtp-settings .gtp-cache { --tile-start: #48d3f9; --tile-end: #0876d8; }
.gtp-settings .gtp-display { --tile-start: #7c82ff; --tile-end: #4145b3; }
.gtp-settings .gtp-lang { --tile-start: #38d6ce; --tile-end: #00869c; }
.gtp-settings .gtp-about { --tile-start: #a0abbc; --tile-end: #525f7a; }
.gtp-settings .gtp-plugin { --tile-start: #526984; --tile-end: #26354e; }
.gtp-settings .gtp-hero {
    padding: 17px 15px;
    background: linear-gradient(115deg, #243655, #202637 86%) !important;
    gap: 14px;
}
.gtp-settings .gtp-hero .gtp-copy strong { font-size: 17px; font-weight: 650; }
.gtp-settings .gtp-hero .gtp-copy small { color: #c0cee3; }
.gtp-settings#gtp-themePicker .settingBoxMain > .gtp-list { background: transparent; overflow: visible; }
.gtp-settings #gtp-themeChoices h3 {
    margin: 0 10px 8px;
    color: var(--muted);
    font: 600 13px/1.5 -apple-system, "Segoe UI", sans-serif;
    font-size: 13px !important;
}
.gtp-settings #gtp-themeChoices .gtp-list + h3 { margin-top: 22px; }
.gtp-settings .gtp-themeChoice[aria-pressed=true] {
    background: #448cff18 !important;
    color: #9cc7ff !important;
    font-weight: 600;
}
.gtp-settings .gtp-themeChoice[aria-pressed=true]::before {
    content: "";
    width: 8px;
    height: 15px;
    border: solid #7bb5ff;
    border-width: 0 2px 2px 0;
    transform: translateY(-2px) rotate(45deg);
    flex: none;
    margin: 0 5px 0 0;
    order: 1;
}
.gtp-settings select option { background: var(--card); color: var(--ink); }
.gtp-settings .gtp-value { color: #8dbcff; font-size: 18px !important; font-style: normal; font-weight: 500; }
.gtp-settings .gtp-uninstall, .gtp-settings .gtp-removeTheme .gtp-value { color: #ff9c9f !important; }
/* Begin settings choices */
/* Shared settings rows and single-choice pages. Keep the native game UI untouched. */
.ac[hidden] { display: none !important; }
:is(.ac,.gtp-settings) button.gtp-choice {
    display: flex; align-items: center; gap: 10px; min-height: 52px; width: 100%;
    text-align: start; border-radius: 0; padding: 10px 15px; cursor: pointer;
    overflow-wrap: anywhere; touch-action: manipulation; font-weight: 500;
}
.ac button.gtp-choice {
    background: #151922; border-radius: 13px; font-size: 15px; padding-inline: 12px;
}
.gtp-choice .gtp-choiceLabel { flex: 1; min-width: 0; }
.gtp-choice .gtp-choiceValue {
    min-width: 0; max-width: 54%; color: #97c5ff; font-weight: 500;
    text-align: end; overflow-wrap: anywhere;
}
button.gtp-choice::before {
    content: ""; order: 1; width: 8px; height: 8px; flex: none;
    border: solid #8c98af; border-width: 2px 2px 0 0;
    margin: 0 3px 0 0; transform: rotate(45deg);
}
.gtp-choice:disabled { opacity: .6; }
.gtp-choicePage {
    color: #f6f7fb; font: 15px/1.45 -apple-system, BlinkMacSystemFont, "Segoe UI", "Yu Gothic UI", "Microsoft YaHei", sans-serif;
    min-width: 0; overflow-wrap: anywhere; text-align: start;
}
.gtp-choicePage * { box-sizing: border-box; min-width: 0; }
.gtp-choicePage .gtp-choiceHeader {
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    position: sticky; top: var(--choice-sticky, -1px); z-index: 1;
    background: #12141c; padding: 0 4px 6px 9px; margin-bottom: 3px;
    box-shadow: 0 -22px #12141c;
}
.gtp-choicePage .gtp-choiceHeader h3 {
    margin: 0; font: inherit; font-size: 16px !important; font-weight: 650; color: inherit;
}
.gtp-choicePage button.gtp-choiceBack, .gtp-choicePage button.gtp-option {
    display: flex; align-items: center; color: inherit; border: 0; cursor: pointer;
    touch-action: manipulation; background: transparent; text-align: start; font: inherit;
    white-space: normal; overflow-wrap: anywhere; min-height: 44px; padding: 0 6px;
}
.gtp-choicePage button.gtp-choiceBack { color: #96c4ff !important; flex: none; min-width: 44px; }
.gtp-choicePage .gtp-options { border-radius: 18px; background: #21232c; overflow: hidden; }
.gtp-choicePage button.gtp-option {
    position: relative; width: 100%; justify-content: space-between; gap: 14px;
    min-height: 52px; padding: 12px 17px; font-size: 15px !important;
    scroll-margin-block: calc(67px + var(--choice-sticky, 0px)) 8px; font-variant-numeric: tabular-nums;
}
.gtp-choicePage .gtp-option span { min-width: 0; flex: 1; }
.gtp-choicePage .gtp-option + .gtp-option::before {
    content: ""; position: absolute; inset: 0 0 auto 17px; height: 1px; background: #393d47;
}
.gtp-choicePage .gtp-option small {
    display: block; color: #b6c1d2; font-size: 13px; font-weight: 400; line-height: 1.5; margin-top: 4px;
}
.gtp-choicePage .gtp-option[aria-checked=true] {
    background: #283854 !important; color: #a1ceff !important; font-weight: 600;
}
.gtp-choicePage .gtp-option[aria-checked=true]::after {
    content: ""; width: 9px; height: 16px; margin-right: 4px; flex: none; transform: translateY(-2px) rotate(45deg);
    border: solid #78baff; border-width: 0 2px 2px 0;
}
.gtp-choicePage button:focus-visible { outline: 3px solid #77b5ff; outline-offset: -3px; }
@media (hover: hover) { .gtp-choicePage .gtp-option:hover { background-color: #303e53 !important; } }
.gtp-choicePage .gtp-option:active, .ac button.gtp-choice:active { background-color: #34476a !important; }
@media (prefers-reduced-motion: no-preference) {
    .gtp-choicePage { animation: gtp-choice-enter .16s ease-out; }
    @keyframes gtp-choice-enter { from { opacity: .5; transform: translateX(12px); } }
}
/* End settings choices */
.gtp-settings .gtp-row:not(.gtp-columnRow):has(:disabled) { opacity: .65; }
.gtp-settings .gtp-appError { color: #ff9c9f; margin: 10px 6px; }
.gtp-settings .gtp-custom :is(button, input, select, textarea) { max-width: 100%; }
.gtp-settings .gtp-switch {
    appearance: none;
    -webkit-appearance: none;
    position: relative;
    flex: none;
    width: 47px;
    height: 28px;
    border-radius: 18px;
    background: #545967 !important;
    transition: background-color .17s;
}
.gtp-settings .gtp-switch::before {
    content: "";
    display: block;
    position: absolute;
    left: 3px;
    top: 3px;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: white;
    box-shadow: 0 1px 3px #090e2850;
    transition: transform .18s ease-out;
}
.gtp-settings .gtp-switch:checked, .gtp-scriptToggle[aria-checked=true] .gtp-switch { background: var(--blue) !important; }
.gtp-settings .gtp-switch:checked::before, .gtp-scriptToggle[aria-checked=true] .gtp-switch::before { transform: translateX(19px); }
#gtp-scripts .settingBoxMain > .gtp-list { background: transparent; overflow: visible; }
#gtp-scripts .gtp-scriptCard { border-radius: 18px; background: var(--card); padding: 16px; }
#gtp-scripts h3 { color: var(--muted); font: 600 14px/1.45 system-ui; margin: 20px 10px 8px; }
#gtp-scripts .gtp-scriptCard h3 { color: var(--ink); font-size: 17px; margin: 0 0 14px; }
#gtp-scripts label, #gtp-scripts dt { color: var(--muted); font-weight: 500; font-size: 13px; margin: 0; }
#gtp-scripts .gtp-scriptButtons { display: flex; gap: 8px; margin-top: 8px; }
#gtp-scripts .gtp-scriptButtons button {
    min-height: 44px; flex: 1; padding: 9px 12px; border-radius: 12px;
    background: #343946 !important; font-size: 14px !important; font-weight: 600;
}
#gtp-scripts #gtp-scriptURL {
    min-width: 0; flex: 1; font-size: 16px !important; color: var(--ink) !important;
    background: #11151f !important; padding: 0 12px; border-radius: 11px;
}
#gtp-scripts input::placeholder { color: #98a3b7; opacity: 1; }
#gtp-scripts #gtp-scriptFetch { flex: none; }
#gtp-scripts :is(#gtp-scriptFetch, #gtp-scriptInstall) { color: white !important; background: #216bd6 !important; }
#gtp-scripts #gtp-scriptRemove { color: #ffaaa8 !important; }
#gtp-scripts #gtp-scriptInstall:disabled { opacity: .44; cursor: default; }
#gtp-scripts #gtp-scriptChoose {
    margin: 16px 0 0; border-top: 1px solid var(--line); padding: 15px 0 9px; color: #97c6ff !important;
}
#gtp-scripts #gtp-scriptChoose svg:first-child { color: #66e3ca; width: 24px; height: 24px; }
#gtp-scripts .gtp-scriptScope { padding: 8px 10px; }
#gtp-scripts .gtp-scriptDetails { display: flex; align-items: center; gap: 8px; text-align: left; min-height: 44px; }
#gtp-scripts .gtp-scriptDetails span { flex: 1; min-width: 0; }
#gtp-scripts .gtp-scriptDetails svg { width: 16px; color: #8992a5; }
#gtp-scripts .gtp-scriptToggle { display: grid; place-items: center; min-height: 44px; }
#gtp-scripts :is(.gtp-scriptDetails, .gtp-scriptButtons button):active { opacity: .72; }
#gtp-scripts .gtp-scriptCard strong { display: block; font-size: 18px; }
#gtp-scripts .gtp-row.gtp-meta { margin: 0; display: flex; }
#gtp-scripts .gtp-scriptCard p { margin: 10px 0; }
#gtp-scripts dl { margin: 12px 0 0; }
#gtp-scripts dd { margin: 2px 0 10px; user-select: text; }
#gtp-scripts #gtp-scriptSite { color: #85e5cc; font-weight: 600; }
#gtp-scripts .gtp-digest { color: var(--muted); font: 12px/1.5 monospace; word-break: break-all; }
#gtp-scripts summary { padding: 12px 0; color: #9ac8ff; cursor: pointer; }
#gtp-scripts pre {
    background: #10131a; color: #dfebff; border: none; border-radius: 12px; padding: 10px;
    white-space: pre; font: 13px/1.5 monospace; max-height: 230px; overflow: auto; user-select: text;
}
#gtp-scripts .gtp-scriptStatus, #gtp-scripts .gtp-scriptWarning {
    color: #ffdc9e; background: #393026; margin: 12px 0 4px; padding: 11px; border-radius: 12px;
    font-size: 13px !important; line-height: 1.5;
}
#gtp-scripts .gtp-scriptStatus a { display: block; padding-top: 10px; color: #9ac8ff !important; }
.gtp-settings .gtp-number {
    width: 86px;
    flex: none;
    display: flex;
    align-items: center;
    background: #131620;
    border-radius: 10px;
    padding-right: 10px;
    gap: 5px;
    color: #b3bccb;
    font-size: 13px !important;
    white-space: nowrap;
    font-style: normal;
}
.gtp-settings .gtp-number input {
    min-width: 0;
    width: 100%;
    height: 36px;
    color: #90c1ff !important;
    font-size: 16px !important;
    text-align: right;
    border-radius: 9px;
    font-variant-numeric: tabular-nums;
}
.gtp-settings .gtp-columnRow { gap: 6px; }
.gtp-settings .gtp-stepper {
    display: flex;
    flex: none;
    align-items: center;
    background: #131620;
    border-radius: 12px;
}
.gtp-settings .gtp-stepper button {
    width: 44px;
    height: 44px;
    font-size: 22px !important;
    line-height: 1;
    color: #90c1ff !important;
    border-radius: 12px;
}
.gtp-settings .gtp-stepper button:active { background: #ffffff18 !important; }
.gtp-settings .gtp-stepper button:disabled { opacity: .32; cursor: default; }
.gtp-settings .gtp-stepper input {
    appearance: textfield;
    width: 36px;
    height: 44px;
    text-align: center;
    font-size: 16px !important;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--ink) !important;
}
.gtp-settings .gtp-stepper input::-webkit-inner-spin-button,
.gtp-settings .gtp-stepper input::-webkit-outer-spin-button { appearance: none; margin: 0; }
.gtp-settings .gtp-cacheBody { padding: 15px; }
.gtp-settings .gtp-cacheInfo { font-size: 14px; line-height: 1.6; white-space: pre-line; }
.gtp-settings #KanbanPreloadNote { white-space: pre-line; }
.gtp-settings .gtp-actions { display: flex; flex-wrap: wrap; gap: 8px; margin: 13px 0; }
.gtp-settings .gtp-actions input {
    flex: 1 1 auto;
    min-height: 42px;
    min-width: 0;
    max-width: 100%;
    padding: 0 8px;
    font-size: 14px !important;
    font-weight: 600;
    border-radius: 11px;
    background: #303440 !important;
}
.gtp-settings .gtp-actions #KanbanPreload { flex-basis: 100%; color: white !important; background: #216bd6 !important; }
.gtp-settings .gtp-actions #KanbanCacheClearAll { color: #ff9b9c !important; }
.gtp-settings .gtp-actions input:disabled { opacity: .66; cursor: progress; }
.gtp-settings .gtp-language input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; }
.gtp-settings .gtp-language svg { visibility: hidden; color: #78b6ff; width: 22px; height: 22px; }
.gtp-settings .gtp-language input:checked + svg { visibility: visible; }
.gtp-settings .gtp-language:focus-within { outline: 2px solid var(--blue); outline-offset: -2px; }
.gtp-settings .gtp-text { color: var(--muted); margin: 6px 4px; }
@media (hover: hover) {
    .gtp-settings .gtp-row:hover, .gtp-settings .gtp-nav:hover { background-color: #ffffff0b !important; }
    .gtp-settings .gtp-actions input:hover, #settingIconBox:hover { filter: brightness(1.14); }
}
.gtp-settings .gtp-row:active, .gtp-settings .gtp-nav:active { background-color: #ffffff14 !important; }
.gtp-settings .gtp-actions input:active, #settingIconBox:active { transform: scale(.97); }

/* A self-contained wallpaper and a dock that stays reachable as more apps register. */
.gtp-settings#appBox {
    container-type: size;
    background:
        radial-gradient(ellipse 139% 69% at 118% 109%, #09132c 45%, #153366 71%, #296498 83%, #5daacb 91%, transparent 91.4%),
        radial-gradient(ellipse 138% 62% at -22% 99%, #142455 44%, #264b89 75%, #547ec7 91%, #87b7fe 99.6%, transparent 100%),
        radial-gradient(ellipse 95% 48% at 99% 76%, #ffbb8b 0%, #e87f9c 45%, transparent 100%),
        radial-gradient(ellipse 115% 78% at 0 35%, #315f9f, transparent 92%),
        linear-gradient(153deg, #0c1a38 3%, #283f80 36%, #785ea7 62%, #f3ad9a 90%);
}
.gtp-settings#appBox .settingBoxHeader {
    display: flex;
    justify-content: center;
    padding: clamp(35px, 7cqh, 65px) 0 clamp(20px, 5cqh, 48px);
    background: transparent;
    position: relative;
}
.gtp-settings#appBox .gtp-title {
    padding: 0;
    gap: 2px;
    color: white;
    font-weight: 500;
    text-shadow: 0 2px 10px #07162d48;
}
.gtp-settings#appBox .settingBoxClose { position: absolute; right: 12px; top: 10px; }
.gtp-settings#appBox .settingBoxClose svg { color: white; background: #ffffff20; }
.gtp-settings .gtp-clock {
    font-size: clamp(46px, 10cqh, 80px);
    line-height: 1.13;
    font-weight: 350;
    letter-spacing: -.035em;
    font-variant-numeric: tabular-nums;
}
.gtp-settings .gtp-date { font-size: 15px; line-height: 1.55; }
.gtp-settings#appBox .settingBoxMain {
    scrollbar-color: #ffffff65 transparent;
    padding: 9px 14px 20px;
    mask-image: linear-gradient(transparent, black 8px, black calc(100% - 14px), transparent);
}
.gtp-settings .gtp-appGrid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    align-items: start;
    gap: clamp(14px, 3cqh, 28px) 0;
    width: 100%;
}
.gtp-settings .gtp-app {
    display: flex;
    align-items: center;
    flex-direction: column;
    min-width: 0;
    width: 100%;
    padding: 3px 1px;
    gap: 7px;
    text-align: center;
    border-radius: 17px;
    font-size: 13px !important;
    font-weight: 550;
    line-height: 1.32;
    color: white !important;
}
.gtp-settings .gtp-appName {
    max-width: 100%;
    text-wrap: balance;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
    overflow-wrap: anywhere;
    text-shadow: 0 1px 4px #05163cbb, 0 0 10px #0b16365c;
}
.gtp-settings .gtp-app .gtp-tile {
    --icon-size: clamp(52px, 16cqw, 66px);
    transition: transform .15s ease-out, filter .15s ease-out;
}
.gtp-settings .gtp-app:active .gtp-tile { transform: scale(.9); filter: brightness(.86); }
.gtp-settings .gtp-dock {
    flex: none;
    width: auto;
    background: linear-gradient(145deg, #c9eaff34, #aec7f018), #0c183749;
    margin: 0 14px 17px;
    padding: 13px 0 10px;
    border: 1px solid #ffffff3b;
    border-radius: 28px;
    box-shadow: inset 0 1px #ffffff12, 0 6px 22px #00143f24;
}
@media (hover: hover) {
    .gtp-settings .gtp-app:hover:not(:active) .gtp-tile { transform: translateY(-2px); filter: brightness(1.08); }
}
@media (prefers-reduced-motion: reduce) {
    .gtp-settings .gtp-switch, .gtp-settings .gtp-switch::before, .gtp-settings .gtp-app .gtp-tile { transition: none; }
}
@media (max-width: 540px), (pointer: coarse) and (max-device-width: 940px) {
    .gtp-settings.settingBox {
        inset: var(--gtp-view-inset, 0);
        width: auto;
        height: auto;
        max-height: 100%;
        border: 0;
        border-radius: 0;
        padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);
        box-shadow: none;
    }
    .gtp-settings .settingBoxMain { padding-inline: 14px; }
    .gtp-settings .gtp-row { min-height: 54px; }
    .gtp-settings .gtp-hero { padding-block: 15px; }
}
@container (max-height: 550px) {
    .gtp-settings#appBox .settingBoxHeader { padding: 15px 0 8px; min-height: 52px; }
    .gtp-settings .gtp-clock { font-size: 36px; }
    .gtp-settings .gtp-date { font-size: 13px; }
    .gtp-settings .gtp-dock { margin-bottom: 8px; padding-block: 7px; }
    .gtp-settings .gtp-app .gtp-tile { --icon-size: 46px; }
    .gtp-settings .gtp-app { gap: 4px; }
}
@container (min-width: 545px) {
    .gtp-settings .gtp-appGrid:not(.gtp-dock) { grid-template-columns: repeat(6, minmax(0, 1fr)); }
    .gtp-settings .gtp-dock { width: 340px; align-self: center; }
}
@media (max-height: 490px) {
    .gtp-settings .settingBoxHeader { min-height: 48px; padding-block: 3px; align-items: center; }
    .gtp-settings .settingBoxHeader .gtp-title { flex-direction: row; justify-content: center; padding: 0; font-size: 16px !important; }
    .gtp-settings#appBox .gtp-title { gap: 14px; }
    .gtp-settings .gtp-title .gtp-tile { --icon-size: 30px; }
    .gtp-settings .settingBoxMain { padding-top: 8px; }
}

/* A single dialog with two independently scrolling panes. */
.gtp-settings.settingBox.gtp-split {
    --rail: clamp(218px, 34%, 300px);
    width: min(880px, 100% - 36px);
    display: grid;
    grid-template-columns: var(--rail) minmax(0, 1fr);
    grid-template-rows: auto minmax(0, 1fr) auto;
}
.gtp-settings.gtp-split .settingBoxHeader {
    grid-area: 1 / 1 / 2 / -1;
    grid-template-columns: 48px calc(var(--rail) - 48px) minmax(0, 1fr) 52px;
    padding: 8px 0;
    gap: 0;
    align-items: center;
    border-bottom: 1px solid #ffffff0e;
    box-shadow: none;
}
.gtp-settings.gtp-split .settingBoxHeader::before {
    content: attr(data-gtp-section);
    grid-area: 1 / 2;
    font-size: 16px;
    font-weight: 650;
    padding-right: 8px;
    line-height: 1.3;
}
.gtp-settings.gtp-split .settingBoxBack { grid-area: 1 / 1; justify-self: center; }
.gtp-settings.gtp-split .gtp-title { grid-area: 1 / 3; margin-left: 48px; }
.gtp-settings.gtp-split .settingBoxClose { grid-area: 1 / 4; }
.gtp-settings.gtp-split .settingBoxMain { grid-area: 2 / 2; padding: 18px; }
.gtp-settings.gtp-split .gtp-reloadNotice { grid-area: 3 / 2; margin: 0 18px 14px; }
.gtp-settings .gtp-sidebar {
    grid-area: 2 / 1 / -1 / 2;
    min-height: 0;
    overflow: hidden auto;
    overscroll-behavior: contain;
    touch-action: pan-y;
    padding: 14px 10px;
    background: #191c26;
    border-right: 1px solid #ffffff12;
    scrollbar-width: thin;
    scrollbar-color: #515663 transparent;
}
.gtp-settings .gtp-sidebar .gtp-list { background: none; border-radius: 0; }
.gtp-settings .gtp-sidebar .gtp-category {
    min-height: 54px;
    padding: 8px 11px;
    gap: 11px;
    border-radius: 12px;
}
.gtp-settings .gtp-sidebar .gtp-category + .gtp-category { margin-top: 3px; }
.gtp-settings .gtp-sidebar .gtp-category::after,
.gtp-settings .gtp-sidebar .gtp-category > svg { display: none; }
.gtp-settings .gtp-sidebar .gtp-category[aria-current="page"] {
    background: #285db8 !important;
    color: #fff !important;
}
.gtp-settings .gtp-sidebar .gtp-category[aria-current="page"] small { color: #e3efff; }
.gtp-settings .gtp-sidebar .gtp-category .gtp-copy small { -webkit-line-clamp: 1; }
@media (pointer: coarse), (max-width: 940px) {
    .gtp-settings.settingBox.gtp-split {
        inset: var(--gtp-view-inset, 0);
        width: auto;
        height: auto;
        max-height: 100%;
        padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);
        border: none;
        border-radius: 0;
        box-shadow: none;
    }
}
@media (max-height: 490px) {
    .gtp-settings.gtp-split .settingBoxHeader { padding-block: 4px; }
    .gtp-settings.gtp-split .settingBoxHeader::before { font-size: 14px; }
    .gtp-settings.gtp-split .settingBoxMain { padding: 12px 14px; }
    .gtp-settings.gtp-split .gtp-reloadNotice { margin: 0 14px 10px; }
    .gtp-settings.gtp-split .gtp-sidebar { padding: 8px; }
    .gtp-settings .gtp-sidebar .gtp-category { min-height: 44px; padding: 6px 10px; font-size: 14px !important; }
    .gtp-settings .gtp-sidebar .gtp-category .gtp-tile { --icon-size: 28px; }
    .gtp-settings .gtp-sidebar .gtp-category .gtp-copy small { display: none; }
}
@media (max-height: 340px) {
    .gtp-settings.gtp-split .settingBoxHeader { padding-block: 1px; }
    .gtp-settings.gtp-split .gtp-sidebar { padding-block: 4px; }
    .gtp-settings .gtp-sidebar .gtp-category + .gtp-category { margin-top: 0; }
    .gtp-settings.gtp-split .settingBoxMain .gtp-row { min-height: 48px; }
}
`
    , CharCssPC = `
/* Scope the card grid to its AJAX list. Other col-sm-* rows belong to the game. */
.gtp-game .row > .row { margin-inline: 0; }
.gtp-game #backpacks > .dropup.btn {
    height: auto !important;
    min-height: 60px;
    white-space: normal;
    margin: 5px 0 !important;
}
.gtp-game #backpacks > .dropup > .row {
    display: grid;
    grid-template-columns: minmax(0, 1.35fr) minmax(140px, auto) minmax(0, 2fr);
    align-items: center;
    gap: 6px 12px;
    margin: 0;
}
.gtp-game #backpacks > .dropup > .row::before,
.gtp-game #backpacks > .dropup > .row::after { display: none; }
.gtp-game #backpacks > .dropup > .row > [class*="col-sm-"] {
    width: auto;
    min-width: 0;
    padding: 0;
    line-height: 1.5;
    text-indent: 0 !important;
    overflow-wrap: anywhere;
}
.gtp-game #backpacks .dropup .progress { margin: 4px 0 0; }
.gtp-game #backpacks .dropup .progress-bar { white-space: nowrap; }
.gtp-game .HeadFG { width: 48px; height: 48px; object-fit: contain; vertical-align: middle !important; }
.gtp-game :is(#carding > .row > img, img#CGimg) { max-width: 100%; height: auto; }
`
    , CharCssPhone = CharCssPC + `
.gtp-game .gtp-statToggle { display: none; }
.gtp-game #carding .text-info.fyg_lh60 {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 4px;
    margin-bottom: 8px;
    line-height: 1.5;
}
.gtp-game #carding .text-info.fyg_lh60 > span:first-child { font-size: clamp(24px, 2.6vw, 32px) !important; }
.gtp-game #carding .col-xs-4 .with-padding { padding-inline: 2px; font-size: 13px; }
.gtp-game #carding .fyg_tc > .btn.fyg_colpzbg.fyg_mp3 {
    width: min(60px, 25% - 6px) !important;
    height: 86px !important;
}
.gtp-game #carding .fyg_tc > .btn.fyg_colpzbg img { height: auto; }
@media (max-width: 991px) {
    .gtp-game #backpacks > .dropup > .row {
        grid-template-columns: minmax(0, 1fr) auto;
    }
    .gtp-game #backpacks > .dropup > .row > .col-sm-8 { grid-column: 1 / -1; }
    .gtp-game #backpacks > .dropup.btn { padding: 10px 12px; border-radius: 12px; }
    .gtp-game #backpacks .dropup .col-sm-2.fyg_tl { text-align: right; }
    .gtp-game #backpacks .dropup .fyg_f24 { font-size: 18px; }
    .gtp-game .HeadFG { height: 36px; width: 36px; }
    .gtp-game #carding .fyg_tl > .with-padding { margin: 0 0 4px; padding: 6px 8px; }
    .gtp-game #carding > .row > img { max-height: 24vh; object-fit: contain; }
    .gtp-game #carding .gtp-statToggle {
        display: flex;
        justify-content: space-between;
        align-items: center;
        width: 100%;
        min-height: 44px;
        margin-top: 6px;
        padding: 8px;
        text-align: left;
        background: transparent;
        color: var(--gtp-blue, #245dad);
        border: 0;
        border-top: 1px solid var(--gtp-border, #ddd);
        font-weight: 600;
        touch-action: manipulation;
    }
    .gtp-game .gtp-statToggle::after {
        content: "";
        width: 8px;
        height: 8px;
        margin: 0 6px 4px;
        border: solid currentColor;
        border-width: 0 2px 2px 0;
        transform: rotate(45deg);
    }
    .gtp-game .gtp-statToggle[aria-expanded=true]::after { transform: rotate(225deg); margin-top: 6px; }
    .gtp-game .gtp-statToggle[aria-expanded=false] + .fyg_tl { display: none; }
    .gtp-game .nav-justified {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        margin-bottom: 4px;
    }
    .gtp-game .nav-justified > li { display: block; width: auto; }
    .gtp-game .nav-justified > li > a {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 44px;
        height: 100%;
        padding: 6px 1px;
        margin: 0;
        white-space: normal;
        font-size: clamp(13px, 4vw, 16px);
    }
}
`
    , PKCssPC = `
.gtp-game #pk_text .col-md-6 > .alert,
.gtp-game #pk_text .col-md-6 > .alert > .row > .col-md-7 { height: 100%; }
`
    , PKCssPhone = PKCssPC + `
@media (max-width: 991px) {
    .gtp-game #pklist > .row.panel-body {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
        padding: 8px 0;
        margin: 0;
    }
    .gtp-game #pklist > .row.panel-body::before,
    .gtp-game #pklist > .row.panel-body::after { display: none; }
    .gtp-game #pklist > .row.panel-body > div { width: auto; min-width: 0; padding: 0; }
    .gtp-game #pklist > .row.panel-body:has(.btn-block) { grid-template-columns: 1fr; }
    .gtp-game #pklist .btn-block.fyg_lh30 { line-height: 1.6; padding: 10px 6px; }
    .gtp-game #pklist span.fyg_lh60 { font-size: 24px !important; line-height: 1.55; }
    .gtp-game #pklist .alert { margin-bottom: 4px; }
    .gtp-game #pk_text img { max-width: 100%; height: auto; }
    .gtp-game #pk_text .col-md-6 > .alert { height: auto; }
}
`
    , GTPCssCommon = () => {
        const iconSize = useMobileLayout ? 'clamp(44px, 13vmin, 56px)' : Math.floor(MGRConf.IconSize) + 'px';
        const iconLine = useMobileLayout ? '1.1' : (Math.floor(MGRConf.IconSize * 3.1 / 5) - 1) + 'px';
        return `
/* 仓库装备图标大小与背景适配 Icon Size & Background Fit
   注意：4.x 主题包的 Style.dfbacksize / eqbacksize 存放的是「整条声明」
   （形如 "background-size:100% 100%;"），必须取出其值再拼装，
   否则会生成 background-size:background-size:100% 100%; 这种非法声明，
   浏览器整条丢弃，图标背景与稀有度边框就会失效。 */
.btn.fyg_mp3 {
    width:${iconSize} !important;
    height:${iconSize} !important;
    line-height:${iconLine};
    background-size:${cssDeclValue(nowTheme.Style.dfbacksize)};
}
.btn.fyg_tr.fyg_mp3 {
    width: 263px !important;
    height: 40px !important;
}
.btn.fyg_tl.fyg_mp3 {
    width: 263px !important;
    height: 40px !important;
}
.btn.fyg_tc.fyg_mp3 {
    width: 536px !important;
    height: 40px !important;
}
.btn.fyg_colpzbg.fyg_mp3 {
    width:${iconSize} !important;
    height:${iconSize} !important;
    background-size:${cssDeclValue(nowTheme.Style.eqbacksize)};
}
.img-rounded {
    width:${iconSize};
    height:${iconSize};
}
.smallcardimg {
    width:${iconSize};
    height:${iconSize};
}
.btn.fyg_colpzbg.fyg_colpz01.fyg_mp3.fyg_tc,
.btn.fyg_colpzbg.fyg_colpz02.fyg_mp3.fyg_tc,
.btn.fyg_colpzbg.fyg_colpz03.fyg_mp3.fyg_tc,
.btn.fyg_colpzbg.fyg_colpz04.fyg_mp3.fyg_tc,
.btn.fyg_colpzbg.fyg_colpz05.fyg_mp3.fyg_tc {
    width: 60px !important;
    height: 100px !important;
    line-height: 24px;
}
/* Keep inline equipment counters inside the icon, even for the two-line variants. */
.gtp-game :is(#beachall, #wares, #backpacks) .btn.fyg_colpzbg.fyg_mp3 {
    display: inline-flex;
    flex-direction: column;
    align-items: flex-end;
    justify-content: flex-end;
    line-height: 1.1;
    padding: 2px;
    color: white;
    text-shadow: 0 1px 2px #111, 0 0 3px #111, 0 0 5px #111;
}
.gtp-game :is(#beachall, #wares, #backpacks) .btn.fyg_colpzbg.fyg_mp3 :is(h4, .fyg_f18) {
    margin: 0;
    font-size: 13px;
    line-height: 1.1;
}
.gtp-game #carding .btn.fyg_mp3 img { max-width: 100%; max-height: 60px; object-fit: contain; }
`;
    }
    , inventoryGrid = '.gtp-game :is(#wares, #beachall, #backpacks > .alert-success):has(> .btn.fyg_colpzbg.fyg_mp3)'
    , GTPCssPhone = `
/* 移动视图样式适配 Mobile Layout Style */
.gtp-game {
    width: 100% !important;
    max-width: 1200px;
    box-sizing: border-box;
    padding: max(8px, env(safe-area-inset-top)) max(10px, env(safe-area-inset-right))
             calc(64px + env(safe-area-inset-bottom)) max(10px, env(safe-area-inset-left));
    overflow-wrap: anywhere;
}
.gtp-game .row { margin-inline: 0; }
.gtp-game :is(.modal-dialog, .dropdown-menu), .modal .modal-dialog {
    max-width: calc(100vw - 24px);
    margin-inline: auto;
}
.gtp-game :is(.btn, .dropdown-menu > li > a, .label, .fyg_nw) { white-space: normal; }
.gtp-game :is(.btn, input, select, textarea, img) { max-width: 100%; }
.gtp-game .btn.fyg_mp3:not(.fyg_colpzbg):is(.fyg_tc, .fyg_tr, .fyg_tl) {
    max-width: calc(100% - 6px);
    min-height: 44px;
    height: auto !important;
    line-height: 1.5;
}
.gtp-game p:is(.with-padding, .alert):has(> .pull-right) {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 2px 8px;
    border-radius: 7px;
    line-height: 1.55;
}
.gtp-game p:is(.with-padding, .alert) > .pull-right {
    order: 1;
    margin-left: auto;
    text-align: right;
    font-variant-numeric: tabular-nums;
}
.gtp-game .gtp-game-nav {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 6px;
}
.gtp-game .gtp-game-nav > .btn {
    font-size: 16px;
    min-height: 44px;
    padding: 6px 3px;
    margin: 0;
    line-height: 1.35;
}
@media (max-width: 991px) {
    .gtp-game { font-size: 14px; line-height: 1.55; }
    .gtp-game .panel { border-radius: 12px; margin-bottom: 12px; }
    .gtp-game .panel-heading {
        border-radius: 11px 11px 0 0;
        padding: 10px 12px;
        font-size: 16px;
    }
    .gtp-game .panel-heading:not(:first-child) { border-radius: 0; }
    .gtp-game .panel-body { padding: 10px; border-radius: inherit; }
    .gtp-game .panel-heading + .panel-body { border-top-left-radius: 0; border-top-right-radius: 0; }
    .gtp-game .row > [class*="col-md-"] { padding-inline: 0; }
    .gtp-game .panel-body[style*="letter-spacing"] { letter-spacing: normal !important; }
    .gtp-game .alert { padding: 10px; border-radius: 9px; margin-bottom: 10px; }
    .gtp-game hr { margin: 12px 0; }
    .gtp-game :is(.fyg_f18, input, select, textarea) { font-size: 16px; }
    .gtp-game .fyg_f24 { font-size: 20px; }
    .gtp-game .fyg_lh40 { line-height: 1.75; }
    .gtp-game .btn:not(.fyg_mp3, .dropup) {
        min-height: 44px;
        border-radius: 8px;
        touch-action: manipulation;
    }
    .gtp-game .btn-lg { line-height: 1.5; font-size: 16px; }
    .gtp-game .btn-group > .btn { float: none; margin: 0; }
    .gtp-game .input-group :is(input, .btn) { min-height: 44px; white-space: nowrap; }
    .gtp-game .panel-heading:has(.btn-group, .pull-right) {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 14px;
    }
    .gtp-game .panel-heading .btn-group { max-width: 100%; }
    .gtp-game .panel-heading .btn-group .btn { width: 100%; padding: 8px; }
    .gtp-game #xydiv .fyg_mp8 { margin: 7px 0; padding: 10px; }
    .gtp-game #xydiv > .row { clear: both; padding-top: 2px; }
    .gtp-game :is(#bssc > .row, #gifsall > .row, #gemd .row.fyg_tc) {
        display: grid;
        gap: 6px;
        grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    .gtp-game :is(.nav-justified, #bssc > .row, #gifsall > .row, #gemd .row.fyg_tc)::before,
    .gtp-game :is(.nav-justified, #bssc > .row, #gifsall > .row, #gemd .row.fyg_tc)::after { display: none; }
    .gtp-game :is(#bssc > .row, #gifsall > .row, #gemd .row.fyg_tc) > div {
        width: auto;
        min-width: 0;
        padding: 0;
    }
    .gtp-game #bssc .col-sm-6, .gtp-game #gemd .row.fyg_tc > .col-sm-12 { grid-column: 1 / -1; }
    .gtp-game #bssc .btn { padding: 8px 2px; height: 100%; }
    .gtp-game #gifsall > .row { grid-template-columns: repeat(6, minmax(0, 1fr)); }
    .gtp-game #gifsall .btn { padding: 4px 1px; line-height: 1.55; }
    .gtp-game #gemd .alert.fyg_lh30 { margin: 0; line-height: 1.7; height: 100%; }
    .gtp-game #gemd .panel .panel-body { padding: 6px; }
    .gtp-game #gemd .col-sm-8.fyg_tr { text-align: left; }
}
/* The mobile host owns the rendered size, including on large screens.
   Use the stable viewport height to avoid jumps when browser toolbars retract. */
#Main.Kanban {
    --gtp-board-width: min(50vw, 42vh, 300px);
    width: var(--gtp-board-width) !important;
    height: calc(var(--gtp-board-width) * 5 / 6) !important;
}
@supports (height: 1svh) {
    #Main.Kanban { --gtp-board-width: min(50vw, 42svh, 300px); }
}
#Main.Kanban.Model3D { height: calc(var(--gtp-board-width) * 43 / 42) !important; }
#Main.Kanban #Canvas.Kanban { width: 100% !important; height: 100% !important; }
@media (max-width: 619px) {
    .gtp-game .gtp-game-nav { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .gtp-game .gtp-game-nav > .btn { font-size: 15px; }
    .gtp-game .panel-heading .btn-group { width: 100%; }
    .gtp-game #gemd .row.fyg_tc { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .gtp-game #gifsall > .row { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
/* Keep the requested count after rotation. Cap wide cells and center the tracks. */
.gtp-game { --gtp-icon-columns: ${MGRConf.IconColumns}; }
${inventoryGrid} {
    container-type: inline-size;
    display: grid;
    grid-template-columns: repeat(var(--gtp-icon-columns), minmax(0, min(24vmin, 96px)));
    justify-content: center;
    gap: clamp(2px, 7.5vmin / var(--gtp-icon-columns), 8px);
}
${inventoryGrid}::before, ${inventoryGrid}::after { position: absolute; }
${inventoryGrid} > br { display: none; }
${inventoryGrid} > :not(.btn.fyg_mp3) { grid-column: 1 / -1; }
/* Stacked items (.fyg_tc) can precede the equipment in the same backpack. */
.gtp-game #backpacks > .alert-success > :nth-child(1 of .btn.fyg_colpzbg.fyg_mp3:not(.fyg_tc)) {
    grid-column-start: 1;
}
${inventoryGrid} > .btn.fyg_mp3 {
    box-sizing: border-box;
    margin: 0;
    padding: clamp(0px, 10cqi / var(--gtp-icon-columns) - 2px, 2px);
    font-size: clamp(9px, 35cqi / var(--gtp-icon-columns), 13px);
    width: 100% !important;
    height: auto !important;
    aspect-ratio: 1;
    min-width: 0;
    min-height: 0;
    align-self: start;
}
${inventoryGrid} > .btn.fyg_mp3 :is(h4, .fyg_f18) { font-size: inherit; }
`
    , KanbanCss = `
.Kanban.Spine#Canvas { display: block; }
${useMobileLayout ? '' : `.Kanban.Image#Main {
    width: ${3.6 * Math.floor(MGRConf.KanbanSize)}px;
    height: ${3 * Math.floor(MGRConf.KanbanSize)}px;
}`}
.Kanban.Image#Canvas {
    width: 100%;
    height: 100%;
    overflow: hidden;
    display: flex;
    justify-content: center;
    align-items: center;
}
.Kanban.Image#Image {
    width: ${imageKanbanResize()}%;
    height: ${imageKanbanResize()}%;
    object-fit: contain;
    object-position: center bottom;
    display: block;
}
`;


/* CSS Switch */
let SettingCss, GPTCss, NightCss;

/* 夜间模式 Night Mode */
browserNightMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
function nightModeCheck() {
    if (MGRConf.NightMode == "checked") { return true; };
    return MGRConf.AutoNight == "checked" && browserNightMode;
};
NightCss = `
/* 夜间模式 Night Mode. Let the active pack supply the base palette.
   Keep game colors out of settings, third-party apps and the 3D viewer. */
:root {
    color-scheme: dark;
    --gtp-bg: ${nowTheme.Style.night.bgcr};
    --gtp-panel: ${nowTheme.Style.night.panelcr};
    --gtp-border: ${nowTheme.Style.night.bordercr};
    --gtp-text: ${nowTheme.Style.night.textcr};
    --gtp-link: ${nowTheme.Style.night.linkcr};
    --gtp-raised: color-mix(in srgb, var(--gtp-panel) 90%, #abbfdc);
    --gtp-edge: color-mix(in srgb, var(--gtp-border) 80%, #abc2df);
    --gtp-ink: color-mix(in srgb, var(--gtp-text) 54%, white);
    --gtp-blue: color-mix(in srgb, var(--gtp-link) 64%, white);
    --gtp-picked: color-mix(in srgb, var(--gtp-panel) 76%, var(--gtp-link));
}
html, body { background-color: var(--gtp-bg) !important; color: var(--gtp-text) !important; }
.gtp-game, .modal, .popover { color: var(--gtp-ink); }
.gtp-game :is(.btn, .alert) { transition: box-shadow .15s ease; }
@media (prefers-reduced-motion: reduce) {
    .gtp-game :is(.btn, .alert) { transition: none; }
    .gtp-game .progress.active .progress-bar { animation: none; }
}
.gtp-game :is(.panel, .panel-body, .well, .table, .list-group-item),
.modal :is(.modal-content, .modal-body), .popover, .popover-content, .dropdown-menu {
    background-color: var(--gtp-panel) !important;
    color: var(--gtp-ink) !important;
    border-color: var(--gtp-border) !important;
}
.gtp-game :is(.panel-heading, .panel-footer), .modal :is(.modal-header, .modal-footer),
.popover-title, .gtp-game .table th, .gtp-game .table-striped > tbody > tr:nth-child(odd) {
    background-color: var(--gtp-raised) !important;
    color: var(--gtp-ink) !important;
    border-color: var(--gtp-border) !important;
}
:where(.gtp-game, .modal, .popover) :is(hr, th, td, .nav, .nav-secondary > li > a) {
    border-color: var(--gtp-border) !important;
}
:where(.gtp-game, .modal, .popover, .dropdown-menu) a { color: var(--gtp-blue) !important; }
:where(.gtp-game, .modal) :is(input, textarea, select, .input-group-addon) {
    color: var(--gtp-ink) !important;
    background-color: var(--gtp-bg) !important;
    border-color: var(--gtp-edge) !important;
}
:where(.gtp-game, .modal) :is(input, textarea)::placeholder { color: var(--gtp-text); }
:where(.gtp-game, .modal) :focus-visible { outline: 2px solid var(--gtp-blue); outline-offset: 2px; }

/* Bare ZUI buttons include the navigation, combat actions and card grid.
   The item buttons carry unique background images and rarity colors. */
:where(.gtp-game, .modal, .popover) .btn:not(.fyg_mp3) {
    color: var(--gtp-ink) !important;
    background-color: var(--gtp-raised) !important;
    border-color: var(--gtp-edge) !important;
    text-shadow: none;
    box-shadow: none;
}
:where(.gtp-game, .modal) .btn-primary { --gtp-button: #265ab0; }
:where(.gtp-game, .modal) .btn-info { --gtp-button: #11647a; }
:where(.gtp-game, .modal) .btn-success { --gtp-button: #166549; }
:where(.gtp-game, .modal) .btn-warning { --gtp-button: #8a5014; }
:where(.gtp-game, .modal) .btn-danger { --gtp-button: #983946; }
:where(.gtp-game, .modal) .btn:is(.btn-primary, .btn-info, .btn-success, .btn-warning, .btn-danger):not(.fyg_mp3) {
    color: #fff !important;
    background-color: var(--gtp-button) !important;
    border-color: color-mix(in srgb, var(--gtp-button) 70%, white) !important;
}
.gtp-game .nav > li:is(.active, :hover) > a, .dropdown-menu > li:is(.active, :hover) > a,
.gtp-game .table-hover > tbody > tr:hover, .gtp-game .list-group-item.active {
    color: var(--gtp-ink) !important;
    background-color: var(--gtp-picked) !important;
    border-color: var(--gtp-link) !important;
}
.gtp-game .label-outline { background-color: transparent !important; color: var(--gtp-blue) !important; }
.gtp-game .label-info:not(.label-outline) { background-color: #205569; color: #d0faff; }
.gtp-game .progress { background-color: var(--gtp-bg); }
.gtp-game .progress-bar { background-color: #295fae; color: white; }
@media (hover: hover) {
    :where(.gtp-game, .modal) .btn:not(.fyg_mp3, :disabled, .disabled):hover {
        box-shadow: inset 0 0 0 1px var(--gtp-blue);
    }
}
:where(.gtp-game, .modal) .btn:not(.fyg_mp3):active { box-shadow: inset 0 0 0 2px var(--gtp-link); }

/* Preserve the meaning of the stat colors on a dark surface. */
:where(.gtp-game, .modal, .popover) :is(.alert, .hl-gray, .hl-default, .bg-gray, .bg-default, .text-gray, .text-muted, .fyg_colpz01) { --gtp-tone: var(--gtp-text); }
:where(.gtp-game, .modal, .popover) :is(.alert-primary, .hl-primary, .bg-primary, .text-primary) { --gtp-tone: var(--gtp-blue); }
:where(.gtp-game, .modal, .popover) :is(.alert-info, .hl-info, .bg-info, .text-info, .fyg_colpz02) { --gtp-tone: #78dae9; }
:where(.gtp-game, .modal, .popover) :is(.alert-success, .hl-success, .bg-success, .text-success, .fyg_colpz03) { --gtp-tone: #8ddfae; }
:where(.gtp-game, .modal, .popover) :is(.alert-warning, .hl-warning, .bg-warning, .text-warning, .fyg_colpz04) { --gtp-tone: #ffd087; }
:where(.gtp-game, .modal, .popover) :is(.alert-danger, .hl-danger, .bg-danger, .text-danger, .fyg_colpz05) { --gtp-tone: #ffaaa1; }
:where(.gtp-game, .modal, .popover) :is(.alert-special, .hl-special, .bg-special, .text-special, .fyg_colpz06) { --gtp-tone: #cdb3ff; }
:where(.gtp-game, .modal, .popover) :is(.alert, [class*="hl-"], .bg-gray, .bg-default, .bg-primary, .bg-info, .bg-success, .bg-warning, .bg-danger, .bg-special) {
    color: var(--gtp-tone, var(--gtp-ink)) !important;
    background-color: var(--gtp-raised) !important;
    background-color: color-mix(in srgb, var(--gtp-panel) 90%, var(--gtp-tone, var(--gtp-text))) !important;
    border-color: color-mix(in srgb, var(--gtp-panel) 68%, var(--gtp-tone, var(--gtp-text))) !important;
}
:where(.gtp-game, .modal, .popover) :is(.text-gray, .text-muted, .text-primary, .text-info, .text-success, .text-warning, .text-danger, .text-special,
    .fyg_colpz01, .fyg_colpz02, .fyg_colpz03, .fyg_colpz04, .fyg_colpz05, .fyg_colpz06) { color: var(--gtp-tone) !important; }
.gtp-game #carding .btn.fyg_colpzbg { background-color: var(--gtp-raised) !important; text-shadow: none; }
.gtp-game .btn.fyg_mp3:not(.fyg_colpzbg, [class*="fyg_colpz0"]) {
    background-color: var(--gtp-panel) !important;
    color: var(--gtp-ink) !important;
    border-color: var(--gtp-edge) !important;
}
.gtp-game #backpacks > .dropup.btn {
    background-color: var(--gtp-raised) !important;
    border-color: var(--gtp-edge) !important;
    color: var(--gtp-blue) !important;
}
.gtp-game #backpacks > .dropup.btn:is([style*="ddddff" i], [style*="221, 221, 255"]) {
    background-color: var(--gtp-picked) !important;
    border-color: var(--gtp-link) !important;
    box-shadow: inset 3px 0 var(--gtp-link);
}
`;

function nightCssSwitch() {
    let $night = $("style#GTPNightCss");
    if (nightModeCheck()) {
        if ($night.length == 0) {
            $('head').append(`<style id="GTPNightCss">${NightCss}</style>`);
        }
        else {
            $night.html(NightCss);
        };
    }
    else if ($night.length > 0) {
        $night.remove();
    };
};

/* 构建 GTP 全局样式 Build GTP Global CSS（受图标大小 / 移动视图影响） */
function buildGPTCss() {
    let css = GTPCssCommon() + KanbanCss + (useMobileLayout ? GTPCssPhone : "");
    if (window.location.href.indexOf("fyg_equip.php") > -1) {
        css += useMobileLayout ? CharCssPhone : CharCssPC;
    };
    if (window.location.href.indexOf("fyg_pk.php") > -1) {
        css += useMobileLayout ? PKCssPhone : PKCssPC;
    };
    return css;
};

/* 主题自定义样式 Theme Custom Style */
function themeStyleCss() {
    let bg = nowTheme.INF.COMP.Style ? nowTheme.Style.kanbanbg : "";
    if (!bg) {
        if (nowTheme.INF.COMP.ImageKanban && nowTheme.ImageKanban) { bg = nowTheme.ImageKanban.bg; }
        else if (nowTheme.INF.COMP.SpineKanban && nowTheme.SpineKanban) { bg = nowTheme.SpineKanban.bg.url; };
    };
    if (!bg) { return ""; };
    return `#divkanban:hover, .Kanban#Main:hover {\n    background: url(${bg});\n    background-size: cover;\n}\n`;
};

SettingCss = SettingCssCommon;
GPTCss = buildGPTCss();

/* The game wraps its pages in an inline 1200px container, without a viewport tag.
   Attach once to the permanent wrapper. AJAX replaces the panels underneath it. */
function prepareGameLayout() {
    const home = document.querySelector?.('button.btn-lg[onclick*="fyg_index.php"]');
    const game = home?.closest?.('body > div') || document.querySelector?.('body > div[style*="1200px"]');
    if (!game?.classList) { return; }
    game.classList.add('gtp-game');
    const nav = home || game.querySelector('.panel-body > div > button.btn.btn-lg');
    nav?.parentElement?.classList.add('gtp-game-nav');
    if (useMobileLayout && !document.querySelector('meta[name="viewport" i]')) {
        const viewport = document.createElement('meta');
        viewport.name = 'viewport';
        viewport.content = 'width=device-width, initial-scale=1, viewport-fit=cover';
        document.head.appendChild(viewport);
    }
}

/* Keep inventory tabs in reach. Card refreshes replace the stats along with the name. */
let cardStatsOpen = false;
function syncCardStats() {
    if (!useMobileLayout) { return; }
    const block = document.querySelector?.('.gtp-game #carding > .row > .fyg_tl');
    if (!block?.querySelector?.('p.with-padding') || block.previousElementSibling?.classList.contains('gtp-statToggle')) { return; }
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'gtp-statToggle';
    toggle.textContent = SelLang.menu.CardStats;
    toggle.setAttribute('aria-expanded', String(cardStatsOpen));
    toggle.addEventListener('click', () => {
        cardStatsOpen = !cardStatsOpen;
        toggle.setAttribute('aria-expanded', String(cardStatsOpen));
    });
    block.before(toggle);
}

function insCss() {
    prepareGameLayout();
    $('head').append(`<style id="GTPCss">${GPTCss}</style>`);
    let themeCss = themeStyleCss();
    if (themeCss) {
        $('head').append(`<style id="GTPThemeCss">${themeCss}</style>`);
    };
    nightCssSwitch();
};

insCss();


/* Kanban HTML */

if (!nowTheme.INF.COMP.Model3DKanban && !nowTheme.INF.COMP.SpineKanban && !nowTheme.INF.COMP.ImageKanban && MGRConf.Kanban) {
    MGRConf.Kanban = "";
    upLocal();
    /* 此处早于 insSettingHTML()（设置在 4611 行才插入 DOM），
       #Kanban 复选框可能还不存在，直接 [0].checked 会抛
       TypeError: Cannot set properties of undefined。
       元素不存在也没关系：设置面板稍后按 MGRConf.Kanban 渲染，自会是未勾选。 */
    let $kanbanSwitch = $(".tpmSetting#Kanban");
    if ($kanbanSwitch.length > 0 && $kanbanSwitch[0]) {
        $kanbanSwitch[0].checked = "";
    };
    alert(err.code + 'K_MA_001' + err.info + err.K.MA._001);
};
/* Use the same theme tables for initial display, battle results and the return to idle. */
function imageKanbanUrl(img, card, kind) {
    const uri = img?.uri?.[card], file = img?.[kind]?.[card];
    if (!card || !img?.asset || uri == null || file == null) { return null; }
    return img.asset.common + uri + file + img.asset.ext;
};
function imageKanbanResize() {
    const ratio = parseFloat(nowTheme.ImageKanban?.asset?.resize);
    return Number.isFinite(ratio) && ratio > 0 ? Math.min(ratio, 100) : 64;
};
/* Mobile host and canvas follow CSS. Desktop keeps its saved percentage. */
function kanbanSpineStyle() {
    if (useMobileLayout) { return { main: [300, 250], canvas: [300, 250] }; }
    const size = Math.floor(MGRConf.KanbanSize) || 100;
    return { main: [3.65 * size, 3.05 * size], canvas: [3.6 * size, 3 * size] };
};
function removeKanban() {
    ++kanbanGeneration;
    if (kanbanIdleTimer) { clearTimeout(kanbanIdleTimer); kanbanIdleTimer = null; }
    if (model3dKanban) { model3dKanban.destroy(); model3dKanban = null; };
    if (spineKanban) { spineKanban.destroy(); spineKanban = null; };
    $(".Kanban.Model3D#Main").remove();
    $(".Kanban.SpineTool#Shell").remove();
    $(".Kanban.Spine#Main").remove();
    $(".Kanban.Image#Main").remove();
    GTThemeMedia.releaseDetached();
};

/* Measure after layout. A temporary viewport change must not overwrite a saved position. */
function placeKanban(host, right = IMGPos.X, bottom = IMGPos.Y, save = false) {
    if (!host?.style) { return; }
    const viewport = document.documentElement;
    if (viewport?.clientWidth && viewport.clientHeight) {
        const w = host.offsetWidth, h = host.offsetHeight;
        right = Math.min(viewport.clientWidth - w, right);
        bottom = Math.min(viewport.clientHeight - h, bottom);
        if (useMobileLayout) {
            right = Math.max(0, right);
            bottom = Math.max(0, bottom);
        }
    }
    host.style.right = right + "px";
    host.style.bottom = bottom + "px";
    if (save) {
        IMGPos.X = right;
        IMGPos.Y = bottom;
        localStorage.setItem(kanbanPositionKey, JSON.stringify(IMGPos));
    }
};

function mountModel3DKanban() {
    const host = document.createElement("div");
    host.className = "Kanban Model3D";
    host.id = "Main";
    Object.assign(host.style, {
        position: "fixed", right: IMGPos.X + "px", bottom: IMGPos.Y + "px", zIndex: "88", touchAction: "none"
    });
    if (!useMobileLayout) {
        const scale = Math.max(1, Number(MGRConf.KanbanSize) || 100) / 100;
        host.style.width = 420 * scale + "px";
        host.style.height = 430 * scale + "px";
    }
    document.body.appendChild(host);
    placeKanban(host);
    host.addEventListener("ba3d:pointerup", function (event) {
        if (!event.detail || event.detail.button !== 0 || !event.detail.pressed) { return; };
        // The viewer translates its own mount. Transfer that displacement to the saved host position.
        const mount = event.target;
        const end = mount.getBoundingClientRect();
        mount.style.transform = "";
        const start = mount.getBoundingClientRect();
        const right = parseFloat(host.style.right) + start.left - end.left;
        const bottom = parseFloat(host.style.bottom) + start.top - end.top;
        placeKanban(host, right, bottom, true);
    });
    model3dKanban = GTModel3DKanban.attach({
        container: host, theme: nowTheme.Model3DKanban, character: nowCard, dragContainer: true,
        prepareAssets: GTModel3DAssets.prepare,
        onTap: function () { charVoice("click"); },
        onError: function (error) {
            console.warn("ThemePack: Model3DKanban", error);
            removeKanban();
            const spineAvailable = nowTheme.INF.COMP.SpineKanban && spineModuleReady() && spineLibReady();
            insKanbanHTML(spineAvailable ? "spine" : "image");
        }
    });
};

function insKanbanHTML(mode) {
    if ($(".Kanban#Main").length > 0) {
        return;
    };
    if (MGRConf.Kanban) {
        if (!mode) {
            if (nowTheme.INF.COMP.Model3DKanban && (!MGRConf.AIKanban || !nowTheme.INF.COMP.ImageKanban)) {
                mountModel3DKanban();
                return;
            };
            mode = nowTheme.INF.COMP.SpineKanban && !MGRConf.AIKanban ? "spine" : "image";
        };
        if (mode === "spine") {
            let tempSpine = nowTheme.SpineKanban;
            KanbanBG = tempSpine.bg.url;
            KanbanAssest = tempSpine.assest;
            KanbanCommon = KanbanAssest.common;
            KanbanSkill = KanbanAssest.skill;
            /* 未单独配置的角色用 conf.fallback 兜底
               （原来直接取 conf[nowCard]，该角色没配置时 undefined.uri 会抛异常） */
            let spineChar0 = tempSpine.conf[nowCard] || tempSpine.conf.fallback;
            KanbanCharUri = spineChar0.uri;
            /* 结构、画布、工具条、拖拽、点击判定全部由模块负责。本脚本只给主题 JSON，
               并回答「播哪个动画」「点了说什么话」「拖到哪了」。 */
            /* @require 失败时模块不存在：退回图片看板娘（若有），不要抛异常。
               这一步放在尺寸计算之前 —— 没有模块就完全不需要碰 navigator 等宿主对象。 */
            if (!spineModuleReady()) {
                console.log('Spine kanban module unavailable (@require failed).');
                if (nowTheme.INF.COMP.ImageKanban) {
                    MGRConf.AIKanban = "checked";
                    upLocal();
                    insKanbanHTML();
                };
                return;
            };
            /* spine-webgl 没就绪时不要进模块 —— 模块只会回报 no-spine-library，
               而这里退回图片看板娘更符合预期（原引擎就是被这个判断挡住的）。 */
            if (!spineLibReady()) {
                /* 明确说出原因：Safari 的「跟踪预防」等会拦掉 @require 的资源，
                   这时 spine 根本不存在，跟主题包无关。 */
                console.warn('ThemePack: spine-webgl 未加载（@require 失败或被浏览器拦截），' +
                    '改用图片看板娘。若主题只有 SpineKanban，请检查 @require 是否被拦。');
                if (nowTheme.INF.COMP.ImageKanban) {
                    MGRConf.AIKanban = "checked";
                    upLocal();
                    if ($(".tpmSetting#AIKanban").length > 0) {
                        $(".tpmSetting#AIKanban")[0].checked = "checked";
                    };
                    insKanbanHTML();
                };
                return;
            };
            let boxy = kanbanSpineStyle();
            const generation = kanbanGeneration;
    /* 建实例之前先定缓存作用域：否则首次加载的资源不会进本地缓存 */
    syncCacheScope();
            spineKanban = GTSpineKanban.attach({
                json: tempSpine,
                character: spineChar0,
                animClass: spinePagetype,
                /* 本脚本自己持有 spine 运行时（@require），显式交给模块：
                   某些用户脚本沙箱不会把 @require 的库挂到页面 window 上，
                   模块自己去探测会探测不到，然后误以为缺库去 CDN 找。 */
                spine: (typeof spine != "undefined") ? spine : null,
                loadsync: true,
                pos: { X: IMGPos.X, Y: IMGPos.Y },
                canvas: { width: boxy.canvas[0], height: boxy.canvas[1] },
                style: { cls: 'Spine', width: boxy.main[0], height: boxy.main[1], hoverBg: KanbanBG },
                onClick: function () { charVoice("click"); },
                onError: function (code) {
                    console.log('Spine kanban unavailable: ' + code);
                    if (nowTheme.INF.COMP.ImageKanban) {
                        // attach() may report an error before it returns its controller.
                        setTimeout(function () {
                            if (generation !== kanbanGeneration) { return; };
                            if (!nowTheme.INF.COMP.Model3DKanban) {
                                MGRConf.AIKanban = "checked";
                                upLocal();
                                if ($(".tpmSetting#AIKanban").length > 0) {
                                    $(".tpmSetting#AIKanban")[0].checked = true;
                                };
                            };
                            removeKanban();
                            insKanbanHTML("image");
                        }, 0);
                    };
                }
            });
            console.log("spine mode (module)");

        }
        else if (mode === "image" && nowTheme.INF.COMP.ImageKanban) {
            const tempIMG = nowTheme.ImageKanban;
            KanbanAssest = tempIMG.asset;
            KanbanCharUri = tempIMG.uri[nowCard];
            CharStatus = tempIMG.idle[nowCard];
            const imgSrc = imageKanbanUrl(tempIMG, nowCard, "idle") || nullimg;
            $(`<div class="Kanban Image" id="Main" style="position:fixed;right:${IMGPos.X}px;bottom:${IMGPos.Y}px;z-index:88;cursor:pointer;">
                <div class="Kanban Image" id="Canvas">
                    <img class="Kanban Image" id="Image" alt="">
                </div>
            </div>`).appendTo('body');
            GTThemeMedia.image($(".Kanban.Image#Main img#Image"), imgSrc);
        };
        /* 拖拽：所有看板种类共用同一个组件（图片 / Spine / 以后新增的） */
        KanbanSel = $(".Kanban#Main")[0];
        placeKanban(KanbanSel);
        dragfunc(KanbanSel, {
            onHit: function (clientX, clientY) {
                return !spineKanban || spineKanban.hitTest(clientX, clientY);
            },
            onClick: function () {
                charVoice("click");
                if (spineKanban) { playAnimation([KanbanAssest.anim.click, "idle"]); };
            },
            onDragStart: function () {
                playAnimation(["run"]);
            },
            onDragEnd: function (rt, bo) {
                placeKanban(KanbanSel, rt, bo, true);
                playAnimation(["idle"]);
            }
        });
    };
};

if (MGRConf.Kanban) {
    insKanbanHTML();
};

/* Begin embedded user scripts */
// The form stays mounted while a choice is open. Also used inside the checklist's ShadowRoot.
function createSettingChoices(content, scroller, cancelLabel) {
    let active;
    function back() {
        if (!active) { return false; }
        const { page, trigger, top } = active;
        active = null;
        page.remove();
        content.hidden = false;
        scroller.scrollTop = top;
        trigger.focus({ preventScroll: true });
        return true;
    }
    function bind(trigger, label, items, initial) {
        const options = items.map(item => ({ ...item, value: String(item.value) }));
        const caption = document.createElement('span');
        const current = document.createElement('span');
        caption.className = 'gtp-choiceLabel';
        caption.textContent = label;
        current.className = 'gtp-choiceValue';
        trigger.type = 'button';
        trigger.classList.add('gtp-choice');
        trigger.append(caption, current);
        function refresh(value) {
            trigger.value = String(value);
            current.textContent = options.find(o => o.value === trigger.value)?.label ?? '—';
        }
        refresh(initial);
        trigger.addEventListener('click', () => {
            if (active || trigger.disabled) { return; }
            const page = document.createElement('section');
            page.className = 'gtp-choicePage';
            const header = document.createElement('div');
            header.className = 'gtp-choiceHeader';
            const title = document.createElement('h3');
            title.textContent = label;
            const cancel = document.createElement('button');
            cancel.type = 'button';
            cancel.className = 'gtp-choiceBack';
            cancel.textContent = cancelLabel;
            cancel.onclick = back;
            header.append(title, cancel);
            const group = document.createElement('div');
            group.className = 'gtp-options';
            group.setAttribute('role', 'radiogroup');
            group.setAttribute('aria-label', label);
            const selected = options.findIndex(o => o.value === trigger.value);
            const rows = options.map((item, i) => {
                const row = document.createElement('button');
                row.type = 'button';
                row.className = 'gtp-option';
                row.dataset.value = item.value;
                row.setAttribute('role', 'radio');
                row.setAttribute('aria-checked', String(i === selected));
                row.tabIndex = i === Math.max(0, selected) ? 0 : -1;
                const copy = document.createElement('span');
                copy.textContent = item.label;
                if (item.hint) {
                    const hint = document.createElement('small');
                    hint.textContent = item.hint;
                    copy.appendChild(hint);
                }
                row.appendChild(copy);
                row.onclick = () => {
                    if (!back() || trigger.value === item.value) { return; }
                    refresh(item.value);
                    trigger.dispatchEvent(new Event('change', { bubbles: true }));
                };
                group.appendChild(row);
                return row;
            });
            page.append(header, group);
            page.addEventListener('keydown', event => {
                if (event.key === 'Escape') {
                    event.preventDefault();
                    event.stopPropagation();
                    back();
                    return;
                }
                const i = rows.indexOf(event.target);
                if (i < 0) { return; }
                const last = rows.length - 1;
                const next = { ArrowUp: i ? i - 1 : last, ArrowDown: i === last ? 0 : i + 1,
                    Home: 0, End: last }[event.key];
                if (!Number.isInteger(next)) { return; }
                event.preventDefault();
                rows[i].tabIndex = -1;
                rows[next].tabIndex = 0;
                rows[next].focus();
            });
            active = { trigger, page, top: scroller.scrollTop };
            content.hidden = true;
            content.after(page);
            scroller.scrollTop = 0;
            const choice = rows[Math.max(0, selected)];
            choice.focus({ preventScroll: true });
            choice.scrollIntoView({ block: 'nearest' });
        });
        return { refresh, caption };
    }
    return { bind, back };
}

/* Only parse metadata here. No source, URL or user-supplied regular expression is executed. */
const GTScriptSource = (() => {
    function url(text) {
        if (typeof text !== 'string') { return null; }
        const raw = text.trim();
        if (!/^https:\/\/[^/\\?#]/i.test(raw) || /[\s\\\x00-\x1f\x7f]/.test(raw) ||
            raw.slice(8).split(/[/?#]/, 1)[0].includes('@')) { return null; }
        try {
            const link = new URL(raw);
            if (link.hostname === 'github.com' && !link.port) {
                const file = link.pathname.match(/^\/([^/]+\/[^/]+)\/blob\/([^/]+\/.+)$/);
                if (file) {
                    link.hostname = 'raw.githubusercontent.com';
                    link.pathname = '/' + file[1] + '/' + file[2];
                }
            }
            link.hash = '';
            return link.href;
        } catch { return null; }
    }

    // Asterisks are the only wildcard. Match literal pieces in order without backtracking.
    function glob(pattern, text) {
        const parts = pattern.split('*');
        if (parts.length === 1) { return pattern === text; }
        const suffix = parts.pop();
        if (!text.startsWith(parts[0]) || !text.endsWith(suffix)) { return false; }
        let pos = parts[0].length;
        for (let i = 1; i < parts.length; i++) {
            if (!parts[i]) { continue; }
            const index = text.indexOf(parts[i], pos);
            if (index < 0) { return false; }
            pos = index + parts[i].length;
        }
        return pos <= text.length - suffix.length;
    }

    const gameHost = /^(?:[\w-]+\.)*(?:guguzhen|momozhen)\.com$/i;

    // Translate only official game rules on an HTTPS proxy. Treat exclusions identically.
    // A literal rule for the proxy already describes its public path and must not be prefixed again.
    function localPattern(key, value, site, scope) {
        const proxy = site.protocol === 'https:' && (!gameHost.test(site.hostname) || site.port || scope !== site.origin + '/');
        const alias = (host, path) => proxy && path && gameHost.test(host.replace(/^\*\./, '').replace(/:443$/, ''))
            ? scope + path.slice(1) : null;
        const direct = (host, path) => {
            const absolute = site.origin + path;
            if (!proxy || absolute.startsWith(scope) || !/^\/(?:fyg_|index\.php)/.test(path)) { return absolute; }
            return host === '*' ? scope + path.slice(1) : alias(host, path) || absolute;
        };
        if (key.endsWith('match')) {
            if (value === '<all_urls>') { return scope + '*'; }
            const parts = value.match(/^(\*|https?):\/\/(\*|(?:\*\.)?[\w.-]+(?::\d+)?)(\/\S*)$/i);
            if (!parts) { return false; }
            const [, protocol, host, path] = parts;
            if (protocol !== '*' && protocol.toLowerCase() + ':' !== site.protocol) { return null; }
            const actual = host.includes(':') ? site.hostname + ':' + (site.port || (site.protocol === 'https:' ? 443 : 80)) : site.hostname;
            const domain = host.toLowerCase();
            const sub = domain.startsWith('*.') && (actual === domain.slice(2) || actual.endsWith(domain.slice(1)));
            return host === '*' || actual === domain || sub ? direct(host, path) : alias(host, path);
        }
        if (value.startsWith('/')) { return false; } // RegExp @include / @exclude
        const address = value.match(/^([^/:]+:)\/\/([^/]+)(\/.*)?$/);
        if (!address) { return value; }
        const [, protocol, host, path] = address;
        if (!glob(protocol.toLowerCase(), site.protocol)) { return null; }
        if (!glob(host.toLowerCase(), site.host)) { return alias(host, path); }
        return path ? direct(host, path) : value;
    }

    // basePath is the install directory (e.g. /game/), never a script's download URL.
    function parse(source, fallbackName, origin, basePath = '/') {
        if (typeof source !== 'string' || /[\x00-\x08\x0e-\x1f\x7f]/.test(source)) {
            throw new Error('Invalid JavaScript file');
        }
        const site = new URL(origin);
        if (typeof basePath !== 'string' || !/^\/(?!\/)/.test(basePath) ||
            /[\\?#*\s\x00-\x1f]|\/(?:\.|%2e){1,2}(?:\/|$)/i.test(basePath)) {
            throw new Error('Invalid game path');
        }
        const scope = new URL(basePath.endsWith('/') ? basePath : basePath + '/', site.origin).href;
        const meta = {
            origin: site.origin, scope, name: '', namespace: '', version: '', description: '', runAt: '',
            grants: [], unsupported: [], includes: [], excludes: [], allow: [], deny: [], keyLoginRequest: false
        };
        const blocked = new Set();
        // Stop scanning at the first code line. Never split and rejoin the entire source.
        let header = false, closed = false, body = false;
        for (const [raw] of source.matchAll(/[^\r\n\u2028\u2029]+/g)) {
            const line = raw.trim();
            if (!line) { continue; }
            if (!line.startsWith('//')) { body = !line.startsWith('<'); break; }
            const comment = line.slice(2).trim();
            if (comment === '==UserScript==' && !header) { header = true; continue; }
            if (comment === '==/UserScript==' && header && !closed) { closed = true; continue; }
            if (/^=+\s*\/?userscript/i.test(comment)) { throw new Error('Invalid userscript header'); }
            if (closed || !comment.startsWith('@')) { continue; }
            const [, key, value = ''] = comment.match(/^@(\S+)(?:\s+(.+))?$/) || [];
            if (!header) {
                if (['match', 'include', 'grant', 'require'].includes(key)) { throw new Error('Missing userscript header'); }
                continue;
            }
            if (['name', 'version', 'namespace', 'description'].includes(key)) {
                if (!meta[key]) { meta[key] = value; }
            } else if (['match', 'include', 'exclude', 'exclude-match'].includes(key)) {
                const deny = key.startsWith('exclude');
                (deny ? meta.excludes : meta.includes).push(value);
                const rule = value && localPattern(key, value, site, scope);
                if (rule == null) { continue; }
                if (!rule) { blocked.add('@' + key); }
                else {
                    const rules = deny ? meta.deny : meta.allow;
                    rules.push(rule === '*' || rule === site.origin + '/*' ? scope + '*' : rule);
                }
            } else if (key === 'grant') {
                if (value !== 'none') { meta.grants.push(value); blocked.add('@grant ' + value); }
            } else if (key === 'run-at') {
                meta.runAt = value;
                if (!['document-end', 'document-idle'].includes(value)) { blocked.add('@run-at ' + value); }
            } else if (key === 'gtm-key-login') {
                meta.keyLoginRequest = value.toLowerCase() === 'true';
            } else if (['require', 'resource', 'connect', 'sandbox', 'run-in', 'unwrap'].includes(key) ||
                (key === 'inject-into' && value !== 'page')) {
                blocked.add('@' + key);
            }
        }
        if ((header && (!closed || !meta.name)) || (!header && /^[ \t]*\/\/[ \t]*==UserScript==/m.test(source))) {
            throw new Error('Invalid userscript header');
        }
        if (!body) { throw new Error('Missing JavaScript'); }
        if (!header) { meta.name = String(fallbackName || '').trim().replace(/(?:\.user)?\.js$/i, '') || 'script'; }
        if (/^GuguTown ThemePack Manager$/i.test(meta.name)) { blocked.add(meta.name); }
        // Both game hosts commonly resolve to one effective proxy rule.
        meta.allow = [...new Set(meta.allow)];
        meta.deny = [...new Set(meta.deny)];
        if ((meta.includes.length && !meta.allow.length) || meta.deny.includes(scope + '*')) {
            blocked.add(scope);
        }
        meta.unsupported = [...blocked];
        return meta;
    }

    function matches(meta, href) {
        const link = new URL(href);
        if (link.origin !== meta.origin || !link.href.startsWith(meta.scope) || meta.unsupported.length) { return false; }
        link.hash = '';
        return (!meta.includes.length || meta.allow.some(rule => glob(rule, link.href))) &&
            !meta.deny.some(rule => glob(rule, link.href));
    }
    return { parse, matches, url };
})();

// Browsers partition storage by origin. Keep separate proxy mounts on the same
// origin independent too, preserving existing database and key names at the root.
const GTScriptSite = (() => {
    const { origin, pathname = '/' } = window.location;
    const base = pathname.slice(0, pathname.lastIndexOf('/') + 1);
    return { origin, base, scope: origin + base, suffix: base === '/' ? '' : ':' + base,
        page: '/' + pathname.slice(base.length) };
})();
const GTScriptStore = (() => {
    function open() {
        return new Promise((resolve, reject) => {
            if (typeof indexedDB === 'undefined' || !indexedDB) {
                reject(new Error('IndexedDB unavailable'));
                return;
            }
            const request = indexedDB.open('gtp-user-scripts' + GTScriptSite.suffix, 1);
            request.onupgradeneeded = () => request.result.createObjectStore('scripts', { keyPath: 'id' });
            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve(request.result);
            request.onblocked = () => {
                request.onsuccess = () => request.result.close();
                reject(new Error('IndexedDB blocked'));
            };
        });
    }

    async function run(mode, work) {
        const db = await open();
        try {
            return await new Promise((resolve, reject) => {
                const tx = db.transaction('scripts', mode);
                let failure;
                tx.onabort = () => reject(failure || tx.error || new Error('IndexedDB aborted'));
                const request = work(tx.objectStore('scripts'), error => {
                    failure = error;
                    tx.abort();
                });
                tx.oncomplete = () => resolve(request?.result);
            });
        } finally { db.close(); }
    }

    // The read and write share one transaction so another tab cannot replace a reviewed script.
    function change(id, expectedHash, record) {
        return run('readwrite', (store, abort) => {
            const current = store.get(id);
            current.onsuccess = () => {
                const matches = expectedHash === null
                    ? record && current.result === undefined
                    : typeof expectedHash === 'string' && current.result?.hash === expectedHash;
                if (!matches) { abort(new Error('conflict')); return; }
                try {
                    if (record) { store.put(record); }
                    else { store.delete(id); }
                } catch (error) { abort(error); }
            };
        });
    }

    return {
        list: () => run('readonly', store => store.getAll()),
        get: id => run('readonly', store => store.get(id)),
        // Start all reads in one transaction, keeping the user's activation order.
        getEnabled: ids => run('readonly', store => {
            const result = [];
            for (const id of ids) {
                const request = store.get(id);
                request.onsuccess = () => result.push(request.result);
            }
            return { result };
        }),
        put: (record, expectedHash) => change(record.id, expectedHash, { ...record }),
        remove: (id, expectedHash) => change(id, expectedHash)
    };
})();

// User-presence approval for third-party scripts. New installations prove the
// user with the platform authenticator (Windows Hello) or, when no platform
// authenticator exists, a local approval key. A proof belongs to one exact
// source hash and survives until that script changes. An approved new script
// defaults to cross-account use; key-login access is granted separately.
const GTAuthGuard = (() => {
    const site = GTScriptSite;
    const storageKey = 'GTM_script_guard_v1' + site.suffix;
    const iterations = 600000;
    const toB64 = value => {
        const bytes = value instanceof Uint8Array ? value : new Uint8Array(value);
        let binary = '';
        for (const byte of bytes) { binary += String.fromCharCode(byte); }
        return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    };
    const fromB64 = text => {
        const binary = atob(String(text).replace(/-/g, '+').replace(/_/g, '/'));
        return Uint8Array.from(binary, char => char.charCodeAt(0));
    };
    const random = length => crypto.getRandomValues(new Uint8Array(length));
    const fail = code => { throw new Error(code); };
    function load() {
        try {
            const value = JSON.parse(localStorage.getItem(storageKey) || 'null');
            if (value && value.version === 1 && typeof value === 'object') {
                if (!value.grants || typeof value.grants !== 'object') { value.grants = {}; }
                return value;
            }
        } catch { /* A damaged approval record never grants anything. */ }
        return { version: 1, grants: {} };
    }
    function store(value) {
        localStorage.setItem(storageKey, JSON.stringify(value));
        return value;
    }
    async function platformAvailable() {
        try {
            const host = location.hostname;
            if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) || host.includes(':')) { return false; }
            return typeof window.PublicKeyCredential === 'function' &&
                await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable() === true;
        } catch { return false; }
    }
    function derToRaw(signature) {
        const bytes = signature instanceof Uint8Array ? signature : new Uint8Array(signature);
        let offset = 2;
        if (bytes.length < 8 || bytes[0] !== 0x30) { fail('auth-crypto'); }
        if (bytes[1] & 0x80) { fail('auth-crypto'); }
        const read = () => {
            if (bytes[offset++] !== 0x02) { fail('auth-crypto'); }
            const length = bytes[offset++];
            if (!length || length > 33 || offset + length > bytes.length) { fail('auth-crypto'); }
            let value = bytes.slice(offset, offset + length);
            offset += length;
            while (value.length > 32 && value[0] === 0) { value = value.slice(1); }
            if (value.length > 32) { fail('auth-crypto'); }
            const result = new Uint8Array(32);
            result.set(value, 32 - value.length);
            return result;
        };
        const r = read(), s = read();
        if (offset !== bytes.length) { fail('auth-crypto'); }
        const raw = new Uint8Array(64);
        raw.set(r, 0); raw.set(s, 32);
        return raw;
    }
    async function enrollHello() {
        if (!(await platformAvailable())) { fail('auth-unavailable'); }
        let credential;
        try {
            credential = await navigator.credentials.create({ publicKey: {
                challenge: random(32),
                rp: { name: 'GuguTown ThemePack Manager', id: location.hostname },
                user: { id: random(24), name: 'gtm-guard-' + Date.now().toString(36), displayName: 'GuguTown 脚本授权' },
                pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
                authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' },
                timeout: 60000, attestation: 'none'
            } });
        } catch (error) { fail(error?.name === 'NotAllowedError' || error?.name === 'AbortError' ? 'auth-cancel' : error?.name === 'SecurityError' || error?.name === 'NotSupportedError' ? 'auth-unavailable' : 'auth-hello'); }
        if (!credential || credential.type !== 'public-key' || !credential.response?.getPublicKey) { fail('auth-hello'); }
        const publicKey = credential.response.getPublicKey();
        if (!publicKey) { fail('auth-hello'); }
        return { id: toB64(credential.rawId), publicKey: toB64(publicKey), algorithm: credential.response.getPublicKeyAlgorithm?.() || -7, rpId: location.hostname, createdAt: Date.now() };
    }
    async function proveHello(credential) {
        if (!(await platformAvailable())) { fail('auth-unavailable'); }
        const challenge = random(32);
        let assertion;
        try {
            assertion = await navigator.credentials.get({ publicKey: {
                challenge, rpId: credential.rpId || location.hostname, allowCredentials: [{ type: 'public-key', id: fromB64(credential.id) }],
                userVerification: 'required', timeout: 60000
            } });
        } catch (error) { fail(error?.name === 'NotAllowedError' || error?.name === 'AbortError' ? 'auth-cancel' : 'auth-hello'); }
        try {
            const response = assertion?.response;
            if (!response?.signature || !response.authenticatorData || !response.clientDataJSON) { fail('auth-webauthn'); }
            const client = JSON.parse(new TextDecoder().decode(response.clientDataJSON));
            const authenticator = new Uint8Array(response.authenticatorData);
            if (client.type !== 'webauthn.get' || client.origin !== location.origin || client.challenge !== toB64(challenge) ||
                authenticator.length < 37 || (authenticator[32] & 0x05) !== 0x05) { fail('auth-webauthn'); }
            const clientHash = new Uint8Array(await crypto.subtle.digest('SHA-256', response.clientDataJSON));
            const signed = new Uint8Array(authenticator.length + clientHash.length);
            signed.set(authenticator, 0); signed.set(clientHash, authenticator.length);
            const spki = fromB64(credential.publicKey);
            let valid = false;
            if (credential.algorithm === -7) {
                const key = await crypto.subtle.importKey('spki', spki, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
                valid = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, derToRaw(response.signature), signed);
            } else if (credential.algorithm === -257) {
                const key = await crypto.subtle.importKey('spki', spki, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
                valid = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, response.signature, signed);
            }
            if (!valid) { fail('auth-webauthn'); }
            return 'hello';
        } catch (error) { fail(error?.message?.startsWith('auth-') ? error.message : 'auth-webauthn'); }
    }
    async function derive(passphrase, salt) {
        const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveBits']);
        return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000 }, base, 256));
    }
    // Center a top-layer dialog over the currently visible manager panel, not
    // the whole browser viewport. On a phone the panel fills the viewport; on
    // desktop the manager is a bottom-right floating sheet.
    function centerDialog(dialog) {
        function place() {
            let rect = null;
            for (const panel of document.querySelectorAll('.gtp-settings.settingBox')) {
                if (getComputedStyle(panel).display === 'none') { continue; }
                const box = panel.getBoundingClientRect();
                if (box.width > 0 && box.height > 0) { rect = box; break; }
            }
            const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
            const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
            dialog.style.left = x + 'px';
            dialog.style.top = y + 'px';
        }
        dialog.style.position = 'fixed';
        dialog.style.inset = 'auto';
        dialog.style.margin = '0';
        dialog.style.transform = 'translate(-50%, -50%)';
        place();
        window.addEventListener('resize', place);
        return () => window.removeEventListener('resize', place);
    }
    async function passwordDialog(mode, verify) {
        return new Promise((resolve, reject) => {
            const dialog = document.createElement('dialog');
            dialog.setAttribute('aria-label', mode === 'setup' ? '设置本地审批密钥' : '输入本地审批密钥');
            dialog.style.cssText = 'position:fixed;width:max-content;max-width:100vw;max-height:100dvh;padding:0;border:0;border-radius:20px;background:transparent;color-scheme:dark;overflow:visible;';
            const host = document.createElement('div');
            const shadow = host.attachShadow({ mode: 'open' });
            dialog.appendChild(host);
            shadow.innerHTML = `<style>
                :host { color-scheme: dark; }
                form { box-sizing: border-box; width: min(380px, 88vw); padding: 20px; border: 1px solid #4b5263; border-radius: 20px;
                    background: #171a24; color: #f6f7fb; font: 14px/1.55 -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif; }
                h3 { margin: 0 0 8px; font-size: 18px; } p { margin: 0 0 12px; color: #c3ccdc; }
                label { display: grid; gap: 5px; margin: 10px 0; color: #dce4f1; }
                input { box-sizing: border-box; width: 100%; padding: 10px 12px; border-radius: 11px; border: 1px solid #4b5263; background: #0e1118; color: #fff; font: inherit; }
                .error { min-height: 1.5em; margin: 6px 0; color: #ffb1bd; }
                .buttons { display: flex; gap: 8px; justify-content: flex-end; margin-top: 12px; }
                button { border: 0; border-radius: 11px; padding: 9px 16px; font: 600 14px inherit; cursor: pointer; background: #323643; color: #fff; }
                button.primary { background: #216bd6; } button:disabled { opacity: .55; cursor: default; }
            </style><form novalidate>
                <h3>${mode === 'setup' ? '设置本地审批密钥' : '输入本地审批密钥'}</h3>
                <p>${mode === 'setup'
                    ? '当前浏览器无法使用 Windows Hello 平台验证器。请设置一个独立的本地审批密钥（至少 10 位），用于确认安装脚本和开放密钥登录页权限。它不能是游戏登录密钥。'
                    : '请输入首次安装第三方脚本时设置的本地审批密钥。'}</p>
                <label>${mode === 'setup' ? '新审批密钥' : '审批密钥'}<input type="password" name="pass" autocomplete="off" spellcheck="false" required></label>
                ${mode === 'setup' ? '<label>再次输入<input type="password" name="repeat" autocomplete="off" spellcheck="false" required></label>' : ''}
                <div class="error" role="alert"></div>
                <div class="buttons"><button type="button" data-cancel>取消</button><button type="submit" class="primary">${mode === 'setup' ? '设置' : '确认'}</button></div>
            </form>`;
            document.body.appendChild(dialog);
            const unplace = centerDialog(dialog);
            const form = shadow.querySelector('form'), first = shadow.querySelector('[name=pass]');
            const second = shadow.querySelector('[name=repeat]'), error = shadow.querySelector('.error'), submit = shadow.querySelector('[type=submit]'), cancel = shadow.querySelector('[data-cancel]');
            let finished = false;
            const finish = (fn, value) => { if (finished) { return; } finished = true; unplace(); dialog.close(); dialog.remove(); fn(value); };
            cancel.onclick = () => finish(reject, new Error('auth-cancel'));
            dialog.addEventListener('cancel', event => { event.preventDefault(); finish(reject, new Error('auth-cancel')); });
            form.onsubmit = async event => {
                event.preventDefault();
                if (finished || submit.disabled) { return; }
                const pass = first.value, repeated = second?.value;
                if (mode === 'setup') {
                    if (pass.length < 10) { error.textContent = '审批密钥至少需要 10 个字符。'; first.focus(); return; }
                    if (pass !== repeated) { error.textContent = '两次输入的审批密钥不一致。'; second.focus(); return; }
                }
                submit.disabled = true;
                let ok = true;
                try { ok = mode === 'setup' ? true : await verify(pass); }
                catch { ok = false; }
                submit.disabled = false;
                if (ok) { finish(resolve, pass); }
                else { error.textContent = '审批密钥不正确，请重试。'; first.value = ''; first.focus(); }
            };
            dialog.showModal();
            first.focus();
        });
    }
    async function setFallback(state, passphrase) {
        const salt = random(16);
        state.fallback = { salt: toB64(salt), verifier: toB64(await derive(passphrase, salt)), iterations: 600000, createdAt: Date.now() };
        return store(state);
    }
    async function verifyFallback(state, passphrase) {
        if (!state.fallback?.salt || !state.fallback?.verifier) { return false; }
        const expected = fromB64(state.fallback.verifier), actual = await derive(String(passphrase), fromB64(state.fallback.salt));
        let same = expected.length === actual.length;
        for (let i = 0; i < Math.min(expected.length, actual.length); i++) { same = same && expected[i] === actual[i]; }
        return same;
    }
    async function proveExisting(state) {
        if (state.credential) { return proveHello(state.credential); }
        if (state.fallback) {
            await passwordDialog('verify', async pass => verifyFallback(state, pass));
            return 'key';
        }
        fail('auth-setup');
    }
    function inspect(row) {
        const state = load();
        const grant = state.grants[row.id]?.hash === row.hash ? { ...state.grants[row.id] } : null;
        return { factor: state.credential ? 'hello' : state.fallback ? 'key' : 'none', grant };
    }
    function valid(row) {
        const state = load(), grant = state.grants[row.id];
        return grant && grant.hash === row.hash ? grant : null;
    }
    function isVerified(row) { return !!valid(row)?.verified; }
    function crossAllowed(row) { const grant = valid(row); return !!(grant?.verified && grant.crossAccount); }
    function keyLoginAllowed(row) { const grant = valid(row); return !!(grant?.verified && grant.keyLogin); }
    // Called when installing or replacing a script. The first call enrolls the
    // configured factor; later calls ask for one proof for the new source hash.
    async function authorize(row, { keyLoginRequested = false } = {}) {
        const state = load(), old = state.grants[row.id];
        if (old?.hash === row.hash && old.verified) {
            if (keyLoginRequested && !old.keyLogin && old.keyVerifiedAt) { old.keyLogin = true; store(state); }
            return { ...old };
        }
        let factor = 'none';
        if (!(state.credential || state.fallback)) {
            if (await platformAvailable()) {
                try {
                    state.credential = await enrollHello();
                    factor = 'hello';
                    store(state);
                } catch (error) {
                    if (error.message !== 'auth-unavailable') { throw error; }
                }
            }
            if (!state.credential) {
                const pass = await passwordDialog('setup');
                await setFallback(state, pass);
                factor = 'key';
            }
        } else {
            factor = await proveExisting(state);
        }
        const now = Date.now();
        state.grants = state.grants || {};
        state.grants[row.id] = { hash: row.hash, verified: true, verifiedAt: now, factor, crossAccount: true, keyLogin: !!keyLoginRequested, keyVerifiedAt: keyLoginRequested ? now : 0 };
        store(state);
        return { ...state.grants[row.id] };
    }
    // One toggle per ordinary script. A verified hash may be switched off and
    // back on without another prompt; an update invalidates the whole grant.
    async function setCrossAccount(row, next) {
        let state = load(), grant = state.grants[row.id];
        if (grant?.hash !== row.hash || !grant.verified) {
            if (!next) { return null; }
            return authorize(row);
        }
        if (grant.crossAccount !== !!next) {
            grant.crossAccount = !!next;
            store(state);
        }
        return { ...grant };
    }
    async function setKeyLogin(row, next) {
        let state = load(), grant = state.grants[row.id];
        if (!next) {
            if (grant?.hash === row.hash && grant.keyLogin) { grant.keyLogin = false; store(state); return { ...grant }; }
            return grant?.hash === row.hash ? { ...grant } : null;
        }
        if (grant?.hash !== row.hash || !grant.verified) {
            return authorize(row, { keyLoginRequested: true });
        }
        if (!grant.keyVerifiedAt) {
            await proveExisting(state);
            state = load();
            grant = state.grants[row.id];
            if (!grant || grant.hash !== row.hash) { return authorize(row, { keyLoginRequested: true }); }
            grant.keyVerifiedAt = Date.now();
        }
        grant.keyLogin = true;
        store(state);
        return { ...grant };
    }
    function revoke(row) {
        const state = load();
        if (state.grants) { delete state.grants[row.id]; store(state); }
    }
    // In-panel confirmation instead of the browser's native confirm bubble.
    function confirmAction({ title, detail = '', confirmLabel, cancelLabel = '取消' }) {
        return new Promise(resolve => {
            const dialog = document.createElement('dialog');
            dialog.setAttribute('aria-label', title);
            dialog.style.cssText = 'position:fixed;width:max-content;max-width:100vw;max-height:100dvh;padding:0;border:0;border-radius:20px;background:transparent;color-scheme:dark;overflow:visible;';
            const host = document.createElement('div');
            const shadow = host.attachShadow({ mode: 'open' });
            shadow.innerHTML = `<style>
                :host { color-scheme: dark; }
                .card { box-sizing: border-box; width: min(340px, 86vw); padding: 20px; border: 1px solid #4b5263; border-radius: 20px;
                    background: #171a24; color: #f6f7fb; font: 15px/1.55 -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif; }
                h3 { margin: 0 0 8px; font-size: 17px; } p { margin: 0; color: #c3ccdc; }
                strong { display: block; margin: 9px 0 2px; color: #fff; font-size: 16px; overflow-wrap: anywhere; }
                .buttons { display: flex; gap: 8px; justify-content: flex-end; margin-top: 18px; }
                button { border: 0; border-radius: 12px; padding: 10px 16px; min-height: 42px; font: 600 14px inherit; cursor: pointer; background: #323643; color: #fff; }
                button.danger { background: #5b2b39; color: #ffd0d5; } button:focus-visible { outline: 3px solid #77b5ff; outline-offset: -3px; }
            </style><div class="card" role="alertdialog" aria-modal="true">
                <h3></h3>${detail ? '<strong></strong>' : ''}<p></p>
                <div class="buttons"><button type="button" data-cancel></button><button type="button" class="danger" data-confirm></button></div>
            </div>`;
            dialog.appendChild(host);
            const unplace = centerDialog(dialog);
            shadow.querySelector('h3').textContent = title;
            if (detail) { shadow.querySelector('strong').textContent = detail; }
            shadow.querySelector('p').textContent = '卸载后如需再次使用，请重新安装并完成审批。';
            const cancel = shadow.querySelector('[data-cancel]'), confirm = shadow.querySelector('[data-confirm]');
            cancel.textContent = cancelLabel;
            confirm.textContent = confirmLabel;
            let finished = false;
            const finish = value => {
                if (finished) { return; }
                finished = true;
                unplace(); dialog.close(); dialog.remove(); resolve(value);
            };
            cancel.onclick = () => finish(false);
            confirm.onclick = () => finish(true);
            dialog.addEventListener('cancel', event => { event.preventDefault(); finish(false); });
            document.body.appendChild(dialog);
            dialog.showModal();
            cancel.focus({ preventScroll: true });
        });
    }
    function explain(error) {
        return ({
            'auth-cancel': '已取消验证，本次更改未生效。',
            'auth-hello': '无法完成 Windows Hello 验证。请确认系统已设置 PIN、指纹或面容后重试。',
            'auth-webauthn': 'Windows Hello 验证未通过，本次更改未生效。',
            'auth-crypto': 'Windows Hello 签名校验失败，本次更改未生效。',
            'auth-unavailable': '当前浏览器的平台验证器不可用，无法完成 Windows Hello 验证。',
            'auth-setup': '尚未设置审批方式，请重新安装或验证脚本。'
        })[error?.message] || '验证失败，本次更改未生效。';
    }
    return { load, inspect, valid, isVerified, crossAllowed, keyLoginAllowed, authorize, setCrossAccount, setKeyLogin, revoke, explain, platformAvailable, confirmAction,
        get enabled() { return !!(load().credential || load().fallback); } };
})();

// Only explicitly enabled, reviewed snapshots run. No network lookup at page startup.
const GTScriptRuntime = (() => {
    const site = GTScriptSite;
    const key = site.suffix ? 'GTM_mount_v1' + site.suffix + ':' + User : 'GTM_scripts_v1_' + User;
    const signedIn = typeof User === 'string' && !!User.trim() && User !== '_';
    const failed = new Set();
    const safeMode = window.location.hash === '#gtp-safe';
    const maxBytes = 4 * 1024 * 1024;
    function approvals() {
        const enabled = new Map();
        try {
            const entries = JSON.parse(localStorage.getItem(key) || '[]');
            const valid = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
            for (const pair of entries) {
                if (Array.isArray(pair) && pair.length === 2 && pair.every(valid)) { enabled.set(...pair); }
            }
        } catch { /* Ignore unreadable account approvals. */ }
        return enabled;
    }
    const baseline = approvals();
    // One-time migration from the retired pinned built-in checklist. Only its
    // manager installation slot/approval is removed; the checklist's own keys
    // and progress live in a separate IndexedDB and stay untouched.
    async function cleanupLegacy() {
        const legacyId = 'gtp:account-checklist';
        try { localStorage.removeItem('GTM_account_checklist_v1' + site.suffix); } catch { /* ignore */ }
        try {
            const legacy = await GTScriptStore.get(legacyId);
            if (legacy) { await GTScriptStore.remove(legacyId, legacy.hash); }
        } catch { /* A locked or unavailable store can be cleaned on a later visit. */ }
    }
    const signature = map => JSON.stringify([...map].sort(([a], [b]) => a.localeCompare(b)));
    async function digest(value) {
        const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
        return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
    }
    function identity(meta, owner = User) { return digest(JSON.stringify([owner, meta.namespace, meta.name])); }
    function belongsHere(row) {
        return row.site === site.scope || (row.site === undefined && site.base === '/');
    }
    function parse(source, name) { return GTScriptSource.parse(source, name, site.origin, site.base); }

    async function verified(row) {
        if (!belongsHere(row) || typeof row.source !== 'string' || row.source.length > maxBytes ||
            await digest(row.source) !== row.hash) { return null; }
        const meta = parse(row.source, row.filename);
        if (meta.unsupported.length) { return null; }
        return typeof row.owner === 'string' && await identity(meta, row.owner) === row.id ? meta : null;
    }

    async function save(row, expectedHash, remove = false) {
        const enable = !remove && row.enabled;
        if (enable && (!signedIn || !await verified(row) || !GTAuthGuard.isVerified(row))) { throw new Error('unverified'); }
        if (remove) { await GTScriptStore.remove(row.id, expectedHash); }
        else { await GTScriptStore.put(row, expectedHash); }
        // A second copy of the approved digest prevents an edited or stale database entry
        // from becoming executable merely because the scripts database contains it.
        if (remove) { GTAuthGuard.revoke(row); }
        const enabled = approvals();
        if (enable) { enabled.set(row.id, row.hash); }
        else { enabled.delete(row.id); }
        if (enabled.size) { localStorage.setItem(key, JSON.stringify([...enabled])); }
        else { localStorage.removeItem(key); }
        scriptsNeedReload = signature(approvals()) !== signature(baseline);
        updateReloadNotice();
        if (!settingsPanel) { applyOnSettingsClose(); }
    }

    function execute(source) {
        // Use the page's normal CSP. Do not evaluate a URL or grant an extension API.
        const blob = new Blob(['(function () {\n', source, '\n}).call(window);\n'], { type: 'text/javascript' });
        const src = URL.createObjectURL(blob);
        const node = document.createElement('script');
        let error = false;
        const onError = event => { if (event.filename === src) { error = true; } };
        return new Promise((resolve, reject) => {
            node.onload = () => error ? reject(new Error('script')) : resolve();
            node.onerror = () => reject(new Error('load'));
            window.addEventListener('error', onError);
            node.src = src;
            document.head.appendChild(node);
        }).finally(() => {
            window.removeEventListener('error', onError);
            node.remove();
            URL.revokeObjectURL(src);
        });
    }

    async function start() {
        if (safeMode || window.top !== window) { return; }
        const path = site.page;
        const game = signedIn && /^\/fyg_[\w-]+\.php$/.test(path) &&
            !/^\/fyg_(login|llpw|byebye|reg|register|logout)\.php$/.test(path);
        const keyLogin = (path === '/fyg_llpw.php' && signedIn) ||
            (['/', '/index.php', '/fyg_llpw.php'].includes(path) && document.querySelector('input#xemi'));
        if (!game && !keyLogin) { return; }
        const tried = new Set();
        async function launch(row, allowed) {
            if (!row || tried.has(row.id)) { return; }
            tried.add(row.id);
            try {
                if (!allowed || !row.enabled) { return; }
                const meta = await verified(row);
                if (!meta) { failed.add(row.id); return; }
                if (!GTScriptSource.matches(meta, location.href)) { return; }
                await execute(row.source);
            } catch { failed.add(row.id); }
        }
        await cleanupLegacy();
        let rows = null;
        try { rows = await GTScriptStore.list(); } catch { rows = null; }
        if (game) {
            // Ordinary scripts run on the installing account while enabled, and
            // on every signed-in account of this site when their verified
            // cross-account switch is on (the default for new approvals).
            if (rows) {
                for (const row of rows) {
                    if (!belongsHere(row)) { continue; }
                    const own = row.owner === User && baseline.get(row.id) === row.hash;
                    await launch(row, own || GTAuthGuard.crossAllowed(row));
                }
            } else {
                try {
                    const ids = [...baseline.keys()];
                    for (const row of await GTScriptStore.getEnabled(ids)) {
                        await launch(row, baseline.get(row?.id) === row?.hash);
                    }
                } catch { /* Storage failure is handled by the script list. */ }
            }
        }
        if (keyLogin && rows) {
            // Only scripts with an explicit verified key-login grant may be
            // injected on the key login page; @match alone never runs here.
            for (const row of rows) {
                if (!belongsHere(row)) { continue; }
                await launch(row, GTAuthGuard.keyLoginAllowed(row));
            }
        }
    }
    return { start, save, cleanupLegacy, digest, identity, approvals, failed, maxBytes, safeMode,
        signedIn, verified, parse, belongsHere, guard: GTAuthGuard,
        changed() { scriptsNeedReload = true; updateReloadNotice(); if (!settingsPanel) { applyOnSettingsClose(); } } };
})();

// One settings session at a time. Leaving the app drops pending code and cancels downloads.
function mountScriptApp(panel) {
    const menu = SelLang.menu, runtime = GTScriptRuntime;
    const scroller = panel.querySelector('.settingBoxMain');
    const root = scroller.querySelector('.gtp-list');
    const find = selector => root.querySelector(selector);
    const text = settingsText;
    let reading, detail = false, disposed = false, saving = false, authenticating = false, generation = 0;
    const status = '<div class="gtp-scriptStatus" role="status" hidden></div>';

    function message(label, link) {
        const note = find('.gtp-scriptStatus');
        note.hidden = !label;
        note.textContent = label;
        if (link && /\.user\.js$/i.test(new URL(link).pathname)) {
            const anchor = document.createElement('a');
            anchor.target = '_blank';
            anchor.rel = 'noopener noreferrer';
            anchor.href = link;
            anchor.textContent = menu.ScriptExternal + ' · ' + new URL(link).host;
            note.appendChild(anchor);
        }
    }
    function cancelRead() {
        generation++;
        reading?.abort();
        reading = null;
    }
    function dispose() {
        disposed = true;
        cancelRead();
        root.replaceChildren();
    }
    async function change(row, previous, remove = false) {
        if (saving || disposed) { return; }
        saving = true;
        cancelRead();
        try {
            await runtime.save(row, previous, remove);
            runtime.failed.delete(row.id);
            if (!disposed) { listPage(row.id); }
        } catch (error) {
            if (!disposed) {
                message(error.message?.startsWith('auth-') ? runtime.guard.explain(error) :
                    error.message === 'conflict' ? menu.ScriptConflict :
                        error.message === 'unverified' ? menu.ScriptFailed : menu.ScriptStorage);
            }
        } finally { saving = false; }
    }
    function details(row, meta, { old, installed = false, link } = {}) {
        cancelRead();
        detail = true;
        const blocked = meta.unsupported.length > 0;
        const same = old?.hash === row.hash && old.source === row.source;
        const install = !installed && !blocked && !same;
        const guardInfo = installed ? runtime.guard.inspect(row) : null;
        const crossOn = !!guardInfo?.grant?.crossAccount;
        const keyOn = !!guardInfo?.grant?.keyLogin;
        const factorName = guardInfo?.factor === 'hello' ? 'Windows Hello' : guardInfo?.factor === 'key' ? '本地审批密钥' : '尚未设置';
        const label = old ? menu.ScriptReplace : menu.ScriptInstall;
        const version = [old?.version, row.version].filter((v, i, a) => v && a.indexOf(v) === i).join(' → ');
        root.innerHTML = `<section class="gtp-scriptCard">
            <h3>${installed ? menu.ScriptList : menu.ScriptReview}</h3>
            <strong>${text(row.name)}</strong>
            ${version ? `<small class="gtp-meta">${text(version)}</small>` : ''}
            ${meta.description ? `<p>${text(meta.description)}</p>` : ''}
            <dl>
                <dt>${menu.ScriptOrigin}</dt><dd dir="ltr">${text(row.origin)}</dd>
                <dt>${menu.ScriptSite}</dt><dd id="gtp-scriptSite" dir="ltr">${text(GTScriptSite.scope)}</dd>
                <dt>${menu.ScriptPages}</dt><dd>${text(meta.allow?.join(' · ') || meta.includes.join(' · ') || menu.ScriptGame)}</dd>
                ${meta.deny?.length ? `<dt>${menu.ScriptExclude}</dt><dd>${text(meta.deny.join(' · '))}</dd>` : ''}
                <dt>SHA-256</dt><dd class="gtp-digest">${text(row.hash)}</dd>
            </dl>
            <details><summary>${menu.ScriptCode}</summary><pre tabindex="0" dir="ltr"></pre></details>
            ${install ? `<p class="gtp-scriptWarning">${menu.ScriptTrust}</p>` : ''}
            ${install ? `<p class="gtp-scriptWarning">安装前需要用 <strong>${runtime.guard.inspect(row).factor === 'key' ? '本地审批密钥' : runtime.guard.inspect(row).factor === 'hello' ? 'Windows Hello' : 'Windows Hello（不可用时设置本地审批密钥）'}</strong>确认是本人操作。审批通过后，此脚本默认开启「跨账号运行」，可在脚本详情中关闭。</p>` : ''}
            ${install && meta.keyLoginRequest ? `<p class="gtp-scriptWarning">此脚本声明需要进入<b>密钥登录页</b>：脚本能读取并填写游戏登录密钥。授权只对当前版本有效，脚本更新后需要重新验证。</p>` : ''}
            ${guardInfo ? `<div class="gtp-scriptPermissions" style="margin-top:14px">
                <h4 style="margin:0 0 4px;font-size:15px">运行权限</h4>
                <label class="gtp-row gtp-scriptPermission" for="gtp-guardCross"><span class="gtp-copy"><strong>跨账号运行</strong>
                    <small>默认开启。关闭后只允许安装该脚本的账号运行；脚本更新后需要重新验证，恢复默认开启。</small></span>
                    <input class="gtp-switch" type="checkbox" role="switch" id="gtp-guardCross" autocomplete="off" ${crossOn ? 'checked' : ''}></label>
                <label class="gtp-row gtp-scriptPermission" for="gtp-guardKey"><span class="gtp-copy"><strong>在密钥登录页运行${meta.keyLoginRequest ? '（脚本声明需要）' : ''}</strong>
                    <small>高风险：可读取并填写登录密钥。首次开启会要求 Windows Hello；此机没有平台验证器时要求本地审批密钥。授权针对当前脚本版本，可随时关闭。</small></span>
                    <input class="gtp-switch" type="checkbox" role="switch" id="gtp-guardKey" autocomplete="off" ${keyOn ? 'checked' : ''}></label>
                <small class="gtp-meta">当前审批方式：${factorName}。验证通过后，此脚本版本更新前再次开关无需重复验证。</small>
            </div>` : ''}
            ${status}
            <div class="gtp-scriptButtons">
                <button type="button" id="gtp-scriptCancel">${installed ? menu.Back : menu.ScriptCancel}</button>
                ${installed ? `<button type="button" id="gtp-scriptRemove">${menu.ScriptRemove}</button>` :
                    !install ? '' : `<button type="button" id="gtp-scriptInstall">${label}</button>`}
            </div>
        </section>`;
        scroller.scrollTop = 0;
        const code = find('details');
        code.ontoggle = () => { code.querySelector('pre').textContent = code.open ? row.source : ''; };
        if (blocked) { message(menu.ScriptUnsupported + ' ' + meta.unsupported.join(', '), link); }
        else if (same) { message(menu.ScriptSame); }
        find('#gtp-scriptCancel').onclick = () => listPage(row.id);
        const action = find(installed ? '#gtp-scriptRemove' : '#gtp-scriptInstall');
        if (action) {
            action.onclick = async event => {
                if (!event.isTrusted || saving || authenticating) { return; }
                if (installed && !await runtime.guard.confirmAction({ title: menu.ScriptDelete, detail: row.name, confirmLabel: menu.ScriptRemove, cancelLabel: menu.ScriptCancel })) { return; }
                if (!installed) {
                    authenticating = true;
                    action.disabled = true;
                    try { await runtime.guard.authorize(row, { keyLoginRequested: !!meta.keyLoginRequest }); }
                    catch (error) {
                        console.error('GTM guard install:', error);
                        message(error.message?.startsWith('auth-') ? runtime.guard.explain(error) : menu.ScriptStorage);
                        return;
                    } finally {
                        authenticating = false;
                        if (action.isConnected) { action.disabled = false; }
                    }
                }
                change(row, installed ? row.hash : old?.hash ?? null, installed);
            };
        }
        if (guardInfo) {
            const bindGuardSwitch = (selector, run) => {
                const control = find(selector);
                if (!control) { return; }
                control.onclick = async event => {
                    event.preventDefault();
                    if (!event.isTrusted || saving || authenticating) { return; }
                    authenticating = true;
                    try {
                        await run(control.checked);
                        runtime.changed();
                        if (!disposed) { details(row, meta, { installed: true }); }
                    } catch (error) {
                        console.error('GTM guard switch:', error);
                        message(error.message?.startsWith('auth-') ? runtime.guard.explain(error) : menu.ScriptStorage);
                    } finally { authenticating = false; }
                };
            };
            bindGuardSwitch('#gtp-guardCross', next => runtime.guard.setCrossAccount(row, next));
            bindGuardSwitch('#gtp-guardKey', next => runtime.guard.setKeyLogin(row, next));
        }
        panel.focus({ preventScroll: true });
    }

    async function readURL(link, signal) {
        const response = await fetch(link, { signal, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store' });
        const address = GTScriptSource.url(response.url || link);
        if (!response.ok || !address || !response.body) { throw new Error('download'); }
        const reader = response.body.getReader();
        const chunks = [];
        let size = 0;
        while (true) {
            const { done, value } = await reader.read();
            if (done) { break; }
            size += value.byteLength;
            if (size > runtime.maxBytes) { reader.cancel().catch(() => {}); throw new Error('size'); }
            chunks.push(value);
        }
        const url = new URL(address);
        const name = url.pathname.split('/').pop() || url.hostname;
        return { file: new Blob(chunks), name, origin: url.origin + url.pathname };
    }

    async function preview(file, link) {
        if (saving) { return; }
        cancelRead();
        if (!file && !link) { message(menu.ScriptBadURL); return; }
        if (!runtime.signedIn) { message(menu.ScriptLogin); return; }
        const current = generation;
        const controller = reading = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 30000);
        let error = menu.ScriptNetwork;
        message(menu.ScriptLoading);
        try {
            const input = file ? { file, name: file.name, origin: file.name } : await readURL(link, controller.signal);
            if (current !== generation) { return; }
            error = menu.ScriptInvalid;
            if (file && !/\.js$/i.test(file.name)) { throw new Error('file'); }
            if (input.file.size > runtime.maxBytes) { throw new Error('size'); }
            const decoded = new TextDecoder('utf-8', { fatal: true }).decode(await input.file.arrayBuffer());
            const meta = runtime.parse(decoded, input.name);
            error = menu.ScriptStorage;
            const id = await runtime.identity(meta);
            const hash = await runtime.digest(decoded);
            const row = { id, site: meta.scope, owner: User, source: decoded, hash, name: meta.name, version: meta.version,
                namespace: meta.namespace, enabled: true, origin: input.origin, filename: input.name };
            const old = await GTScriptStore.get(id);
            if (current === generation) { details(row, meta, { old, link }); }
        } catch (reason) {
            if (current === generation) { message(reason.message === 'size' ? menu.ScriptTooLarge : error, link); }
        } finally { clearTimeout(timeout); }
    }

    async function renderList(container, focusId) {
        try {
            await runtime.cleanupLegacy();
            const rows = (await GTScriptStore.list()).filter(row => runtime.belongsHere(row) && runtime.signedIn);
            if (!root.contains(container)) { return; }
            const approved = runtime.approvals();
            container.replaceChildren();
            if (!rows.length) {
                container.innerHTML = `<div class="gtp-row gtp-meta">${menu.ScriptEmpty}</div>`;
            }
            for (const row of rows) {
                if (!root.contains(container)) { return; }
                const grant = runtime.guard.inspect(row).grant;
                const on = row.enabled && (approved.get(row.id) === row.hash || !!grant?.crossAccount);
                const line = document.createElement('div');
                line.className = 'gtp-row';
                line.dataset.gtpScriptId = row.id;
                const state = runtime.failed.has(row.id) ? menu.ScriptFailed : on ? menu.ScriptOn : menu.ScriptOff;
                const labels = [row.version, grant?.crossAccount && '跨账号', grant?.keyLogin && '密钥登录页', state];
                line.innerHTML = `<button type="button" class="gtp-copy gtp-scriptDetails">
                    <span><strong>${text(row.name)}</strong><small>${text(labels.filter(Boolean).join(' · '))}</small></span>
                    ${settingGlyph('next')}</button>
                    <button type="button" class="gtp-scriptToggle" role="switch" aria-checked="${on}"
                        aria-label="${text(row.name)}"><i class="gtp-switch"></i></button>`;
                const info = line.querySelector('.gtp-scriptDetails');
                info.onclick = () => {
                    if (saving || authenticating) { return; }
                    let meta;
                    try { meta = runtime.parse(row.source, row.filename); }
                    catch { /* A broken entry can still be removed. */ }
                    details(row, meta || { includes: [], excludes: [], unsupported: [menu.ScriptInvalid] }, { installed: true });
                };
                const toggle = line.querySelector('.gtp-scriptToggle');
                toggle.disabled = !on && !runtime.signedIn;
                toggle.onclick = async event => {
                    if (!event.isTrusted || saving || authenticating) { return; }
                    const next = { ...row, enabled: !on };
                    if (!on && !runtime.guard.isVerified(row)) {
                        authenticating = true;
                        toggle.disabled = true;
                        try { await runtime.guard.authorize(row); }
                        catch (error) {
                            message(error.message?.startsWith('auth-') ? runtime.guard.explain(error) : menu.ScriptStorage);
                            return;
                        } finally {
                            authenticating = false;
                            if (toggle.isConnected) { toggle.disabled = false; }
                        }
                    }
                    change(next, row.hash);
                };
                container.appendChild(line);
                if (row.id === focusId) { info.focus({ preventScroll: true }); }
            }
        } catch { if (root.contains(container)) { message(menu.ScriptStorage); } }
    }

    function listPage(focusId) {
        cancelRead();
        detail = false;
        root.innerHTML = `<section class="gtp-scriptCard">
            <h3>${menu.ScriptNew}</h3>
            <label for="gtp-scriptURL">${menu.ScriptURL}</label>
            <div class="gtp-scriptButtons">
                <input id="gtp-scriptURL" type="url" dir="ltr" placeholder="https://…/script.user.js"
                    autocomplete="off" spellcheck="false" autocapitalize="off" inputmode="url">
                <button type="button" id="gtp-scriptFetch">${menu.ScriptFetch}</button>
            </div>
            <input id="gtp-scriptFile" type="file" accept=".js,.user.js" hidden>
            <button type="button" class="gtp-row" id="gtp-scriptChoose">${settingGlyph('scripts')}
                <span class="gtp-copy">${menu.ScriptFile}<small>.js / .user.js · 4 MiB</small></span>${settingGlyph('next')}
            </button>
            <small class="gtp-meta">${menu.ScriptLocal}</small>
            ${status}
        </section>
        <h3>${menu.ScriptList}</h3>
        <div class="gtp-list" id="gtp-installedScripts"></div>
        <small class="gtp-meta gtp-scriptScope">${menu.ScriptScope}</small>`;
        scroller.scrollTop = 0;
        if (runtime.safeMode) { message(menu.ScriptSafe); }
        const input = find('#gtp-scriptURL'), file = find('#gtp-scriptFile');
        input.oninput = () => { cancelRead(); message(''); };
        const load = event => { if (event.isTrusted) { preview(null, GTScriptSource.url(input.value)); } };
        find('#gtp-scriptFetch').onclick = load;
        input.onkeydown = event => {
            if (event.key === 'Enter' && !event.isComposing) { event.preventDefault(); load(event); }
        };
        find('#gtp-scriptChoose').onclick = () => file.click();
        file.onchange = () => {
            const selected = file.files[0];
            file.value = '';
            if (selected) { preview(selected, null); }
        };
        renderList(find('#gtp-installedScripts'), focusId);
    }

    listPage();
    return { dispose, back() { if (!detail) { return false; } listPage(); return true; } };
}
/* End embedded user scripts */

/* Smartphone settings. Built-in controls keep the manager's original event IDs. */
const settingPaths = {
    back: "M15 5l-7 7 7 7",
    next: "M9 5l7 7-7 7",
    close: "M5 5l14 14M19 5L5 19",
    check: "M4 12l5 5L20 6",
    help: "M7 17L18 6M7 6h11v11",
    theme: "M12 3L2 8l10 5 10-5-10-5zM2 12l10 5 10-5M2 16l10 5 10-5",
    scripts: "M7 6l-5 6 5 6M17 6l5 6-5 6M14 3l-4 18",
    kanban: "M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5",
    art: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM3 17l5-5 4 4 4-5 5 6M10 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z",
    voice: "M3 10v4M7.5 6v12M12 2v20M16.5 7v10M21 10v4",
    names: "M2 19L8 4l6 15M4 14h8M16 11c1-2 6-2 6 1v7m0-5h-3a2.5 2.5 0 1 0 0 5c2 0 3-1 3-2",
    about: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM11 11h1v6m-1 0h3M12 7v.3",
    display: "M21 13a9 9 0 1 1-10-10 7 7 0 0 0 10 10z",
    cache: "M7 17H6a4.5 4.5 0 1 1 .3-9A6 6 0 0 1 18 9a4 4 0 1 1 0 8h-1M12 11v10M8 17l4 4 4-4",
    lang: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM2 12h20M12 2a16 16 0 0 0 0 20 16 16 0 0 0 0-20z",
    plugin: "M4 4h6a2.5 2.5 0 1 1 5 0h5v6a2.5 2.5 0 1 0 0 5v5h-6a2.5 2.5 0 1 0-5 0H4v-5a2.5 2.5 0 1 0 0-5z"
};
function settingGlyph(name) {
    return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9"><path d="${settingPaths[name]}"/></svg>`;
}
function settingsHeader(title, icon) {
    return `<div class="settingCOMP settingBoxHeader">
        <button type="button" class="gtp-nav settingBoxBack" aria-label="${SelLang.menu.Back}">${settingGlyph('back')}</button>
        <h2 class="gtp-title">${icon || ''}<span>${title}</span></h2>
        <button type="button" class="gtp-nav settingBoxClose" aria-label="${SelLang.menu.Close}">${settingGlyph('close')}</button>
    </div>`;
}
function settingTile(icon, symbol) {
    return `<i class="gtp-tile gtp-${icon}" aria-hidden="true">${symbol || settingGlyph(icon)}</i>`;
}
function appButton({ id, title, icon }) {
    return `<button type="button" class="settingCOMP appIcons gtp-app" data-gtp-builtin="${id}">
        ${settingTile(icon)}<span class="gtp-appName">${title}</span>
    </button>`;
}
function categoryButton({ id, title, icon }, activeName) {
    return `<button type="button" class="gtp-row gtp-category" data-gtp-child="${id}">
        ${settingTile(icon)}
        <span class="gtp-copy">${title}${id === 'tpmSetting' ? `<small>${activeName}</small>` : ''}</span>
        ${settingGlyph('next')}
    </button>`;
}
function appPage({ id, title, icon, content, parent }) {
    const panelId = id === 'tpmSetting' || id === 'langSetting' ? id : 'gtp-' + id;
    return `<div class="settingCOMP settingBox gtp-settings" id="${panelId}" data-gtp-page="${id}"
        ${parent ? `data-gtp-parent="${parent}"` : ''} role="dialog" aria-modal="true" aria-label="${title}" tabindex="-1" style="display:none">
        ${settingsHeader(title, settingTile(icon))}
        <div class="settingCOMP settingBoxMain">
            <div class="gtp-list">${content}</div>
        </div>
    </div>`;
}
function settingsSwitch(id) {
    return `<label class="gtp-row"><span class="gtp-copy">${SelLang.menu[id]}</span>
        <input class="tpmSetting gtp-switch" type="checkbox" role="switch" id="${id}" ${MGRConf[id] === 'checked' ? 'checked' : ''}>
    </label>`;
}
function settingsSize(id, unit) {
    return `<label class="gtp-row" for="${id}"><span class="gtp-copy">${SelLang.menu[id]}</span>
        <i class="gtp-number"><input class="tpmSetting" type="number" id="${id}" inputmode="numeric"
            ${id === "IconSize" ? 'min="32" max="128"' : 'min="1"'} value="${settingsText(MGRConf[id])}">${unit}</i>
    </label>`;
}
function settingsIconColumns() {
    const menu = SelLang.menu;
    return `<div class="gtp-row gtp-columnRow">
        <label class="gtp-copy" for="IconColumns">${menu.EquipmentIcons}<small>${menu.IconColumns}</small></label>
        <div class="gtp-stepper">
            <button type="button" aria-label="${menu.FewerIcons}">−</button>
            <input class="tpmSetting" id="IconColumns" type="number" inputmode="numeric"
                min="1" max="${maxIconColumns}" step="1" value="${settingsText(MGRConf.IconColumns)}">
            <button type="button" aria-label="${menu.MoreIcons}">+</button>
        </div>
    </div>`;
}
function insSettingHTML() {
    if ($(".settingCOMP#appBox").length) { return; }
    const menu = SelLang.menu;
    const activeName = settingsText(themePackName(nowTheme));
    const languages = ['sc', 'tc', 'ja', 'en'].map(code => `
        <label class="gtp-row gtp-language">
            ${langConf[code].name}<input name="gtpLanguage" type="radio" value="${code}" ${LAConf === code ? 'checked' : ''}>
            ${settingGlyph('check')}
        </label>`).join('');
    const managerPages = [
        { id: 'tpmSetting', title: menu.Title, icon: 'theme', content: `
            <button type="button" class="gtp-row gtp-hero tpmSetting" id="Themes" data-gtp-child="themePicker"
                value="${settingsText(MGRConf.ThemePack)}" aria-label="${menu.ChooseTheme} · ${activeName}">
                <span class="gtp-copy"><small>${menu.Theme}</small><strong>${activeName}</strong></span>
                ${settingGlyph('next')}
            </button>
            <button type="button" class="gtp-row tpmSetting" id="UsrInstall">
                ${menu.UsrInstall}<i class="gtp-value" aria-hidden="true">＋</i>
            </button>
            <button type="button" class="gtp-row gtp-uninstall tpmSetting" id="UsrUninstall" data-gtp-child="removeTheme" hidden>
                ${menu.UsrUninstall}${settingGlyph('next')}
            </button>
            <input type="file" class="tpmSetting" id="ThemePackUpload" accept=".guthemepack,.json" hidden>` },
        { id: 'kanban', title: menu.KanbanGroup, icon: 'kanban', content:
            settingsSwitch('Kanban') + settingsSwitch('ForceEquippedKanban') +
            settingsSwitch('AIKanban') + (useMobileLayout ? '' : settingsSize('KanbanSize', '%')) },
        { id: 'art', title: menu.ArtGroup, icon: 'art', content:
            settingsSwitch('CharFGCG') + settingsSwitch('DetailCG') },
        { id: 'voice', title: menu.VoiceGroup, icon: 'voice', content: `
            ${settingsSwitch('Voice')}
            <div class="gtp-row"><span class="gtp-copy">${menu.Theme}<small>${activeName}</small></span></div>
            ${nowTheme.INF.COMP?.CharSounds ? '' : `<div class="gtp-note">${menu.VoiceUnavailable}</div>`}
            <audio id="themeSoundPlay" class="tpmSetting" controls hidden></audio>` },
        { id: 'names', title: menu.NamesGroup, icon: 'names', content:
            ['CharName', 'ThemeName', 'OriName', 'OldName'].map(settingsSwitch).join('') },
        { id: 'cache', title: menu.CacheGroup, icon: 'cache', content: `
        <div class="gtp-cacheBody">
            <div class="gtp-note" id="gtp-cacheTheme" hidden>${menu.Theme} · ${activeName}</div>
            <div class="tpmSetting gtp-cacheInfo" id="KanbanCacheInfo">${SelLang.msg.cacheLoading}</div>
            <div class="gtp-actions" role="group" aria-label="${SelLang.msg.preloadTitle}">
                <input type="button" class="tpmSetting" id="KanbanPreload" value="${SelLang.msg.preload}">
                <input type="button" class="tpmSetting" id="KanbanCacheClear" value="${SelLang.msg.cacheClear}">
                <input type="button" class="tpmSetting" id="KanbanCacheClearAll" value="${SelLang.msg.cacheClearAll}">
            </div>
            <small class="tpmSetting gtp-meta" id="KanbanPreloadNote" role="status">${SelLang.msg.preloadNote}</small>
        </div>` }
    ];
    const manager = {
        id: 'manager', title: menu.Manager, icon: 'theme',
        content: managerPages.map(page => categoryButton(page, activeName)).join('')
    };
    const scripts = { id: 'scripts', title: menu.Scripts, icon: 'scripts', content: '' };
    const dockApps = [
        { id: 'display', title: menu.DisplayGroup, icon: 'display', content:
            settingsSwitch('AutoNight') + settingsSwitch('NightMode') + settingsSwitch('MobileLayout') +
            (useMobileLayout ? settingsIconColumns() : settingsSize('IconSize', 'px')) },
        { id: 'langSetting', title: menu.LanguageGroup, icon: 'lang', content: `
            <div class="langSetting" id="Langs" role="radiogroup" aria-label="${langConf[LAConf].title}">${languages}</div>` },
        { id: 'about', title: menu.About, icon: 'about', content: `
            <div class="gtp-row"><span class="gtp-copy">GuguTown ThemePack Manager</span><small class="gtp-meta">v${PluginVersion}</small></div>
            <a class="gtp-row" href="https://github.com/HazukiKaguya" target="_blank" rel="noopener noreferrer">
                <span class="gtp-copy">${menu.Author}</span><small class="gtp-meta">HazukiKaguya</small>${settingGlyph('help')}
            </a>
            <a class="gtp-row" href="https://github.com/HazukiKaguya/GuguTown_ThemePack_Manager" target="_blank" rel="noopener noreferrer">
                ${menu.Help} ${settingGlyph('help')}
            </a>` }
    ];
    $(`<style id="gtpSettingsStyle">${SettingCss}</style>
    <button type="button" class="settingCOMP" id="settingIconBox" aria-label="${menu.Settings}" aria-haspopup="dialog" aria-expanded="false">
        <svg class="settingCOMP" id="settingIcon" viewBox="0 0 1024 1024" aria-hidden="true">
            <path d="M967.882752 603.308032c26.207232-104.832-2.62144-173.251584-2.62144-173.251584l-100.272128-4.922368c-8.786944-31.470592-21.655552-61.147136-38.00576-88.600576l67.64544-76.797952c-55.595008-92.654592-124.363776-120.651776-124.363776-120.651776l-74.48064 67.513344c-27.746304-16.140288-57.759744-28.643328-89.506816-37.108736l-6.390784-100.893696c-104.827904-26.211328-173.251584 2.625536-173.251584 2.625536l-4.7616 96.979968c-31.289344 7.86432-61.060096 19.470336-88.580096 34.787328l-70.501376-63.904768c0 0-68.768768 27.997184-124.363776 120.651776 17.671168 20.058112 52.43904 43.088896 54.524928 72.580096 0.514048 7.28064-33.462272 93.239296-34.927616 93.313024l-90.230784 4.427776c0 0-28.828672 68.41856-2.625536 173.251584l89.423872 5.666816c8.444928 35.557376 21.997568 69.04832 39.94112 99.762176l-58.875904 64.949248c0 0 27.997184 68.768768 120.651776 124.363776l67.101696-59.101184c30.400512 18.198528 63.587328 32.063488 98.861056 40.890368l4.36224 88.844288c0 0 68.422656 28.832768 173.251584 2.625536l5.876736-92.72832c35.72224-9.469952 69.250048-24.103936 99.827712-43.199488l71.151616 62.669824c92.658688-55.590912 120.655872-124.363776 120.655872-124.363776l-64.81408-71.501824c15.968256-28.69248 27.952128-59.809792 35.791872-92.572672L967.882752 603.308032zM516.528128 735.343616c-118.956032 0-215.389184-96.433152-215.389184-215.39328 0-118.956032 96.433152-215.389184 215.389184-215.389184s215.39328 96.433152 215.39328 215.389184C731.921408 638.911488 635.48416 735.343616 516.528128 735.343616z"></path>
        </svg>
    </button>
    <div id="gtpSettingsShade" hidden></div>
    <div class="settingCOMP settingBox gtp-settings" id="appBox" role="dialog" aria-modal="true" aria-label="${menu.Home}" tabindex="-1" style="display:none">
        <div class="settingCOMP settingBoxHeader">
            <div class="gtp-title"><time class="gtp-clock"></time><time class="gtp-date"></time></div>
            <button type="button" class="gtp-nav settingBoxClose" aria-label="${menu.Close}">${settingGlyph('close')}</button>
        </div>
        <div class="settingCOMP settingBoxMain">
            <div class="gtp-appGrid" id="gtpAppGrid">${appButton(manager)}${appButton(scripts)}</div>
        </div>
        <div class="gtp-appGrid gtp-dock">${dockApps.map(appButton).join('')}</div>
    </div>
    ${appPage(manager)}
    ${managerPages.map(page => appPage({ ...page, parent: manager.id })).join('')}
    ${appPage({ id: 'themePicker', title: menu.ChooseTheme, icon: 'theme', parent: 'tpmSetting',
        content: '<div id="gtp-themeChoices"></div>' })}
    ${appPage({ id: 'removeTheme', title: menu.UsrUninstall, icon: 'theme', parent: 'tpmSetting',
        content: '<div id="gtp-removeChoices"></div>' })}
    ${appPage(scripts)}
    ${dockApps.map(appPage).join('')}`).appendTo('body');
}

/* Compare only options that affect this game page. The baseline lives for this
   document only, so F5 and ordinary navigation cannot replay a pending reload. */
function settingsNeedReload() {
    if (scriptsNeedReload) { return true; }
    const changed = key => MGRConf[key] !== appliedSettings[key];
    if (selectedLanguage !== LAConf || changed('ThemePack') || activeThemeReplaced || changed('MobileLayout')) { return true; }
    if (MGRConf.Kanban && !useMobileLayout && Number(MGRConf.KanbanSize) !== Number(appliedSettings.KanbanSize)) { return true; }
    const page = window.location.pathname.split('/').pop();
    if (changed('CharFGCG') && (page === 'fyg_pk.php' || page === 'fyg_equip.php')) { return true; }
    if (changed('OriName') && page === 'fyg_pk.php') { return true; }
    if (['fyg_shop.php', 'fyg_ulog.php', 'fyg_llpw.php', 'fyg_byebye.php'].includes(page)) { return false; }
    if (changed('CharName')) { return true; }
    if (page === 'fyg_wish.php') { return false; }
    return changed('ThemeName') || (changed('OldName') && page !== 'fyg_stat.php');
}

function updateReloadNotice() {
    if (!settingsPanel || !reloadNotice) { return; }
    reloadNotice.hidden = !settingsNeedReload();
    if (!reloadNotice.hidden && reloadNotice.parentNode !== settingsPanel) {
        settingsPanel.insertBefore(reloadNotice, settingsPanel.querySelector('.gtp-dock'));
    }
}

let reloadRequested = false, scriptsNeedReload = false;
function applyOnSettingsClose() {
    if (!settingsPanel && !reloadRequested && settingsNeedReload()) {
        reloadRequested = true;
        window.location.reload();
    }
}

function selectSettingsTheme(theme) {
    selectedTheme = theme;
    MGRConf.ThemePack = theme.INF.UID;
    // Replacing the current custom pack can change its data without changing its UID.
    activeThemeReplaced = originalPackData !== null && theme.INF.UID === appliedSettings.ThemePack &&
        localStorage.getItem(themeKey(theme.INF.UID)) !== originalPackData;
    upLocal();
    const name = themePackName(theme);
    const button = document.getElementById('Themes');
    if (button) {
        button.value = theme.INF.UID;
        button.setAttribute('aria-label', SelLang.menu.ChooseTheme + ' · ' + name);
        const pending = theme.INF.UID !== nowTheme.INF.UID || activeThemeReplaced;
        button.querySelector('small').textContent = pending ? SelLang.menu.SelectedTheme : SelLang.menu.Theme;
        button.querySelector('strong').textContent = name;
        document.querySelector('.gtp-category[data-gtp-child="tpmSetting"] small').textContent = name;
        // Cache operations still belong to the loaded pack until the reload.
        document.getElementById('gtp-cacheTheme').hidden = !pending;
    }
    refreshThemeUI();
    // A FileReader can finish after the user has already dismissed settings.
    if (!settingsPanel) { applyOnSettingsClose(); }
}

function initSettings() {
    const gear = document.querySelector?.('#settingIconBox');
    if (!gear) { return; }
    const home = document.querySelector('.settingBox#appBox');
    if (!home) { return; }
    const pages = new Map();
    for (const page of document.querySelectorAll('.gtp-settings[data-gtp-page]')) {
        pages.set(page.dataset.gtpPage, page);
    }
    const shade = document.getElementById('gtpSettingsShade');
    reloadNotice = document.createElement('div');
    reloadNotice.className = 'gtp-reloadNotice';
    reloadNotice.setAttribute('role', 'status');
    reloadNotice.textContent = SelLang.menu.ReloadOnClose;
    const grid = home.querySelector('.gtp-appGrid');
    const apps = new Map();
    const bound = new WeakSet();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const clock = home.querySelector('.gtp-clock');
    const date = home.querySelector('.gtp-date');
    const locale = { sc: 'zh-CN', tc: 'zh-TW', ja: 'ja-JP', en: 'en-US' }[LAConf];
    let dateFormat, minuteTimer;
    function updateClock() {
        clearTimeout(minuteTimer);
        if (settingsPanel !== home || document.hidden) { return; }
        const now = new Date();
        if (!dateFormat) {
            dateFormat = new Intl.DateTimeFormat(locale, { month: 'long', day: 'numeric', weekday: 'long' });
        }
        clock.textContent = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
        date.textContent = dateFormat.format(now);
        minuteTimer = setTimeout(updateClock, 60000 - Date.now() % 60000);
    }
    document.addEventListener('visibilitychange', updateClock);
    let activeApp = null;
    let scriptApp = null;
    let previousTile = null;

    // Reuse the manager's actual list. Controls, listeners and scroll positions
    // survive rotation; there are no duplicate IDs or nested modal dialogs.
    const manager = pages.get('manager');
    const categoryPage = manager.querySelector('.settingBoxMain');
    const categories = categoryPage.querySelector('.gtp-list');
    const sidebar = document.createElement('nav');
    sidebar.className = 'gtp-sidebar';
    sidebar.setAttribute('aria-label', SelLang.menu.Manager);
    dragScrollInit(sidebar);
    let split = false, lastCategory = 'tpmSetting', sidebarTop = 0;

    function categoryOf(panel) {
        const parent = panel?.dataset.gtpParent;
        if (parent === 'manager') { return panel.dataset.gtpPage; }
        return parent === 'tpmSetting' ? parent : null;
    }

    function syncPanes() {
        const category = categoryOf(settingsPanel);
        if (category) { lastCategory = category; }
        const previous = sidebar.parentElement;
        if (previous) { previous.classList.remove('gtp-split'); }
        if (!split || !category) {
            if (previous) {
                sidebar.remove();
                categoryPage.appendChild(categories);
                categories.querySelector('[aria-current]')?.removeAttribute('aria-current');
            }
            return;
        }
        settingsPanel.classList.add('gtp-split');
        settingsPanel.querySelector('.settingBoxHeader').dataset.gtpSection = SelLang.menu.Manager;
        if (categories.parentElement !== sidebar) { sidebar.appendChild(categories); }
        settingsPanel.insertBefore(sidebar, settingsPanel.querySelector('.settingBoxMain'));
        const selected = categories.querySelector(`[data-gtp-child="${category}"]`);
        categories.querySelector('[aria-current]')?.removeAttribute('aria-current');
        selected.setAttribute('aria-current', 'page');
        sidebar.scrollTop = sidebarTop;
        selected.scrollIntoView({ block: 'nearest' });
    }

    function layoutChanged() {
        const width = (view?.width || window.innerWidth) / panelScale;
        const next = width >= 640 && window.innerWidth > window.innerHeight;
        if (next === split) { return; }
        if (sidebar.parentElement) { sidebarTop = sidebar.scrollTop; }
        split = next;
        if (split && settingsPanel === manager) { openPage(lastCategory); }
        else if (settingsPanel) {
            const leavingSidebar = sidebar.contains(document.activeElement);
            syncPanes();
            if (leavingSidebar) { settingsPanel.focus({ preventScroll: true }); }
        }
    }

    // Switching to the desktop layout can preserve the phone's previous zoom.
    // Fit the overlay to the visible part of that page without changing game zoom.
    const touchDevice = window.matchMedia('(pointer: coarse)');
    const view = window.visualViewport;
    let panelScale = 1;
    function scaleSettings() {
        const root = document.documentElement;
        const scale = touchDevice.matches && window.screen.width
            ? Math.max(1, (view?.width || window.innerWidth) / window.screen.width) : 1;
        if (scale !== panelScale) {
            panelScale = scale;
            root.style.setProperty('--gtp-scale', String(scale));
        }
        if (!useMobileLayout && view && touchDevice.matches) {
            const right = Math.max(0, window.innerWidth - view.offsetLeft - view.width) / scale;
            const bottom = Math.max(0, window.innerHeight - view.offsetTop - view.height) / scale;
            root.style.setProperty('--gtp-view-inset', `${view.offsetTop / scale}px ${right}px ${bottom}px ${view.offsetLeft / scale}px`);
            root.style.setProperty('--gtp-view-right', right + 'px');
            root.style.setProperty('--gtp-view-bottom', bottom + 'px');
        }
        layoutChanged();
    }
    scaleSettings();
    window.addEventListener('resize', scaleSettings, { passive: true });
    if (!useMobileLayout && view && touchDevice.matches) {
        view.addEventListener('resize', scaleSettings, { passive: true });
        view.addEventListener('scroll', scaleSettings, { passive: true });
    }

    function releaseApp() {
        scriptApp?.dispose();
        scriptApp = null;
        const session = activeApp;
        if (!session) { return; }
        activeApp = null;
        session.controller.abort();
        if (session.cleanup) { disposePlugin(session.cleanup); }
        session.panel.remove();
    }
    function show(panel, back = false) {
        const initial = !settingsPanel;
        if (settingsPanel === panel) { return; }
        const nested = !initial && (back ? settingsPanel.dataset.gtpParent : panel.dataset.gtpParent);
        const switchingPanes = split && sidebar.parentElement && categoryOf(panel);
        if (sidebar.parentElement) { sidebarTop = sidebar.scrollTop; }
        if (!bound.has(panel)) {
            bindPanel(panel);
            bound.add(panel);
        }
        if (settingsPanel) { settingsPanel.style.display = 'none'; }
        releaseApp();
        settingsPanel = panel;
        if (panel === pages.get('scripts')) { scriptApp = mountScriptApp(panel); }
        updateReloadNotice();
        updateClock();
        shade.hidden = false;
        gear.setAttribute('aria-expanded', 'true');
        panel.style.display = '';
        syncPanes();
        if (!reduced.matches && switchingPanes) {
            panel.querySelector('.settingBoxMain').animate?.([{ opacity: .55 }, { opacity: 1 }], { duration: 120 });
        } else if (!reduced.matches && panel.animate) {
            let from = initial ? 'translateY(20px)' : back ? 'scale(1.035)' : 'translateY(7px) scale(.95)';
            if (nested) { from = back ? 'translateX(-24px)' : 'translateX(32px)'; }
            panel.animate([{ opacity: .6, transform: from }, { opacity: 1, transform: 'none' }],
                { duration: 180, easing: 'cubic-bezier(.2,.8,.25,1)' });
        }
        panel.focus({ preventScroll: true });
    }
    function close() {
        if (!settingsPanel) { return; }
        clearTimeout(minuteTimer);
        if (sidebar.parentElement) { sidebarTop = sidebar.scrollTop; }
        settingsPanel.style.display = 'none';
        settingsPanel = null;
        syncPanes();
        releaseApp();
        shade.hidden = true;
        gear.setAttribute('aria-expanded', 'false');
        gear.focus({ preventScroll: true });
        applyOnSettingsClose();
    }
    function back() {
        if (activeApp?.onBack?.() === true) { return; }
        if (scriptApp?.back()) { return; }
        if (settingsPanel === home) { close(); return; }
        const parent = pages.get(settingsPanel?.dataset.gtpParent);
        if (parent && !(split && parent === manager)) {
            const child = settingsPanel.dataset.gtpPage;
            show(parent, true);
            parent.querySelector(`[data-gtp-child="${child}"]`)?.focus();
            return;
        }
        show(home, true);
        if (previousTile && previousTile.isConnected) { previousTile.focus({ preventScroll: true }); }
    }
    function openPage(id) {
        if (split && id === 'manager') { id = lastCategory; }
        const page = pages.get(id);
        if (!page) { return false; }
        let appId = id;
        while (pages.get(appId).dataset.gtpParent) { appId = pages.get(appId).dataset.gtpParent; }
        previousTile = home.querySelector(`[data-gtp-builtin="${appId}"]`);
        if (!themeOptionsReady && (id === 'tpmSetting' || page.dataset.gtpParent === 'tpmSetting')) { refreshThemeUI(); }
        show(page);
        if (id === 'themePicker') {
            page.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest' });
        }
        if (id === 'cache') { refreshCacheInfo(); }
        return true;
    }
    function open(id) {
        if (id === 'appBox') { show(home); }
        else if (apps.has(id)) { openPlugin(apps.get(id)); }
        else if (typeof id === 'string' && id.startsWith('gtp:')) { return openPage(id.slice(4)); }
        else { return openPage(id); }
        return true;
    }

    // Browsers can suppress the first synthesized click after an edge swipe.
    // Only handle taps on fixed navigation controls, keeping scrollable rows native.
    function bindNavigationButton(button, action) {
        if (!button) { return; }
        button.addEventListener('click', action);
        let press;
        button.addEventListener('touchstart', event => {
            press = event.touches.length === 1 ? event.touches[0] : null;
        }, { passive: true });
        button.addEventListener('touchcancel', () => { press = null; }, { passive: true });
        button.addEventListener('touchend', event => {
            const start = press;
            press = null;
            if (!start || event.touches.length || !event.cancelable) { return; }
            const end = event.changedTouches[0];
            if (Math.hypot(end.clientX - start.clientX, end.clientY - start.clientY) < 10 * panelScale) {
                event.preventDefault();
                action();
            }
        }, { passive: false });
    }
    bindNavigationButton(gear, () => open('appBox'));
    shade.addEventListener('click', close);
    home.addEventListener('click', event => {
        const tile = event.target.closest('button.gtp-app');
        if (!tile) { return; }
        if (tile.dataset.gtpBuiltin) { openPage(tile.dataset.gtpBuiltin); }
        else { open(tile.dataset.gtpApp); }
    });
    categories.addEventListener('click', event => {
        const button = event.target.closest('.gtp-category');
        if (!button) { return; }
        const fromKeyboard = !event.detail;
        openPage(button.dataset.gtpChild);
        if (split && fromKeyboard) { button.focus({ preventScroll: true }); }
    });
    pages.get('tpmSetting').addEventListener('click', event => {
        const button = event.target.closest('button[data-gtp-child]:not(.gtp-category)');
        if (button) { openPage(button.dataset.gtpChild); }
    });
    pages.get('themePicker').addEventListener('click', event => {
        const choice = event.target.closest('button.gtp-themeChoice');
        if (!choice) { return; }
        back();
        if (choice.value !== MGRConf.ThemePack) { selectSettingsTheme(resolveThemePack(choice.value, false)); }
    });
    pages.get('removeTheme').addEventListener('click', event => {
        const choice = event.target.closest('button.gtp-removeTheme');
        if (!choice) { return; }
        const uid = choice.value;
        if (!confirm(SelLang.menu.UsrUninstall + "\n" + themePackNameByUID(uid) + " ?")) { return; }
        if (!uninstallTheme(uid)) { return; }
        back();
        if (MGRConf.ThemePack === uid) { selectSettingsTheme(testmain001); }
        else { refreshThemeUI(); }
    });
    document.getElementById('UsrInstall').addEventListener('click', () => document.getElementById('ThemePackUpload').click());

    function bindIconColumns(panel) {
        const input = panel.querySelector('#IconColumns');
        const [less, more] = panel.querySelectorAll('.gtp-stepper button');
        function setColumns(value) {
            const count = Number.isInteger(value) ? Math.max(1, Math.min(maxIconColumns, value)) : Number(MGRConf.IconColumns);
            if (input.value !== String(count)) { input.value = String(count); }
            less.disabled = count === 1;
            more.disabled = count === maxIconColumns;
            if (MGRConf.IconColumns === input.value) { return; }
            MGRConf.IconColumns = input.value;
            document.querySelector('.gtp-game')?.style.setProperty('--gtp-icon-columns', input.value);
            upLocal();
        }
        setColumns(Number(MGRConf.IconColumns));
        less.addEventListener('click', () => setColumns(Number(MGRConf.IconColumns) - 1));
        more.addEventListener('click', () => setColumns(Number(MGRConf.IconColumns) + 1));
        input.addEventListener('input', () => {
            if (input.value && input.validity.valid) { setColumns(input.valueAsNumber); }
        });
        input.addEventListener('change', () => setColumns(input.valueAsNumber));
    }

    function bindDisplay(panel) {
        if (panel.querySelector('#IconColumns')) { bindIconColumns(panel); }
        const layout = panel.querySelector('#MobileLayout');
        layout.addEventListener('change', () => {
            const mobile = layout.checked;
            const value = mobile ? 'checked' : '';
            if (MGRConf.MobileLayout === value) { return; }
            MGRConf.MobileLayout = value;
            upLocal();
            // Edit the destination layout in this session. The game retains its current layout until exit.
            const field = panel.querySelector('.gtp-columnRow, label[for="IconSize"]');
            field.outerHTML = mobile ? settingsIconColumns() : settingsSize('IconSize', 'px');
            const kanban = pages.get('kanban').querySelector('.gtp-list');
            if (mobile) {
                kanban.querySelector('label[for="KanbanSize"]')?.remove();
                bindIconColumns(panel);
            } else {
                kanban.insertAdjacentHTML('beforeend', settingsSize('KanbanSize', '%'));
            }
        });
    }

    function bindPanel(panel) {
        if (panel === pages.get('display')) { bindDisplay(panel); }
        const header = panel.querySelector('.settingBoxHeader');
        const list = panel.querySelector('.settingBoxMain');
        bindNavigationButton(header.querySelector('.settingBoxClose'), close);
        bindNavigationButton(header.querySelector('.settingBoxBack'), back);
        header.querySelector('.gtp-title').addEventListener('click', () => {
            list.scrollTo({ top: 0, behavior: reduced.matches ? 'instant' : 'smooth' });
        });
        panel.addEventListener('keydown', event => {
            if (event.defaultPrevented) { return; }
            if (event.key === 'Escape') {
                event.preventDefault();
                if (activeApp?.onBack?.() !== true) { close(); }
                return;
            }
            if (event.key !== 'Tab') { return; }
            const focusable = 'button, input, select, textarea, a[href], [tabindex]';
            const items = [...panel.querySelectorAll(focusable)]
                .concat(...Array.from(panel.querySelectorAll('[data-ac-host]'), host =>
                    Array.from(host.shadowRoot?.querySelectorAll(focusable) || [])))
                .filter(el => !el.disabled && el.tabIndex >= 0 && el.getClientRects().length);
            const first = items[0], last = items[items.length - 1];
            const target = event.composedPath()[0];
            if (event.shiftKey && (target === first || target === panel)) {
                event.preventDefault(); last?.focus();
            } else if (!event.shiftKey && target === last) {
                event.preventDefault(); first?.focus();
            }
        });
        let swipe = null;
        function resetSwipe() {
            swipe = null;
            const start = panel.style.transform;
            panel.style.transform = '';
            if (start && !reduced.matches && panel.animate) {
                panel.animate([{ transform: start }, { transform: 'none' }], { duration: 140, easing: 'ease-out' });
            }
        }
        panel.addEventListener('touchstart', event => {
            if (swipe) { resetSwipe(); }
            if (event.touches.length !== 1 || event.composedPath()[0].closest('input, select, button:not([data-gtp-child], .gtp-themeChoice, .gtp-removeTheme, .gtp-option), textarea, a, [contenteditable]')) { return; }
            const touch = event.touches[0];
            const edge = panel !== home && touch.clientX - panel.getBoundingClientRect().left <= 38 * panelScale;
            if (edge || header.contains(event.target)) {
                swipe = { x: touch.clientX, y: touch.clientY, scale: panelScale, edge };
            }
        }, { passive: true });
        panel.addEventListener('touchmove', event => {
            if (!swipe || reduced.matches) { return; }
            const dx = (event.touches[0].clientX - swipe.x) / swipe.scale;
            const dy = (event.touches[0].clientY - swipe.y) / swipe.scale;
            const distance = swipe.edge ? dx : dy;
            if (distance > Math.abs(swipe.edge ? dy : dx)) {
                const offset = Math.min(distance * .65, 110);
                panel.style.transform = (swipe.edge ? 'translateX(' : 'translateY(') + offset + 'px)';
            }
        }, { passive: true });
        panel.addEventListener('touchend', event => {
            if (!swipe || event.touches.length) { return; }
            const touch = event.changedTouches[0];
            const dx = (touch.clientX - swipe.x) / swipe.scale;
            const dy = (touch.clientY - swipe.y) / swipe.scale;
            const goBack = swipe.edge && dx > 64 && dx > Math.abs(dy) * 1.6;
            const dismiss = !swipe.edge && dy > 72 && dy > Math.abs(dx) * 1.6;
            if (!goBack && !dismiss) { resetSwipe(); return; }
            swipe = null;
            panel.style.transform = '';
            if (event.cancelable) { event.preventDefault(); }
            if (goBack) { back(); } else { close(); }
        }, { passive: false });
        panel.addEventListener('touchcancel', resetSwipe, { passive: true });
        dragScrollInit(list);
    }


    function localized(value) {
        if (typeof value === 'string') { return value; }
        const label = value && (value[LAConf] || value.en || value.sc || value.ja || value.tc);
        return typeof label === 'string' ? label : '';
    }
    function pluginError(root, error) {
        console.error('GuguTownSettings:', error);
        const message = document.createElement('div');
        message.className = 'gtp-text';
        message.setAttribute('role', 'alert');
        message.textContent = SelLang.menu.AppError;
        root.replaceChildren(message);
    }
    function disposePlugin(callback) {
        try { Promise.resolve(callback()).catch(error => console.error('GuguTownSettings:', error)); }
        catch (error) { console.error('GuguTownSettings:', error); }
    }

    // Standard app fields use the same controls as the built-in settings.
    // Plugins own their values and storage. Read them only when the app opens.
    function mountFields(root, fields, context) {
        const list = document.createElement('div');
        list.className = 'gtp-list';
        root.appendChild(list);
        const choices = createSettingChoices(list, root, SelLang.menu.ScriptCancel);
        context.onBack(choices.back);
        for (const field of fields) {
            const action = field.type === 'button';
            const toggle = field.type === 'switch';
            const select = field.type === 'select';
            const row = document.createElement(action || select ? 'button' : 'label');
            row.className = 'gtp-row';
            let control, choice, text;
            if (select) {
                choice = choices.bind(row, localized(field.label), field.options.map(item => ({
                    value: item.value, label: localized(item.label), hint: localized(item.description)
                })));
                text = choice.caption;
            } else {
                text = document.createElement('span');
                text.className = 'gtp-copy';
                text.textContent = localized(field.label);
                row.appendChild(text);
            }
            if (action) {
                control = row;
                row.type = 'button';
                row.insertAdjacentHTML('beforeend', settingGlyph('next'));
            } else if (select) {
                control = row;
            } else {
                control = document.createElement('input');
                if (toggle) {
                    control.type = 'checkbox';
                    control.className = 'gtp-switch';
                    control.setAttribute('role', 'switch');
                    row.appendChild(control);
                } else {
                    control.type = 'number';
                    for (const key of ['min', 'max', 'step']) {
                        if (field[key] != null) { control[key] = field[key]; }
                    }
                    const wrap = document.createElement('i');
                    wrap.className = 'gtp-number';
                    wrap.append(control, localized(field.unit));
                    row.appendChild(wrap);
                }
            }
            function refresh() {
                if (toggle) { control.checked = !!field.get(); }
                else if (select) { choice.refresh(field.get()); }
                else if (!action) { control.value = field.get(); }
            }
            refresh();
            control.addEventListener(action ? 'click' : 'change', async () => {
                if (control.disabled) { return; }
                if (field.type === 'number' && (!control.value || !control.reportValidity())) { refresh(); return; }
                row.querySelector('.gtp-appError')?.remove();
                try {
                    const value = toggle ? control.checked : field.type === 'number' ? control.valueAsNumber : control.value;
                    const task = action ? field.run(context) : field.set(value, context);
                    if (task && typeof task.then === 'function') {
                        control.disabled = true;
                        await task;
                    }
                } catch (error) {
                    if (!context.signal.aborted) {
                        console.error('GuguTownSettings:', error);
                        const message = document.createElement('small');
                        message.className = 'gtp-appError';
                        message.setAttribute('role', 'alert');
                        message.textContent = SelLang.menu.ActionError;
                        text.appendChild(message);
                    }
                } finally {
                    control.disabled = false;
                    if (!context.signal.aborted) {
                        try { refresh(); } catch (error) { pluginError(root, error); }
                    }
                }
            }, { signal: context.signal });
            list.appendChild(row);
        }
    }

    // Each open gets a fresh content root and abort signal. Late async work stays detached.
    function openPlugin(app) {
        previousTile = app.row;
        const panel = document.createElement('div');
        panel.className = 'settingCOMP settingBox gtp-settings gtp-external';
        panel.tabIndex = -1;
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-modal', 'true');
        panel.setAttribute('aria-label', app.name);
        panel.innerHTML = settingsHeader(settingsText(app.name), app.tile) + '<div class="settingBoxMain"></div>';
        document.body.appendChild(panel);
        const root = panel.querySelector('.settingBoxMain');
        show(panel);
        const controller = new AbortController();
        const session = activeApp = { app, panel, controller };
        const context = {
            language: LAConf, signal: controller.signal,
            onBack: callback => { if (typeof callback === 'function') { session.onBack = callback; } },
            back: () => { if (activeApp === session) { back(); } },
            close: () => { if (activeApp === session) { close(); } }
        };
        function done(cleanup) {
            if (typeof cleanup !== 'function') { return; }
            if (activeApp === session) { session.cleanup = cleanup; }
            else { disposePlugin(cleanup); }
        }
        function failed(error) {
            if (activeApp === session) { pluginError(root, error); }
        }
        try {
            if (app.fields) { mountFields(root, app.fields, context); return; }
            root.classList.add('gtp-custom');
            const result = app.mount(root, context);
            if (typeof result === 'function') { done(result); }
            else if (result) { Promise.resolve(result).then(done, failed); }
        } catch (error) { failed(error); }
    }

    function unregister(id) {
        const app = apps.get(id);
        if (!app) { return false; }
        apps.delete(id);
        app.row.remove();
        if (activeApp?.app === app) { back(); }
        return true;
    }
    function register(spec) {
        const id = spec?.id;
        const name = localized(spec?.name).trim();
        if (typeof id !== 'string' || !/^[a-zA-Z0-9][\w.-]*$/.test(id) ||
            ['appBox', 'tpmSetting', 'langSetting'].includes(id) || !name) {
            throw new TypeError('GuguTownSettings.register requires a plugin id and name');
        }
        const fields = spec.fields;
        if (fields != null) {
            if (!Array.isArray(fields) || !fields.length || spec.mount != null) {
                throw new TypeError('Provide either a non-empty fields array or mount(root, context)');
            }
            for (const field of fields) {
                if (!localized(field?.label) || !['switch', 'number', 'select', 'button'].includes(field.type) ||
                    (field.type === 'select' && (!Array.isArray(field.options) || !field.options.length)) ||
                    (field.type === 'button' ? typeof field.run !== 'function' :
                        typeof field.get !== 'function' || typeof field.set !== 'function')) {
                    throw new TypeError('Invalid settings field in ' + id);
                }
            }
        } else if (typeof spec.mount !== 'function') {
            throw new TypeError('Missing mount(root, context) or fields for ' + id);
        }
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'settingCOMP appIcons gtp-app';
        row.dataset.gtpApp = id;
        const tile = settingTile('plugin', typeof spec.icon === 'string' ? settingsText(spec.icon) : '');
        const desc = localized(spec.description);
        row.title = desc ? name + ' — ' + desc : name;
        if (desc) { row.setAttribute('aria-description', desc); }
        row.innerHTML = `${tile}<span class="gtp-appName">${settingsText(name)}</span>`;
        const prior = apps.get(id);
        if (prior) {
            prior.row.replaceWith(row);
            if (previousTile === prior.row) { previousTile = row; }
            if (activeApp?.app === prior) { back(); }
        } else {
            grid.appendChild(row);
        }
        const app = { name, mount: spec.mount, fields, row, tile };
        apps.set(id, app);
        return () => apps.get(id) === app && unregister(id);
    }
    window.GuguTownSettings = Object.freeze({ version: 1, register, unregister, open, back, close });
    window.dispatchEvent(new CustomEvent('gugutown:settings-ready', { detail: window.GuguTownSettings }));

}

/* Touch uses native scrolling. On desktop, drag the label or free space without toggling a switch. */
function dragScrollInit(list) {
    list.addEventListener('mousedown', event => {
        if (event.button !== 0 || list.scrollHeight <= list.clientHeight) { return; }
        const control = (event.composedPath?.()[0] || event.target).closest('input,select,button,textarea,a,audio,summary,pre,[contenteditable]');
        if (control && !event.target.closest('[data-gtp-child], .gtp-themeChoice, .gtp-removeTheme')) { return; }
        const startY = event.clientY, top = list.scrollTop;
        let dragging = false;
        function move(e) {
            const distance = e.clientY - startY;
            if (!dragging && Math.abs(distance) < 5) { return; }
            dragging = true;
            list.classList.add('gtpDragging');
            e.preventDefault();
            list.scrollTop = top - distance;
        }
        function end() {
            document.removeEventListener('mousemove', move);
            document.removeEventListener('mouseup', end);
            window.removeEventListener('blur', end);
            list.classList.remove('gtpDragging');
            if (!dragging) { return; }
            function suppress(e) { e.preventDefault(); e.stopPropagation(); }
            list.addEventListener('click', suppress, true);
            setTimeout(() => list.removeEventListener('click', suppress, true), 0);
        }
        document.addEventListener('mousemove', move);
        document.addEventListener('mouseup', end);
        window.addEventListener('blur', end);
    });
}

insSettingHTML();
initSettings();
GTScriptRuntime.start();

/* HomePage */

/*
  看板娘组件
  Window Size Check
*/

/* Keep the board reachable after rotation and on-screen keyboard changes. */
let resizeKanbanFrame = 0;
window.addEventListener('resize', function () {
    if (!MGRConf.Kanban || resizeKanbanFrame) { return; }
    resizeKanbanFrame = window.requestAnimationFrame(() => {
        resizeKanbanFrame = 0;
        placeKanban(document.querySelector('.Kanban#Main'));
    });
}, { passive: true });


/* 看板拖拽组件已移入 gt-spine-kanban 模块（含 0.2s 点击/拖拽判定） */

/*
    Spine
*/
/* 原内联 Spine 引擎已移至本文件上方的模块 */
/* 主题包要求播放某个动画 —— 唯一需要本脚本转达给看板模块的事情。
   引擎在模块里，所以这里只做转发；图片看板娘模式下没有骨架，直接忽略。
   调用方（点击 / 拖拽 / 战斗胜负）仍然只认 playAnimation 这个名字。 */
function playAnimation(animation) {
    if (!spineKanban || typeof spineKanban.playAnime != "function") { return; };
    spineKanban.playAnime(Array.isArray(animation) ? animation.slice() : [animation]);
};

/*
    钩子
    Hooks
*/

/* 战斗挂钩看板 Battle Hook Kanban */
function battleCG(type) {
    if (MGRConf.Kanban != "checked") { return; };
    if (model3dKanban) { model3dKanban.play(type); return; };
    if (nowTheme.INF.COMP.ImageKanban && !spineKanban) {
        const tIMG = nowTheme.ImageKanban, card = nowCard || MGRConf.NowCard;
        const art = imageKanbanUrl(tIMG, card, (type == "win") ? "win" : "lose");
        const idle = imageKanbanUrl(tIMG, card, "idle");
        const $img = $(".Kanban.Image#Main img#Image");
        if (!art || !$img.length) { return; }
        if (kanbanIdleTimer) { clearTimeout(kanbanIdleTimer); }
        GTThemeMedia.image($img, art);
        if (idle) { kanbanIdleTimer = setTimeout(() => GTThemeMedia.image($img, idle), 3000); }
    }
    else if (type == "win" && spineKanban) {
        let $joy = $(`${KanbanAssest.anim.win}`);
        if ($joy.length > 0) {
            let spjoy = $joy[0].value.split(',');
            playAnimation([spjoy[0]]);
        };
    }
    else if (type == "lose" && spineKanban) {
        /* 必须传副本：playAnimation 内部会 push('idle')，
           直接传 KanbanAssest.anim.lose 会把 idle 追加进这个全局数组，
           打一场涨一次，导致后续胜负动作播放异常。 */
        playAnimation(KanbanAssest.anim.lose.slice());
    };
};
/* 战斗语音挂钩 Battle Hook Voice */
function battleVoice(type) {
    if (type == "win") { charVoice("win"); }
    else if (type == "lose") { charVoice("lose"); };
};


/* 管理器菜单钩子 MGR Menu Hooks */
$(document)
    .on('change', ".langSetting#Langs", function (e) {
        if (e.target.value === selectedLanguage) { return; }
        selectedLanguage = e.target.value;
        localStorage.setItem("LangConf_" + User, JSON.stringify(selectedLanguage));
        updateReloadNotice();
    })
    /* 资源预加载与本地缓存 */
    .on('click', ".tpmSetting#KanbanPreload", function () {
        preloadThemeAssets();
    })
    .on('click', ".tpmSetting#KanbanCacheClear", function () {
        clearAssetCache(false);
    })
    .on('click', ".tpmSetting#KanbanCacheClearAll", function () {
        clearAssetCache(true);
    })

    .on('change', '.tpmSetting#OldName, .tpmSetting#ThemeName, .tpmSetting#OriName, .tpmSetting#CharName, .tpmSetting#CharFGCG', function () {
        const value = this.checked ? "checked" : "";
        if (MGRConf[this.id] === value) { return; }
        MGRConf[this.id] = value;
        upLocal();
    })
    .on('change', ".tpmSetting#DetailCG", function (e) {
        /* 只影响角色详情页的 CG；列表页不变。
           装备页当场重跑 cgImgAdd 即可看到效果，无需刷新。 */
        let want = e.target.checked ? "checked" : "";
        if (MGRConf.DetailCG != want) {
            MGRConf.DetailCG = want;
            upLocal();
            if (window.location.href.indexOf("fyg_equip.php") > -1) {
                cgImgAdd();
            };
        };
    })
    .on('change', ".tpmSetting#Kanban", function (e) {
        if (e.target.checked && MGRConf.Kanban != "checked") {
            MGRConf.Kanban = "checked";
            upLocal();
            insKanbanHTML();
        }
        else if (!e.target.checked && MGRConf.Kanban == "checked") {
            MGRConf.Kanban = "";
            removeKanban();
            upLocal();
        };
    })
    .on('change', ".tpmSetting#AIKanban", function (e) {
        const selected = e.target.checked ? "checked" : "";
        if (selected === MGRConf.AIKanban) { return; };
        MGRConf.AIKanban = selected;
        upLocal();
        if (nowTheme.INF.COMP.Model3DKanban && !nowTheme.INF.COMP.ImageKanban) { return; };
        removeKanban();
        insKanbanHTML();
    })
    .on('change', ".tpmSetting#ForceEquippedKanban", function (e) {
        if (e.target.checked && MGRConf.ForceEquippedKanban != "checked") {
            MGRConf.ForceEquippedKanban = "checked";
            upLocal();
            /* 立刻按新策略重算看板角色 */
            getNowCard();
        }
        else if (!e.target.checked && MGRConf.ForceEquippedKanban == "checked") {
            MGRConf.ForceEquippedKanban = "";
            upLocal();
            getNowCard();
        };
    })
    .on('change', ".tpmSetting#Voice", function (e) {
        if (e.target.checked && MGRConf.Voice != "checked") {
            MGRConf.Voice = "checked";
            upLocal();
            charVoice("on");
        }
        else if (!e.target.checked && MGRConf.Voice == "checked") {
            MGRConf.Voice = "";
            upLocal();
            charVoice("off");
        };
    })
    .on('click', "img#CGimg", function (e) {
        /* 点击角色立绘 CG 播放该角色的点击语音。
           语音开关未开时 charVoice 内部会自行返回 false。
           用 data-cgcard 拿到「这张 CG 的角色」，
           cgImgAdd 已按 出战角色 / 详情预览角色 解析好并写在元素上。 */
        if (MGRConf.Voice != "checked") { return; };
        if (!e.target || e.target.tagName != "IMG") { return; };
        charVoice("click", e.target.getAttribute("data-cgcard") || null);
    })
    .on('change', ".tpmSetting#AutoNight", function (e) {
        let changed = false;
        if (e.target.checked && MGRConf.AutoNight != "checked") {
            MGRConf.AutoNight = "checked";
            changed = true;
        }
        else if (!e.target.checked && MGRConf.AutoNight == "checked") {
            MGRConf.AutoNight = "";
            changed = true;
        };
        if (changed) {
            upLocal();
            nightCssSwitch();
        };
    })
    .on('change', ".tpmSetting#NightMode", function (e) {
        let changed = false;
        if (e.target.checked && MGRConf.NightMode != "checked") {
            MGRConf.NightMode = "checked";
            changed = true;
        }
        else if (!e.target.checked && MGRConf.NightMode == "checked") {
            MGRConf.NightMode = "";
            changed = true;
        };
        if (changed) {
            upLocal();
            nightCssSwitch();
        };
    })
    .on('input change', ".tpmSetting#IconSize, .tpmSetting#KanbanSize", function (e) {
        // A valid edit is durable even if F5 happens before blur. Leave incomplete
        // input alone until the edit is committed, so typing a multi-digit value works.
        let size = this.valueAsNumber;
        if (!this.value || !this.validity.valid) {
            if (e.type === 'input') { return; }
            if (this.id === 'KanbanSize') {
                this.value = MGRConf.KanbanSize;
                return;
            }
            size = Number.isFinite(size) ? Math.floor(size) : Number(defConf.IconSize);
            size = Math.min(128, Math.max(32, size));
            this.value = String(size);
        }
        if (size === Number(MGRConf[this.id])) { return; }
        MGRConf[this.id] = String(size);
        upLocal();
        if (this.id === 'IconSize') {
            GPTCss = buildGPTCss();
            document.getElementById('GTPCss').textContent = GPTCss;
        }
    })
    .on('change', ".tpmSetting#ThemePackUpload", function (e) {
        if (e.target.files.length == 0) {
            return;
        };
        let reader = new FileReader();
        reader.readAsText(e.target.files[0], "UTF-8");
        reader.onload = function (evt) {
            themePackInstall(String(evt.target.result));
            $(".tpmSetting#ThemePackUpload").val("");
        };
    })
    ;


/* 组件激活钩子 COMP Active Hooks */
/* 战斗结果检测 Battle Result Check
   实测（fyg_pk.php 控制台）：
     win=null lose="终末之日 获得了胜利！"
     win=null lose="营养均衡的史莱姆 获得了胜利！"
   `.col-md-6>.alert.alert-danger` 与 `.alert.alert-info` 是**左右两侧**
   （见 pkImgAdd：danger=左侧我方、info=右侧敌方），**不是胜负标记**，
   所以「按 class 区分胜负」永远只会命中一侧 —— 这是多次打野怪都不出声的根因。
   胜负要靠游戏自己写的文字 + 所在侧别判断：
   结果文字总是以**获胜方**为主语，例如
     「<野怪名> 获得了胜利！」出现在右侧(alert-info) = 敌方胜 = 我方败。
   只看「胜利」二字会把败仗误判成胜仗，必须结合侧别。 */
let battleArmed = false, sucheck = 0, facheck = 0, collecheck = false;
/* 已播报的战斗结果，记忆在 sessionStorage：
   结果刚触发时紧接的 Ajax 刷新会重建 DOM，容易把播放吞掉；
   记忆「这个结果已经播过」后，刷新后读到同一结果不再重复，
   而新结果（文本不同）依然会播。 */
const BATTLE_SESSION_KEY = "GTP_β3_BattleAnnounced";
function battleSessionGet() {
    try { return sessionStorage.getItem(BATTLE_SESSION_KEY) || null; }
    catch (e) { return null; };
};
function battleSessionSet(txt) {
    try {
        if (txt) { sessionStorage.setItem(BATTLE_SESSION_KEY, txt); }
        else { sessionStorage.removeItem(BATTLE_SESSION_KEY); };
    }
    catch (e) { };
};
/* 从结果文字 + 所在侧判断胜负：见上方说明。
   只看「胜利」二字会把败仗判成胜仗，必须结合侧别。 */
function battleOutcomeSide(txt, isRight) {
    if (!txt) { return null; };
    if (/获得胜利|胜利/.test(txt)) { return isRight ? "lose" : "win"; };
    if (/失败|战败|败北|被打败|倒下了|被击败/.test(txt)) { return isRight ? "win" : "lose"; };
    return null;
};
function battleResultTexts() {
    let out = [];
    let $a = $(".alert.alert-danger.with-icon.fyg_tc, .alert.alert-info.with-icon.fyg_tc");
    for (let i = 0; i < $a.length; i++) {
        let t = $a[i].innerText != null ? String($a[i].innerText) : '';
        t = t.replace(/\s+/g, ' ').trim();
        /* isRight: 该结果框是否属于右侧（敌方） */
        let isRight = $($a[i]).hasClass("alert-info");
        if (t) { out.push({ txt: t, right: isRight }); };
    };
    return out;
};
/* 归一成一个胜负结论；两侧都存在时优先采信「敌方失败」 */
function battleOutcomeOf(items) {
    let res = null;
    for (let i = 0; i < items.length; i++) {
        let o = battleOutcomeSide(items[i].txt, items[i].right);
        if (o == "win") { res = "win"; }
        else if (o == "lose" && res != "win") { res = "lose"; };
    };
    return res;
};
/* 进入战斗时调用：新一场开始，清掉上一场的记忆并解除抑制。
   ⚠ 必须在这里清 sessionStorage 与残留标记：
     连续打同一种野怪时，结果文本完全相同，
     若沿用「按文本去重」的记忆，第二场起会被误判成「同一场已播过」而全部静音。
   battleArm 同时也用于「加载后兜底检查」（此时不清记忆）。 */
function clearBattleMemory() {
    battleSessionSet(null);
    $(".alert.alert-danger.with-icon.fyg_tc, .alert.alert-info.with-icon.fyg_tc")
        .removeAttr('data-gtp-seen');
};
function battleArm(reset) {
    battleArmed = true;
    if (reset) { clearBattleMemory(); };
};
function battleJoin(items) {
    return items.map(function (o) { return (o.right ? '[敌]' : '[我]') + o.txt; }).join(' || ');
};
/* 战斗结果播报 Battle Result Announce
   看板动作**立即**执行（不等语音）：避免语音事件异常时动作也被拖住或丢失。
   只有结果语音会排到「出击语音」之后，以免两句话叠在一起。
   失败/结束事件都做了兜底，避免事件不发导致结果音永远不播。
   用序号防止旧的 ended 回调覆盖新一场的结果。 */
let battleAnnounceSeq = 0;
function announceBattleResult(outcome) {
    /* 动作先走：与语音互不阻塞 */
    battleCG(outcome);
    let seq = ++battleAnnounceSeq;
    let voice = function () { battleVoice(outcome); };
    if (!voicePlaying()) { voice(); return; };
    let node = $(".tpmSetting#themeSoundPlay")[0];
    let start = Date.now();
    let done = function () {
        node.removeEventListener('ended', done);
        node.removeEventListener('error', done);
        if (seq !== battleAnnounceSeq) { return; };
        voice();
    };
    node.addEventListener('ended', done);
    node.addEventListener('error', done);
    /* 兜底：某些环境不派发 ended，超时后直接播结果音 */
    setTimeout(function () {
        node.removeEventListener('ended', done);
        node.removeEventListener('error', done);
        if (seq !== battleAnnounceSeq) { return; };
        voice();
    }, 6000);
};
function battleCheck() {
    if (!battleArmed) { return; };
    let items = battleResultTexts();
    let joined = battleJoin(items);
    console.log('[battleCheck] result=' + JSON.stringify(joined.slice(0, 70)) +
        ' announced=' + JSON.stringify((battleSessionGet() || '').slice(0, 30)));
    /* 结果元素消失：本场尚未出结果 */
    if (!items.length) { return; };
    /* 结果文字没有对应结论（尚未定胜负）时不处理 */
    let outcome = battleOutcomeOf(items);
    if (!outcome) { return; };
    /* 与本次已播报的结果相同 = 同一次结果（后续 Ajax 重复上报），不重播。
       新一场在 battleArm(true) 时已清空记忆，
       所以连续打同一种野怪（文本完全相同）依然会正常播报。 */
    if (joined === battleSessionGet()) { return; };
    battleSessionSet(joined);
    battleArmed = false;
    announceBattleResult(outcome);
};
function collectionCheck() {
    if (collecheck) { return; };
    if ($("button[class*='fyg_colpz05bg'][style*='b4.gif']").length > 0) {
        let $lvl = $("button[class*='fyg_colpz05bg'][style*='b4.gif']+.fyg_f18");
        if ($lvl.length > 0) {
            collecheck = true;
            charVoice("levelup", String($lvl[0].innerText).charAt(5));
        };
    };
};
$(document)
    .on('click', ".detaillogitem", function () {
        alltRep(); alliRep();
        safeRep(pkImgAdd, 'pkImgAdd');
    })
    .on('click', "[onclick*='jgjg(']", function () {
        /* 进入战斗：新一场开始，清掉上一场的播报记忆与残留标记。
           这样连续打同一种野怪（结果文本完全相同）也会正常播报。 */
        battleArm(true);
        charVoice("battle");
        if (model3dKanban) { model3dKanban.play("battle"); }
        else { playAnimation(['attack', 'idle']); };
    })
    .on('click', "[onclick*='gox(']", function () {
        collecheck = false;
    })
    .ajaxSuccess(function (e, x) {
        GTThemeMedia.releaseDetached();
        if (window.location.href.indexOf('php') > -1 || window.location.pathname == '/') {
            if (window.location.href.indexOf('fyg_pk.php') > -1) {
                // A JSON response can also update a battle heading. Keep result
                // announcements restricted to the normal battle response.
                if (!x.responseJSON) {
                    safeRep(alltRep, 'alltRep'); safeRep(alliRep, 'alliRep');
                }
                safeRep(pkImgAdd, 'pkImgAdd');
                if (!x.responseJSON) { battleCheck(); }
                return;
            }
            if (!x.responseJSON) {
                if (window.location.href.indexOf('fyg_equip.php') > -1) {
                    syncCardStats();
                    getNowCard(); alltRep(); getNowEquip(); alliRep(); cgImgAdd();
                    collectionCheck();
                };
                if (window.location.href.indexOf('fyg_beach.php') > -1 || window.location.href.indexOf('fyg_gem.php') > -1) {
                    alltRep(); alliRep();
                };
                if (window.location.href.indexOf('fyg_index.php') > -1) {
                    /* 首页仓库/饰品图标同样需要替换（与 3.10.x 的 themeIcon() 一致），
                       不能只在弹窗打开时才跑 alliRep()，否则首屏图标不被替换。 */
                    alltRep(); alliRep();
                    if ($(".modal-open").length > 0) {
                        alltRep(); alliRep();
                    };
                };
            };
        };
    });

/* 首屏执行一次替换 First Paint Rep
   3.10.x 在 finalInit() 里就跑了第一次替换（首页仓库是服务端直出，没有 Ajax 事件），
   4.x 只在 ajaxSuccess 里跑，首屏可能来不及替换 —— 这里补上同样的首屏一次。
   每个步骤单独 try/catch：游戏改版导致某个选择器失效时，不应连带打断其余替换。 */
function safeRep(fn, label) {
    try { fn(); }
    catch (e) { console.warn('[GTP] ' + label + ' failed: ' + (e && e.message ? e.message : e)); };
};
(function firstPaintRep() {
    let turi = window.location.href;
    if (turi.indexOf('php') < 0 && window.location.pathname != '/') { return; };
    if (turi.indexOf('fyg_pk.php') > -1) {
        safeRep(alltRep, 'alltRep'); safeRep(alliRep, 'alliRep'); safeRep(pkImgAdd, 'pkImgAdd');
    }
    else if (turi.indexOf('fyg_equip.php') > -1) {
        safeRep(syncCardStats, 'syncCardStats');
        safeRep(getNowCard, 'getNowCard'); safeRep(alltRep, 'alltRep');
        safeRep(getNowEquip, 'getNowEquip'); safeRep(alliRep, 'alliRep'); safeRep(cgImgAdd, 'cgImgAdd');
    }
    else {
        safeRep(alltRep, 'alltRep'); safeRep(alliRep, 'alliRep');
    };
})();

pluginLoadTime();
