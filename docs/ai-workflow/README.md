# AI エージェント開発ガイド

Planner・Generator・Evaluator が、1つの GitHub Issue を使って開発を進めます。ユーザーは **起票された指示書の承認**と、**成果物の最終レビュー・マージ**を担当します。

## 作業の流れ

```mermaid
flowchart TD
    Request["ユーザーが Planner に依頼する"] --> Plan["Planner が指示書を Issue に載せる"]
    Plan --> Review{"ユーザーが Issue 本文を確認"}
    Review -->|修正を依頼| Plan
    Review -->|承認| Build["Generator が実装・検証する"]
    Build --> Handoff["Issue に対象コミットと検証結果をコメント"]
    Handoff --> Evaluate["Evaluator が別セッションで評価する"]
    Evaluate --> Decision{"受入条件の判定"}
    Decision -->|全条件が合格| PR["Generator がドラフト PR を作成する"]
    Decision -->|修正が必要で上限内| Build
    Decision -->|未達のまま上限に到達| Hold["Issue に理由を残し、人の判断を待つ"]
    PR --> Merge["人がレビューしてマージする"]
```

| 役割 | 担当すること |
| --- | --- |
| **Planner** | 依頼を対話で具体化し、作業規模の見込みと根拠を伝える。ユーザーが選んだ評価方法と回数の上限を [Issue 指示書テンプレート](../../.agents/skills/planner/assets/issue-instructions.md)にまとめ、起票後は承認を待つ。 |
| **Generator** | 承認された Issue から作業ブランチを切り、調査・実装・検証を行う。アプリを変更したら `react-fsd-template/` で `npm run lint`、`npm run build`、`npm test` を実行し、対象コミットと結果を Issue に残す。 |
| **Evaluator** | 別セッションで指定されたコミットを確認し、受入条件ごとの合格・不合格・未確認と根拠を Issue に残す。不合格なら再現手順を添える。 |

## 最初の1件を進める

1. **依頼する。** Codex で `$planner` を使い、「変更したい画面や機能」と「期待する動作」を伝えます。Figma の対象フレームや検証環境など参照先があれば一緒に共有します。
2. **Issue を確認する。** Planner が共有した URL を開き、変更範囲、受入条件、評価方法と上限を確認します。相違がなければ「この内容で進めて」と伝えます。Planner が Issue の承認欄を `承認済み` に更新すると、Generator が着手できます。
3. **成果物をレビューする。** 受入条件を満たしたら、Generator が元の Issue に紐づくドラフト PR を作成します。人が差分と評価結果を確認し、マージします。

Issue 本文の「進行状況」では、**指示書確認待ち → 実装待ち → 実装中 → 評価待ち → PR レビュー待ち**のどこにいるかを確認できます。引き継ぎと評価の根拠は同じ Issue のコメントに残ります。未達のまま上限に達した場合や環境・権限の問題で続けられない場合は、`保留` にして理由と状況を記録します。

## 評価の起動方法

- **別セッションで起動する。** Generator の引き継ぎ後に、Evaluator に Issue の URL を渡します。Playwright などで画面を操作する場合は、Issue で合意した検証環境と手順を使います。
- **ローカル Codex CLI で自動起動する。** 読み取り専用で確認できるタスクでは、Planner に自動起動を希望することを伝えます。Issue に `ローカル Evaluator の自動起動: 有効` を記載し、ユーザーが指示書を承認したあと、Generator が専用コマンドで引き継ぐと hook が起動します。設定やコマンドは [ローカル Evaluator の手順](../../.codex/README.md)を参照してください。

修正後の再評価は、未達だった条件と差分の影響を受ける条件に絞ります。変更範囲や評価方法を見直す場合は、Planner が同じ Issue を更新し、ユーザーが再度承認します。

作業上のルールと機密情報の取り扱いは [AGENTS.md](../../AGENTS.md)、仕様書や設計書の配置先は [`docs/design/`](../design/README.md) を参照してください。
