# 咕咕镇 GM 兼容插件 1.1.0

这是一个**不需要修改管理器**的自包含兼容插件。它本身只是普通的 `@grant none` 脚本，可由原管理器直接安装；安装后，它通过公开的 `GuguTownSettings` 接口在主屏幕注册自己的「GM 兼容」入口，并在自己的入口里完成 GM 脚本的审核、安装、启停、卸载和运行。

管理器原来的「脚本」页仍然只负责普通脚本，也仍然会拒绝 GM 权限；需要 GM 权限的脚本请从新的「GM 兼容」入口安装，不要装到管理器的「脚本」页。管理器文件、内置校验值、安装数据库和执行逻辑均未改动。

## 安装

1. 打开咕咕镇主题包管理器的「脚本」页。
2. 点击「从本机选择文件」，选择 `GuguTown_GM_Compatibility.user.js`。
3. 在管理器的审核页确认名称 `GuguTown GM Compatibility`、版本 `1.1.0` 和来源后，完成审批并点击安装。
4. 关闭设置，让管理器刷新页面。主屏幕会出现拼图图标的「GM 兼容」。

兼容插件本身不需要 Cookie、文件或网络权限，也不要在 Tampermonkey 中单独安装它；它只在管理器提供的页面环境里工作。

## 安装需要 GM 权限的脚本

打开主屏幕的「GM 兼容」：

- **脚本直链**：填写 HTTPS 的 `.js` / `.user.js` 地址，点击「读取」。支持把 GitHub 的 `blob` 文件页地址转换为 Raw 地址。读取直链时不带 Cookie，有 30 秒超时和 4 MiB 上限。下载受目标站点的 CORS 和页面 CSP 约束；读不到时请改为选择本机文件。
- **从本机选择脚本**：只在浏览器本地读取 UTF-8 文件，不上传。支持 `.js`、`.user.js`，最大 4 MiB。
- **安装前确认**：会显示名称、版本、说明、来源、适用页面、权限、`@connect`、SHA-256、可展开的完整源码和风险提示。核对后再点「安装并启用」。
- 安装、替换、启停或卸载后，界面会提示「已保存。关闭此设置后会刷新页面并使更改生效」。可以连续处理多个脚本，再关闭设置或点击「立即刷新」。

「已安装的兼容脚本」列表显示当前站点和目录内由本插件管理的脚本。1.1.0 起，兼容脚本的可用范围跟随 GM 兼容插件本身获准的范围：管理器中该插件开启「跨账号运行」（新安装默认开启）时，在任一获准账号都能看到并运行这些兼容脚本；关闭后只在安装该兼容插件的账号可用。直接在 Tampermonkey 安装时则按它的 `@match` 在各账号运行。每行显示版本、是否启用、已声明的权限；开关用于启停，右侧「卸载」会二次确认。卸载脚本不会删除它已经保存的 GM 数据。

升级同一个 `@namespace` + `@name` 的脚本时，再次从本机或直链读取新版本，审核页会显示将替换的旧版本，确认后替换即可；GM 存储继续保留。

## 支持的用户脚本元数据

### 权限

只接受以下四种 `@grant`，并且脚本必须至少声明其中一种：

| `@grant` | 实际提供的兼容方法 |
|---|---|
| `GM_info` | 只读的脚本和管理器兼容层信息对象 |
| `GM_getValue` | 同步读取当前脚本的持久化键值，可带默认值 |
| `GM_setValue` | 同步写入当前脚本的持久化键值 |
| `GM_xmlhttpRequest` | 实际发送 HTTP(S) 请求，返回带 `abort()` 的句柄，支持回调、超时和取消 |

未声明的权限不会成为该脚本的变量。所有方法由兼容插件以自己的闭包创建，再作为词法 `const` 绑定注入到对应脚本的外层函数。它们**不会**挂到 `window.GM_*`。`@grant none` 或只声明 `none` 的普通脚本仍由原管理器管理，这里的入口会拒绝并提示去管理器的「脚本」页。

