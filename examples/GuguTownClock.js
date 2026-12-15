// ==UserScript==
// @name         GuguTown Clock
// @namespace    gugutown.examples
// @version      1.0.0
// @description  Shows the device's local time while the Clock app is open.
// @match        https://*.guguzhen.com/*
// @match        https://*.momozhen.com/*
// @grant        none
// ==/UserScript==

(() => {
    function registerClock() {
        const api = window.GuguTownSettings;
        if (api?.version !== 1) { return; }
        api.register({
            id: 'example.clock',
            name: { sc: '时钟', tc: '時鐘', ja: '時計', en: 'Clock' },
            icon: '🕒',
            mount(root, { language }) {
                const locale = { sc: 'zh-CN', tc: 'zh-TW', ja: 'ja-JP', en: 'en-US' }[language];
                const time = document.createElement('time');
                time.style.cssText = 'display:block;text-align:center;padding:32px 0;font:600 36px/1.4 system-ui;font-variant-numeric:tabular-nums';
                root.appendChild(time);
                const format = new Intl.DateTimeFormat(locale, {
                    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
                });
                function tick() {
                    const now = new Date();
                    time.dateTime = now.toISOString();
                    time.textContent = format.format(now);
                }
                tick();
                const timer = setInterval(tick, 1000);
                return () => clearInterval(timer);
            }
        });
    }
    if (window.GuguTownSettings) { registerClock(); }
    else { window.addEventListener('gugutown:settings-ready', registerClock, { once: true }); }
})();
