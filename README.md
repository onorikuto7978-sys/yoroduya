# よろづや ホームページ

山形大学公認サークル「よろづや」のホームページです。GitHub Pages で公開します。

## 公開のしかた（最初の1回だけ）

1. このフォルダの中身を、リポジトリ `onorikuto7978-sys/yoroduya` の一番上にそのまま置きます。
2. GitHub のリポジトリで「Settings」→「Pages」を開きます。
3. 「Build and deployment」の Source を「Deploy from a branch」、Branch を `main` と `/ (root)` にして保存します。
4. 数分後に `https://onorikuto7978-sys.github.io/yoroduya/` で見られるようになります。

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

## メモ

- 動きを減らす設定にしている端末では、アニメーションは止まった状態で表示されます。
- フォントは Google Fonts の「Zen Kurenaido」と「Kiwi Maru」を使っています（どちらも無料・商用利用可）。
