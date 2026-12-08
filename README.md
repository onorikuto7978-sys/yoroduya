# よろづや ホームページ

山形大学公認サークル「よろづや」のホームページです。GitHub Pages で公開します。

## 公開のしかた（最初の1回だけ）

1. このフォルダの中身を、リポジトリ `onorikuto7978-sys/yoroduya` の一番上にそのまま置きます。
2. GitHub のリポジトリで「Settings」→「Pages」を開きます。
3. 「Build and deployment」の Source を「Deploy from a branch」、Branch を `main` と `/ (root)` にして保存します。
4. 数分後に `https://yoroduya.qd.je/` で見られるようになります。

## 活動・お知らせの更新（Pages CMS）

コードを触らずに、管理画面から更新できます。

1. https://app.pagescms.org を開き、GitHub アカウントでログインします。
2. リポジトリ `yoroduya` を選ぶと、「活動」「お知らせ」「サイトの設定」が出てきます。
3. 入力して保存すると GitHub に反映され、数分後にサイトも変わります。
4. ほかのメンバーは、Pages CMS の「Collaborators」からメールで招待できます（GitHub アカウントがなくても編集できます）。

### 活動を追加するときのコツ

- **ID** は半角英数字とハイフンで、ほかと重ならない名前にします（例：`asaichi-2027`）。詳細ページのURLになります。
- **品書き札に書く名前** は短めに（8文字くらいまで）。トップの札に縦書きで出ます。
- **トップの活動紹介に出す** をオンにすると、トップの「真ん中が止まって両側が流れる」部分に出ます。写真がある活動だけにしてください。
- 写真がない活動は、カテゴリに合わせた手描きのイラストが自動で表示されます。
- 写真は横長のものがきれいに見えます。顔が写っている人には、掲載してよいか確認してから載せてください。

## お問い合わせ・Instagram・よろづラジオ

Pages CMS の「サイトの設定」で変えられます。

- **InstagramのDMを開くURL**：お問い合わせページのボタンの行き先です（`https://ig.me/m/yoroduya.yu`）。
- **埋め込むInstagram投稿のURL**：トップとお知らせに並ぶ投稿です。投稿を開いて「…」→「リンクをコピー」したURLを3つくらい入れます。
- **よろづラジオ（YouTube）の動画URL**：空欄のあいだは「coming soon」と表示されます。動画や再生リストのURLを入れると、その場で埋め込まれます。


## アクセス解析・ヒートマップ（計測）

IDを Pages CMS の「サイトの設定」に入れると、その時点で計測が始まります。空欄のあいだは何も読み込みません。

### Google アナリティクス（何人が、どのページを見たか）
1. https://analytics.google.com でアカウントとプロパティを作ります（ウェブ、URLは `https://yoroduya.qd.je/`）。
2. 「データストリーム」に出る **測定ID（G-から始まる）** をコピーします。
3. 「サイトの設定」→「Googleアナリティクスの測定ID」に貼って保存します。

### Microsoft Clarity（ヒートマップ：どこが見られ、押されているか）
1. https://clarity.microsoft.com でプロジェクトを作ります（Website URL は上と同じ）。
2. 「設定」→「概要」に出る **プロジェクトID**（英数字10文字くらい）をコピーします。
3. 「サイトの設定」→「Microsoft ClarityのプロジェクトID」に貼って保存します。
4. 数時間〜1日で、Clarity の「ヒートマップ」でクリックの多い場所やスクロールの深さが見られるようになります。

### 自動で記録しているクリック
`dm_or_instagram_click`（DM・Instagramへのリンク）、`menu_tag_click`（品書き札）、`instagram_post_click`（Instagramカード）、`light_switch`（電球）、`button_click`（そのほかのボタン）。GA4の「イベント」やClarityの「スマートイベント」で見られます。

アクセス解析を止めたい人は、プライバシーポリシーのページのボタンで、そのブラウザでの計測を止められます（ブラウザの「トラッキング拒否」設定も尊重します）。

