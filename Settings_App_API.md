# GuguTown 設定アプリ API v1

GuguTown ThemePack Manager 4.1.0 から、ゲームと同じページで動くユーザースクリプトをホーム画面に登録できます。登録すると標準アプリと並んでアイコンが表示され、タップするとプラグイン専用の設定画面が開きます。値の読み書きとゲームへの反映は登録したプラグインが担当します。

ホームの上段はプラグインごとにアイコンを1つ表示します。「テーマパックマネージャー」を開くと、テーマパック、看板娘、立ち絵、ボイス、名称、素材とキャッシュの6つの子ページを選べます。画面表示、言語、情報の3つは下部のドックに固定されます。追加アプリが増えたときはアイコン部分をスクロールできます。

## 横画面でのカテゴリと詳細表示

利用できる幅が640px以上の横画面では、テーマパックマネージャーを開くと左にカテゴリ一覧、右に選択中の設定を表示します。初回は「テーマパック」を表示し、同じページを開いている間は最後のカテゴリを記憶します。テーマの選択・削除画面も右側で開きます。縦画面や幅の狭い画面では、カテゴリと設定を1ページずつ表示します。

画面を回転しても、開いている設定ページと変更内容は保持されます。ホーム、ドックの3アプリ、外部プラグインは従来どおり単独の画面で開きます。

## 設定の保存と再読み込み

マネージャーは変更した値をその都度保存します。設定を閉じる前に F5 を押したり、ほかのゲームページに移動したりしても、次のページで保存済みの設定が適用されます。

設定内のページ移動、ホームへの復帰、外部アプリへの切り替えでは再読み込みしません。再読み込みが必要な変更が残っているときだけ画面下部に案内が表示され、設定全体を閉じると一度だけ再読み込みします。即時反映できる変更だけの場合や、変更を元に戻した場合はそのまま閉じます。

外部アプリの保存処理は引き続きプラグイン側が担当します。プラグインから `context.back()` を呼ぶとホームに戻り、`context.close()` を呼ぶと設定全体を閉じます。後者ではマネージャーの変更に応じてページが再読み込みされるため、必要な保存はその前に完了してください。

## 標準の設定画面を使う

次の例をプラグインの初期化コードに追加します。ページの `window` を共有するスクリプト向けの例です。分離された実行環境でユーザースクリプトマネージャーが `unsafeWindow` を提供する場合は、ページ側のオブジェクトにアクセスできる環境で `page` にその値を指定します。

```js
(() => {
    const page = window;
    const key = "example.inventory.compact";

    function register() {
        const api = page.GuguTownSettings;
        if (api?.version !== 1) return;
        api.register({
            id: "example.inventory",
            name: { ja: "倉庫の表示", en: "Inventory" },
            description: { ja: "一覧の表示方法を変更", en: "List preferences" },
            icon: "📦",
            fields: [
                {
                    type: "switch",
                    label: { ja: "コンパクト表示", en: "Compact view" },
                    get: () => localStorage.getItem(key) === "1",
                    set: enabled => localStorage.setItem(key, enabled ? "1" : "0")
                }
            ]
        });
    }

    if (page.GuguTownSettings) register();
    else page.addEventListener("gugutown:settings-ready", register, { once: true });
})();
```

登録はページごとに行います。管理器が先に起動していれば直接登録し、プラグインが先に起動した場合は準備完了イベントを待ちます。サンプルのスイッチは値を保存します。表示にも即時反映する場合は、`set` 内でプラグインの描画処理を呼んでください。

### 登録項目

| キー | 指定内容 |
|---|---|
| `id` | プラグイン固有の固定文字列。先頭は半角英数字。続きには半角英数字と `.`、`_`、`-` を使えます。`appBox`、`tpmSetting`、`langSetting` は管理器の予約 ID です。 |
| `name` | 必須の表示名。文字列または言語別オブジェクト。 |
| `description` | 任意。アイコンのツールチップと読み上げ用の説明に使います。 |
| `icon` | 任意。絵文字などの短いテキスト。省略時は共通アイコンを表示。 |
| `fields` / `mount` | 標準項目を並べる場合は `fields`、独自の UI を描画する場合は `mount` のいずれかを指定。 |

`name`、`description`、`label`、`unit` は簡体字中国語 `sc`、繁体字中国語 `tc`、日本語 `ja`、英語 `en` に対応します。現在の言語を優先し、未指定なら `en`、`sc`、`ja`、`tc` の順に探します。表示名や説明はテキストとして扱われます。

### fields の種類

全項目に `type` と `label` が必要です。入力項目は同期関数の `get()` と、変更を反映する `set(value, context)` を指定します。保存完了後に `get()` が再度呼ばれるため、保存に失敗したときは例外を投げるか、Promise を reject してください。画面にはエラーと最後に保存できた値が表示されます。

| type | 値と追加項目 |
|---|---|
| `switch` | 真偽値。ラベル全体で切り替え可能。 |
| `number` | 数値。`min`、`max`、`step`、`unit` を指定可能。 |
| `select` | 文字列。`options: [{ value: "auto", label: "自動" }, { value: "manual", label: "手動" }]` のように候補を指定。 |
| `button` | `run(context)` で操作を実行。`get` と `set` は省略。 |

`set` と `run` は Promise を返せます。完了まで操作中の項目が無効になります。

## 独自の設定画面を組み込む

既存の設定 UI を使う場合は、同じ `register()` の中で次のようにアプリを登録します。

```js
const unregister = api.register({
    id: "example.custom",
    name: "表示オプション",
    mount(root, { signal, back }) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "ホームに戻る";
        button.addEventListener("click", back, { signal });
        root.appendChild(button);
    }
});
```

`root` は今回の表示専用のスクロール領域です。ヘッダーと戻る・閉じるボタンは管理器が用意します。`context` から `language`、`signal`（AbortSignal）、`back()`、`close()` が利用できます。

戻る、閉じる、別アプリへの移動、登録解除の際に `signal` が中止されます。タイマーや購読の解除が必要なら `mount` から後処理関数を返してください。非同期の `mount` も使えます。閉じた後に後処理関数が返った場合はその時点で実行されます。

## 操作と登録解除

- `api.open(id)` は指定したアプリを開き、対象があれば `true` を返します。
- `api.open("appBox")` はホーム、`api.open("gtp:manager")` はテーマパックマネージャーを開きます。2ペイン表示ではカテゴリ一覧と詳細が同時に開きます。
- `api.open("gtp:cache")` のように子ページを直接開けます。子ページのキーは `tpmSetting`、`kanban`、`art`、`voice`、`names`、`cache` です。ドックには `display`、`langSetting`、`about` を使用します。
- `api.open("gtp:themePicker")` で「テーマを選択」、`api.open("gtp:removeTheme")` で「テーマを削除」を開けます。どちらも「テーマパック」の子ページです。テーマを選ぶとチェックと選択名が更新され、「テーマパック」に戻ります。ゲーム画面のテーマは次の読み込みで切り替わります。
- `api.back()` は1階層ずつ戻ります。2ペイン表示では、テーマ選択・削除からは「テーマパック」へ、各カテゴリの設定からはホームへ戻ります。ホームでは設定を閉じます。`api.close()` はどの画面からでも設定を閉じます。
- `api.register(spec)` は登録解除関数を返します。同じ ID を再登録すると古い定義が置き換わります。古い解除関数が新しい登録を削除することはありません。
- `api.unregister(id)` で現在の登録を解除できます。
