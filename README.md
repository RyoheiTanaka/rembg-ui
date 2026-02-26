# rembg UI

rembgをブラウザから操作できるローカルUIツールです。

## 機能

- 単体処理：画像をアップロードしてbefore/afterプレビュー、PNG形式でダウンロード
- 一括処理：複数画像をまとめて処理してZIPでダウンロード
- モデル選択：8種類のモデルから用途に合わせて選択
- アルファマッティング：髪の毛などの細部を精度よく抜く

## セットアップ

**必要なもの:** Python 3.10以上

**Windows:**
```cmd
setup.bat
```

**Mac / Linux:**
```bash
chmod +x setup.sh start.sh
./setup.sh
```

## 起動

**Windows:**
```cmd
launch.bat
```

**Mac / Linux:**
```bash
./start.sh
```

ブラウザが自動で開きます。

## ディレクトリ構成

```
rembg/
├── main.py          # FastAPI サーバー
├── static/
│   ├── index.html   # UI
│   ├── style.css    # スタイル
│   └── app.js       # ロジック
├── input/           # 入力画像置き場（gitignore済み）
├── output/          # 出力画像置き場（gitignore済み）
├── setup.bat        # 初回セットアップ（Windows）
├── setup.sh         # 初回セットアップ（Mac/Linux）
├── launch.bat       # 起動（Windows）
├── start.sh         # 起動（Mac/Linux）
├── requirements.txt
├── .env             # ポート設定（gitignore済み）
└── .env.example     # .envのテンプレート
```

## 設定

`.env` でポートを変更できます。

```env
HOST=127.0.0.1
PORT=8080
```

## モデル一覧

| モデル | 用途 |
|--------|------|
| birefnet-general | 汎用・高精度（デフォルト） |
| birefnet-general-lite | 汎用・軽量版 |
| birefnet-portrait | 人物ポートレート特化 |
| isnet-anime | アニメ・イラスト特化 |
| isnet-general-use | 汎用 |
| u2net | 汎用（軽量） |
| u2net_human_seg | 人物特化 |
| silueta | 人物シルエット・高速 |

初回実行時はモデルが自動ダウンロードされます（数百MB）。

## アルファマッティング設定

| 設定 | 説明 | 上げると | 下げると |
|------|------|---------|---------|
| 前景閾値 (fg) | 前景と判定する明るさの閾値 | 前景が欠けやすい | 暗い前景を残しやすい |
| 背景閾値 (bg) | 背景と判定する暗さの閾値 | 背景・影まで消える | 背景が残りやすい |
| エロージョン | 輪郭を縮める量（px） | 輪郭が削れる | 背景色の滲みが残る |

## 参考

- [rembg GitHub](https://github.com/danielgatis/rembg)
- [BiRefNet GitHub](https://github.com/ZhengPeng7/BiRefNet)