## 検索エンジン（Google Search Console）

1. https://search.google.com/search-console で「URLプレフィックス」に `https://yoroduya.qd.je/` を入れます。
2. 確認方法で「HTMLファイル」を選び、`google○○○○.html` をダウンロードして、このリポジトリの一番上に置きます（Pages CMSではなく、GitHubの「Add file → Upload files」で）。
3. 確認できたら「サイトマップ」に `sitemap.xml` を送信します。


### 検索エンジン向けの文章（自動）

活動・お知らせ・Instagramのカードは、ページを開いたあとにスクリプトでも表示していますが、検索エンジンが確実に読めるように、同じ内容を `index.html`・`activities.html`・`news.html` の中にも書き込んであります（`<!--pre:…-->` で囲まれた部分）。

- Pages CMS で `data/` を更新すると、GitHub Actions の「prerender」が自動で書き直します（リポジトリの「Actions」タブで確認できます）。
- 手で書き直すときは、リポジトリの一番上で `python3 tools/prerender.py` を実行します。
- `<!--pre:…-->` の中は自動で上書きされるので、直接編集しないでください。

## 入れてある対策

- **SEO**：各ページのタイトル・説明文、正規URL（canonical）、SNSでシェアしたときの画像と説明（OGP・`img/ogp.jpg`）、団体情報の構造化データ（JSON-LD）、`sitemap.xml`、`robots.txt`、見つからないページ用の `404.html`。
- **セキュリティ**：Content-Security-Policy（読み込んでよい先を限定し、インラインのスクリプトはハッシュで許可）、リファラーポリシー、外部から入るデータはすべて文字としてエスケープ。GitHub Pages の「Enforce HTTPS」は Settings → Pages でオンにしておいてください。
- **注意**：`index.html` などの `<script>…</script>` の中身を書き換えると、CSPのハッシュが合わなくなって動かなくなります。変えたときは、ハッシュも計算し直してください。
- 活動の詳細ページ（`activity.html#ID`）は1つのページで切り替えているため、検索結果には活動ごとには出にくいです。

## 独自ドメインにするとき

1. ドメインを取ったら、DNSに次を登録します。
   - `@`（ドメインそのもの）の A レコード：`185.199.108.153`、`185.199.109.153`、`185.199.110.153`、`185.199.111.153`
   - `www` の CNAME レコード：`onorikuto7978-sys.github.io`
2. GitHub の Settings → Pages の「Custom domain」にドメインを入れて Save。しばらくして「Enforce HTTPS」にチェック。
3. リポジトリの一番上で `python3 tools/set-domain.py ドメイン名` を実行してpush（URLの書き換え）。
4. Search Console に新しいドメインを追加し、Clarity・Googleアナリティクスのサイト URL も新しいものに変更。

## ファイルの中身

| 場所 | 内容 |
|---|---|
| `index.html` ほか `*.html` | 各ページ |
| `data/activities.json` | 活動のデータ |
| `data/news.json` | お知らせのデータ |
| `data/site.json` | 代表者名・Instagram（DM・埋め込む投稿）・よろづラジオのURL |
| `assets/css/style.css` | 見た目 |
| `assets/js/site.js` | ヘッダー・フッター、データの表示、動き |
| `img/` | 写真とロゴ（Pages CMSで追加した写真は `img/uploads/`） |
| `.pages.yml` | Pages CMS の管理画面の設定 |
| `privacy.html` | プライバシーポリシー（計測の説明と停止ボタン） |
| `404.html` | 見つからないページ |
| `sitemap.xml`・`robots.txt` | 検索エンジン向け |

## メモ

- 動きを減らす設定にしている端末では、アニメーションは止まった状態で表示されます。
- フォントは Google Fonts の「Zen Kurenaido」と「Kiwi Maru」を使っています（どちらも無料・商用利用可）。

## CSS・JSを書き換えたとき
各HTMLの `style.css?v=…` と `site.js?v=…` の数字を変えると、見る人のブラウザに古いデザインが残りません。