以下写法仍会被拒绝，不会伪装成已支持：`GM_addStyle`、`GM_deleteValue`、`GM_listValues`、`GM_addValueChangeListener`、`GM.xmlHttpRequest` 的 Promise 形式、`@require`、`@resource`、`@sandbox`、`@run-in`、`@unwrap`、非 `page` 的 `@inject-into`、`@run-at document-start`、正则形式的 `@include` / `@exclude`、无效的 `@connect` 等。仅声明受支持权限和 `@run-at document-end` / `document-idle` 的脚本可安装；实际执行时机是管理器在游戏 `fyg_*.php` 页面初始化后的文档结束阶段。

### 适用页面与反向代理

支持 `@match`、`@include`、`@exclude`、`@exclude-match` 的通配符规则（`*`）。和原管理器一样，在 HTTPS 反向代理或非官方游戏目录下，官方游戏域名规则会映射到当前目录，例如 `https://*.momozhen.com/fyg_pk.php*` 在当前挂载目录下按实际路径匹配；代码中自己写的 `location.hostname` 判断不会被改写。没有页面规则时，脚本可在当前站点目录内的游戏页运行。适用页面不包含当前站点或目录的脚本会被标为不支持。

### `@connect`

每个 `@connect` 一条规则，允许：

- `example.com`：该域名及其子域名；
- `*.example.com`：只匹配子域名，不包含裸域；
- `localhost`：只匹配 `localhost`；
- IPv4 地址，如 `127.0.0.1`、`8.8.8.8`：精确匹配；
- `self`：当前游戏页面的主机名；
- `*`：允许任意 HTTP(S) 主机；
- 上述域名、子域名通配或 IPv4 规则可加 `:端口`，例如 `127.0.0.1:8443` 只允许该端口；没有写端口则允许该主机的任意端口。

主机名比较不区分大小写。**同源请求**始终允许（页面脚本本来就能访问同源资源）。跨域请求必须在脚本自己的 `@connect` 列表中，初始 URL 不匹配时不会发起 `fetch`；重定向后的最终 `response.url` 也会再检查一次。

重定向说明：浏览器 `fetch` 会自动跟随重定向后再暴露最终 URL，因此最终地址不合规时，请求可能已经被浏览器发往重定向目标，但兼容层会拒绝把响应交给脚本并触发 `onerror`。不要把不可信的重定向端点写进 `@connect`。

## 兼容方法的行为

### `GM_info`

返回深度冻结的对象，主要包括：

- `scriptHandler: 'GuguTown GM Compatibility'`、`scriptHandlerVersion: '1.1.0'`、`version: '1.1.0'`；
- `compat.id`、`compat.version`、`compat.transport: 'page-fetch'`、`compat.host: 'GuguTown ThemePack Manager'`；
- `script.name`、`namespace`、`version`、`description`、`grant`、`grants`、`connects`、`matches`、`includes`、`excludes`、`'run-at'`；
- `scriptMetaStr`（根据解析后的元数据重建的头部）、`userAgent`、`sandboxMode: 'raw'`、`injectInto: 'page'`。

它不是 Tampermonkey：不会声称自己是 Tampermonkey，也没有其更新地址、资源列表、菜单或沙箱对象。只依赖上述核心字段的脚本可正常判断脚本自身名称、版本和已授予权限。

### `GM_getValue(key, defaultValue)` / `GM_setValue(key, value)`

- 同步读写，保存在当前站点来源的 `localStorage`，键前缀为 `GTM_gm_values_v1`，再按游戏目录、脚本的 SHA-256 身份和执行脚本的当前游戏账号隔离。脚本在安装账号运行时保持原有键名；跨账号在其他账号运行时，该账号使用自己独立的命名空间，不会读到安装账号的存值。本插件不与管理器的审批键、主题设置或账号清单混用。
- 每个脚本只能看到自己的键；不同脚本即使使用相同的键名也互不影响。
- 值按 JSON 规则保存/还原：支持字符串、有限数字、布尔值、`null`、数组、可嵌套的普通对象；顶层 `undefined` 可以保存，并且读取时不会退回到默认值。`NaN` / `Infinity` 按 JSON 变为 `null`；函数、Symbol 等不可序列化内容不保留；循环引用、`BigInt` 等会抛出 `TypeError`。
- 每次读取都会从 `localStorage` 取当前值，因此同源同账号的其他标签页写入后，本页下一次读取即可看到。不同游戏账号的 GM 存值互相隔离。写入返回 `undefined`。存储配额不足等 `localStorage` 异常会向上抛出。
- 页内同步，跨设备不同步；数据为明文，不用于保存密码。清除本站站点数据会删除；卸载脚本或停用兼容插件不会删除。

