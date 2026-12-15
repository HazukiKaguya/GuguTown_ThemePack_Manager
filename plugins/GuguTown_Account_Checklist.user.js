// ==UserScript==
// @name         GuguTown Account Checklist
// @name:zh-CN   咕咕镇账号清单
// @name:zh-TW   咕咕鎮帳號清單
// @name:ja      咕咕镇 アカウント一覧
// @namespace    https://github.com/HazukiKaguya/GuguTown_ThemePack_Manager
// @version      1.0.2
// @description  Local, opt-in key organizer and daily sortie / card checklist for GuguTown.
// @description:zh-CN  本机密钥管理、账号备注与每日出击翻牌清单。
// @description:ja  手動登録したログイン鍵の管理とアカウントごとの出撃・翻牌チェック。
// @match        https://*.momozhen.com/*
// @match        https://*.guguzhen.com/*
// @run-at       document-end
// @noframes
// @grant        none
// @license      MIT
// ==/UserScript==

(() => {
'use strict';

// Tampermonkey controls the allowed sites for a standalone install. GTM checks
// the approved origin and game directory before loading the verified bundle.
const basePath = location.pathname.slice(0, location.pathname.lastIndexOf('/') + 1);
const siteSuffix = basePath === '/' ? '' : ':' + basePath;
const path = '/' + location.pathname.slice(basePath.length);
const keyPage = ['/', '/index.php', '/fyg_llpw.php'].includes(path);
const loginField = () => keyPage && document.querySelector('input#xemi');
const accountButton = 'button.btn.btn-lg[onclick*="fyg_index.php"]';
const currentAccount = () => document.querySelector(accountButton)?.textContent.trim() || '';
const account = currentAccount();
if (window.top !== window || location.hash === '#gtp-safe' ||
    location.protocol !== 'https:' ||
    (!keyPage && (!account || !/^\/fyg_[\w-]+\.php$/.test(path) ||
        /^\/fyg_(login|byebye|reg|register|logout)\.php$/.test(path))) ||
    (keyPage && !loginField() && path !== '/fyg_llpw.php')) { return; }
const singleton = Symbol.for('gugutown.checklist.loaded');
if (window[singleton]) { return; }
window[singleton] = true;
const appId = 'gugutown.checklist';
const pendingId = 'gtac-pending-id' + siteSuffix;
const refreshViews = new Set();
function notify() { for (const refresh of refreshViews) { refresh(); } }

const labels = {
    title: ['账号清单', '帳號清單', 'アカウント一覧', 'Accounts'],
    setup: ['选择密钥保存方式', '選擇密鑰儲存方式', '鍵の保存方法を選択', 'Choose key protection'],
    security: ['保存与日期设置', '儲存與日期設定', '鍵の保存と日付', 'Protection and date'],
    method: ['保护方式', '保護方式', '保存方法', 'Protection'],
    phrase: ['口令加密', '密碼加密', 'パスフレーズで暗号化', 'Passphrase'],
    device: ['本机密钥加密', '本機金鑰加密', 'ブラウザ内の鍵で暗号化', 'Browser key'],
    phraseHelp: ['换页后需要重新解锁。口令遗失无法恢复密钥。', '換頁後需重新解鎖。遺失密碼無法復原密鑰。', 'ページ移動後は再解除が必要です。パスフレーズを忘れると鍵を復元できません。', 'Unlock again after navigation. A lost passphrase cannot be recovered.'],
    deviceHelp: ['无需解锁。能使用此浏览器或在此站点运行脚本的人也可能使用密钥。', '不需解鎖。能使用此瀏覽器或在本站執行腳本的人也可能使用密鑰。', '解除操作は不要です。このブラウザの利用者や同じサイトで動くスクリプトも鍵を使用できる場合があります。', 'No unlock step. Anyone using this profile or running code on this site could use the keys.'],
    privacy: ['仅密钥加密。账号、备注、进度留在本站的浏览器存储中。', '僅密鑰加密。帳號、備註、進度保留於本站的瀏覽器儲存空間。', '暗号化するのは鍵だけです。ID・メモ・進捗もこのサイトのブラウザ内に保存します。', 'Only keys are encrypted. Account IDs, notes and progress also stay in this site’s browser storage.'],
    unlock: ['解锁', '解鎖', '解除する', 'Unlock'],
    lock: ['锁定', '鎖定', 'ロック', 'Lock'],
    locked: ['请输入清单口令后重试。', '請輸入清單密碼後重試。', '一覧のパスフレーズを入力して再試行してください。', 'Enter your checklist passphrase and try again.'],
    current: ['清单解锁口令（必填）', '清單解鎖密碼（必填）', '一覧の解除用パスフレーズ（必須）', 'Checklist passphrase (required)'],
    unlockHelp: ['请输入设置「口令加密」时创建的口令。游戏登录密钥不能用于解锁清单。', '請輸入設定「密碼加密」時建立的密碼。遊戲登入密鑰無法解鎖清單。', '保存方法の設定で作成したパスフレーズを使います。ゲームのログイン鍵とは別です。', 'Use the passphrase you created for this checklist. Your game login key cannot unlock it.'],
    pass: ['新口令（至少8位）', '新密碼（至少8碼）', '新しいパスフレーズ（8文字以上）', 'New passphrase (8+ characters)'],
    repeat: ['重复口令', '再次輸入密碼', 'もう一度入力', 'Repeat passphrase'],
    unchanged: ['留空则不修改口令', '留空則不變更密碼', '変更しない場合は空欄', 'Leave blank to keep the current passphrase'],
    zone: ['每日零点重置', '每日零點重設', '毎日0時にリセット', 'Reset at midnight'],
    local: ['设备时区', '裝置時區', '端末の時刻', 'Device time'],
    account: ['游戏账号 ID', '遊戲帳號 ID', 'ゲーム内のアカウントID', 'In-game account ID'],
    note: ['备注（选填）', '備註（選填）', 'メモ（任意）', 'Note (optional)'],
    key: ['登录密钥', '登入密鑰', 'ログイン鍵', 'Login key'],
    optional: ['留空则保留原密钥', '留空則保留原密鑰', '空欄なら現在の鍵を維持', 'Leave blank to keep the key'],
    save: ['保存', '儲存', '保存', 'Save'],
    saved: ['已保存', '已儲存', '保存しました', 'Saved'],
    add: ['添加', '新增', '追加', 'Add'],
    edit: ['编辑', '編輯', '編集', 'Edit'],
    remove: ['删除', '刪除', '削除', 'Delete'],
    confirm: ['删除此账号的本机密钥和进度？', '刪除此帳號的本機密鑰與進度？', 'この端末の鍵・メモ・進捗を削除しますか？', 'Delete this saved key, note and progress?'],
    use: ['填入', '填入', '入力', 'Fill'],
    importKey: ['从游戏登录框填入', '從遊戲登入框填入', 'ゲームのログイン欄から取り込む', 'Use key from game login'],
    emptyLogin: ['游戏登录框为空。请直接在「登录密钥」中粘贴。', '遊戲登入框是空的。請直接貼到「登入密鑰」欄。', 'ゲームのログイン欄が空です。ログイン鍵を直接貼り付けてください。', 'The game login field is empty. Paste your login key here.'],
    pasteKey: ['在这里粘贴登录密钥', '在這裡貼上登入密鑰', 'ここにログイン鍵を貼り付け', 'Paste the game login key here'],
    back: ['返回', '返回', '戻る', 'Back'],
    cancel: ['取消', '取消', 'キャンセル', 'Cancel'],
    all: ['全部', '全部', 'すべて', 'All'],
    left: ['未完成', '未完成', '未完了', 'Pending'],
    completed: ['已完成', '已完成', '完了', 'Done'],
    sorties: ['出击', '出擊', '出撃', 'Sorties'],
    cards: ['翻牌', '翻牌', '翻牌', 'Cards'],
    flipped: ['已翻牌', '已翻牌', '翻牌済み', 'Flipped'],
    unflipped: ['未翻牌', '未翻牌', '翻牌未完了', 'Not flipped'],
    unknown: ['未确认', '未確認', '未確認', 'Unknown'],
    today: ['今日进度', '今日進度', '今日の進捗', 'Today'],
    never: ['今日未记录', '今日未記錄', '本日未確認', 'Not seen today'],
    search: ['搜索账号或备注', '搜尋帳號或備註', 'ID・メモを検索', 'Find ID or note'],
    empty: ['暂无账号，请点「添加」', '尚無帳號，請點「新增」', '「追加」からアカウントを登録できます', 'Use Add to save an account.'],
    none: ['没有匹配的账号', '沒有符合的帳號', '該当するアカウントはありません', 'No matching accounts'],
    tip: ['出击满20次且已翻牌才算完成。点击账号可修正进度。', '出擊滿20次且已翻牌才算完成。點選帳號可修正進度。', '出撃20回と翻牌の両方で完了です。IDをタップすると進捗を修正できます。', 'Complete after 20 sorties and a card flip. Tap an ID to correct progress.'],
    loginTip: ['「填入」后，请自行点击游戏的密钥登录按钮。', '「填入」後，請自行點選遊戲的密鑰登入按鈕。', '鍵を入力した後はゲームのログインボタンを押してください。', 'After filling, press the game’s login button yourself.'],
    link: ['将此备注关联到当前账号？', '將此備註關聯至目前帳號？', 'このメモを現在のアカウントに紐付けますか？', 'Link this note to the current account?'],
    identify: ['填写游戏左上角的账号 ID，备注可留空。也可以只填备注，首次使用后确认关联。', '填寫遊戲左上角的帳號 ID，備註可留空。也可以只填備註，首次使用後確認關聯。', 'ゲーム左上のIDがあればメモは不要です。メモだけで登録し、初回使用後にIDを紐付けることもできます。', 'Use the account ID at the top left. You can also enter just a note and link the ID after first use.'],
    missing: ['请填写账号或备注，并提供密钥。', '請填寫帳號或備註並提供密鑰。', 'IDかメモとログイン鍵を入力してください。', 'Enter an ID or note and a login key.'],
    duplicate: ['账号已存在，请编辑原记录。', '帳號已存在，請編輯原記錄。', '登録済みのIDです。既存の項目を編集してください。', 'ID already saved. Edit the existing entry.'],
    conflict: ['其他页面已更新，请返回重试。', '其他頁面已更新，請返回重試。', '別の画面で更新されました。一覧から開き直してください。', 'Changed in another tab. Reopen this entry.'],
    weak: ['口令至少需要8个字符。', '密碼至少需要8個字元。', '8文字以上で入力してください。', 'Use at least 8 characters.'],
    mismatch: ['两次口令不一致。', '兩次密碼不一致。', '入力したパスフレーズが一致しません。', 'Passphrases do not match.'],
    wrong: ['口令不正确或数据已损坏。', '密碼不正確或資料已損壞。', 'パスフレーズまたは保存データを確認してください。', 'Incorrect passphrase or damaged data.'],
    storage: ['无法访问本机数据，请检查浏览器存储。', '無法存取本機資料，請檢查瀏覽器儲存空間。', 'ブラウザの保存領域を確認してください。', 'Check browser storage availability.'],
    noField: ['请在密钥登录页填入。', '請在密鑰登入頁填入。', '鍵ログイン画面で入力してください。', 'Open the key login page to fill a key.']
};
const names = Object.fromEntries(['sc', 'tc', 'ja', 'en'].map((key, i) => [key, labels.title[i]]));
function language() {
    const code = navigator.language || '';
    return /^ja/i.test(code) ? 'ja' : /^zh-(TW|HK|Hant)/i.test(code) ? 'tc' : /^zh/i.test(code) ? 'sc' : 'en';
}
function strings(code) {
    const i = ['sc', 'tc', 'ja', 'en'].indexOf(code);
    return Object.fromEntries(Object.entries(labels).map(([key, row]) => [key, row[i < 0 ? 0 : i]]));
}

// No secrets in localStorage. The roster can be read while the vault is locked.
const DB = 'gt-account-checklist-v1' + siteSuffix;
const changes = typeof BroadcastChannel === 'function' ? new BroadcastChannel(DB) : null;
let session = null;
function openDB() {
    return new Promise((resolve, reject) => {
        const req = indexedDB.open(DB, 1);
        req.onupgradeneeded = () => req.result.createObjectStore('data');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => resolve(req.result);
        req.onblocked = () => {
            req.onsuccess = () => req.result.close();
            reject(new Error('storage'));
        };
    });
}
async function transact(write, work) {
    const db = await openDB();
    try {
        return await new Promise((resolve, reject) => {
            const tx = db.transaction('data', write ? 'readwrite' : 'readonly');
            const store = tx.objectStore('data');
            let failure, value;
            tx.oncomplete = () => resolve(value);
            tx.onabort = () => reject(failure || tx.error || new Error('storage'));
            function get(id, callback) {
                const req = store.get(id);
                req.onsuccess = () => {
                    try { callback(req.result); }
                    catch (err) { failure = err; tx.abort(); }
                };
            }
            get('vault', v => {
                value = work(v, store, get);
            });
        });
    } finally { db.close(); }
}
const vaultInfo = () => transact(false, v => v);
async function writeVault(before, next, drop = []) {
    next.revision = crypto.randomUUID();
    await transact(true, (v, store) => {
        if (v?.revision !== before?.revision) { throw new Error('conflict'); }
        if (next.items.some((r, i) => r.account && next.items.some((a, j) => j !== i && a.account === r.account))) {
            throw new Error('duplicate');
        }
        store.put(next, 'vault');
        for (const id of drop) { store.delete(id); }
    });
    changes?.postMessage('roster');
}

const encode = value => new TextEncoder().encode(value);
const random = n => crypto.getRandomValues(new Uint8Array(n));
const AES = { name: 'AES-GCM', length: 256 };
const usages = ['encrypt', 'decrypt'];
async function derive(passphrase, salt) {
    const base = await crypto.subtle.importKey('raw', encode(passphrase), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({
        name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 600000
    }, base, AES, false, usages);
}
async function encrypt(key, id, value) {
    const iv = random(12);
    const data = await crypto.subtle.encrypt({ name: AES.name, iv, additionalData: encode(id) }, key, encode(value));
    return { iv, data };
}
async function decrypt(key, id, envelope) {
    const data = await crypto.subtle.decrypt({ name: AES.name, iv: envelope.iv, additionalData: encode(id) }, key, envelope.data);
    return new TextDecoder().decode(data);
}
let lockTimer;
function lock() {
    clearTimeout(lockTimer);
    session = null;
}
function remember(v, key) {
    lock();
    if (v.mode === 'phrase') {
        session = { token: v.token, key };
        lockTimer = setTimeout(() => { lock(); notify(); }, 5 * 60000);
    }
}
async function access(v, passphrase) {
    if (v.mode === 'device') { return v.key; }
    if (session?.token === v.token) { return session.key; }
    if (!passphrase) { throw new Error('locked'); }
    const key = await derive(passphrase, v.salt);
    try {
        if (await decrypt(key, v.token, v.check) !== 'ok') { throw new Error(); }
    } catch { throw new Error('wrong'); }
    remember(v, key);
    return key;
}
// Build a complete replacement in memory. A wrong passphrase or a failed write leaves the previous vault intact.
async function protect(v, mode, oldPass, nextPass, zone) {
    const previous = v && await access(v, oldPass);
    if (mode === 'phrase' && nextPass.length < 8) { throw new Error('weak'); }
    const next = { token: crypto.randomUUID(), mode, zone, items: [] };
    if (mode === 'phrase') { next.salt = random(16); }
    const key = mode === 'device' ? await crypto.subtle.generateKey(AES, false, usages) : await derive(nextPass, next.salt);
    if (mode === 'device') { next.key = key; }
    else { next.check = await encrypt(key, next.token, 'ok'); }
    for (const row of v?.items || []) {
        const sealed = await encrypt(key, row.id, await decrypt(previous, row.id, row.sealed));
        next.items.push({ ...row, sealed });
    }
    await writeVault(v, next);
    remember(next, key);
}

function day(zone, now = Date.now()) {
    if (zone === 'local') {
        const d = new Date(now);
        return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-');
    }
    return new Date(now + 8 * 3600000).toISOString().slice(0, 10);
}
function today(data, date) {
    return data?.day === date ? data : { day: date, sorties: null, flipped: null, seen: null };
}
const done = p => p.sorties === 20 && p.flipped === true;
function roster() {
    return transact(false, (vault, store, get) => {
        const date = day(vault?.zone);
        const rows = (vault?.items || []).map(item => {
            const row = { ...item };
            get(row.id, data => { row.daily = today(data, date); });
            return row;
        });
        return { vault, date, rows };
    });
}
async function record(account, observation, date, manualId) {
    const result = await transact(true, (vault, store, get) => {
        const entry = vault?.items.find(row => manualId ? row.id === manualId : account && row.account === account);
        const state = { changed: false };
        if (!entry || date !== day(vault.zone)) { return state; }
        get(entry.id, old => {
            const data = today(old, date);
            const before = JSON.stringify(data);
            if (manualId || observation.sorties != null) { data.sorties = observation.sorties; }
            if (manualId || observation.flipped != null) { data.flipped = observation.flipped; }
            if (manualId || !data.seen || JSON.stringify(data) !== before) {
                data.seen = Date.now();
                store.put(data, entry.id);
                state.changed = true;
            }
        });
        return state;
    });
    if (result.changed) { changes?.postMessage('daily'); }
}

// A missing or partially rendered panel must not reset a previously observed result.
function readGameProgress(doc, path) {
    const result = { sorties: null, flipped: null };
    const page = (path || doc.location?.pathname || '').split(/[?#]/, 1)[0].split('/').pop();
    const visible = node => !node.closest('[hidden], .hidden, .hide, [aria-hidden="true"]') &&
        (!doc.defaultView || node.checkVisibility?.({ visibilityProperty: true }) !== false);
    const read = node => (node.innerText || node.textContent || '').normalize('NFKC').replace(/\s+/g, '');

    if (page === 'fyg_pk.php') {
        // The pair is dog tags / sorties, not progress / daily maximum.
        for (const cell of doc.querySelectorAll('#pklist .row.panel-body > div, #pklist .fyg_lh60')) {
            if (!visible(cell)) { continue; }
            const label = read(cell);
            const pair = /出[击擊]次[数數]/.test(label)
                ? label.match(/(?:^|[^\d])\d{1,2}\/(\d{1,2})(?!\d)/)
                : label.match(/^\d{1,2}\/(\d{1,2})$/);
            if (pair && Number(pair[1]) <= 20) {
                result.sorties = Number(pair[1]);
                return result;
            }
        }
        for (const message of doc.querySelectorAll('#pklist, #pk_text')) {
            if (visible(message) && /今日已(?:主[动動])?出[击擊]20次,?(?:[达達]到)?上限/.test(read(message))) {
                result.sorties = 20;
                break;
            }
        }
    } else if (page === 'fyg_index.php') {
        const cards = Array.from(doc.querySelectorAll('#gifsall .btn, #gifsall button.fyg_lh60')).filter(visible);
        if (cards.length !== 12) { return result; }
        // A tier label survives dark themes that recolor the buttons.
        const tiers = { 幸运: 'info', 幸運: 'info', 稀有: 'success', 史诗: 'warning',
            史詩: 'warning', 传说: 'danger', 傳說: 'danger' };
        const counts = new Map();
        for (const card of cards) {
            const label = read(card);
            if (/未(?:翻|打)[开開]/.test(label)) { continue; }
            const tier = label.match(/幸运|幸運|稀有|史诗|史詩|传说|傳說/)?.[0];
            let color = tiers[tier] || card.className.match(/(?:^|\s)(?:btn|bg)-(danger|warning|success|info|primary|special)(?:\s|$)/)?.[1];
            if (!color) {
                const paint = card.style.backgroundColor;
                const rgb = paint.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/);
                if (rgb && Number(rgb[4] ?? 1) > 0) {
                    const channels = rgb.slice(1, 4).map(Number);
                    if (Math.max(...channels) - Math.min(...channels) > 30) { color = channels.join(','); }
                } else if (/^(red|green|blue|yellow|orange|purple|cyan|teal)$/.test(paint)) { color = paint; }
            }
            if (!color) { continue; }
            counts.set(color, (counts.get(color) || 0) + 1);
        }
        result.flipped = [...counts.values()].some(count => count >= 3);
    }
    return result;
}

// Bind by the account name visible on a real game page. An alias alone is never guessed.
function pendingLink(id) {
    try {
        if (id) { sessionStorage.setItem(pendingId, JSON.stringify({ id, time: Date.now() })); }
        else { sessionStorage.removeItem(pendingId); }
    } catch { /* The ID can still be assigned manually. */ }
}
async function offerBinding(v) {
    let pending;
    try { pending = JSON.parse(sessionStorage.getItem(pendingId)); } catch { return; }
    if (!pending) { return false; }
    pendingLink(null);
    const item = v?.items.find(row => row.id === pending.id);
    if (!item || item.account || Date.now() - pending.time > 10 * 60000 ||
        v.items.some(row => row.account === account) || !window.confirm(
            strings(language()).link + '\n' + item.note + ' → ' + account)) { return; }
    await writeVault(v, { ...v, items: v.items.map(r => r === item ? { ...r, account } : r) });
    return true;
}

let zone, lastDay, midnight, frame;
const board = path === '/fyg_pk.php' ? '#pklist, #pk_text' : path === '/fyg_index.php' ? '#gifsall' : '';
let prior, observer, tracking = false;
function schedule() {
    clearTimeout(midnight);
    const now = Date.now(), next = new Date(now);
    next.setHours(24, 0, 0, 0);
    const wait = zone === 'local' ? next.getTime() - now : 86400000 - (now + 8 * 3600000) % 86400000;
    midnight = setTimeout(refreshDay, wait + 40);
}
function refreshDay() {
    const date = day(zone);
    if (date !== lastDay) {
        lastDay = date;
        // Retain the previous DOM signature so yesterday's board cannot repopulate today's data.
        notify();
    }
    schedule();
}
async function sample() {
    if (!tracking || !board || account !== currentAccount() || document.hidden) { return; }
    const date = day(zone);
    if (lastDay !== date) { refreshDay(); }
    const data = readGameProgress(document, path);
    if (data.sorties == null && data.flipped == null) { return; }
    const signature = JSON.stringify(data);
    if (prior === signature) { return; }
    prior = signature;
    await record(account, data, date);
    notify();
}
function queueSample() {
    if (frame) { return; }
    frame = requestAnimationFrame(() => {
        frame = null;
        sample().catch(() => { prior = null; });
    });
}
async function watch(initial = false) {
    const v = await vaultInfo();
    zone = v?.zone;
    refreshDay();
    if (keyPage || !account || !v || currentAccount() !== account) { return; }
    const linked = initial && await offerBinding(v);
    tracking = linked || v.items.some(row => row.account === account);
    if (!tracking) { observer?.disconnect(); observer = null; prior = null; return; }
    await record(account, {}, day(zone));
    if (!board) { return; }
    if (!observer) {
        observer = new MutationObserver(mutations => {
            for (const change of mutations) {
                const el = change.target.nodeType === 1 ? change.target : change.target.parentElement;
                if (el?.closest(board) || Array.from(change.addedNodes).some(n =>
                    n.nodeType === 1 && (n.matches(board) || n.querySelector(board)))) {
                    queueSample();
                    break;
                }
            }
        });
        observer.observe(document.body, { childList: true, subtree: true, characterData: true,
            attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
    }
    queueSample();
}
function changedRoster() {
    watch().catch(() => {});
    notify();
}
changes?.addEventListener('message', event => {
    if (event.data === 'roster') { lock(); changedRoster(); }
    else { notify(); }
});
window.addEventListener('pagehide', () => { lock(); clearTimeout(midnight); });
window.addEventListener('pageshow', event => {
    refreshDay();
    if (event.persisted) { changedRoster(); }
});
document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { refreshDay(); queueSample(); notify(); }
});
watch(true).catch(() => {});

const styleSheet = ":host { display: block; min-width: 0; color-scheme: dark; }\n.ac {\n    --card: #21232c; --soft: #b0b9c9; --blue: #a6ceff; --red: #ff9caa; --mint: #77e5c3;\n    display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; color: #f6f7fb;\n    font: 15px/1.45 -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"Yu Gothic UI\", \"Microsoft YaHei\", sans-serif;\n    font-variant-numeric: tabular-nums; overflow-wrap: anywhere; text-align: left;\n    -webkit-text-size-adjust: 100%; -webkit-tap-highlight-color: transparent;\n}\n.ac *, .ac *::before, .ac *::after { box-sizing: border-box; min-width: 0; }\n.ac [hidden], .ac :is(.notice,.error,.tip,.info small):empty { display: none; }\n.ac :is(h3,p) { margin: 0; }\n.ac :is(button,input) {\n    margin: 0; padding: 9px 12px; border: 0; border-radius: 12px; min-height: 44px;\n    color: inherit; font: inherit; background: #323643; touch-action: manipulation;\n}\n.ac button { cursor: pointer; font-size: 14px; font-weight: 600; white-space: normal; }\n.ac input { width: 100%; font-size: 16px; background: #131620; border: 1px solid #404554; }\n.ac input::placeholder { color: #9ca7bb; }\n.ac button.primary { color: white; background: #216bd6; }\n.ac button.danger { background: #492a35; color: #ffb7bf; }\n.ac button:disabled { opacity: .48; cursor: default; }\n.ac :focus-visible { outline: 3px solid #86c1ff; outline-offset: -3px; }\n@media (hover: hover) { .ac button:enabled:hover { filter: brightness(1.18); } }\n.ac button:enabled:active { opacity: .72; }\n.ac .hero {\n    position: relative; padding: 14px 66px 14px 16px; border-radius: 18px;\n    background: linear-gradient(115deg, #243a60, #1d3049 68%, #18414b);\n    box-shadow: inset 0 1px 0 #ffffff12;\n}\n.ac .hero :is(small,.day,span) { color: #cbdef6; font-size: 13px; font-weight: 500; }\n.ac .hero .day { display: block; margin-bottom: 4px; }\n.ac .hero .count { display: inline-block; font-size: 28px; line-height: 1.2; font-weight: 700; color: white; margin-right: 8px; }\n.ac .gear { position: absolute; top: 10px; right: 10px; min-width: 44px; padding: 6px; border-radius: 50%; background: #ffffff14; font-size: 20px; }\n.ac :is(.bar,.tabs,.actions,.split,.head,.account) { display: flex; gap: 8px; align-items: center; }\n.ac .bar input { flex: 1; background: var(--card); }\n.ac .bar button { max-width: 45%; }\n.ac .tabs { background: #1c1e27; padding: 4px; gap: 3px; border-radius: 15px; }\n.ac .tabs button { flex: 1; padding: 6px 4px; background: transparent; color: var(--soft); font-size: 13px; }\n.ac .tabs button[aria-pressed=true] { background: #354665; color: #dceaff; box-shadow: 0 1px 4px #0003; }\n.ac .list { border-radius: 18px; background: var(--card); overflow: hidden; }\n.ac .account { padding-right: 12px; }\n.ac .account + .account { border-top: 1px solid #363944; }\n.ac .info { text-align: left; background: transparent; padding: 12px 0 12px 14px; flex: 1; font-weight: 400; }\n.ac .info strong { display: block; font-size: 16px; font-weight: 650; }\n.ac .pending .info strong { color: var(--red); }\n.ac .done .info strong { color: var(--mint); }\n.ac .info small { display: block; margin-top: 2px; color: var(--soft); font-size: 13px; }\n.ac .stats { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 7px; }\n.ac .stats span { border-radius: 7px; padding: 3px 7px; font-size: 12px; font-weight: 550; background: #343744; color: #cbd4e4; }\n.ac .stats .todo { background: #4a2a35; color: #ffb8c1; }\n.ac .stats .ok { background: #193d38; color: #92ebce; }\n.ac :is(.edit,.fill) { min-width: 44px; max-width: 32%; color: var(--blue); padding: 8px 10px; }\n.ac .fill { background: #25436c; color: #cbe5ff; }\n.ac .form { display: grid; gap: 14px; padding: 14px; background: var(--card); border-radius: 18px; }\n.ac .head h3 { font-size: 17px; }\n.ac .back { min-width: 44px; padding: 6px 10px; color: var(--blue); }\n.ac label { display: grid; gap: 6px; font-size: 13px; color: #c2cad9; }\n.ac .newPass { display: grid; gap: 14px; }\n.ac[aria-busy=true] button { cursor: progress; }\n.ac label input { color: #f6f7fb; }\n.ac .keyField, .ac .gate { display: grid; gap: 6px; }\n.ac .gate { padding: 12px; background: #24334b; border-radius: 14px; }\n.ac .gate label { color: #d6e8ff; font-weight: 600; }\n.ac .gate .tip { color: #c4d5ea; }\n.ac .gate input[aria-invalid=\"true\"] { border-color: var(--red); }\n.ac .import { color: var(--blue); background: #28364b; }\n.ac :is(.actions,.split) { flex-wrap: wrap; align-items: stretch; }\n.ac :is(.actions,.split) > * { flex: 1 1 96px; }\n.ac :is(.tip,.muted,.compact,.empty,.notice,.error) { color: var(--soft); font-size: 13px; line-height: 1.55; }\n.ac .empty { padding: 22px 12px; text-align: center; }\n.ac :is(.notice,.error) { padding: 10px 12px; background: #20314e; color: #d2e4ff; border-radius: 12px; }\n.ac .error { background: #462a36; color: #ffbbc5; }\n/* Shared settings rows and single-choice pages. Keep the native game UI untouched. */\n.ac[hidden] { display: none !important; }\n:is(.ac,.gtp-settings) button.gtp-choice {\n    display: flex; align-items: center; gap: 10px; min-height: 52px; width: 100%;\n    text-align: start; border-radius: 0; padding: 10px 15px; cursor: pointer;\n    overflow-wrap: anywhere; touch-action: manipulation; font-weight: 500;\n}\n.ac button.gtp-choice {\n    background: #151922; border-radius: 13px; font-size: 15px; padding-inline: 12px;\n}\n.gtp-choice .gtp-choiceLabel { flex: 1; min-width: 0; }\n.gtp-choice .gtp-choiceValue {\n    min-width: 0; max-width: 54%; color: #97c5ff; font-weight: 500;\n    text-align: end; overflow-wrap: anywhere;\n}\nbutton.gtp-choice::before {\n    content: \"\"; order: 1; width: 8px; height: 8px; flex: none;\n    border: solid #8c98af; border-width: 2px 2px 0 0;\n    margin: 0 3px 0 0; transform: rotate(45deg);\n}\n.gtp-choice:disabled { opacity: .6; }\n.gtp-choicePage {\n    color: #f6f7fb; font: 15px/1.45 -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"Yu Gothic UI\", \"Microsoft YaHei\", sans-serif;\n    min-width: 0; overflow-wrap: anywhere; text-align: start;\n}\n.gtp-choicePage * { box-sizing: border-box; min-width: 0; }\n.gtp-choicePage .gtp-choiceHeader {\n    display: flex; align-items: center; justify-content: space-between; gap: 12px;\n    position: sticky; top: var(--choice-sticky, -1px); z-index: 1;\n    background: #12141c; padding: 0 4px 6px 9px; margin-bottom: 3px;\n    box-shadow: 0 -22px #12141c;\n}\n.gtp-choicePage .gtp-choiceHeader h3 {\n    margin: 0; font: inherit; font-size: 16px !important; font-weight: 650; color: inherit;\n}\n.gtp-choicePage button.gtp-choiceBack, .gtp-choicePage button.gtp-option {\n    display: flex; align-items: center; color: inherit; border: 0; cursor: pointer;\n    touch-action: manipulation; background: transparent; text-align: start; font: inherit;\n    white-space: normal; overflow-wrap: anywhere; min-height: 44px; padding: 0 6px;\n}\n.gtp-choicePage button.gtp-choiceBack { color: #96c4ff !important; flex: none; min-width: 44px; }\n.gtp-choicePage .gtp-options { border-radius: 18px; background: #21232c; overflow: hidden; }\n.gtp-choicePage button.gtp-option {\n    position: relative; width: 100%; justify-content: space-between; gap: 14px;\n    min-height: 52px; padding: 12px 17px; font-size: 15px !important;\n    scroll-margin-block: calc(67px + var(--choice-sticky, 0px)) 8px; font-variant-numeric: tabular-nums;\n}\n.gtp-choicePage .gtp-option span { min-width: 0; flex: 1; }\n.gtp-choicePage .gtp-option + .gtp-option::before {\n    content: \"\"; position: absolute; inset: 0 0 auto 17px; height: 1px; background: #393d47;\n}\n.gtp-choicePage .gtp-option small {\n    display: block; color: #b6c1d2; font-size: 13px; font-weight: 400; line-height: 1.5; margin-top: 4px;\n}\n.gtp-choicePage .gtp-option[aria-checked=true] {\n    background: #283854 !important; color: #a1ceff !important; font-weight: 600;\n}\n.gtp-choicePage .gtp-option[aria-checked=true]::after {\n    content: \"\"; width: 9px; height: 16px; margin-right: 4px; flex: none; transform: translateY(-2px) rotate(45deg);\n    border: solid #78baff; border-width: 0 2px 2px 0;\n}\n.gtp-choicePage button:focus-visible { outline: 3px solid #77b5ff; outline-offset: -3px; }\n@media (hover: hover) { .gtp-choicePage .gtp-option:hover { background-color: #303e53 !important; } }\n.gtp-choicePage .gtp-option:active, .ac button.gtp-choice:active { background-color: #34476a !important; }\n@media (prefers-reduced-motion: no-preference) {\n    .gtp-choicePage { animation: gtp-choice-enter .16s ease-out; }\n    @keyframes gtp-choice-enter { from { opacity: .5; transform: translateX(12px); } }\n}";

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

function mount(root, context) {
    const t = strings(context.language);
    const host = document.createElement('div');
    host.dataset.acHost = '';
    root.appendChild(host);
    const shadow = host.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = styleSheet;
    const main = document.createElement('main');
    main.className = 'ac';
    shadow.append(style, main);
    const choices = createSettingChoices(main, root, t.cancel);
    context.onBack?.(choices.back);
    const $ = selector => main.querySelector(selector);
    const input = name => $('[name="' + name + '"]');
    const value = name => input(name)?.value || '';
    const take = name => {
        const field = input(name);
        if (!field) { return ''; }
        const result = field.value;
        field.value = '';
        return result;
    };
    let view = 'list', tab = 'all', search = '', sequence = 0, busy = false, disposed = false;
    const needsPass = v => v?.mode === 'phrase' && session?.token !== v.token;
    const field = (name, label, type = 'text', hint = '') =>
        `<label><span>${label}</span><input name="${name}" type="${type}" autocomplete="${type === 'password' ? 'new-password' : 'off'}" spellcheck="false" placeholder="${hint}"></label>`;
    const button = (act, label, cls = '') => `<button type="button" class="${cls}" data-act="${act}">${label}</button>`;
    const choice = name => `<button type="button" name="${name}"></button>`;
    const opt = (value, label, hint) => ({ value, label, hint });
    // A form can outlive the five-minute unlock. Reveal the prompt in place
    // without replacing any of the fields the user has already filled out.
    let formToken;
    function unlock(v) {
        formToken = v?.mode === 'phrase' ? v.token : null;
        return formToken ? '<div class="gate" hidden></div>' : '';
    }
    function syncUnlock() {
        const gate = $('.gate');
        if (!gate) { return; }
        const locked = session?.token !== formToken;
        if (locked && !input('unlock')) {
            gate.innerHTML = field('unlock', t.current, 'password') + `<small class="tip">${t.unlockHelp}</small>`;
            input('unlock').required = true;
        } else if (!locked) { gate.replaceChildren(); }
        gate.hidden = !locked;
    }
    const action = (act, fn) => {
        const el = $('[data-act="' + act + '"]');
        if (el) { el.onclick = event => run(event, fn); }
    };
    function failure(err) {
        const box = $('.error');
        if (!box || disposed) { return; }
        const key = err?.message;
        syncUnlock();
        box.textContent = Object.hasOwn(t, key) ? t[key] : t.storage;
        if (key === 'locked' || key === 'wrong') {
            const prompt = input('unlock');
            prompt?.setAttribute('aria-invalid', 'true');
            prompt?.focus({ preventScroll: true });
        }
        box.scrollIntoView({ block: 'nearest' });
    }
    async function run(event, fn) {
        if (!event.isTrusted || busy || disposed) { return; }
        busy = true;
        main.setAttribute('aria-busy', 'true');
        try { await fn(); }
        catch (err) { failure(err); }
        finally { busy = false; main.removeAttribute('aria-busy'); }
    }
    function form(title, content, canBack = true) {
        view = 'form';
        sequence++;
        main.innerHTML = `<section class="form">
            <div class="head">${canBack ? button('back', '‹ ' + t.back, 'back') : ''}<h3>${title}</h3></div>
            ${content}<div class="error" role="alert"></div></section>`;
        root.scrollTop = 0;
        syncUnlock();
        action('back', list);
    }
    function configure(v) {
        form(v ? t.security : t.setup, `
            ${choice('mode')}
            <p class="notice"></p>
            ${unlock(v)}
            <div class="newPass">${field('pass', t.pass, 'password', v?.mode === 'phrase' ? t.unchanged : '')}
                ${field('repeat', t.repeat, 'password')}</div>
            ${choice('zone')}
            <p class="tip">${t.privacy}</p>
            ${button('protect', t.save, 'primary')}`, !!v);
        choices.bind(input('mode'), t.method, [
            opt('phrase', t.phrase, t.phraseHelp), opt('device', t.device, t.deviceHelp)
        ], v?.mode || 'phrase');
        choices.bind(input('zone'), t.zone, [
            opt('utc8', 'UTC+8'), opt('local', t.local, Intl.DateTimeFormat().resolvedOptions().timeZone)
        ], v?.zone || 'utc8');
        function update() {
            const device = value('mode') === 'device';
            $('.newPass').hidden = device;
            if (device) { take('pass'); take('repeat'); }
            $('.notice').textContent = device ? t.deviceHelp : t.phraseHelp;
        }
        input('mode').onchange = update;
        update();
        action('protect', async () => {
            const pass = value('pass'), repeat = value('repeat'), old = take('unlock');
            const mode = value('mode'), zone = value('zone');
            if (pass !== repeat) { throw new Error('mismatch'); }
            if (v && mode === v.mode && !pass) {
                await access(v, old);
                await writeVault(v, { ...v, zone });
            } else { await protect(v, mode, old, pass, zone); }
            changedRoster();
            await list();
        });
    }
    async function fill(v, row) {
        if (needsPass(v) && !input('unlock')) {
            form(t.unlock, `<strong></strong>${unlock(v)}${button('unlock', t.unlock + ' · ' + t.use, 'primary')}`);
            $('strong').textContent = row.account || row.note;
            action('unlock', () => fill(v, row));
            input('unlock').focus();
            return;
        }
        const key = await access(v, take('unlock'));
        const secret = await decrypt(key, row.id, row.sealed);
        if (disposed || !host.isConnected) { return; }
        const fresh = await vaultInfo();
        if (fresh?.revision !== v.revision || disposed) { throw new Error('conflict'); }
        const target = loginField();
        if (!target || target.disabled || target.readOnly) { throw new Error('noField'); }
        // No submit or login requests. Only fill the entry the user just chose.
        target.type = 'password';
        target.autocomplete = 'off';
        target.value = secret;
        pendingLink(row.account ? null : row.id);
        target.addEventListener('input', () => pendingLink(null), { once: true });
        context.close();
        target.focus();
    }
    function edit(v, row, date) {
        const canImport = !row && loginField();
        form(row ? t.edit : t.add, `
            ${field('account', t.account)}
            ${field('note', t.note)}
            <p class="tip">${t.identify}</p>
            <div class="keyField">
                ${field('secret', t.key, 'password', row ? t.optional : t.pasteKey)}
                ${canImport ? button('import', t.importKey, 'import') : ''}
            </div>
            ${unlock(v)}
            <div class="actions">${row ? button('remove', t.remove, 'danger') : ''}${button('save', t.save, 'primary')}</div>`);
        input('account').value = row?.account ?? (!keyPage && !v.items.some(r => r.account === account) ? account : '');
        input('note').value = row?.note || '';
        let imported = false;
        if (canImport) {
            const draft = input('secret');
            const importButton = $('[data-act="import"]');
            draft.oninput = () => {
                imported = false;
                importButton.disabled = !!draft.value;
                if ($('.error').textContent === t.emptyLogin) { $('.error').textContent = ''; }
            };
            action('import', () => {
                if (draft.value) { return; }
                const entered = loginField()?.value.trim();
                if (!entered) { draft.focus(); throw new Error('emptyLogin'); }
                draft.value = entered;
                imported = true;
                importButton.disabled = true;
                $('.error').textContent = '';
            });
        }
        action('save', async () => {
            const name = value('account').trim(), note = value('note').trim();
            const secret = value('secret').trim();
            if (!(name || note) || (!row && !secret)) { throw new Error('missing'); }
            if (name && v.items.some(item => item.id !== row?.id && item.account === name)) {
                throw new Error('duplicate');
            }
            const key = await access(v, take('unlock'));
            const id = row?.id || crypto.randomUUID();
            const sealed = secret ? await encrypt(key, id, secret) : row.sealed;
            const next = { id, account: name, note, sealed };
            const items = row ? v.items.map(old => old.id === id ? next : old) : [...v.items, next];
            await writeVault(v, { ...v, items }, row && row.account !== name ? [id] : []);
            take('secret');
            if (imported && loginField()?.value.trim() === secret) {
                pendingLink(name ? null : id);
                loginField()?.addEventListener('input', () => pendingLink(null), { once: true });
            }
            changedRoster();
            tab = 'all'; search = '';
            await list(name || note);
        });
        if (!row) { return; }
        action('remove', async () => {
            if (!window.confirm(t.confirm + '\n' + (row.account || row.note))) { return; }
            await access(v, take('unlock'));
            await writeVault(v, { ...v, items: v.items.filter(item => item.id !== row.id) }, [row.id]);
            changedRoster();
            await list();
        });

        // Correct a missing UI reading independently from credentials.
        const section = document.createElement('section');
        section.className = 'form';
        section.innerHTML = `<h3>${t.today} · ${date}</h3>
            ${choice('sorties')}${choice('flipped')}
            ${button('correct', t.save + ' · ' + t.today)}</section>`;
        main.appendChild(section);
        choices.bind(input('sorties'), t.sorties, [
            opt('', t.unknown), ...Array.from({ length: 21 }, (_, n) => opt(n, n + ' / 20'))
        ], row.daily.sorties ?? '');
        choices.bind(input('flipped'), t.cards, [
            opt('', t.unknown), opt('yes', t.flipped), opt('no', t.unflipped)
        ], row.daily.flipped == null ? '' : row.daily.flipped ? 'yes' : 'no');
        action('correct', async () => {
            if (day(v.zone) !== date || (await vaultInfo())?.revision !== v.revision) { throw new Error('conflict'); }
            await record('', {
                sorties: value('sorties') === '' ? null : Number(value('sorties')),
                flipped: value('flipped') === '' ? null : value('flipped') === 'yes'
            }, date, row.id);
            await list();
        });
    }

    async function list(savedName) {
        const seq = ++sequence;
        const { vault: v, date, rows } = await roster();
        if (disposed || seq !== sequence) { return; }
        if (!v) { configure(null); return; }
        const focused = shadow.activeElement?.type === 'search';
        if (view === 'form') { root.scrollTop = 0; }
        view = 'list';
        const count = rows.filter(row => done(row.daily)).length;
        const collator = new Intl.Collator(undefined, { numeric: true });
        rows.sort((a, b) => Number(done(a.daily)) - Number(done(b.daily)) ||
            collator.compare(a.account || a.note, b.account || b.note));
        main.innerHTML = `<section class="hero">
            <span class="day">${date} · ${v.zone === 'local' ? t.local : 'UTC+8'}</span>
            <strong class="count">${count} / ${rows.length}</strong><small>${t.completed}</small>
            <button type="button" data-act="config" class="gear" aria-label="${t.security}">⚙</button>
        </section>
        <div class="bar"><input type="search" aria-label="${t.search}" placeholder="${t.search}" autocomplete="off">
            ${button('add', '＋ ' + t.add, 'primary')}</div>
        <div class="tabs">${['all','left','completed'].map(id => button(id, t[id])).join('')}</div>
        <div class="error" role="alert"></div><div class="list"></div>
        <p class="tip">${t.tip} ${loginField() ? t.loginTip : ''}</p>
        ${v.mode === 'phrase' && !needsPass(v) ? button('lock', t.lock) : ''}`;
        function render() {
            for (const btn of main.querySelectorAll('.tabs button')) {
                btn.setAttribute('aria-pressed', String(btn.dataset.act === tab));
            }
            const query = search.toLowerCase().trim();
            const box = $('.list');
            box.replaceChildren();
            for (const row of rows) {
                const state = row.daily;
                const complete = done(state);
                if ((tab !== 'all' && complete !== (tab === 'completed')) ||
                    !(row.account + ' ' + row.note).toLowerCase().includes(query)) { continue; }
                const line = document.createElement('article');
                line.className = 'account ' + (complete ? 'done' : 'pending');
                const flipped = state.flipped === null ? t.cards + ' · ' + t.unknown : state.flipped ? t.flipped : t.unflipped;
                const number = state.sorties ?? '—';
                line.innerHTML = `<button type="button" class="info"><strong></strong><small></small>
                    <span class="stats"><span class="${number === 20 ? 'ok' : 'todo'}"></span>
                    <span class="${state.flipped ? 'ok' : 'todo'}">${flipped}</span></span>
                    </button>${loginField() ? button('fill', t.use, 'fill') : button('edit', t.edit, 'edit')}`;
                line.querySelector('strong').textContent = row.account || row.note;
                line.querySelector('small').textContent = [row.account && row.note, !state.seen && t.never].filter(Boolean).join(' · ');
                line.querySelector('.stats span').textContent = t.sorties + ' ' + number + '/20';
                line.querySelector('.info').onclick = event => run(event, () => edit(v, row, date));
                line.querySelector('[data-act]').onclick = event => run(event, () =>
                    loginField() ? fill(v, row) : edit(v, row, date));
                box.appendChild(line);
            }
            if (!box.childElementCount) {
                const empty = document.createElement('p');
                empty.className = 'empty';
                empty.textContent = rows.length ? t.none : t.empty;
                box.appendChild(empty);
            }
        }
        action('config', () => configure(v));
        action('lock', () => { lock(); return list(); });
        action('add', () => edit(v, null, date));
        for (const id of ['all','left','completed']) { action(id, () => { tab = id; render(); root.scrollTop = 0; }); }
        const query = $('.bar input');
        if (savedName) {
            const confirmation = document.createElement('div');
            confirmation.className = 'notice';
            confirmation.setAttribute('role', 'status');
            confirmation.textContent = t.saved + ' · ' + savedName;
            $('.bar').before(confirmation);
        }
        query.value = search;
        query.oninput = () => { search = query.value; render(); };
        render();
        if (focused) { query.focus({ preventScroll: true }); }
    }
    const refresh = () => {
        if (view === 'form') { syncUnlock(); }
        else if (!busy) { list().catch(failure); }
    };
    main.addEventListener('input', event => {
        if (event.target.name === 'unlock') {
            event.target.removeAttribute('aria-invalid');
            $('.error').textContent = '';
        }
    });
    const scrub = () => {
        for (const el of main.querySelectorAll('input[type=password]')) { el.value = ''; }
    };
    window.addEventListener('pagehide', scrub);
    main.innerHTML = '<div class="error" role="alert"></div>';
    refreshViews.add(refresh);
    refresh();
    return () => {
        disposed = true;
        window.removeEventListener('pagehide', scrub);
        scrub();
        refreshViews.delete(refresh);
        lock();
        host.remove();
    };
}

const launcher = document.createElement('button');
launcher.id = 'gtac-open';
launcher.type = 'button';
launcher.textContent = '☑  ' + names[language()];
launcher.style.cssText = 'font:600 14px/1.4 system-ui;padding:10px 14px;min-height:44px;margin:8px 0;' +
    'color:white;background:#216bd6;border:0;border-radius:12px;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;';
if (loginField()) {
    const target = loginField();
    const loginButton = target.parentElement.querySelector('button');
    (loginButton || target).insertAdjacentElement('afterend', launcher);
} else {
    const footerLink = document.querySelector('a[href*="fyg_llpw.php"]');
    launcher.style.cssText += 'display:block;margin:12px auto;font-size:13px;';
    if (footerLink) { footerLink.parentElement.appendChild(launcher); }
    else { document.body.appendChild(launcher); }
}
function standalone() {
    const dialog = document.createElement('dialog');
    dialog.setAttribute('aria-label', names[language()]);
    dialog.style.cssText = 'box-sizing:border-box;width:min(440px,96vw);max-width:96vw;height:720px;max-height:92vh;max-height:92dvh;' +
        'margin:auto;inset:0;position:fixed;border-radius:24px;border:1px solid #394254;--choice-sticky:42px;' +
        'color:#f6f7fb;background:#12141c;padding:14px;box-shadow:0 12px 50px #0006;overflow:auto;';
    const header = document.createElement('div');
    header.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:12px;' +
        'font:600 17px/1.4 system-ui;margin:0 0 10px;padding:6px 0 6px 4px;' +
        'position:sticky;top:-14px;z-index:2;background:#12141c;';
    header.textContent = names[language()];
    const close = document.createElement('button');
    close.type = 'button';
    close.setAttribute('aria-label', strings(language()).back);
    close.textContent = '×';
    close.style.cssText = 'font:22px system-ui;color:#ddd;border:0;border-radius:50%;background:#343946;width:44px;height:44px;cursor:pointer;';
    close.onclick = () => dialog.close();
    header.appendChild(close);
    dialog.appendChild(header);
    document.body.appendChild(dialog);
    let back;
    const cleanup = mount(dialog, { language: language(), close: () => dialog.close(), onBack: fn => { back = fn; } });
    dialog.addEventListener('cancel', event => { if (back?.()) { event.preventDefault(); } });
    dialog.addEventListener('close', () => { cleanup(); dialog.remove(); }, { once: true });
    dialog.showModal();
}
let registered;
function register() {
    const api = window.GuguTownSettings;
    if (api?.version !== 1 || api === registered) { return; }
    api.register({ id: appId, name: names, icon: '🗂️', mount });
    registered = api;
    if (!loginField()) { launcher.remove(); }
}
launcher.onclick = event => {
    if (!event.isTrusted) { return; }
    if (!registered?.open(appId)) { standalone(); }
};
window.addEventListener('gugutown:settings-ready', register);
register();
})();
