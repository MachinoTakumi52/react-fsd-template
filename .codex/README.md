# ローカル Evaluator

Codex CLI に ChatGPT アカウントで、GitHub CLI (`gh`) に対象リポジトリへコメントできるアカウントでログインします。Node.js はアプリと同じバージョンを使います。Codex CLI の `/hooks` でこのリポジトリの hook を確認し、信頼してください。

Planner は読み取り専用で確認できるタスクについて、Issue の指示書と引き継ぎを Codex に渡し、判定を同じ Issue に投稿することにユーザーが合意したら、指示書の項目を `- ローカル Evaluator の自動起動: 有効` にします。初回評価は1回とし、`修正後の再評価の上限` は半角数字で記入します。

Generator はユーザーが Issue の指示書を確認し、本文に `- 指示書の承認: 承認済み` が記録されたら着手します。対象の変更をコミットし、変更の要点、検証結果、未確認事項を機密情報を含まない Markdown ファイルにまとめ、ローカル Codex CLI からリポジトリのルートで次を実行します。

```sh
node .codex/evaluator.mjs handoff 123 origin/main /tmp/evaluator-handoff.md
```

`123` は対象 Issue、`origin/main` は作業の起点です。引き継ぎの投稿が成功すると、hook が評価対象のコミットを別の作業ツリーで開き、独立した `codex exec` を1回実行します。OpenAI API キーは使いません。hook が利用できない場合は、出力 `EVALUATOR_HANDOFF` の後ろにある Issue 番号とコメント ID を使い、`node .codex/evaluator.mjs evaluate 123 <コメントID>` で起動できます。

評価開始と判定は同じ Issue にコメントされます。同じ GitHub アカウントの開始コメントから評価回数と対象コミットを確認し、同じローカルクローンでは Issue ごとの並行起動を防ぎます。評価は読み取り専用で最長5分です。ブラウザ操作など実行できなかった確認は「未確認」とし、必要なら別途確認してください。クレジット残高の取得や、更新後の自動再起動は行いません。