### `GM_xmlhttpRequest(details)`

这是真正的网络请求实现，底层是页面自己的 `fetch`。返回 `{ abort() }`，重复取消无副作用；取消会触发 `onabort`。

支持的主要请求选项：

- `url`（字符串或 `URL`，可为同源相对路径，仅 `http:` / `https:`）、`method`、`headers`；
- `data`：字符串、`Blob`、`ArrayBuffer` / 类型化数组、`FormData`、`URLSearchParams`；普通对象/数组自动按 JSON 序列化并补 `Content-Type: application/json`；`binary: true` 可把字符串按单字节体发送；
- `user` / `password`：没有显式 `Authorization` 时生成 Basic 认证头；
- `anonymous`：默认 `same-origin`（跨域不自动带 Cookie，跨域公开 API 的 `Access-Control-Allow-Origin: *` 可正常使用）；`true` 为 `omit` 完全不发送 Cookie；显式 `false` 为 `include`，在目标 CORS 允许凭据时携带跨域 Cookie。这一点与 Tampermonkey 的原生默认不同，是页面 `fetch` 的兼容取舍；
- `timeout`（毫秒，触发 `ontimeout`）、`redirect`（`follow` / `error` / `manual`）、`nocache`、`revalidate`、`overrideMimeType`、`context`；
- `responseType`：`text`（默认）、`json`、`arraybuffer`、`blob`、`document`、`stream`。`json` 解析失败时 `response` 为 `null`；`document` 使用 `DOMParser`，同时放入 `response` 和 `responseXML`；`stream` 直接把 `Response.body` 作为 `response`；
- 回调：`onloadstart`、`onreadystatechange`（1 → 2 → 3 → 4）、`onprogress`（含 `loaded`、`total`、`lengthComputable`，文本类可带已接收的 `responseText`）、`onload`、`onerror`、`ontimeout`、`onabort`。用户回调抛出的异常会异步重新抛出，不会误触发 `onerror`。

响应对象包含 `readyState`、`status`、`statusText`、`responseHeaders`（字符串，每行 `name: value\r\n`，头名可能已小写）、`responseText`、`response`、`responseXML`（文档时）、`finalUrl`、`responseURL`、`context`，进度事件还有 `loaded` / `total` / `lengthComputable`，失败事件还有 `error` 字符串。HTTP 404/500 等仍会正常进入 `onload`，由脚本检查 `status`。`onerror` / `ontimeout` / `onabort` 的 `status` 为 `0`；签名或响应类型错误等会异步进入 `onerror`，参数本身缺失或 URL 非法会同步抛 `TypeError`。

#### 必须了解的浏览器限制

兼容插件自身是 `@grant none` 的页面脚本。它不能让页面 `fetch` 绕过浏览器的同源策略：

- **跨域目标必须允许 CORS**（正确的 `Access-Control-Allow-Origin`，带预检的方法/自定义头还需正确处理 `OPTIONS`）；Cookie 模式还受 `Access-Control-Allow-Credentials` 和浏览器第三方 Cookie 策略约束。目标不允许 CORS 时，浏览器会拦截响应，兼容层只能把这次真实失败报告为 `onerror`，不会伪造成功。
- 受页面 CSP 的 `connect-src`、混合内容限制、浏览器信任链和网络策略约束。HTTPS 游戏页请求不可信的 `http:` 或自签名地址可能被浏览器直接阻止。
- 浏览器禁止脚本设置的头（如 `Cookie`、`Referer`、`User-Agent` 等）无法像扩展后台那样任意覆盖；不提供 `proxy`、`cookie` 注入、`cookiePartition`、同步 XHR、旧式 `onloadstart` 流参数或 `GM_xmlhttpRequest` 的任何扩展专属能力。响应头不暴露 `Set-Cookie`。

因此：**公开且允许 CORS 的接口、同源接口可以真正使用这个 `GM_xmlhttpRequest`；专门依赖“扩展后台绕过 CORS”的脚本，仅靠不改管理器的页面插件无法完整替代，仍需 Tampermonkey / Violentmonkey 等扩展。** 真实 Edge 中已用自检脚本对 `https://api.github.com/zen` 成功完成带 `@connect api.github.com` 的跨域 GET（HTTP 200），并验证同源请求 HTTP 200。

