// ==UserScript==
// @name         GuguTown GM Compatibility
// @name:zh-CN   咕咕镇 GM 兼容插件
// @name:zh-TW   咕咕鎮 GM 相容外掛
// @name:ja      咕咕镇 GM 互換プラグイン
// @namespace    https://github.com/HazukiKaguya/GuguTown_ThemePack_Manager
// @version      1.1.0
// @description  Self-contained installer and scoped runtime for GM_info, GM_getValue, GM_setValue and GM_xmlhttpRequest. Installed as an ordinary @grant none plugin; does not modify the manager.
// @description:zh-CN  自带安装入口和权限运行环境的 GM 兼容插件，为管理器安装的脚本实现 GM_info、GM_getValue、GM_setValue 和受 @connect 约束的 GM_xmlhttpRequest。自身只是普通的 @grant none 插件，不修改管理器。
// @match        https://*.momozhen.com/*
// @match        https://*.guguzhen.com/*
// @run-at       document-end
// @noframes
// @grant        none
// @license      MIT
// ==/UserScript==

/*
 * Zero-manager-patch design:
 * - The original manager installs this file like any @grant none script.
 * - This plugin registers its own settings app through the public API.
 * - Compatible GM scripts are installed into this plugin's own IndexedDB,
 *   reviewed in its own UI, and run by its own runner with lexical bindings.
 * - Nothing is exposed as window.GM_* and the manager's script installer,
 *   approvals, runtime and source remain untouched.
 */
