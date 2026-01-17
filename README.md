# 自分らしさを知るテスト（エゴグラム簡易版30項目）

スマホで使える、30項目・3段階回答のエゴグラム簡易版テストです。

## 使い方（ローカルで確認）
- このフォルダをそのまま開き、簡易サーバーで起動します（ブラウザの `file://` 直開きでも動きますが、環境によっては `fetch` が制限されるためサーバー推奨です）。

例：Python
```bash
cd egogram_app
python -m http.server 8000
```
`http://localhost:8000` を開きます。

## GitHub Pagesで公開（推奨：/docs方式）
1. リポジトリを作成
2. このフォルダの中身をリポジトリ直下に配置（または `docs/` 配下に配置）
3. GitHubの Settings → Pages
4. Deploy from a branch → Branch: main / Folder: /(root) もしくは /docs

公開URLでスマホから利用できます。

## 状態保存（A案）
- アプリ起動時は必ずHomeから開始
- 未完了データがある場合のみ、Homeに「前回の途中から再開」が表示されます
- 「もう一度（最初から）」で回答データを削除します