## 安全、恢复与数据

- 兼容脚本与游戏页面同权，能读写页面 DOM、发起网络请求。只安装你信任且已核对源码的脚本。本插件不会把所谓“沙箱”当作安全边界。
- 需要紧急停用时，在游戏网址末尾加 `#gtm-gm-safe` 并刷新。兼容插件仍会加载自己的设置入口，但**不运行任何已安装的兼容脚本**。打开「GM 兼容」停用/卸载有问题的脚本，再去掉网址中的 `#gtm-gm-safe` 刷新即可恢复其他脚本。真实 Edge 中验证过该流程。
- 原管理器的 `#gtp-safe` 会停用管理器加载的所有附加脚本，包括本插件，所以那种状态下看不到「GM 兼容」入口；管理兼容脚本请用上面的 `#gtm-gm-safe`。
- 在管理器「脚本」页停用或卸载兼容插件本身，也会停止它管理的所有脚本并移除入口，但插件自己的 IndexedDB 记录和 GM 键值都会保留；重新启用插件后恢复。真实 Edge 与隔离回归均覆盖了此行为。
- 兼容脚本保存在独立的 IndexedDB：根目录数据库名 `gtp-gm-compat-scripts-v1`；带子目录时数据库名后缀为 `:<目录>`。记录包含哈希、权限、来源和启用状态，启动时重新校验源码哈希和脚本身份。
- 管理器继续管理它自己的脚本数据库与审批；兼容插件只额外保存自己的脚本。管理器原页面的拒绝提示和旧文案保持不变。

## 验证

- **真实 Edge 实测**：在已打开的真实咕咕镇页面（官方域名的管理器活动窗口）中，用原管理器安装兼容插件，主屏幕出现「GM 兼容」；在该入口审核并安装自检脚本，关闭设置后页面自动刷新，自检全部通过；F5 后 GM 存储计数从第 1 次变为第 2 次，证明跨刷新持久化；`#gtm-gm-safe` 刷新后自检脚本被暂停但入口仍可用，通过界面卸载成功。最终文件 SHA-256 为 `8456454aec649429ace9f5d24c1fd8f53226d39b9ed5dd745716ab17403706ba`，已在真实管理器的替换审核页核对并更新。插件现保留在真实浏览器中，临时自检脚本已卸载。提供的 `momo.inari.site` 独立窗口当时没有加载管理器（Tampermonkey 未在该代理域启用管理器）；代理目录下的匹配与运行由本地 HTTPS 夹具回归覆盖。
- 真实截图见 [主屏幕入口](../tests/artifacts/gm-compat-real-home.png)、[兼容插件审核页](../tests/artifacts/gm-compat-real-review.png)、[已启用列表](../tests/artifacts/gm-compat-real-installed.png)、[自检第 1 次](../tests/artifacts/gm-compat-real-selftest-run1.png)、[刷新后第 2 次](../tests/artifacts/gm-compat-real-selftest-run2.png)、[安全模式](../tests/artifacts/gm-compat-real-safe-mode.png)。
- **隔离自动回归**：`python tests/gm_compat_e2e.py`，临时配置与本地 HTTPS 夹具，不接触真实游戏数据；104 项检查通过。覆盖原管理器字节级未变、自身安装拒绝、经由原管理器安装插件、插件文件/HTTPS 直链安装、逐项权限隔离、`GM_info`、同步持久化与脚本间隔离、JSON 类型/异常、真实跨域 GET/POST、表单/二进制/XML、同源、`@connect` 端口拦截、重定向最终地址拦截、超时、取消、启停卸载、自动刷新、安全模式、管理器停用/恢复插件。
- 可选手动自检脚本位于 `tests/fixtures/GM_Compat_SelfTest.user.js`。它只调用四个 GM 方法、显示结果面板，不读取游戏数据，不点击或操作游戏。

## 文件

- `plugins/GuguTown_GM_Compatibility.user.js`：自包含兼容插件本体。
- `tests/gm_compat_e2e.py`：隔离浏览器回归测试。
- `tests/fixtures/GM_Compat_SelfTest.user.js`：可选的真实环境自检脚本。
- `tests/gm-compat-last-run.log`：最近一次自动回归日志。