(() => {
    'use strict';

    const LOADED = Symbol.for('gugutown.gm-compat.loaded');
    if (window[LOADED]) { return; }

    const APP_ID = 'gugutown.gm-compat';
    const PLUGIN_NAME = 'GuguTown GM Compatibility';
    const PLUGIN_VERSION = '1.1.0';
    const DB_NAME = 'gtp-gm-compat-scripts-v1';
    const VALUE_PREFIX = 'GTM_gm_values_v1';
    const SAFE_HASH = '#gtm-gm-safe';
    const MAX_BYTES = 4 * 1024 * 1024;
    const PROVIDED = Object.freeze(['GM_info', 'GM_getValue', 'GM_setValue', 'GM_xmlhttpRequest']);
    const NAMES = Object.freeze({ sc: 'GM 兼容', tc: 'GM 相容', ja: 'GM 互換', en: 'GM Compat' });
    const DESCRIPTIONS = Object.freeze({
        sc: '安装并运行需要 GM_info、GM_getValue、GM_setValue、GM_xmlhttpRequest 权限的脚本',
        tc: '安裝並執行需要 GM_info、GM_getValue、GM_setValue、GM_xmlhttpRequest 權限的腳本',
        ja: 'GM_info、GM_getValue、GM_setValue、GM_xmlhttpRequest が必要なスクリプトを導入・実行します',
        en: 'Install and run scripts that need GM_info, GM_getValue, GM_setValue and GM_xmlhttpRequest'
    });

    const LABELS = {
        sc: {
            add: '添加兼容脚本', intro: '这里只安装需要 GM 权限的脚本。兼容脚本跟随本插件获准的运行范围：跨账号开启时本站各账号都可用，关闭后仅安装账号可用。GM 存值仍按当前游戏账号分别保存。管理器原来的「脚本」页保持原样。',
            urlLabel: '脚本直链', urlPlaceholder: 'https://…/script.user.js', fetch: '读取', file: '从本机选择脚本',
            local: '仅在本机读取，不会上传。支持 .js / .user.js，最大 4 MiB。', loading: '正在读取…',
            installed: '已安装的兼容脚本', empty: '尚未安装兼容脚本', listLoading: '正在读取列表…',
            onlyHint: '需要 GM 权限的脚本请从这里安装；普通脚本仍由管理器的「脚本」页管理。',
            review: '安装前确认', originLabel: '来源', pagesLabel: '适用页面', grantsLabel: '运行权限',
            connectLabel: '允许访问', excludeLabel: '排除页面', code: '查看源码',
            trust: '此脚本会获得上面列出的权限，并能像本页脚本一样读取游戏数据、操作账号和联网。请核对源码，只安装你信任的脚本。',
            replacing: '将替换已安装的版本：', install: '安装并启用', replaceBtn: '替换并启用', enableBtn: '启用并应用',
            same: '已安装相同内容。', cancel: '取消', on: '已启用', off: '已停用', failed: '启动失败',
            pendingReload: '已保存。关闭此设置后会刷新页面并使更改生效。', installing: '正在保存…',
            storage: '兼容脚本存储失败。请检查浏览器存储空间并重试。', invalid: '无法读取脚本。请选择有效的 UTF-8 JavaScript 文件。',
            tooLarge: '脚本不能超过 4 MiB。', badURL: '请填写 HTTPS 脚本直链。',
            network: '无法读取直链。请检查地址或下载 JS 文件后从本机选择。', unreadable: '无法读取此脚本。',
            unsupported: '此脚本使用了本入口不支持或无效的元数据：', notCompat: '这里只安装声明了受支持 GM 权限的脚本；普通脚本请使用管理器的「脚本」页。',
            confirmRemove: '确定从此浏览器的兼容插件中卸载以下脚本吗？已保存的 GM 数据会保留：', remove: '卸载',
            enableAction: '启用', disableAction: '停用', gamePages: '本站游戏页面',
            safeNotice: '安全模式：已暂停运行所有兼容脚本。可在下方停用或卸载有问题的脚本，再去掉网址中的 #gtm-gm-safe 并刷新，以恢复其余脚本。',
            reloadNow: '立即刷新', loadFailed: '无法读取兼容脚本列表。请检查浏览器存储。'
        },
        tc: {
            add: '新增相容腳本', intro: '這裡只安裝需要 GM 權限的腳本。相容腳本跟隨本外掛獲准的執行範圍：跨帳號開啟時本站各帳號都可用，關閉後僅安裝帳號可用。GM 存值仍依目前遊戲帳號分開保存。管理器原本的「腳本」頁保持不變。',
            urlLabel: '腳本直連網址', urlPlaceholder: 'https://…/script.user.js', fetch: '讀取', file: '從本機選擇腳本',
            local: '僅在本機讀取，不會上傳。支援 .js / .user.js，最大 4 MiB。', loading: '正在讀取…',
            installed: '已安裝的相容腳本', empty: '尚未安裝相容腳本', listLoading: '正在讀取清單…',
            onlyHint: '需要 GM 權限的腳本請從這裡安裝；一般腳本仍由管理器的「腳本」頁管理。',
            review: '安裝前確認', originLabel: '來源', pagesLabel: '適用頁面', grantsLabel: '執行權限',
            connectLabel: '允許存取', excludeLabel: '排除頁面', code: '檢視原始碼',
            trust: '此腳本會取得上方列出的權限，並能像本頁腳本一樣讀取遊戲資料、操作帳號及連線。請核對原始碼，只安裝你信任的腳本。',
            replacing: '將取代已安裝的版本：', install: '安裝並啟用', replaceBtn: '取代並啟用', enableBtn: '啟用並套用',
            same: '已安裝相同內容。', cancel: '取消', on: '已啟用', off: '已停用', failed: '啟動失敗',
            pendingReload: '已儲存。關閉此設定後會重新整理頁面並使變更生效。', installing: '正在儲存…',
            storage: '相容腳本儲存失敗。請檢查瀏覽器儲存空間後重試。', invalid: '無法讀取腳本。請選擇有效的 UTF-8 JavaScript 檔案。',
            tooLarge: '腳本不可超過 4 MiB。', badURL: '請填寫 HTTPS 腳本直連網址。',
            network: '無法讀取直連網址。請檢查網址或下載 JS 檔案後從本機選擇。', unreadable: '無法讀取此腳本。',
            unsupported: '此腳本使用了本入口不支援或無效的中繼資料：', notCompat: '這裡只安裝宣告了受支援 GM 權限的腳本；一般腳本請使用管理器的「腳本」頁。',
            confirmRemove: '確定從此瀏覽器的相容外掛移除下列腳本嗎？已儲存的 GM 資料會保留：', remove: '移除',
            enableAction: '啟用', disableAction: '停用', gamePages: '本站遊戲頁面',
            safeNotice: '安全模式：已暫停執行所有相容腳本。可在下方停用或移除有問題的腳本，再去掉網址中的 #gtm-gm-safe 並重新整理，以恢復其餘腳本。',
            reloadNow: '立即重新整理', loadFailed: '無法讀取相容腳本清單。請檢查瀏覽器儲存空間。'
        },
        ja: {
            add: '互換スクリプトを追加', intro: 'GM 権限が必要なスクリプトだけをここで導入します。導入したスクリプトはこのプラグインに許可された実行範囲に従い、複数アカウントが有効ならこのサイトの各アカウントで使え、オフならインストールしたアカウントだけです。GM の保存値は現在のゲームアカウントごとに分けます。管理器の元の「スクリプト」ページはそのままです。',
            urlLabel: 'スクリプトの直接 URL', urlPlaceholder: 'https://…/script.user.js', fetch: '読み込む', file: '端末からスクリプトを選択',
            local: '端末内だけで読み取り、アップロードしません。.js / .user.js、最大 4 MiB。', loading: '読み込み中…',
            installed: 'インストール済みの互換スクリプト', empty: '互換スクリプトはまだありません', listLoading: '一覧を読み込み中…',
            onlyHint: 'GM 権限が必要なスクリプトはここから導入します。通常のスクリプトは管理器の「スクリプト」ページで管理します。',
            review: 'インストールの確認', originLabel: '提供元', pagesLabel: '対象ページ', grantsLabel: '実行権限',
            connectLabel: '接続許可', excludeLabel: '除外ページ', code: 'コードを表示',
            trust: 'このスクリプトは上記の権限を取得し、このページのスクリプトと同様にゲーム情報の読み取り、アカウント操作、通信ができます。コードを確認し、信頼できるものだけを導入してください。',
            replacing: 'インストール済みの版を置き換えます：', install: 'インストールして有効化', replaceBtn: '置き換えて有効化', enableBtn: '有効化して適用',
            same: '同じ内容がインストール済みです。', cancel: 'キャンセル', on: '有効', off: '無効', failed: '起動失敗',
            pendingReload: '保存しました。この設定を閉じるとページが再読み込みされ、変更が反映されます。', installing: '保存中…',
            storage: '互換スクリプトを保存できません。ブラウザーの空き容量を確認して再試行してください。', invalid: '読み込めません。有効な UTF-8 の JavaScript ファイルを選択してください。',
            tooLarge: 'スクリプトは 4 MiB 以下にしてください。', badURL: 'HTTPS のスクリプト直接 URL を入力してください。',
            network: '直接 URL を取得できません。URL を確認するか、JS ファイルを端末に保存して選択してください。', unreadable: 'このスクリプトは読み込めません。',
            unsupported: 'この入口では未対応、または無効なメタデータが使われています：', notCompat: 'ここでは対応する GM 権限を宣言したスクリプトだけを導入できます。通常のスクリプトは管理器の「スクリプト」ページを使用してください。',
            confirmRemove: 'このブラウザーの互換プラグインから次のスクリプトを削除しますか？保存済みの GM データは残ります：', remove: '削除',
            enableAction: '有効にする', disableAction: '無効にする', gamePages: 'このサイトのゲーム画面',
            safeNotice: 'セーフモード：すべての互換スクリプトを停止しています。下で問題のあるスクリプトを無効化または削除し、URL から #gtm-gm-safe を外して再読み込みすると、残りのスクリプトが復帰します。',
            reloadNow: '今すぐ再読み込み', loadFailed: '互換スクリプト一覧を読み込めません。ブラウザーの保存領域を確認してください。'
        },
        en: {
            add: 'Add a compatible script', intro: 'Only scripts that need GM permissions are installed here. They follow this plugin\'s approved scope: with cross-account ON they are available on every account of this site; with it OFF only on the installing account. GM values stay separate for each game account. The manager\'s original Scripts page is unchanged.',
            urlLabel: 'Direct script URL', urlPlaceholder: 'https://…/script.user.js', fetch: 'Load', file: 'Choose a script from this device',
            local: 'Read locally; nothing is uploaded. .js / .user.js, up to 4 MiB.', loading: 'Loading…',
            installed: 'Installed compatible scripts', empty: 'No compatible scripts installed yet', listLoading: 'Loading the list…',
            onlyHint: 'Scripts that need GM permissions are installed here. Ordinary scripts remain under the manager\'s Scripts page.',
            review: 'Review before installing', originLabel: 'Source', pagesLabel: 'Runs on', grantsLabel: 'Permissions',
            connectLabel: 'Allowed connections', excludeLabel: 'Excluded pages', code: 'View source',
            trust: 'This script receives the permissions above and, like any page script, can read game data, act on your account and use the network. Review the code and install only scripts you trust.',
            replacing: 'This will replace the installed version:', install: 'Install and enable', replaceBtn: 'Replace and enable', enableBtn: 'Enable and apply',
            same: 'This exact script is already installed.', cancel: 'Cancel', on: 'Enabled', off: 'Disabled', failed: 'Failed to start',
            pendingReload: 'Saved. Close these settings to reload the page and apply the changes.', installing: 'Saving…',
            storage: 'Could not store the compatible script. Check available browser storage and try again.', invalid: 'Could not read the script. Choose a valid UTF-8 JavaScript file.',
            tooLarge: 'Choose a script up to 4 MiB.', badURL: 'Enter an HTTPS URL for the script.',
            network: 'Could not load the URL. Check it, or download the JS file and choose it locally.', unreadable: 'This script could not be read.',
            unsupported: 'This script uses metadata that is unsupported or invalid here:', notCompat: 'Only scripts declaring supported GM permissions can be installed here. Use the manager\'s Scripts page for ordinary scripts.',
            confirmRemove: 'Remove this script from the browser\'s compatibility plugin? Saved GM data is kept:', remove: 'Remove',
            enableAction: 'Enable', disableAction: 'Disable', gamePages: 'Game pages on this site',
            safeNotice: 'Safe mode: all compatible scripts are paused. Disable or remove a problematic script below, then remove #gtm-gm-safe from the URL and reload to restore the others.',
            reloadNow: 'Reload now', loadFailed: 'Could not read the compatible script list. Check browser storage.'
        }
    };

    const { origin, pathname } = window.location;
    const originURL = new URL(origin);
    const basePath = pathname.slice(0, pathname.lastIndexOf('/') + 1) || '/';
    const site = {
        origin, base: basePath, scope: origin + basePath, suffix: basePath === '/' ? '' : ':' + basePath,
        protocol: originURL.protocol, host: originURL.host, hostname: originURL.hostname, port: originURL.port
    };
    const accountButton = "button.btn.btn-lg[onclick*='fyg_index.php']";
    const account = document.querySelector(accountButton)?.textContent.normalize('NFKC').replace(/\s+/g, ' ').trim() || '';
    if (!account) { return; }
    window[LOADED] = true;

    function digest(value) {
        return crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)).then(bytes =>
            Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join(''));
    }

    // Script records retain their installing account in `owner`/id, but the
    // installing account is not an execution boundary: the host plugin only
    // runs on accounts approved by the manager, so its library follows that.
    function identityFor(owner, meta) { return digest(JSON.stringify([owner, meta.namespace, meta.name])); }
    function identity(meta) { return identityFor(account, meta); }

    /*
     * Static userscript metadata reader. Source, URLs and regular expressions
     * from a script are never executed here. Only the four provider grants and
     * @connect are accepted in addition to the manager's plain-JS subset.
     */
    const Meta = (() => {
        const gameHost = /^(?:[\w-]+\.)*(?:guguzhen|momozhen)\.com$/i;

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

        function glob(pattern, text) {
            const parts = pattern.split('*');
            if (parts.length === 1) { return pattern === text; }
            const suffix = parts.pop();
            if (!text.startsWith(parts[0]) || !text.endsWith(suffix)) { return false; }
            let pos = parts[0].length;
            for (let index = 1; index < parts.length; index++) {
                if (!parts[index]) { continue; }
                const found = text.indexOf(parts[index], pos);
                if (found < 0) { return false; }
                pos = found + parts[index].length;
            }
            return pos <= text.length - suffix.length;
        }

        function connectValue(value) {
            if (value === '*' || value === 'self') { return true; }
            const match = value.match(/^(?:(\*\.)?([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*|(?:\d{1,3}\.){3}\d{1,3}))(?::(\d{1,5}))?$/i);
            if (!match || (match[1] && /^\d/.test(match[2]) && match[2].includes('.'))) { return false; }
            if (match[3] && (Number(match[3]) < 1 || Number(match[3]) > 65535)) { return false; }
            return !/^\d+(?:\.\d+){3}$/.test(match[2]) || match[2].split('.').every(part => Number(part) <= 255);
        }

        // Mirror the manager's HTTPS reverse-proxy handling for official game
        // @match/@include and @exclude rules. Custom hosts and ports stay local.
        function localPattern(key, value, scope) {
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

        function parse(source, fallbackName) {
            if (typeof source !== 'string' || /[\x00-\x08\x0e-\x1f\x7f]/.test(source)) {
                throw new Error('Invalid JavaScript file');
            }
            const meta = {
                origin: site.origin, scope: site.scope, name: '', namespace: '', version: '', description: '', runAt: '',
                grants: [], connect: [], unsupported: [], includes: [], excludes: [], allow: [], deny: []
            };
            const blocked = new Set();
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
                    const rule = value && localPattern(key, value, site.scope);
                    if (rule == null) { continue; }
                    if (!rule) { blocked.add('@' + key); }
                    else {
                        const rules = deny ? meta.deny : meta.allow;
                        rules.push(rule === '*' || rule === site.origin + '/*' ? site.scope + '*' : rule);
                    }
                } else if (key === 'grant') {
                    if (value !== 'none') {
                        meta.grants.push(value);
                        if (!PROVIDED.includes(value)) { blocked.add('@grant ' + value); }
                    }
                } else if (key === 'connect') {
                    meta.connect.push(value);
                    if (!connectValue(value.toLowerCase())) { blocked.add('@connect'); }
                } else if (key === 'run-at') {
                    meta.runAt = value;
                    if (!['document-end', 'document-idle'].includes(value)) { blocked.add('@run-at ' + value); }
                } else if (['require', 'resource', 'sandbox', 'run-in', 'unwrap'].includes(key) ||
                    (key === 'inject-into' && value !== 'page')) {
                    blocked.add('@' + key);
                }
            }
            if ((header && (!closed || !meta.name)) || (!header && /^[ \t]*\/\/[ \t]*==UserScript==/m.test(source))) {
                throw new Error('Invalid userscript header');
            }
            if (!body) { throw new Error('Missing JavaScript'); }
            if (!header) {
                meta.name = String(fallbackName || '').trim().replace(/(?:\.user)?\.js$/i, '') || 'script';
            }
            if (/^(?:GuguTown ThemePack Manager|GuguTown GM Compatibility)$/i.test(meta.name)) {
                blocked.add(meta.name);
            }
            meta.allow = [...new Set(meta.allow)];
            meta.deny = [...new Set(meta.deny)];
            meta.grants = [...new Set(meta.grants)];
            meta.connect = [...new Set(meta.connect)];
            if (meta.includes.length && !meta.allow.length) { blocked.add('@match'); }
            if (meta.deny.includes(site.scope + '*')) { blocked.add('@exclude'); }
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

    /*
     * The plugin owns a separate IndexedDB store. Manager install records and
     * the plugin's managed scripts never share a database or approval list.
     */
    const Store = (() => {
        function open() {
            return new Promise((resolve, reject) => {
                if (typeof indexedDB === 'undefined' || !indexedDB) {
                    reject(new Error('IndexedDB unavailable'));
                    return;
                }
                const request = indexedDB.open(DB_NAME + site.suffix, 1);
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

        return {
            list: () => run('readonly', store => store.getAll()),
            get: id => run('readonly', store => store.get(id)),
            put: record => run('readwrite', store => store.put({ ...record })),
            remove: id => run('readwrite', store => store.delete(id))
        };
    })();

    /*
     * Runtime implementations. These functions are created inside this
     * plugin's closure and handed only to the one managed script that requested
     * the matching grant. They are never installed on window.
     */
    const nativeFetch = typeof window.fetch === 'function' ? window.fetch.bind(window) : null;

    function deepFreeze(value) {
        if (!value || typeof value !== 'object' || Object.isFrozen(value)) { return value; }
        for (const key of Reflect.ownKeys(value)) {
            const descriptor = Object.getOwnPropertyDescriptor(value, key);
            if (descriptor && Object.prototype.hasOwnProperty.call(descriptor, 'value')) {
                deepFreeze(descriptor.value);
            }
        }
        return Object.freeze(value);
    }

    function makeInfo(script) {
        const grants = [...script.grants];
        const includes = [...script.includes];
        const excludes = [...script.excludes];
        const connects = [...script.connect];
        const header = [
            '// ==UserScript==',
            `// @name         ${script.name}`,
            ...(script.namespace ? [`// @namespace    ${script.namespace}`] : []),
            ...(script.version ? [`// @version      ${script.version}`] : []),
            ...(script.description ? [`// @description  ${String(script.description).replace(/\r?\n/g, ' ')}`] : []),
            ...includes.map(value => `// @match        ${value}`),
            ...excludes.map(value => `// @exclude      ${value}`),
            ...connects.map(value => `// @connect      ${value}`),
            ...grants.map(value => `// @grant        ${value}`),
            '// ==/UserScript=='
        ].join('\n');
        const info = {
            scriptHandler: 'GuguTown GM Compatibility',
            scriptHandlerVersion: PLUGIN_VERSION,
            version: PLUGIN_VERSION,
            scriptMetaStr: header,
            scriptWillUpdate: false,
            scriptUpdateURL: null,
            scriptDownloadURL: null,
            sandboxMode: 'raw',
            injectInto: 'page',
            isIncognito: false,
            userAgent: navigator.userAgent,
            compat: { id: APP_ID, version: PLUGIN_VERSION, transport: 'page-fetch', host: 'GuguTown ThemePack Manager' },
            script: {
                name: script.name,
                namespace: script.namespace || null,
                version: script.version || '',
                description: script.description || '',
                author: null,
                grant: grants,
                grants,
                connects,
                matches: includes,
                includes,
                excludes,
                'run-at': script.runAt || 'document-end',
                resources: [],
                blockers: [],
                antifeatures: {}
            }
        };
        return deepFreeze(info);
    }

    // Storage is synchronous JSON in localStorage, namespaced by site directory,
    // script identity and the executing game account. The owner's original key
    // layout is unchanged; when a cross-account host runs a script on another
    // account, that account receives its own values.
    function makeStorage(script) {
        if (typeof script.id !== 'string' || !/^[a-f0-9]{64}$/.test(script.id)) {
            throw new TypeError('Invalid script identity for GM storage');
        }
        const other = script.owner && script.runAs && script.owner !== script.runAs;
        const prefix = `${VALUE_PREFIX}${script.siteSuffix || ''}:${script.id}:${other ? script.runAs + ':' : ''}`;
        const nameFor = key => prefix + String(key);

        function GM_getValue(key, defaultValue) {
            const stored = window.localStorage.getItem(nameFor(key));
            if (stored === null) { return defaultValue; }
            try {
                const entry = JSON.parse(stored);
                // JSON omits an undefined value, leaving {v:1}. The key still
                // exists and must return undefined rather than the fallback.
                return entry && entry.v === 1 ? entry.value : defaultValue;
            } catch { return defaultValue; }
        }

        function GM_setValue(key, value) {
            let stored;
            try {
                stored = JSON.stringify({ v: 1, value });
            } catch (error) {
                throw new TypeError('GM_setValue requires a JSON-serializable value: ' + error.message);
            }
            window.localStorage.setItem(nameFor(key), stored);
        }

        return { GM_getValue, GM_setValue };
    }

    const IPV4 = /^\d{1,3}(?:\.\d{1,3}){3}$/;

    // @connect example.com includes subdomains; *.example.com excludes the apex.
    // A rule without a port permits any port. IP literals and localhost are exact.
    function parseConnectRules(values) {
        return values.map(input => {
            const raw = String(input).trim().toLowerCase();
            if (raw === '*') { return { all: true }; }
            if (raw === 'self') { return { self: true }; }
            let host = raw;
            let port = null;
            const colon = raw.lastIndexOf(':');
            if (colon >= 0) {
                host = raw.slice(0, colon);
                port = Number(raw.slice(colon + 1));
            }
            let subdomainsOnly = false;
            if (host.startsWith('*.')) {
                subdomainsOnly = true;
                host = host.slice(2);
            }
            host = host.replace(/\.$/, '');
            return { host, port: Number.isFinite(port) ? port : null,
                subdomainsOnly, exact: IPV4.test(host) || host === 'localhost' };
        });
    }

    function connectAllows(rules, link) {
        if (link.protocol !== 'http:' && link.protocol !== 'https:') { return false; }
        // Same-origin fetch is already available to every page script and adds
        // no cross-origin reach, so it is allowed without a @connect rule.
        if (link.origin === window.location.origin) { return true; }
        const hostname = link.hostname.toLowerCase().replace(/\.$/, '');
        const port = Number(link.port || (link.protocol === 'https:' ? 443 : 80));
        const self = window.location.hostname.toLowerCase().replace(/\.$/, '');
        for (const rule of rules) {
            if (rule.all) { return true; }
            if (rule.self) {
                if (hostname === self) { return true; }
                continue;
            }
            if (rule.port !== null && rule.port !== port) { continue; }
            if (rule.exact) {
                if (hostname === rule.host) { return true; }
            } else if (rule.subdomainsOnly) {
                if (hostname.endsWith('.' + rule.host)) { return true; }
            } else if (hostname === rule.host || hostname.endsWith('.' + rule.host)) {
                return true;
            }
        }
        return false;
    }

    /*
     * GM_xmlhttpRequest compatibility uses the page's own fetch. It therefore
     * follows the browser's CORS, mixed-content, CSP and cookie policies. It is
     * a real request API, not a fake success: same-origin and CORS-enabled
     * cross-origin targets work, while the browser's CORS refusal cannot be
     * bypassed from an @grant none plugin. @connect is enforced before fetch
     * and again on the final response URL after redirects.
     */
    function makeRequest(script) {
        const rules = parseConnectRules(script.connect);

        if (typeof nativeFetch !== 'function' || typeof AbortController !== 'function') {
            return function GM_xmlhttpRequest() {
                throw new Error('GM_xmlhttpRequest is unavailable in this browser');
            };
        }

        function headerText(headers) {
            let text = '';
            headers.forEach((value, name) => { text += `${name}: ${value}\r\n`; });
            return text;
        }

        function decode(bytes, headers, overrideMimeType) {
            const mime = overrideMimeType || headers.get('content-type') || '';
            const charset = /charset\s*=\s*["']?([^;"'\s]+)/i.exec(mime)?.[1];
            try {
                return new TextDecoder(charset || 'utf-8').decode(bytes);
            } catch {
                return new TextDecoder('utf-8').decode(bytes);
            }
        }

        function binaryString(text) {
            const bytes = new Uint8Array(text.length);
            for (let index = 0; index < text.length; index++) {
                bytes[index] = text.charCodeAt(index) & 0xff;
            }
            return bytes;
        }

        function basicAuthorization(user, password) {
            const bytes = new TextEncoder().encode(`${user}:${password ?? ''}`);
            let binary = '';
            for (const byte of bytes) { binary += String.fromCharCode(byte); }
            return 'Basic ' + btoa(binary);
        }

        function prepareBody(details, headers) {
            const data = details.data;
            if (data === undefined || data === null) { return undefined; }
            if (typeof data === 'string') {
                return details.binary ? binaryString(data) : data;
            }
            if (typeof URLSearchParams !== 'undefined' && data instanceof URLSearchParams) { return data; }
            if (typeof FormData !== 'undefined' && data instanceof FormData) { return data; }
            if (typeof Blob !== 'undefined' && data instanceof Blob) { return data; }
            if (data instanceof ArrayBuffer || ArrayBuffer.isView(data)) { return data; }
            if (typeof ReadableStream !== 'undefined' && data instanceof ReadableStream) { return data; }
            if (typeof data === 'object') {
                if (!headers.has('content-type')) { headers.set('Content-Type', 'application/json'); }
                return JSON.stringify(data);
            }
            return String(data);
        }

        return function GM_xmlhttpRequest(details) {
            if (!details || typeof details !== 'object') {
                throw new TypeError('GM_xmlhttpRequest expects a details object');
            }
            if (details.url === undefined || details.url === null) {
                throw new TypeError('GM_xmlhttpRequest requires details.url');
            }
            let target;
            try {
                target = new URL(String(details.url), window.location.href);
            } catch {
                throw new TypeError('GM_xmlhttpRequest received an invalid URL');
            }
            if (target.protocol !== 'http:' && target.protocol !== 'https:') {
                throw new TypeError('GM_xmlhttpRequest supports only http and https URLs');
            }
            target.hash = '';

            const controller = new AbortController();
            const state = { done: false, aborted: false, timedOut: false, timer: 0 };
            const context = details.context;
            const timeout = Number(details.timeout);

            function makeResponse(readyState, fields = {}) {
                const finalUrl = fields.finalUrl ?? target.href;
                const response = {
                    readyState,
                    status: fields.status ?? 0,
                    statusText: fields.statusText ?? '',
                    responseHeaders: fields.responseHeaders ?? '',
                    responseText: fields.responseText,
                    response: fields.response === undefined ? null : fields.response,
                    finalUrl,
                    responseURL: finalUrl,
                    context
                };
                for (const key of ['error', 'loaded', 'total', 'lengthComputable']) {
                    if (fields[key] !== undefined) { response[key] = fields[key]; }
                }
                if (fields.responseXML !== undefined) { response.responseXML = fields.responseXML; }
                return response;
            }

            function fire(name, response) {
                const handler = details[name];
                if (typeof handler !== 'function') { return; }
                try { handler.call(response, response); }
                catch (error) { setTimeout(() => { throw error; }, 0); }
            }

            function clearTimer() {
                if (state.timer) { clearTimeout(state.timer); state.timer = 0; }
            }

            function fail(kind, error) {
                if (state.done) { return; }
                state.done = true;
                clearTimer();
                const message = error && error.message ? error.message : String(error);
                if (kind === 'error') {
                    console.warn('[GuguTown GM Compatibility] GM_xmlhttpRequest:', message);
                }
                const response = makeResponse(4, { error: message });
                fire('onreadystatechange', response);
                fire(kind === 'timeout' ? 'ontimeout' : kind === 'abort' ? 'onabort' : 'onerror', response);
            }

            const handle = {
                abort() {
                    if (state.done || state.aborted) { return; }
                    state.aborted = true;
                    controller.abort();
                    fail('abort', new Error('Request aborted'));
                }
            };

            async function perform() {
                if (state.done) { return; }
                if (!connectAllows(rules, target)) {
                    fail('error', new Error(`GM_xmlhttpRequest blocked by @connect: ${target.origin} is not allowed`));
                    return;
                }
                let headers;
                try { headers = new Headers(details.headers || undefined); }
                catch (error) { fail('error', new TypeError('Invalid request headers: ' + error.message)); return; }
                if (details.user !== undefined && details.user !== null && !headers.has('authorization')) {
                    headers.set('Authorization', basicAuthorization(String(details.user), details.password));
                }
                let body;
                try { body = prepareBody(details, headers); }
                catch (error) { fail('error', new TypeError('Invalid request data: ' + error.message)); return; }

                // Page fetch default is same-origin cookies. anonymous:true omits
                // them; anonymous:false explicitly opts into cross-origin cookies
                // where the target's CORS policy permits credentials.
                let credentials = 'same-origin';
                if (details.anonymous === true) { credentials = 'omit'; }
                else if (details.anonymous === false) { credentials = 'include'; }
                const redirect = ['follow', 'error', 'manual'].includes(details.redirect) ? details.redirect : 'follow';
                const cache = details.nocache ? 'no-store' : details.revalidate ? 'no-cache' : 'default';
                const options = {
                    method: String(details.method || 'GET').toUpperCase(),
                    headers,
                    credentials,
                    redirect,
                    cache,
                    signal: controller.signal
                };
                if (body !== undefined) { options.body = body; }

                if (timeout > 0 && Number.isFinite(timeout)) {
                    state.timer = setTimeout(() => {
                        if (state.done) { return; }
                        state.timedOut = true;
                        controller.abort();
                        fail('timeout', new Error(`Request timed out after ${timeout} ms`));
                    }, Math.min(timeout, 2147483647));
                }

                const opening = makeResponse(1);
                fire('onreadystatechange', opening);
                fire('onloadstart', opening);
                if (state.done) { return; }

                let response;
                try {
                    response = await nativeFetch(target.href, options);
                } catch (error) {
                    if (state.done) { return; }
                    let message = error && error.message ? error.message : String(error);
                    if (target.origin !== window.location.origin && error?.name === 'TypeError') {
                        message += ' (cross-origin page fetch requires CORS headers from the target and permission from the page CSP)';
                    }
                    fail('error', new Error(message));
                    return;
                }
                if (state.done) { return; }

                const finalUrl = response.url || target.href;
                if (!connectAllows(rules, new URL(finalUrl))) {
                    try { await response.body?.cancel(); } catch { /* Nothing to release. */ }
                    fail('error', new Error(`GM_xmlhttpRequest blocked by @connect after redirect: ${finalUrl}`));
                    return;
                }

                const headersOut = headerText(response.headers);
                const head = {
                    status: response.status,
                    statusText: response.statusText,
                    responseHeaders: headersOut,
                    finalUrl
                };
                fire('onreadystatechange', makeResponse(2, head));
                if (state.done) { return; }

                const responseType = String(details.responseType || 'text').toLowerCase();
                if (!['text', 'json', 'arraybuffer', 'blob', 'document', 'stream'].includes(responseType)) {
                    try { await response.body?.cancel(); } catch { /* Nothing to release. */ }
                    fail('error', new TypeError('Unsupported responseType: ' + details.responseType));
                    return;
                }

                if (responseType === 'stream') {
                    state.done = true;
                    clearTimer();
                    const done = makeResponse(4, { ...head, response: response.body });
                    fire('onreadystatechange', done);
                    fire('onload', done);
                    return;
                }

                const expected = Number(response.headers.get('content-length')) || 0;
                const chunks = [];
                let loaded = 0;
                if (response.body) {
                    const reader = response.body.getReader();
                    try {
                        while (true) {
                            const { done, value } = await reader.read();
                            if (state.done) { return; }
                            if (done) { break; }
                            const chunk = value instanceof Uint8Array ? value : new Uint8Array(value);
                            chunks.push(chunk);
                            loaded += chunk.byteLength;
                            if (typeof details.onprogress === 'function') {
                                let partial;
                                if (!['arraybuffer', 'blob'].includes(responseType)) {
                                    const joined = new Uint8Array(loaded);
                                    let offset = 0;
                                    for (const part of chunks) { joined.set(part, offset); offset += part.byteLength; }
                                    partial = decode(joined, response.headers, details.overrideMimeType);
                                }
                                fire('onprogress', makeResponse(3, {
                                    ...head, responseText: partial, loaded, total: expected,
                                    lengthComputable: expected > 0
                                }));
                                if (state.done) { return; }
                            }
                        }
                    } catch (error) {
                        if (state.done) { return; }
                        fail('error', error);
                        return;
                    } finally {
                        try { reader.releaseLock(); } catch { /* Already released. */ }
                    }
                }
                if (state.done) { return; }

                const bytes = new Uint8Array(loaded);
                let offset = 0;
                for (const part of chunks) { bytes.set(part, offset); offset += part.byteLength; }
                const text = decode(bytes, response.headers, details.overrideMimeType);
                const mime = details.overrideMimeType || response.headers.get('content-type') || '';
                const final = { ...head };
                try {
                    if (responseType === 'arraybuffer') {
                        final.response = bytes.buffer;
                    } else if (responseType === 'blob') {
                        final.response = new Blob([bytes], { type: mime.split(';', 1)[0] });
                    } else {
                        final.responseText = text;
                        if (responseType === 'json') {
                            try { final.response = JSON.parse(text); } catch { final.response = null; }
                        } else if (responseType === 'document') {
                            const kind = /xml/i.test(mime) ? 'application/xml' : 'text/html';
                            final.response = new DOMParser().parseFromString(text, kind);
                            final.responseXML = final.response;
                        } else {
                            final.response = text;
                        }
                    }
                } catch (error) {
                    fail('error', error);
                    return;
                }
                state.done = true;
                clearTimer();
                const loadedResponse = makeResponse(4, final);
                fire('onreadystatechange', loadedResponse);
                fire('onload', loadedResponse);
            }

            Promise.resolve().then(perform).catch(error => {
                fail('error', error instanceof Error ? error : new Error(String(error)));
            });
            return handle;
        };
    }

    function apiFor(row, meta) {
        const script = {
            id: row.id, name: meta.name, namespace: meta.namespace, version: meta.version,
            description: meta.description, grants: [...meta.grants], connect: [...meta.connect],
            includes: [...meta.includes], excludes: [...meta.excludes], runAt: meta.runAt,
            filename: row.filename, origin: meta.origin, scope: meta.scope, siteSuffix: site.suffix,
            owner: row.owner, runAs: account
        };
        const storage = makeStorage(script);
        const available = {
            GM_info: makeInfo(script),
            GM_getValue: storage.GM_getValue,
            GM_setValue: storage.GM_setValue,
            GM_xmlhttpRequest: makeRequest(script)
        };
        const api = {};
        for (const name of meta.grants) {
            if (!Object.prototype.hasOwnProperty.call(available, name)) {
                throw new TypeError('Unsupported GM grant: ' + name);
            }
            api[name] = available[name];
        }
        return Object.freeze(api);
    }

    const grantSlot = Symbol.for('gugutown.gm-compat.grants');

    function execute(source, grants) {
        // Page CSP applies, just as for the manager's own embedded scripts.
        // The wrapper is built as text in a Blob; source is never interpolated
        // into executable template code. Only granted names become lexical consts.
        const names = Object.keys(grants);
        const wrapped = [
            '(function (__gtm_compat__) {\n"use strict";\n',
            ...names.map(name => `const ${name} = __gtm_compat__[${JSON.stringify(name)}];\n`),
            '(function () {\n', source, '\n}).call(window);\n',
            '}).call(window, document.currentScript[Symbol.for("gugutown.gm-compat.grants")]);\n'
        ].join('');
        const blob = new Blob([wrapped], { type: 'text/javascript' });
        const src = URL.createObjectURL(blob);
        const node = document.createElement('script');
        node[grantSlot] = grants;
        let failed = false;
        const onError = event => { if (event.filename === src) { failed = true; } };
        return new Promise((resolve, reject) => {
            node.onload = () => failed ? reject(new Error('script')) : resolve();
            node.onerror = () => reject(new Error('load'));
            window.addEventListener('error', onError);
            node.src = src;
            document.head.appendChild(node);
        }).finally(() => {
            window.removeEventListener('error', onError);
            node.remove();
            delete node[grantSlot];
            URL.revokeObjectURL(src);
        });
    }

    const runtimeFailed = new Set();

    async function startRuntime() {
        if (window.location.hash === SAFE_HASH) { return; }
        let rows;
        try { rows = await Store.list(); } catch { return; }
        rows = rows.filter(row => row && typeof row.owner === 'string' && row.site === site.scope && row.enabled)
            .sort((a, b) => String(a.owner).localeCompare(String(b.owner)) || String(a.id).localeCompare(String(b.id)));
        const seen = new Set();
        for (const row of rows) {
            // Older releases could install the same script separately on several
            // accounts. Run one canonical record instead of executing duplicates.
            const libraryKey = String(row.namespace || '') + '\u0000' + String(row.name || '');
            if (seen.has(libraryKey)) { continue; }
            seen.add(libraryKey);
            try {
                if (typeof row.source !== 'string' || row.source.length > MAX_BYTES || await digest(row.source) !== row.hash) {
                    runtimeFailed.add(row.id);
                    continue;
                }
                const meta = Meta.parse(row.source, row.filename);
                if (meta.unsupported.length || !meta.grants.length || await identityFor(row.owner, meta) !== row.id) {
                    runtimeFailed.add(row.id);
                    continue;
                }
                if (!Meta.matches(meta, window.location.href)) { continue; }
                await execute(row.source, apiFor(row, meta));
            } catch (error) {
                runtimeFailed.add(row.id);
                console.error('[GuguTown GM Compatibility] could not start a managed script:', error);
            }
        }
    }

    const CSS = `
:host { display:block; color:#f6f7fb; color-scheme:dark;
    font:14px/1.5 -apple-system, BlinkMacSystemFont, "Segoe UI", "Yu Gothic UI", "Microsoft YaHei", sans-serif; }
* { box-sizing:border-box; }
button, input { font:inherit; }
.gmc { max-width:780px; margin:0 auto; padding:2px 2px 24px; color:#f6f7fb; min-width:0; }
.card { background:#202331; border-radius:18px; padding:16px; margin:0 0 14px; min-width:0; }
h2 { margin:0 0 12px; color:#f6f7fb; font-size:16px; line-height:1.4; font-weight:650; }
.fieldLabel { display:block; margin:0 0 6px; color:#b7c0d1; font-size:13px; }
.urlRow { display:flex; align-items:stretch; gap:8px; min-width:0; }
.urlRow input { flex:1; min-width:0; height:44px; padding:0 12px; border:0; border-radius:12px;
    outline:1px solid #343a49; background:#11151f; color:#f6f7fb; font-size:16px; }
.urlRow input::placeholder { color:#8490a5; opacity:1; }
.urlRow input:focus-visible { outline:2px solid #77b5ff; }
.btn { min-height:44px; padding:9px 14px; border:0; border-radius:12px; background:#343946; color:#f3f6fb;
    font-size:14px; line-height:1.3; font-weight:600; cursor:pointer; touch-action:manipulation; flex:none; }
.btn.primary { background:#216bd6; color:#fff; }
.btn.danger { color:#ffaaa8; }
.btn:hover:not(:disabled) { filter:brightness(1.08); }
.btn:active:not(:disabled) { opacity:.76; }
.btn:disabled { opacity:.44; cursor:default; }
.btn:focus-visible, .switch:focus-visible, .choose:focus-visible, summary:focus-visible, .linkBtn:focus-visible {
    outline:2px solid #77b5ff; outline-offset:2px; }
.choose { display:flex; align-items:center; gap:12px; width:100%; min-height:60px; margin:14px 0 0; padding:11px 4px;
    border:0; border-top:1px solid #353b4a; background:transparent; color:#9ac8ff; text-align:left; cursor:pointer; }
.choose svg { flex:none; width:26px; height:26px; color:#66e3ca; }
.choose span { flex:1; min-width:0; }
.choose strong { display:block; color:#9ac8ff; font-size:14px; font-weight:600; }
.choose small { display:block; margin-top:2px; color:#aeb8c9; font-size:12.5px; line-height:1.45; overflow-wrap:anywhere; }
.hint { margin:10px 2px 0; color:#aeb8c9; font-size:12.5px; line-height:1.55; overflow-wrap:anywhere; }
.status { margin:0 0 14px; padding:11px 12px; border-radius:12px; font-size:13px; line-height:1.55; overflow-wrap:anywhere; }
.status.info { background:#20314e; color:#d2e4ff; }
.status.error { background:#3c2630; color:#ffc3c9; }
.status.ok { background:#193c39; color:#b9f4e5; }
.listTitle { margin:20px 10px 8px; color:#aeb8c9; font-size:14px; font-weight:600; }
.scripts { display:flex; flex-direction:column; gap:8px; }
.empty { padding:18px 16px; border-radius:16px; background:#1b1e2a; color:#aeb8c9; font-size:13px; }
.scriptItem { display:flex; align-items:center; gap:10px; min-width:0; padding:12px 13px; border-radius:16px; background:#202331; }
.scriptMain { flex:1; min-width:0; }
.scriptMain strong { display:block; font-size:15px; font-weight:650; line-height:1.4; overflow-wrap:anywhere; }
.scriptMain small { display:block; margin-top:3px; color:#aeb8c9; font-size:12.5px; line-height:1.45; overflow-wrap:anywhere; }
.state.on { color:#8fe7d0; }
.state.fail { color:#ffb2b8; }
.state.off { color:#c1bdce; }
.grantText { color:#9cc2ff !important; }
.smallBtn { min-height:38px; padding:7px 10px; border-radius:11px; font-size:13px; }
.switch { appearance:none; -webkit-appearance:none; position:relative; flex:none; width:47px; height:28px; padding:0;
    border:0; border-radius:18px; background:#545967; cursor:pointer; transition:background-color .17s; }
.switch i { position:absolute; left:3px; top:3px; width:22px; height:22px; border-radius:50%; background:#fff;
    box-shadow:0 1px 3px #090e2850; transition:transform .18s ease-out; }
.switch[aria-checked="true"] { background:#216bd6; }
.switch[aria-checked="true"] i { transform:translateX(19px); }
.switch:disabled { opacity:.48; cursor:default; }
.reviewName { font-size:18px; font-weight:650; line-height:1.4; overflow-wrap:anywhere; }
.version { display:block; margin-top:2px; color:#aeb8c9; font-size:13px; }
.desc { margin:10px 0 0; color:#e1e6ef; overflow-wrap:anywhere; }
.replacing { margin:10px 0 0; color:#ffdc9e; font-size:13px; overflow-wrap:anywhere; }
.facts { display:grid; grid-template-columns:auto minmax(0,1fr); gap:7px 12px; margin:15px 0 0; }
.facts dt { color:#aeb8c9; font-size:13px; font-weight:500; }
.facts dd { margin:0; min-width:0; color:#eef2f8; font-size:13px; line-height:1.5; overflow-wrap:anywhere; user-select:text; }
.digest { font:12px/1.55 ui-monospace, SFMono-Regular, Consolas, monospace; color:#aeb8c9 !important; word-break:break-all; }
details { margin-top:12px; }
summary { padding:10px 0; color:#9ac8ff; cursor:pointer; user-select:none; }
pre { margin:0; padding:11px; max-height:230px; overflow:auto; border-radius:12px; background:#10131a; color:#dfebff;
    white-space:pre; tab-size:4; font:12.5px/1.55 ui-monospace, SFMono-Regular, Consolas, monospace; user-select:text; }
.warning { margin:12px 0 0; padding:11px; border-radius:12px; background:#393026; color:#ffdc9e; font-size:13px; line-height:1.55; }
.actions { display:flex; gap:8px; margin-top:14px; }
.actions .btn { flex:1; }
.linkBtn { margin-left:6px; padding:2px 6px; border:0; border-radius:6px; background:transparent; color:#9ac8ff;
    font-weight:600; text-decoration:underline; cursor:pointer; }
@media (max-width:360px) {
    .card { padding:13px; border-radius:16px; }
    .scriptItem { gap:7px; padding:11px 10px; }
    .facts { grid-template-columns:minmax(0,1fr); gap:2px; }
    .facts dd { margin-bottom:7px; }
}
`;

    const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    const esc = value => String(value ?? '').replace(/[&<>"']/g, char => HTML_ESCAPES[char]);

    function mount(root, context) {
        const lang = Object.prototype.hasOwnProperty.call(LABELS, context?.language) ? context.language : 'sc';
        const t = LABELS[lang];
        const host = document.createElement('div');
        host.setAttribute('data-gmc-host', '');
        root.appendChild(host);
        const shadow = host.attachShadow({ mode: 'open' });
        const style = document.createElement('style');
        style.textContent = CSS;
        const main = document.createElement('main');
        main.className = 'gmc';
        shadow.append(style, main);

        let disposed = false, busy = false, dirty = false, reloadScheduled = false;
        let loaded = false, loading = false, rows = [], pending = null, notice = null, url = '';
        let reading = null, generation = 0;

        function scheduleReload() {
            if (!dirty || reloadScheduled) { return; }
            reloadScheduled = true;
            queueMicrotask(() => { if (dirty) { window.location.reload(); } });
        }
        context.signal?.addEventListener('abort', scheduleReload, { once: true });

        function cancelRead() {
            generation++;
            if (reading) {
                reading.abort();
                reading = null;
            }
        }

        function statusHtml() {
            if (loading) { return `<div class="status info" role="status">${esc(t.loading)}</div>`; }
            if (!notice) { return ''; }
            const tone = ['info', 'error', 'ok'].includes(notice.tone) ? notice.tone : 'info';
            return `<div class="status ${tone}" role="${tone === 'error' ? 'alert' : 'status'}">${esc(notice.text)}` +
                (dirty ? `<button type="button" class="linkBtn" data-gmc-reload>${esc(t.reloadNow)}</button>` : '') + '</div>';
        }

        function renderRow(row) {
            let meta = null;
            try { meta = Meta.parse(row.source, row.filename); } catch { /* Show stored metadata. */ }
            const grants = (meta?.grants || row.grants || []).map(name => '@grant ' + name).join(' · ');
            const failed = row.enabled && runtimeFailed.has(row.id);
            const state = !row.enabled ? 'off' : failed ? 'fail' : 'on';
            const stateText = !row.enabled ? t.off : failed ? t.failed : t.on;
            const action = row.enabled ? t.disableAction : t.enableAction;
            return `<div class="scriptItem" data-gmc-row="${esc(row.id)}">
                <div class="scriptMain">
                    <strong>${esc(row.name)}</strong>
                    <small>${row.version ? esc(row.version) + ' · ' : ''}<span class="state ${state}">${esc(stateText)}</span></small>
                    ${grants ? `<small class="grantText" dir="ltr">${esc(grants)}</small>` : ''}
                </div>
                <button type="button" class="switch" role="switch" data-gmc-toggle data-id="${esc(row.id)}"
                    aria-checked="${row.enabled ? 'true' : 'false'}" aria-label="${esc(action + ' ' + row.name)}" ${busy ? 'disabled' : ''}><i></i></button>
                <button type="button" class="btn danger smallBtn" data-gmc-remove data-id="${esc(row.id)}" ${busy ? 'disabled' : ''}>${esc(t.remove)}</button>
            </div>`;
        }

        function renderList() {
            let html = '';
            if (window.location.hash === SAFE_HASH) {
                html += `<div class="status info" role="status">${esc(t.safeNotice)}</div>`;
            }
            html += `<section class="card">
                <h2>${esc(t.add)}</h2>
                <label class="fieldLabel" for="gmc-url">${esc(t.urlLabel)}</label>
                <div class="urlRow">
                    <input id="gmc-url" data-gmc-url type="url" dir="ltr" inputmode="url" autocomplete="off" spellcheck="false"
                        autocapitalize="off" placeholder="${esc(t.urlPlaceholder)}" value="${esc(url)}">
                    <button type="button" class="btn primary" data-gmc-fetch ${loading ? 'disabled' : ''}>${esc(loading ? t.loading : t.fetch)}</button>
                </div>
                <input data-gmc-file type="file" accept=".js,.user.js" hidden>
                <button type="button" class="choose" data-gmc-choose>
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9"><path d="M7 6l-5 6 5 6M17 6l5 6-5 6M14 3l-4 18"/></svg>
                    <span><strong>${esc(t.file)}</strong><small>${esc(t.local)}</small></span>
                </button>
                <p class="hint">${esc(t.intro)}</p>
            </section>
            ${statusHtml()}
            <h2 class="listTitle">${esc(t.installed)}</h2>
            <div class="scripts" data-gmc-list>`;
            if (!loaded) { html += `<div class="empty">${esc(t.listLoading)}</div>`; }
            else if (!rows.length) { html += `<div class="empty">${esc(t.empty)}</div>`; }
            else { html += rows.map(renderRow).join(''); }
            html += `</div><p class="hint">${esc(t.onlyHint)}</p>`;
            return html;
        }

        function renderReview() {
            const { row, meta, existing, source } = pending;
            const blocked = meta.unsupported.length > 0 || !meta.grants.length;
            const same = !!existing && existing.hash === row.hash;
            const cannot = same && existing.enabled;
            const label = existing ? (same ? t.enableBtn : t.replaceBtn) : t.install;
            let html = `<section class="card" data-gmc-view="review">
                <h2>${esc(t.review)}</h2>
                <div class="reviewName">${esc(row.name)}</div>`;
            if (row.version) { html += `<small class="version">${esc(row.version)}</small>`; }
            if (row.description) { html += `<p class="desc">${esc(row.description)}</p>`; }
            if (existing && existing.hash !== row.hash) {
                const from = existing.version || '—';
                html += `<p class="replacing">${esc(t.replacing)} ${esc(from)}${existing.version && row.version && existing.version !== row.version ? ' → ' + esc(row.version) : ''}</p>`;
            }
            if (loading) { html += `<div class="status info" role="status">${esc(t.loading)}</div>`; }
            if (meta.unsupported.length) {
                html += `<div class="status error" role="alert">${esc(t.unsupported)} ${esc(meta.unsupported.join(', '))}</div>`;
            }
            if (!meta.grants.length) {
                html += `<div class="status error" role="alert">${esc(t.notCompat)}</div>`;
            }
            if (same) { html += `<div class="status info" role="status">${esc(t.same)}</div>`; }
            if (notice) {
                const tone = ['info', 'error', 'ok'].includes(notice.tone) ? notice.tone : 'info';
                html += `<div class="status ${tone}" role="${tone === 'error' ? 'alert' : 'status'}">${esc(notice.text)}</div>`;
            }
            html += `<dl class="facts">
                <dt>${esc(t.originLabel)}</dt><dd dir="ltr">${esc(row.origin)}</dd>
                <dt>${esc(t.pagesLabel)}</dt><dd dir="ltr">${esc((meta.allow.length ? meta.allow : meta.includes).join(' · ') || t.gamePages)}</dd>`;
            if (meta.grants.length) {
                html += `<dt>${esc(t.grantsLabel)}</dt><dd dir="ltr">${esc(meta.grants.map(name => '@grant ' + name).join(' · '))}</dd>`;
            }
            if (meta.connect.length) {
                html += `<dt>${esc(t.connectLabel)}</dt><dd dir="ltr">${esc(meta.connect.map(name => '@connect ' + name).join(' · '))}</dd>`;
            }
            if (meta.excludes.length) {
                html += `<dt>${esc(t.excludeLabel)}</dt><dd dir="ltr">${esc(meta.excludes.join(' · '))}</dd>`;
            }
            html += `<dt>SHA-256</dt><dd class="digest">${esc(row.hash)}</dd></dl>
                <details><summary>${esc(t.code)}</summary><pre tabindex="0" dir="ltr">${esc(source)}</pre></details>`;
            if (!blocked && !same) { html += `<p class="warning">${esc(t.trust)}</p>`; }
            html += `<div class="actions">
                <button type="button" class="btn" data-gmc-cancel>${esc(t.cancel)}</button>
                ${blocked ? '' : `<button type="button" class="btn primary" data-gmc-install ${busy || cannot ? 'disabled' : ''}>${esc(busy ? t.installing : label)}</button>`}
            </div></section>`;
            return html;
        }

        function render() {
            if (disposed) { return; }
            const top = root.scrollTop;
            main.innerHTML = `<div class="page">${pending ? renderReview() : renderList()}</div>`;
            root.scrollTop = pending ? 0 : top;
        }

        async function loadRows() {
            try {
                const list = await Store.list();
                if (disposed) { return; }
                const seen = new Set();
                rows = list.filter(row => row && typeof row.owner === 'string' && row.site === site.scope)
                    .sort((a, b) => String(a.owner).localeCompare(String(b.owner)) || String(a.id).localeCompare(String(b.id)))
                    .filter(row => {
                        const libraryKey = String(row.namespace || '') + '\u0000' + String(row.name || '');
                        if (seen.has(libraryKey)) { return false; }
                        seen.add(libraryKey);
                        return true;
                    })
                    .sort((a, b) => String(a.name).localeCompare(String(b.name)));
            } catch {
                if (!disposed) { notice = { text: t.loadFailed, tone: 'error' }; }
            }
            loaded = true;
        }

        async function readURL(link, signal) {
            const response = await fetch(link, {
                signal, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store'
            });
            const address = Meta.url(response.url || link);
            if (!response.ok || !address || !response.body) { throw new Error('network'); }
            const reader = response.body.getReader();
            const chunks = [];
            let size = 0;
            while (true) {
                const { done, value } = await reader.read();
                if (done) { break; }
                size += value.byteLength;
                if (size > MAX_BYTES) {
                    reader.cancel().catch(() => {});
                    throw new Error('size');
                }
                chunks.push(value);
            }
            const bytes = new Uint8Array(size);
            let offset = 0;
            for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
            let text;
            try { text = new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
            catch { throw new Error('invalid'); }
            const parsed = new URL(address);
            let name = parsed.pathname.split('/').pop() || parsed.hostname;
            try { name = decodeURIComponent(name); } catch { /* Keep the URL-encoded name. */ }
            return { text, name, origin: parsed.origin + parsed.pathname };
        }

        async function prepare(text, name, origin, current) {
            let meta;
            try { meta = Meta.parse(text, name); }
            catch {
                if (!disposed && current === generation) {
                    loading = false;
                    notice = { text: t.unreadable, tone: 'error' };
                    render();
                }
                return;
            }
            const hash = await digest(text);
            let existing;
            try {
                const library = await Store.list();
                const same = library.filter(item => item && typeof item.owner === 'string' &&
                    item.site === site.scope && item.namespace === meta.namespace && item.name === meta.name);
                existing = same.sort((a, b) => String(a.owner).localeCompare(String(b.owner)) || String(a.id).localeCompare(String(b.id)))[0];
            } catch { /* Preview can still show the problem on install. */ }
            const owner = existing?.owner || account;
            const id = existing?.id || await identityFor(owner, meta);
            if (disposed || current !== generation) { return; }
            const row = {
                id, owner, site: site.scope, name: meta.name, namespace: meta.namespace,
                version: meta.version, description: meta.description, source: text, hash, enabled: true,
                origin: origin || name, filename: name, grants: [...meta.grants], connect: [...meta.connect], runAt: meta.runAt
            };
            pending = { row, meta: { ...meta }, existing, source: text };
            loading = false;
            notice = null;
            render();
        }

        function startURL() {
            if (busy) { return; }
            const link = Meta.url(url);
            cancelRead();
            const current = generation;
            pending = null;
            notice = null;
            if (!link) {
                loading = false;
                notice = { text: t.badURL, tone: 'error' };
                render();
                return;
            }
            loading = true;
            render();
            const controller = reading = new AbortController();
            const timer = setTimeout(() => controller.abort(), 30000);
            void (async () => {
                try {
                    const input = await readURL(link, controller.signal);
                    if (disposed || current !== generation) { return; }
                    loading = false;
                    await prepare(input.text, input.name, input.origin, current);
                } catch (error) {
                    if (disposed || current !== generation) { return; }
                    loading = false;
                    pending = null;
                    notice = { text: error?.message === 'size' ? t.tooLarge : error?.message === 'invalid' ? t.invalid : t.network, tone: 'error' };
                    render();
                } finally {
                    clearTimeout(timer);
                    if (reading === controller) { reading = null; }
                }
            })();
        }

        function startFile(file) {
            if (busy || !file) { return; }
            cancelRead();
            const current = generation;
            pending = null;
            notice = null;
            if (!/\.js$/i.test(file.name)) {
                loading = false;
                notice = { text: t.invalid, tone: 'error' };
                render();
                return;
            }
            if (file.size > MAX_BYTES) {
                loading = false;
                notice = { text: t.tooLarge, tone: 'error' };
                render();
                return;
            }
            loading = true;
            render();
            void (async () => {
                try {
                    const text = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
                    if (disposed || current !== generation) { return; }
                    loading = false;
                    await prepare(text, file.name, file.name, current);
                } catch {
                    if (disposed || current !== generation) { return; }
                    loading = false;
                    pending = null;
                    notice = { text: t.invalid, tone: 'error' };
                    render();
                }
            })();
        }

        async function installPending(event) {
            if (busy || disposed || !pending || event?.isTrusted !== true) { return; }
            if (pending.meta.unsupported.length || !pending.meta.grants.length) { return; }
            busy = true;
            notice = null;
            render();
            try {
                await Store.put({ ...pending.row, enabled: true });
                dirty = true;
                runtimeFailed.delete(pending.row.id);
                pending = null;
                await loadRows();
                notice = { text: t.pendingReload, tone: 'ok' };
            } catch {
                notice = { text: t.storage, tone: 'error' };
            } finally {
                busy = false;
                if (!disposed) { render(); }
            }
        }

        async function toggleRow(id, event) {
            if (busy || disposed || event?.isTrusted !== true) { return; }
            const row = rows.find(item => item.id === id);
            if (!row) { return; }
            busy = true;
            render();
            try {
                await Store.put({ ...row, enabled: !row.enabled });
                dirty = true;
                runtimeFailed.delete(id);
                await loadRows();
                notice = { text: t.pendingReload, tone: 'ok' };
            } catch {
                notice = { text: t.storage, tone: 'error' };
            } finally {
                busy = false;
                if (!disposed) { render(); }
            }
        }

        async function removeRow(id, event) {
            if (busy || disposed || event?.isTrusted !== true) { return; }
            const row = rows.find(item => item.id === id);
            if (!row || !window.confirm(t.confirmRemove + '\n' + row.name)) { return; }
            busy = true;
            render();
            try {
                await Store.remove(id);
                dirty = true;
                runtimeFailed.delete(id);
                await loadRows();
                notice = { text: t.pendingReload, tone: 'ok' };
            } catch {
                notice = { text: t.storage, tone: 'error' };
            } finally {
                busy = false;
                if (!disposed) { render(); }
            }
        }

        main.addEventListener('input', event => {
            if (event.target?.matches?.('[data-gmc-url]')) { url = event.target.value; }
        });
        main.addEventListener('keydown', event => {
            if (event.target?.matches?.('[data-gmc-url]') && event.key === 'Enter' && !event.isComposing) {
                event.preventDefault();
                url = event.target.value;
                startURL();
            }
        });
        main.addEventListener('change', event => {
            if (event.target?.matches?.('[data-gmc-file]')) {
                const file = event.target.files?.[0];
                event.target.value = '';
                if (file) { startFile(file); }
            }
        });
        main.addEventListener('click', event => {
            const button = event.target?.closest?.('button');
            if (!button || button.disabled || disposed) { return; }
            if (button.matches('[data-gmc-fetch]')) {
                const input = shadow.querySelector('[data-gmc-url]');
                if (input) { url = input.value; }
                startURL();
            } else if (button.matches('[data-gmc-choose]')) {
                shadow.querySelector('[data-gmc-file]')?.click();
            } else if (button.matches('[data-gmc-cancel]')) {
                cancelRead();
                pending = null;
                loading = false;
                notice = null;
                render();
            } else if (button.matches('[data-gmc-install]')) {
                void installPending(event);
            } else if (button.matches('[data-gmc-toggle]')) {
                void toggleRow(button.dataset.id, event);
            } else if (button.matches('[data-gmc-remove]')) {
                void removeRow(button.dataset.id, event);
            } else if (button.matches('[data-gmc-reload]')) {
                window.location.reload();
            }
        });
        context.onBack?.(() => {
            if (!pending) { return false; }
            cancelRead();
            pending = null;
            loading = false;
            notice = null;
            render();
            return true;
        });

        render();
        void (async () => {
            await loadRows();
            if (!disposed) { render(); }
        })();

        return () => {
            disposed = true;
            cancelRead();
            scheduleReload();
            host.remove();
        };
    }

    let registeredApi = null;
    function registerApp() {
        const api = window.GuguTownSettings;
        if (api?.version !== 1 || api === registeredApi) { return; }
        try {
            api.register({ id: APP_ID, name: NAMES, description: DESCRIPTIONS, icon: '🧩', mount });
            registeredApi = api;
        } catch (error) { console.error('[GuguTown GM Compatibility] settings registration failed:', error); }
    }
    window.addEventListener('gugutown:settings-ready', registerApp);
    registerApp();
    void startRuntime();
})();
