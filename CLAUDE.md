# CLAUDE.md — 記憶の栞 - SHIORI -

> このファイルは本プロジェクトの **設計書兼ルールブック** である。
> 実装・提案・レビューのすべてにおいて、Claude は常にこのファイルを参照し、記載ルールを遵守すること。
> 仕様変更が発生した場合は、コードより先にこのファイルを更新する。

---

## 0. Claude への作業ルール（最優先）

- 返答・コメント・コミットメッセージ以外のドキュメントは **日本語** で書く（コード上の識別子は英語）。
- 実装は **Development Phases（§6）の現在フェーズの範囲** に限定する。先のフェーズの機能を勝手に先取りしない。
- 世界観（§1）を壊す UI 文言・演出（派手な通知、ゲーム的な効果音、ポップアップ連打、絵文字多用など）を追加しない。
- **ネタバレ管理**：第4章未満の画面・文言に「仮想空間」「データセンター」「サンクチュアリ」等の真相ワードを露出させない。灯の裏の意味（§5.6）や暦の「観測第◯日」表示（§5.5）も第4章までは出さない。
- ファイル削除・上書き・`git commit` / `git push` はユーザーの許可を得てから行う。
- `.env` 等の秘密情報をコード・ログ・コミットに含めない。

---

## 1. Project Vision & Worldview

### 1.1 概要

| 項目 | 内容 |
| --- | --- |
| アプリ名 | 記憶の栞 - SHIORI - |
| 種別 | 学習習慣化・ポモドーロタイマー Web アプリ |
| 開発背景 | 大学の講義課題としての個人開発 |
| キャッチコピー | 「静かな縁側で、今日の学びを綴る。」 |

### 1.2 テーマ・世界観

- **表の顔**：「田舎の古民家の縁側でゆっくり勉強する」落ち着いた **和モダン（和風×現代）** の学習記録アプリ。
- **裏の顔（ダブルミーニング）**：学習時間（獲得ポイント）が貯まり章が進むにつれ、
  **「ここはすでに文明が終わった後、かつての美しい日本の日常と人間の『学び』を永遠に保存するために作られた仮想空間（デジタル・サンクチュアリ）である」**
  という真実が徐々に明らかになる、**静かな SF・ミステリー**構成。
- 物語は「驚かせる」のではなく「静かに気づかせる」。違和感 → 疑念 → 痕跡 → 真実 の順に、少しずつ滲ませる。
- 「学ぶこと」そのものが、失われた人類の営みを保存・継承する行為である — というのがテーマの核。ユーザーの学習行為は物語上で肯定される。

### 1.3 ターゲット・利用シーン

- 紙の参考書・ノートと併用し、PC／タブレットをデスク横に **「置き時計・インテリア」** として表示し続ける学生・社会人。
- **静寂と没入感を最優先**。過度な通知・派手なゲーミフィケーションは避ける。
- 長時間表示を前提とするため、省電力・目に優しい配色・焼き付き防止を意識する。

### 1.4 用語集（Glossary）

UI 文言・変数名はこの対応表に従う。

| 用語（UI表記） | 読み | 意味 | コード上の名称 |
| --- | --- | --- | --- |
| 記憶の灯（灯） | きおくのあかり | 学習で得て、縁側に「灯す（使う）」通貨。物語の進行には影響しない | `akari` |
| 灯す | ともす | 灯を使って設え等を手に入れること | `spendAkari` |
| 設え | しつらえ | 灯で縁側に置ける調度品（風鈴の柄・座布団・灯籠・蚊遣り豚等） | `Furnishing` |
| 積み重ね | — | 累積勉強時間（実際に集中した時間。ボーナスは含まない）。章と呼び名の基準 | `totalStudyMinutes` |
| 学習日数 | — | 現実で1分以上記録した日の累計（連続でなくてよい）。章の条件に使うが、**画面には数字を出さない** | `studyDays` |
| 滞在日数 | たいざいにっすう | アプリ内の暦。勉強1時間で1日進む（「滞在42日目」） | `stayDay` |
| 作中の日付 | — | 暦に対応する夏の日付（6月21日〜8月31日をループ） | `inWorldDate` |
| 呼び名 | よびな | 累積勉強時間に応じたユーザーの段階（レベル相当・全9段階） | `Title` / `titleRank` |
| 栞 | しおり | 解放されるストーリー文書（手紙・観測ログ）の総称 | `StoryDocument` |
| 律動 | りつどう | ポモドーロモード（25分集中 / 5分休憩 等） | `mode: "ritsudo"` |
| 無窮 | むきゅう | フリー計測モード（ストップウォッチ型） | `mode: "mukyu"` |
| 共鳴 | きょうめい | 指定科目で学習した際のボーナス（×1.2） | `resonance` |
| 共鳴科目 | — | 共鳴ボーナス対象として選ばれた科目 | `resonanceSubjectId` |
| ふりかえり | — | セッション終了時の一言メモ（任意） | `reflection` |
| 羅針盤チャート | — | 科目別バランスを示す和柄レーダーチャート | `CompassChart` |
| 記憶の匣 | きおくのはこ | 蔵・郵便受けに収められた文書とコレクション | `archive` |
| 日常の断片 | — | 収集アイテム（蚊取り線香・古い切符・壊れたラジオ等） | `Fragment` |
| お務め | おつとめ | デイリー／ウィークリーミッション | `Mission` |
| 木札 | きふだ | ミッション1件の表示カード | `MissionTag` |
| 朱印 | しゅいん | ミッション達成の印 | `sealed` |
| 遠くの灯り | — | 他ユーザーの気配を表す風景内の灯（Phase 1〜3 は擬似） | `DistantLights` |
| 観測者 | かんそくしゃ | 物語上の管理者／ユーザー自身を示唆する存在 | — |
| サンクチュアリ | — | 真相：仮想保存領域（**第4章以降のみ表記可**） | — |

---

## 2. Tech Stack & Architecture

### 2.1 技術スタック

| 領域 | 採用技術 |
| --- | --- |
| フレームワーク | Next.js（App Router, 最新安定版） / React |
| 言語 | TypeScript（`strict: true`） |
| スタイリング | Tailwind CSS（v4 想定：`globals.css` の `@theme` でデザイントークン定義） |
| フォント | `next/font/google`（Noto Serif JP / Noto Sans JP / 等幅フォント） |
| 音声 | Web Audio API |
| 描画 | CSS / SVG / Canvas 2D（重い 3D ライブラリは原則不採用） |
| ホスティング | Vercel |
| バージョン管理 | GitHub |
| 永続化（初期） | モックデータ + LocalStorage |
| 永続化（将来） | Supabase（Auth + Postgres）、必要に応じ Prisma |

### 2.2 ディレクトリ構成

```
siori/
├─ CLAUDE.md
├─ public/
│  ├─ audio/                 # 環境音ループ素材（ライセンス表記必須）
│  └─ images/                # 省電力モード用静止画・テクスチャ（和紙等）
└─ src/
   ├─ app/
   │  ├─ layout.tsx          # ルートレイアウト：フォント・Providers・AmbientAudio・ページ遷移
   │  ├─ globals.css         # Tailwind / @theme トークン / 和紙テクスチャ
   │  ├─ page.tsx            # / 玄関
   │  ├─ (sanctuary)/        # ログイン後の空間（共通ナビ・認証ガード）
   │  │  ├─ layout.tsx
   │  │  ├─ engawa/page.tsx
   │  │  ├─ study-book/page.tsx
   │  │  ├─ archive/page.tsx
   │  │  ├─ missions/page.tsx
   │  │  └─ ending/page.tsx  # 第5章到達ガード付き
   │  └─ not-found.tsx
   ├─ components/
   │  ├─ ui/                 # 汎用UI（Button, Modal, Toggle, Slider, VerticalText...）
   │  ├─ layout/             # Navigation, PageTransition, ThemeToggle
   │  ├─ canvas/             # SceneryCanvas（背景3層）, SkyLayer, ParticleCanvas, MidgroundLayer, Train, DistantLights, ForegroundFrame, WindChime, TeaSet, GlitchOverlay, scenery.css
   │  ├─ timer/              # FocusTimer, ModeSelector, SubjectSelector, SessionResultModal
   │  ├─ audio/              # AmbientMixer, MixerPanel
   │  ├─ study-book/         # CompassChart, StudyCalendar, DayReflectionList
   │  ├─ archive/            # LetterViewer, FragmentGallery
   │  ├─ missions/           # MissionTag, ShuinStamp
   │  ├─ setsurae/           # FurnishingPanel, FurnishingItem（灯で設えを灯す）
   │  └─ ending/             # 観測塔のクライマックス演出
   ├─ features/              # ドメインロジック（UI非依存・純粋関数中心）
   │  ├─ timer/              # タイマー状態機械, useFocusTimer
   │  ├─ akari/              # 灯の獲得計算 calcAkari()・残高計算・消費
   │  ├─ titles/             # 呼び名判定 getTitle()
   │  ├─ calendar/           # 暦（滞在日数・作中の日付・ループ）getCalendar()
   │  ├─ story/              # 章判定 getChapter(), 解放判定
   │  └─ missions/           # 達成判定
   ├─ data/                  # 静的マスタ（章・呼び名・ストーリー本文・断片・設え・ミッション定義・ゲスト用サンプル）
   ├─ lib/
   │  ├─ repositories/       # 永続化の抽象層（§2.4）
   │  │  ├─ types.ts         # Repository インターフェース
   │  │  ├─ local/           # LocalStorage 実装
   │  │  └─ supabase/        # Phase 4 で追加
   │  ├─ storage.ts          # LocalStorage の安全なラッパー（SSR/例外対策）
   │  └─ date.ts             # 日付ユーティリティ（ローカル日付キー "YYYY-MM-DD"）
   ├─ stores/                # クライアント状態（Context + useReducer または Zustand）
   ├─ hooks/                 # usePowerSaving, useReducedMotion, useWakeLock 等
   └─ types/                 # ドメイン型定義（§5.7）
```

### 2.3 状態管理の方針

- **サーバー状態とクライアント状態を分離**して考える。Phase 1〜3 は全てクライアント側だが、Phase 4 でサーバー化する前提で境界を引く。
- グローバル状態は以下の3つに限定する：
  1. `SettingsStore`：テーマ、省電力モード、環境音の音量、律動の時間設定
  2. `ProgressStore`：累積勉強時間・学習日数・現在章・呼び名・灯の残高・解放済み文書／断片・所持している設え
  3. `TimerStore`：稼働中セッション（ページ遷移しても保持）
- 環境音（`AmbientAudioProvider`）は **ルートレイアウト** に配置し、ページ遷移で音が途切れないようにする。
- 派生値（累積勉強時間・学習日数・現在章・呼び名など）は保存せず、**セッション履歴から計算**する（単一の真実の源）。灯の残高は **獲得・消費の台帳（`AkariTransaction`）から計算** する。ただしパフォーマンス上必要なら `ProgressStore` にキャッシュ可。

### 2.4 データ永続化（Repository パターン）

- UI・Store は **Repository インターフェースのみ** に依存し、LocalStorage / Supabase の実装を直接触らない。
- 実装の切替は `lib/repositories/index.ts` の1箇所で行う。

```ts
// lib/repositories/types.ts
export interface SessionRepository {
  list(userId: string, range?: { from: string; to: string }): Promise<StudySession[]>;
  create(session: Omit<StudySession, "id">): Promise<StudySession>;
  updateReflection(id: string, reflection: string): Promise<void>;
}
export interface SubjectRepository { /* list / create / update / archive */ }
export interface ProgressRepository { /* get / unlock */ }
export interface MissionRepository { /* listProgress / seal */ }
export interface AkariRepository { /* listTransactions / earn / spend */ }
export interface InventoryRepository { /* listOwned / acquire / place */ }
export interface SettingsRepository { /* get / save */ }
```

- 将来の非同期 DB に備え、LocalStorage 実装でも **メソッドは Promise を返す**。
- LocalStorage キーは `shiori:v1:<entity>` 形式。スキーマ変更時はバージョンを上げ、マイグレーション関数を用意する。
- LocalStorage アクセスは必ず `"use client"` コンポーネント内・`useEffect` 後に行い、SSR／ハイドレーション不一致を防ぐ。
- ID は `crypto.randomUUID()`、日時は ISO 8601 文字列で保存（Supabase の `uuid` / `timestamptz` にそのまま移行できる形）。

### 2.5 認証（段階的）

- Phase 1〜3：**擬似ログイン**（ローカルユーザーを1件作成し LocalStorage に保持）。
- 「ゲスト体験」：サンプルデータ（`data/guestSeed.ts`）を投入したゲストユーザーで即ログイン。プレゼン用に章を任意に切り替えられるデバッグパネル（開発時 / ゲスト時のみ表示）を用意する。
- Phase 4：Supabase Auth に置換。ローカルデータのアカウントへの移行（インポート）導線を用意する。

---

## 3. Routing & Page Specifications

古民家の各空間を **明確なページ遷移** で移動する体験として設計する。

| パス | 空間名 | 役割 | アクセス条件 |
| --- | --- | --- | --- |
| `/` | 玄関 | タイトル画面 | 誰でも |
| `/engawa` | 縁側 | メイン・集中空間 | ログイン後 |
| `/study-book` | 書斎 | 学習帳・分析 | ログイン後 |
| `/archive` | 蔵・郵便受け | 記憶の匣 | ログイン後 |
| `/missions` | お務め | 日課・誓約 | ログイン後 |
| `/ending` | 観測塔 | 真実の解明 | **第5章到達時のみ**（未到達はナビに表示せず、直アクセスは `/engawa` へリダイレクト） |

### 3.1 `/` 玄関（タイトル画面）

- Web アクセス時に最初に表示。
- 要素：タイトルロゴ「記憶の栞 - SHIORI -」、キャッチコピー「静かな縁側で、今日の学びを綴る。」
- ボタン：**ログイン** / **新規登録** / **ゲスト体験（サンプルデータ入り）**（ワンクリックで `/engawa` へ）。
- ログイン済みなら「縁側へ上がる」導線を表示。
- 演出：引き戸が開くようなフェードで縁側へ遷移。

### 3.2 `/engawa` 縁側（メイン・集中空間）

- ログイン後に最初に開く画面。
- **動的風景キャンバス**（§4.3）を背景全面に表示。
- **集中タイマー**
  - 律動（ポモドーロ）：既定 25分集中 / 5分休憩、4サイクルごとに長休憩 15分。時間は設定で変更可。
  - 無窮（フリー計測）：開始〜停止までを計測。
  - タイマーは **開始時刻のタイムスタンプ基準** で残り時間を計算する（`setInterval` の累積に頼らない。タブ非アクティブ時のズレ防止）。
  - 稼働中の状態は `TimerStore` + LocalStorage に保持し、リロード・ページ遷移でも復元する。
  - 可能なら Screen Wake Lock API で画面スリープを抑止（設定で ON/OFF）。
- **科目選択**：学習科目を選んで開始。共鳴科目で学習すると **共鳴ボーナス ×1.2**。
- **置き時計の暦**：時計の近くに作中の日付（例：「八月一日」）を小さく添える（§5.5）。
- **ToDo（短冊）機能は実装しない**。余白と置き時計としての美しさを優先する。
- **設え**：灯で手に入れた調度品（風鈴の柄・座布団・灯籠等）を縁側に置ける。設えパネルは周縁 UI として扱い、フォーカスモード中は表示しない。置きすぎて余白が失われないよう、同時に置ける数に上限を設ける。
- **フォーカスモード**：タイマー稼働中は周縁 UI（ナビ・科目選択・ミキサー等）がフェードアウトし、時計と風景だけになる。マウス移動／タップで一時的に再表示。
- **セッション終了時**：今回の勉強時間と獲得した灯（内訳：基本・共鳴・完走）、「一言ふりかえりメモ（任意）」の入力モーダルを表示。スキップ可。呼び名が変わってもここでは知らせない（§5.4）。
- 通知：終了時は控えめな音（風鈴等）と画面内表示のみ。ブラウザ通知は設定で明示的に ON にした場合だけ。

### 3.3 `/study-book` 書斎（学習帳・分析）

- **羅針盤チャート**：週間／月間の科目別学習時間バランスを和柄のレーダーチャートで可視化（SVG 自作を基本。ライブラリ利用時もスタイルは和モダンに合わせる）。
- **カレンダー形式の学習ログ**：日ごとの学習量を濃淡（抹茶色のグラデーション）で表示。
- 日付選択でその日のセッション一覧と「一言メモ」を振り返れる。
- 週・月の切り替え、合計時間・合計灯のサマリー。

### 3.4 `/archive` 蔵・郵便受け（記憶の匣）

- **ストーリー文書（栞）**：累積勉強時間と学習日数で解放される手紙・観測ログを閲覧（灯では解放できない）。
  - 手紙・ログの宛名には、そのとき（解放時点）の呼び名が入る（§5.4）。
  - **縦書き**（`writing-mode: vertical-rl`）・和紙風 UI。
  - 未解放文書は封をされた状態で表示（タイトルも伏せる）。新着は朱色の小さな印で示す。
  - 章が進むと文書の書式が変化する（手書き風の手紙 → 等幅の観測ログ）。
- **日常の断片（コレクション図鑑）**：蚊取り線香、古い切符、壊れたラジオ等。未収集はシルエット表示。物語に関わる断片は勉強時間で解放し、それ以外の一部は灯と交換できる（「灯しますか」と静かに確認してから消費）。各断片に短い解説文（後半の章で解説の意味が反転する仕掛けを入れてよい）。

### 3.5 `/missions` お務め（日課・誓約）

- デイリー／ウィークリーミッションを **木札** のリストで表示。
- 達成すると **朱印** が押されるアニメーション（省電力モード時は静的表示）→ 灯を獲得。
- 達成判定はセッション記録から自動判定。報酬受け取りはユーザーが木札をタップして行う（朱印を押す体験）。
- 例：「今日、25分の律動を1回務める」「ふりかえりを3日続けて綴る」「今週、3科目に触れる」。

### 3.6 `/ending` 観測塔（真実の解明）

- **第5章到達時に解放**される特別ページ。
- 仮想空間（サンクチュアリ）の真実が明かされるクライマックス演出：夜明けの光、光の粒子、管理者（観測者）からの最後の記録。
- 暦の本当の日数（文明が終わってから数えた「観測第◯◯◯◯◯日」）が明かされる。
- ユーザーの累積勉強時間・記録数・これまでに灯した灯の総数を「保存された学びの総量」として提示し、物語と現実の学習を結びつける。
- 一度閲覧後もいつでも再訪可能。演出スキップ可。

### 3.7 共通レイアウト

- ナビゲーション：古民家の間取りを模した控えめなメニュー（縁側／書斎／蔵／お務め／〔観測塔〕）。
- 共通配置：環境音ミキサー、テーマ（昼/夜）切替、省電力モードトグル。
- 現在の呼び名と滞在日数（例：「逗留者 ・ 滞在42日目」）、灯の残高を控えめに表示する（数字を強調しすぎない）。累積勉強時間の「◯時間」という数字は前面に出さず、書斎でのみ確認できる。

---

## 4. Design System & Immersion Rules

### 4.1 カラーパレット

Tailwind のデザイントークンとして `globals.css` の `@theme` に定義し、**コード内で生の HEX を直書きしない**。

| トークン | 用途 | 目安色 |
| --- | --- | --- |
| `--color-kinari` | ライトモード背景（生成り・和紙） | `#F4EFE4` |
| `--color-washi` | カード・紙面 | `#FBF8F1` |
| `--color-sumi` | ダークモード背景（墨色） | `#1C1C1E` |
| `--color-aitetsu` | ダークモード面（藍鉄色） | `#2B3A4A` |
| `--color-ink` | 本文文字（ライト） | `#2E2A25` |
| `--color-matcha` | アクセント（抹茶・深緑） | `#5B7A4B` |
| `--color-shu` | 朱色（朱印・新着バッジのワンポイントのみ） | `#C8452D` |
| `--color-hikari` | 淡い光の粒子（終盤 SF 演出） | `#DDEFFF` |

- ライトモード ＝ **昼の縁側**、ダークモード ＝ **夜の縁側**。`class` ベースで切替（OS 設定を初期値）。
- 朱色は **面積を極小** に保つ（印鑑・バッジのみ）。
- SF 系の色（`hikari`、走査線のシアン系）は **第4章以降のみ** 使用する（第3章の走査線ノイズは無彩色）。

### 4.2 タイポグラフィ

| 用途 | フォント | Tailwind |
| --- | --- | --- |
| 見出し・物語文書・ロゴ | Noto Serif JP（明朝体） | `font-serif` |
| UI 操作部・本文 | Noto Sans JP（ゴシック体） | `font-sans` |
| タイマー数字 | Inter ExtraLight（200）＋ `tabular-nums` ＋ `tracking-[0.15em]` | `font-timer` |
| 観測ログ・数値表示 | 等幅フォント（JetBrains Mono）＋ `tabular-nums` | `font-mono` |

- タイマー数字は桁ブレしないよう `tabular-nums` 必須。ゼロに点や斜線の入る書体は使わない（置き時計としての品位を優先）。背後にごく淡い光彩（`text-shadow`）を添えて視認性を確保する。
- 縦書き文書では約物・数字の向きに注意（`text-combine-upright` を必要に応じ使用）。

### 4.3 背景描画・環境アニメーション（風景キャンバス）

縁側から見える田舎風景を描画する。実装は `components/canvas/SceneryCanvas.tsx` に集約する。

#### 4.3.1 アートスタイル（視覚コンセプト）

- **スタイル**：「和紙の切り絵・フラットイラスト調（Minimalist Japanese Modern Papercut & Silhouette Art）」。
- リアルさ・アニメ調の過剰な描き込み・ドット絵は採用しない。色数を絞った面（レイヤー）と淡いグラデーションで構築する。
- デスク横の「置き時計」として視界の邪魔にならず、中央のタイマー数字が際立つ余白とコントラストを保つ。
- **質感**：画面全体に SVG フィルター（`feTurbulence` 等）による極めて微細な「和紙の繊維ノイズ」をうっすら重ねる。
- **空気遠近法**：遠くのレイヤーほど空の色に溶け込むよう淡く霞ませ、手前の縁側ほど濃い墨色・木目色にする（`color-mix()` で空の色と地の墨色を混ぜる比率をレイヤーごとに変える）。
- **被写界深度**：遠くの山並み・集落には `feGaussianBlur`（約1〜2px 相当）と低い不透明度を掛け、手前の草木はくっきりした濃いシルエットにしてピントの差を作る。
- **光と影（逆光）**：外の光に対して室内は薄暗い。柱・障子の桟・軒は墨茶〜黒に近い逆光シルエットにし、内側へ落ちる影（`drop-shadow`）と、外光側の縁にごく細いリムライトを入れて立体感を出す。
- **ハレーション**：画面上方から差し込む柔らかな光の靄（`radial-gradient` ＋ `mix-blend-mode: screen`）と、空にある太陽（月）の光芒で、夏の湿度と眩しさを表す。時間帯ごとに位置・色を変える。
- **全体の見せ方**：風景は 100vw × 100vh のフルスクリーン。上下に太い枠（帯）は置かず、軒と板の間の「暗がり」と周辺減光（ビネット）の上に UI の文字を浮かべる。

#### 4.3.2 3層レイヤー構造（外部画像なしの完全コード描画）

奥から手前へ、SVG と HTML5 Canvas を組み合わせて以下の3層を重ねる。

**第1層：最背面 — 空・光・環境パーティクル（CSS グラデーション ＋ Canvas）**

- **空のグラデーション**：章（第1〜5章）と時間帯（昼・夕方・夜・夜明け）に応じて滑らかに変化する。第1〜3章は時間帯の空に章の色味を重ね、第4章以降は章固有の空を優先する（§5.3）。暦（滞在日数）の進み具合では空を変えない。
- **Canvas パーティクル（章ごとに変化）**
  - 第1・2章：木漏れ日の淡い光の玉ボケ、風に舞う葉のシルエット。
  - 第3章：夜空に瞬く星々と、庭先をゆらゆら舞う蛍の光。
  - 第4・5章（SF 演出）：空の奥に浮かぶ幾何学的な星座ライン、地上から空へ静かに昇るデジタルな光の粒子（データ片）。
  - 実装上の注意：地上・庭先に属する粒子（舞う葉・蛍・データ片）は、最背面に置くと田畑に隠れるため、中景 SVG の手前にもう1枚 Canvas を重ねて描く（空の粒子＝玉ボケ・星・星座ラインのみ最背面）。

**第2層：中景 — 田舎の原風景・他者の気配・SF ギミック（動的 SVG）**

- **遠景シルエット**：重なり合う山並み、田んぼのあぜ道、電柱と緩やかに垂れる電線を切り絵調の SVG パスで描く。電柱には腕木と碍子（がいし）を描き込み、形は単純な矩形にしない。
- **田んぼの水面**：張られた水に空の色がうっすら映り込むグラデーションと、横に流れる淡い光のきらめきで表す。あぜ道は遠近法で消失点に向かって収束させる。
- **一両編成の電車**：数十秒〜数分に1回、遠くの線路を横切る。第2章以降は窓に誰も乗っていない無人のシルエット。
- **遠くの灯り（他ユーザーの気配）**：遠くの集落や駅のホームに、オンラインの他ユーザー数に応じた小さな温かい光（提灯・窓明かり）が静かに明滅する。Phase 1〜3 は擬似データ、Phase 4 で実際のオンライン数と連動。灯籠を灯すと一つ増える。
- **章進行による変化**：第3章までは半透明の霧（SVG）が遠景を覆う。第4章到達時に霧が晴れ、山の向こうに巨大なデータセンターの塔やアンテナの遺構シルエットが現れる（遺構は第4章未満では DOM にも出さない）。

**第3層：最前景 — 古民家の縁側フレーム（SVG ＋ CSS アニメーション）**

- **構図**：古民家の室内から、開け放たれた障子と縁側越しに外の風景を見ている一人称視点。
- **オブジェクト**：左右の木枠の柱、下部の縁側の板の間、上部の軒先と吊るされた風鈴、縁側の先の庭に生えるススキ・草。
- **柱・軒・障子の桟**：逆光の墨茶色シルエット（§4.3.1）。軒は垂木（たるき）の木口が並ぶ輪郭にし、平らな帯にしない。
- **障子の和紙**：真っ白のベタ塗りにせず、外光が透けて柔らかく発光する温かい乳白色のグラデーション（不透明度を落とし、ぼかした光彩を添える）。
- **板の間**：外の空や庭の光が床面に映り込み、「奥（外側）が明るく、手前（室内側）に向かって深い暗がりに落ちる」グラデーション。板目の継ぎ目は奥ほど詰まる遠近で、繊細な陰影を付ける。
- **風鈴・草木**：単純な幾何学図形ではなく、有機的な曲線を持つ精密なパスで描く（風鈴はガラスの椀・舌・短冊、草はススキの穂と弧を描く葉）。
- **微細なアニメーション**：CSS `keyframes` で、風鈴の短冊や軒先の草木が風に吹かれて不規則にゆっくり揺れる。
- **休憩モード連携**：律動の休憩中は、縁側の板の間に「湯気が立ち上る湯呑みと和菓子」の SVG がフェードインする。
- **設え**：ユーザーが置いた調度品（風鈴の柄、座布団・蚊遣り豚、庭の灯籠など）もこの層に置く（Phase 3）。

#### 4.3.3 Props

| Prop | 型 | 役割 |
| --- | --- | --- |
| `chapter` | `ChapterId` | 章 |
| `timeOfDay` | `"day" \| "evening" \| "night" \| "dawn"` | 時間帯（実時刻から `features/scenery/getTimeOfDay()` で算出） |
| `isPowerSaving` | `boolean` | 省電力モード（§4.4） |
| `isResting` | `boolean` | 休憩中（湯呑みと和菓子を表示） |
| `isWireframeMode` | `boolean` | エンディング用ワイヤーフレーム化（§4.5） |
| `distantLightCount` | `number` | 遠くの灯りの数 |

**縁側での使い方（`components/canvas/EngawaScenery.tsx`）**

- 風景の時間帯は、実時刻とテーマ（昼/夜の縁側）から `features/scenery/resolveSceneryTime()` で決める。UI の文字色はテーマに従うため、空の明るさをテーマに揃えて可読性を保つ。
  - 夜の縁側：常に夜空。
  - 昼の縁側：実時刻の空（夜明け・昼・夕方）。実時刻が夜のときは夕方の空で代える。
- 縁側ではヘッダー・フッターを独立したバーにせず、フルスクリーンの風景の上部（軒とビネットの暗がり）・下部（板の間の暗がり）に繊細な文字として直接浮かべる。テーマに関わらず明るい文字にする（`FrameTone`）。暗がりの深さは `scenery.css` の `--eave-h` / `--floor-h` とビネットで保証する。
- 操作 UI（律動/無窮・科目・始める）はすりガラス調のピル／リング（`backdrop-blur` ＋ 半透明の `washi` ＋ 極細の線）で統一する。四角い枠線で囲わない。「始める」は二重の極細リング（水引のイメージ）を持つすりガラスのトリガーボタンにする。
- テーマ・省電力は `<html>` に反映済みの値（`useDocumentDisplay`）から読み、テーマが確定する前（SSR 中）は風景を描かない。初回表示時に昼の空から夜の空へ補間が走るのを防ぐためで、色の補間は表示が落ち着いてから有効にする（`data-settled`）。
- タイマーと操作部の背後は、中景の手前に置いた淡い層（`.sc-veil`）で均してコントラストを保つ。

#### 4.3.4 ルール

- 色はすべて CSS 変数（`components/canvas/scenery.css`）で定義し、TS / SVG 内に生の HEX を書かない。空の色は `@property` で登録して章・時間帯の切替時に補間する。
- 電車の間隔・グリッチの頻度などの数値は `data/scenery.ts` に集約する。
- アニメーションは `transform` / `opacity` 中心で GPU 合成に乗せる。Canvas は `requestAnimationFrame` で、タブ非表示時（`document.hidden`）は停止する。
- 長時間表示前提のため、動きは **ゆっくり・小さく**。点滅・高速な動きは禁止。
- **パフォーマンス最適化ルール**（長時間表示しても端末が発熱・重くならないこと）
  1. SVG の `feTurbulence`（和紙ノイズ）は動く要素には適用せず、最前面の `pointer-events-none` な静止オーバーレイ1枚（`globals.css` の `body::after`）にのみ適用する。
  2. Canvas のパーティクル数は、同時に表示される全 Canvas の合計で **最大30個**（`data/scenery.ts` の `MAX_PARTICLES`）。描画ループは 30fps 前後に間引く。光のにじみ（グロー）は毎フレーム生成せず、事前に描いたスプライトを使い回す。
  3. `visibilitychange` を監視し、タブが非表示の間は Canvas ループ・CSS アニメーション・電車／グリッチのタイマーをすべて一時停止する。
  4. ぼかし（`feGaussianBlur` / `filter: blur`）・`drop-shadow`・`mix-blend-mode` は **動かない層にだけ** 使う。中景 SVG は「静止した遠景（ぼかしあり）」「動く層（電車・灯り）」「近景」の別々の `<svg>` に分け、動く要素の再描画でぼかしが再計算されないようにする。`backdrop-blur` は操作 UI の小さなピル・ボタンに限り、画面全体には使わない。
- 動作確認用に、開発時のみ表示されるプレビューページ `/dev/scenery`（章・時間帯・省電力などの切替）を用意する。本番ビルドでは 404 にする。

### 4.4 省電力モード（必須）

- トグル1つで **全アニメーションを停止し、章・時間帯に応じた静止画（または静的 CSS）に切替**。
- `prefers-reduced-motion: reduce` の場合は初期値を ON にする。
- バッテリー残量取得が可能な環境では、低残量時に省電力モードを控えめに提案してよい（自動切替はしない）。
- 全アニメーション系コンポーネントは `usePowerSaving()` を参照し、ON 時は描画ループを開始しないこと。
- 風景キャンバスは `isPowerSaving` が `true` のとき：
  1. Canvas の `requestAnimationFrame` ループを完全に止め、静止描画を1回だけ行う。
  2. すべての CSS アニメーションに `animation-play-state: paused` を適用する。
  3. 走査線グリッチや電車のタイマーを止め、「和紙の切り絵イラスト」の静止画として表示する。

### 4.5 SF 伏線演出（グリッチ・ワイヤーフレーム）

- **走査線ノイズ**：**第3章以降**、穏やかな風景の一部に **30秒〜1分に1回、0.15秒だけ** 微かな横線のグリッチノイズ（`clip-path` で帯状に切った走査線オーバーレイ）を走らせ、仮想空間である違和感を表す。
  - 第3章は墨色系の無彩色のノイズにとどめ、シアン系（SF 色）は第4章以降のみ使う（§4.1）。
  - 画面全体を覆わない・強く点滅させない（光過敏への配慮）。省電力モード / reduced-motion 時は無効。
  - 第2章以前では一切発生させない。
- **暦の乱れ**：第4章以降、暦の表示が一瞬乱れて「観測第◯◯◯◯◯日」が見える演出を入れる（§5.5）。
- **ワイヤーフレーム化モード**（`/ending` 用、`isWireframeMode`）：ON にすると切り絵の塗りが消え、藍色・緑・金のワイヤーフレーム（3D 空間の設計線）と光の粒子に変わり、仮想保存領域の正体を視覚的に種明かしする。

### 4.6 環境音ミキサー

- Web Audio API で以下を **個別に音量調整**：風鈴 / 雨音 / 遠くの踏切 / ラジオノイズ（初期から使える4種）。虫の声・川のせせらぎ等の追加音源は灯で解放する。
- 構成：`AudioContext` → 各音源 `GainNode` → マスター `GainNode` → 出力。ループ再生は `AudioBufferSourceNode` の `loop`。
- **ルートレイアウトに配置**し、ページ遷移で音を途切れさせない。
- ブラウザの自動再生制限に従い、初回はユーザー操作で `AudioContext` を resume する。
- 音量設定は `SettingsStore` に保存し、次回起動時に復元（ただし自動再生はしない）。
- 音源素材はフリー素材のライセンスを `public/audio/LICENSES.md` に記載する。ラジオノイズ等は合成生成も可。
- 章によって音の質感を変えてよい（例：第4章以降、ラジオノイズに微かな信号音が混ざる）。

### 4.7 ページ遷移演出

- 「古民家の部屋を移動する」感覚：**襖を引くような横スライド＋フェード**（300〜600ms、ease-out）。
- 派手なトランジション・バウンスは禁止。省電力 / reduced-motion 時はシンプルなフェードのみ。
- View Transitions API が使える場合は利用し、未対応ブラウザでは即時切替にフォールバック。

### 4.8 アクセシビリティ

- コントラスト比 WCAG AA を目安に（特に和紙背景上の淡い文字に注意）。
- キーボード操作可能（タイマー開始/停止は `Space` 等）。
- 装飾アニメーションは `aria-hidden`。タイマーの残り時間はスクリーンリーダー向けに過剰な読み上げをしない（`aria-live` は節目のみ）。
- レスポンシブ：PC / タブレット（横置き）を主対象、スマホは最低限の閲覧・操作を保証。

---

## 5. Story Progression & Data Models

### 5.1 進行の3つの軸

| 軸 | 基準 | 増減 | 役割 |
| --- | --- | --- | --- |
| 章 | 累積勉強時間 ＋ 学習日数 | 増えるだけ | 物語の大きな区切り・風景の変化 |
| 呼び名 | 累積勉強時間 | 増えるだけ | 章の間の細かい成長の実感 |
| 記憶の灯 | 勉強時間 ＋ 共鳴 ＋ 完走 ＋ お務め | 獲得して使う | 縁側に灯す通貨 |
| 暦（滞在日数） | 累積勉強時間（1時間＝1日） | 増えるだけ | 累積勉強時間を物語として見せる表示 |

- 累積勉強時間 ＝ 全セッションの `focusMinutes` の合計（ボーナスを含まない実際の時間）。ごまかせない「積み重ねの記録」として、章と呼び名はこれだけを基準にする。
- 灯をいくら貯めても使っても、物語の進行には影響しない。

### 5.2 記憶の灯（通貨）

**獲得**

```
1セッションの獲得灯 = floor(集中分数 × 共鳴倍率) + 完走ボーナス
  - 集中分数：休憩を除く実集中時間（分、切り捨て）
  - 共鳴倍率：共鳴科目なら 1.2、それ以外 1.0
  - 完走ボーナス：律動の1集中ブロック（25分）を中断せず完走するたびに +5灯
  - 1分未満のセッションは記録しない
＋ お務め（ミッション）の報酬
```

**使い道（灯す）**

| 種類 | 例 | 場所 |
| --- | --- | --- |
| 設え | 風鈴の柄、座布団、灯籠、蚊遣り豚 | 縁側（§3.2） |
| 日常の断片との交換 | 物語に関わらない断片 | 蔵（§3.4） |
| 環境音の追加 | 虫の声、川のせせらぎ | ミキサー（§4.6） |
| 灯籠を灯す | 遠景の「遠くの灯り」が一つ増える | 風景（§4.3） |

- 物語に関わる文書・断片は灯で手に入れられない（勉強時間で解放するのみ）。
- 使う前に「灯しますか」と静かに確認する。残高はマイナスにならない。
- 灯の獲得・消費はすべて台帳（`AkariTransaction`）に記録し、残高は台帳から計算する。
- 計算ロジックは `features/akari/` に純粋関数として実装し、単体テストの対象とする。
- 倍率・ボーナスは `data/balance.ts`、設えの価格は `data/furnishings.ts` に定数として集約し、調整しやすくする。

### 5.3 全5章の進行

累積勉強時間 **と** 学習日数（1分以上記録した日の累計。連続でなくてよい）の **両方** を満たすと章が進行し、背景ビジュアルと解放される記録が変化する。
アプリの目的は習慣化なので、短期間に詰め込んでも先へ進めないよう、学習日数の条件を設けている。

- 想定ペース：1日1時間前後で **約3〜5か月**（学習約150時間・90日以上）でエンディングに到達。
- 閾値は初期値。`data/chapters.ts` で調整する。

| 章 | タイトル | 必要累積勉強時間 | 必要学習日数 | 風景 | 物語上の段階 | 主な解放物 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 始まりの縁側 | 0h | 0日 | 穏やかな昼下がり | 平穏。「滞在のしおり」で縁側に迎えられる | 滞在のしおり、断片：蚊取り線香 |
| 2 | 夕暮れのあぜ道 | 15h | 7日 | 茜色の空 | 違和感。無人のまま走る一両電車 | 差出人不明の手紙、断片：古い切符 |
| 3 | 星降る古民家 | 50h | 21日 | 夜空と蛍 | 疑念。季節がループしている謎 | 日付の合わない日記、断片：壊れたラジオ、走査線ノイズ（無彩色）開始 |
| 4 | 霧の向こうの駅 | 100h | 45日 | 霧が晴れる | 痕跡。データセンターの遺構と管理者のログが出現 | 観測ログ（等幅書式）、遺構の出現、走査線がシアン系に |
| 5 | 夜明けの観測者 | 150h | 90日 | 朝日と光の粒子 | 真実。失われた日常と学びを保存する仮想領域 | 最終記録、`/ending` 解放 |

- **章の間を空白にしない**：1つの章が長いため、章の途中でも細かい閾値（例：数時間ごと、学習日数の節目ごと）で手紙・日記・断片を少しずつ解放し、次の章まで物語が止まらないようにする。各章につき文書3〜5通、断片2〜4個を目安とする。
- 勉強時間は足りているが学習日数が足りない場合は、「まだ縁側で過ごす日が足りないようだ」のような世界観に沿った控えめな表示にとどめる（残り日数を急かす表現はしない）。
- 第5章到達後も学習は続けられる。エンディング後の後日譚の手紙や季節の断片で、習慣が続くようにする（Phase 3 以降の拡張候補）。
- デモ・プレゼンでは、ゲスト体験のサンプルデータと章切替デバッグパネル（§2.5）で全章を確認できるようにする。
- 章は **後退しない**（累積勉強時間も学習日数も減らない。灯を使っても章は戻らない）。
- 章到達時は控えめな演出（風景がゆっくり移り変わる＋蔵に新しい手紙が届く）で知らせる。モーダルで強制的に割り込まない。
- 時間帯（実時刻）の空と章固有の空は合成する：第1〜3章は実時刻を反映しつつ章の色味を重ね、第4章以降は章固有の空を優先。

### 5.4 呼び名（ユーザーの段階）

数字の「Lv.」は使わない。累積勉強時間に応じて、手紙や観測ログの中でのユーザーの **呼ばれ方** が変わる。

| 段階 | 呼び名 | 累積勉強時間 | 到達できる章 |
| --- | --- | --- | --- |
| 1 | 旅の人 | 0h | 第1章〜 |
| 2 | 客人 | 5h | 第1章〜 |
| 3 | 逗留者 | 15h | 第2章〜 |
| 4 | 縁側の常連 | 30h | 第2章〜 |
| 5 | 住人 | 50h | 第3章〜 |
| 6 | 灯守 | 75h | 第3章〜 |
| 7 | 記録者 | 100h | 第4章〜 |
| 8 | 継ぐ者 | 125h | 第4章〜 |
| 9 | 観測者 | 150h | 第5章〜 |

- **ダブルミーニング**：最初は「迎えられる旅人」だったユーザーが、終盤には「記録する側」「観測者」へ変わり、自分がこの世界を保存する側だったと気づく。呼び名の変化そのものが伏線になる。
- 呼び名は「到達できる章」に達するまで上がらない（勉強時間が足りていても、学習日数が足りず章が進んでいなければ据え置く）。これにより「記録者」以降の呼び名が第4章より前に出ることを防ぐ。
- 呼び名が変わっても、通知・モーダル・効果音は出さない。次に届く手紙の宛名が変わっていることで静かに気づかせる。書斎では現在の呼び名を確認できる。
- 定義は `data/titles.ts`、判定は `features/titles/getTitle.ts`（純粋関数）。

### 5.5 暦（滞在日数と作中の日付）

累積勉強時間を「縁側で過ごした日数」として見せる。

```
滞在日数   = floor(累積勉強時間（分） / 60) + 1     // 勉強0時間 = 滞在1日目
作中の日付 = 6月21日（夏至）から (滞在日数 - 1) 日後   // 8月31日まで、72日で一巡
```

- エンディングの条件 150h が、ちょうど「滞在151日目」前後になる（第5章 ＝ 二度目の夏の終わり頃）。
- 現実の学習日数（章の条件）は画面に出さず、表に出す日数は **滞在日数だけ** にする。混同を防ぐため。

**章ごとの暦の見え方（季節のループ）**

| 章 | 暦の見え方 |
| --- | --- |
| 1〜2 | 「滞在◯日目・七月三日」と、穏やかな田舎の夏が進んでいく |
| 3 | 滞在73日目に8月31日を越えると、日付が6月21日に戻る（滞在日数は進み続ける）。日記の日付が合わない謎とつながる |
| 4 | 暦の表示がまれに乱れ、「観測第◯◯◯◯◯日」という別の数字が一瞬見える（§4.5） |
| 5 | 観測塔で本当の日数（文明が終わってから数えた日数）が明かされる |

- **ループは第3章以降でのみ起こす**。第2章のまま滞在73日目に達した場合は、作中の日付を8月31日で止める（「夏の終わりが続いている」状態）。第3章に入った時点で6月21日に戻す。
- 何周目の夏かは表示しない。日記や手紙の記述から気づかせる。
- 定数（起点の日付・周期・1日あたりの分数）は `data/calendar.ts`、計算は `features/calendar/getCalendar.ts`（純粋関数）。保存せず、累積勉強時間と現在章から毎回計算する。

### 5.6 記憶の灯の物語上の意味（ネタバレ管理）

- **第1〜3章**：縁側を彩る、ささやかな明かり。それ以上の説明はしない。
- **第4章以降**：灯は、この保存領域を維持しているエネルギー、つまり人の学びそのものだと明かされる。灯すたびに失われた日常の記憶が一つ保存され、そのおかげで風景が色褪せずに保たれている。
- 「遠くの灯り」は、ほかの誰かが学びを灯している証。
- 演出：第4章以降、設えや断片の解説文が「保存記録」としての意味に書き換わる（`hiddenDescription` の仕組みを使う）。

### 5.7 TypeScript 型定義案（`src/types/`）

```ts
// ===== 基本 =====
export type ID = string;          // UUID
export type ISODateTime = string; // "2026-11-18T10:00:00.000Z"
export type DateKey = string;     // ローカル日付 "2026-11-18"

export type ChapterId = 1 | 2 | 3 | 4 | 5;
export type TimerMode = "ritsudo" | "mukyu";
export type ThemeMode = "light" | "dark" | "system";

// ===== ユーザー =====
export interface User {
  id: ID;
  displayName: string;
  isGuest: boolean;
  createdAt: ISODateTime;
}

// ===== 科目 =====
export interface Subject {
  id: ID;
  userId: ID;
  name: string;        // 例: "数学"
  color: string;       // デザイントークン名（例: "matcha"）
  archived: boolean;
  createdAt: ISODateTime;
}

// ===== 学習セッション =====
export interface StudySession {
  id: ID;
  userId: ID;
  subjectId: ID | null;
  mode: TimerMode;
  startedAt: ISODateTime;
  endedAt: ISODateTime;
  focusMinutes: number;      // 休憩を除く実集中時間
  completedBlocks: number;   // 律動で完走した集中ブロック数
  resonance: boolean;        // 共鳴ボーナス適用有無
  earnedAkari: number;
  reflection?: string;       // 一言ふりかえりメモ（任意）
}

// ===== 稼働中タイマー（復元用） =====
export interface ActiveTimer {
  mode: TimerMode;
  subjectId: ID | null;
  phase: "focus" | "break" | "longBreak";
  phaseStartedAt: ISODateTime;
  pausedAt?: ISODateTime;
  accumulatedFocusMs: number;
  cycleCount: number;
}

// ===== 設定 =====
export interface RitsudoConfig {
  focusMinutes: number;      // 既定 25
  breakMinutes: number;      // 既定 5
  longBreakMinutes: number;  // 既定 15
  cyclesBeforeLongBreak: number; // 既定 4
}

export type AmbientSoundId =
  | "furin" | "rain" | "fumikiri" | "radio" // 初期から使える
  | "mushi" | "seseragi";                   // 灯で解放（以降も追加可）

export interface UserSettings {
  userId: ID;
  theme: ThemeMode;
  powerSaving: boolean;
  wakeLock: boolean;
  browserNotification: boolean;
  ritsudo: RitsudoConfig;
  resonanceSubjectId: ID | null;
  volumes: Record<AmbientSoundId, number> & { master: number }; // 0.0〜1.0
}

// ===== ストーリー =====
export interface Chapter {
  id: ChapterId;
  title: string;            // "始まりの縁側"
  subtitle: string;         // "穏やかな昼下がり"
  requiredStudyMinutes: number; // 累積勉強時間（分）
  requiredStudyDays: number;    // 学習日数（1分以上記録した日の累計）
  sceneryKey: string;       // 風景プリセットのキー
  enableGlitch: boolean;
}

export type DocumentFormat = "letter" | "diary" | "log"; // 手紙 / 日記 / 観測ログ

export interface StoryDocument {
  id: string;               // 静的マスタのため slug
  chapterId: ChapterId;
  order: number;
  title: string;
  format: DocumentFormat;
  sender?: string;
  body: string;             // 縦書き表示する本文（Markdown 不可・プレーン + 改行）
  unlock: UnlockCondition;
}

export interface Fragment {
  id: string;
  name: string;             // "蚊取り線香"
  description: string;
  hiddenDescription?: string; // 第4章以降に表示が変わる解説
  imageKey: string;
  unlock: UnlockCondition;
}

export type UnlockCondition =
  | { type: "studyMinutes"; minutes: number }
  | { type: "studyDays"; days: number }
  | { type: "purchase"; priceAkari: number } // 灯と交換（物語に関わらない断片のみ）
  | { type: "chapter"; chapterId: ChapterId }
  | { type: "mission"; missionId: string }
  | { type: "streak"; days: number };

export interface UserProgress {
  userId: ID;
  totalStudyMinutes: number; // セッション履歴から計算する派生値（キャッシュ）
  studyDays: number;         // 同上
  akariBalance: number;      // 台帳から計算する派生値（キャッシュ）
  currentChapter: ChapterId;
  titleRank: TitleRank;
  unlockedDocumentIds: string[];
  readDocumentIds: string[];   // 新着（朱印バッジ）判定用
  unlockedFragmentIds: string[];
  ownedFurnishingIds: string[];
  placedFurnishingIds: string[];   // 縁側に置いている設え
  unlockedSoundIds: AmbientSoundId[];
  endingViewedAt?: ISODateTime;
}

// ===== 呼び名 =====
export type TitleRank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

export interface Title {
  rank: TitleRank;
  name: string;                 // "逗留者"
  requiredStudyMinutes: number;
  minChapter: ChapterId;        // この章に達するまで昇格しない
}

// ===== 暦（派生値。保存しない） =====
export interface InWorldCalendar {
  stayDay: number;              // 滞在◯日目（1始まり）
  dayProgress: number;          // その日の進み具合 0.0〜1.0（1時間未満の端数）
  inWorldDate: { month: number; day: number }; // 作中の日付（6/21〜8/31）
  loopCount: number;            // 何周目の夏か（0始まり。画面には出さない）
  isStalled: boolean;           // 第2章のまま8/31で止まっている状態
}

// ===== 記憶の灯 =====
export interface Furnishing {
  id: string;
  name: string;                 // "朝顔柄の風鈴"
  category: "furin" | "zabuton" | "toro" | "kayari" | "other";
  description: string;
  hiddenDescription?: string;   // 第4章以降の解説
  priceAkari: number;
  imageKey: string;
}

export type AkariTransactionReason =
  | { type: "session"; sessionId: ID }
  | { type: "mission"; missionId: string; periodKey: string }
  | { type: "furnishing"; furnishingId: string }
  | { type: "fragment"; fragmentId: string }
  | { type: "sound"; soundId: AmbientSoundId }
  | { type: "toro" };            // 灯籠を灯す

export interface AkariTransaction {
  id: ID;
  userId: ID;
  amount: number;               // 獲得は正、消費は負
  reason: AkariTransactionReason;
  createdAt: ISODateTime;
}

// ===== お務め =====
export type MissionPeriod = "daily" | "weekly";

export interface Mission {
  id: string;
  period: MissionPeriod;
  title: string;            // "今日、律動を一度務める"
  rewardAkari: number;
  goal: MissionGoal;
}

export type MissionGoal =
  | { type: "focusMinutes"; minutes: number }
  | { type: "ritsudoBlocks"; count: number }
  | { type: "subjectsTouched"; count: number }
  | { type: "reflections"; count: number };

export interface MissionProgress {
  userId: ID;
  missionId: string;
  periodKey: string;        // daily: "2026-11-18" / weekly: "2026-W47"
  achieved: boolean;
  sealedAt?: ISODateTime;   // 朱印を押した（報酬受取）日時
}
```

- 静的マスタ（`Chapter` / `Title` / `StoryDocument` / `Fragment` / `Furnishing` / `Mission`）は `src/data/` に置き、DB 化しない（Phase 4 でも原則コード管理）。
- ユーザー由来データ（`User` / `Subject` / `StudySession` / `UserSettings` / `UserProgress` / `MissionProgress` / `AkariTransaction`）が Repository 経由の永続化対象。

---

## 6. Development Phases (Roadmap)

各フェーズ完了時に Vercel へデプロイし、動作確認する。

### Phase 1：UI モック＆ルーティング構築

- [ ] Next.js + TypeScript + Tailwind のセットアップ、Vercel / GitHub 連携
- [ ] デザイントークン（色・フォント）と和紙テクスチャの基盤
- [ ] 全6ページのルーティングと静的 UI モック（モックデータ表示）
- [ ] 共通レイアウト（ナビ・テーマ切替・省電力トグル）とページ遷移演出
- [ ] 風景キャンバスの静的版（第1章）
- [ ] 擬似ログイン／ゲスト体験ボタン

### Phase 2：タイマー＆データ永続化

- [ ] 律動／無窮タイマー（タイムスタンプ基準・復元対応）とフォーカスモード
- [ ] 科目管理・共鳴ボーナス
- [ ] 累積勉強時間・学習日数の集計
- [ ] 暦（滞在日数・作中の日付）の計算と表示
- [ ] 灯の獲得計算と台帳（`AkariTransaction`）・残高表示
- [ ] セッション終了モーダル（獲得灯・ふりかえりメモ）
- [ ] Repository 層（LocalStorage 実装）
- [ ] 書斎：羅針盤チャート・カレンダー・メモ振り返り
- [ ] お務め：ミッション判定・朱印・報酬
- [ ] ゲスト用サンプルデータ投入

### Phase 3：ストーリー＆演出の作り込み

- [ ] 章進行ロジックと章別風景（空・電車・風鈴・灯り・蛍・霧・光の粒子）
- [ ] 呼び名（全9段階）の判定と、手紙の宛名への反映
- [ ] 暦の季節ループ（第3章）と「観測第◯日」の乱れ演出（第4章〜）
- [ ] 灯の使い道：設え（縁側への配置）・断片との交換・環境音の追加・灯籠
- [ ] 省電力モード用静止画の整備
- [ ] 蔵：縦書き文書ビューア・断片図鑑・新着表示
- [ ] ストーリー本文の執筆（全5章）
- [ ] 環境音ミキサー（Web Audio API）
- [ ] 第3〜5章の走査線グリッチ演出・エンディング用ワイヤーフレーム化
- [ ] 観測塔（エンディング）演出
- [ ] プレゼン用の章切替デバッグパネル

### Phase 4：DB / 認証連携

- [ ] Supabase Auth（メール / OAuth）
- [ ] Supabase 用 Repository 実装と切替（RLS でユーザー単位のアクセス制御）
- [ ] LocalStorage データのアカウント移行
- [ ] 遠くの灯りを実際のオンラインユーザー数と連動（Realtime / Presence）
- [ ] 環境変数は Vercel の Environment Variables で管理（リポジトリに含めない）

---

## 7. Coding Conventions

### 7.1 全般

- TypeScript `strict`。`any` は禁止（やむを得ない場合は `unknown` + 型ガード）。
- `export default` はページ・レイアウト等 Next.js の規約が要求するファイルのみ。それ以外は **named export**。
- import は `@/` エイリアス（`@/components/...`）を使用。
- ドメインロジック（灯の計算・残高計算・章判定・呼び名判定・暦の計算・ミッション判定・タイマー計算）は `features/` に **純粋関数** として置き、React に依存させない。これらは単体テスト（Vitest）の対象とする。
- マジックナンバー禁止。バランス値は `data/balance.ts`、章定義は `data/chapters.ts` に集約。
- コメントは「なぜ」を書く。自明な処理の説明コメントは不要。

### 7.2 コンポーネント設計

- **Server Component を既定**とし、状態・ブラウザ API・イベントが必要な部分だけ `"use client"` の小さなコンポーネントに切り出す。
- 1コンポーネント1責務。目安 150 行を超えたら分割を検討。
- ページ（`page.tsx`）は組み立てに徹し、ロジックを書かない。
- Props の型は `type XxxProps = { ... }` としてコンポーネントと同じファイルに定義。
- ブラウザ API（LocalStorage, Web Audio, Wake Lock 等）はカスタムフックに閉じ込め、SSR 時に参照しない。

### 7.3 命名規則

| 対象 | 規則 | 例 |
| --- | --- | --- |
| コンポーネント / ファイル | PascalCase | `FocusTimer.tsx` |
| フック | camelCase, `use` 接頭辞 | `usePowerSaving.ts` |
| 関数・変数 | camelCase | `calcAkari`, `currentChapter` |
| 型・インターフェース | PascalCase | `StudySession` |
| 定数 | UPPER_SNAKE_CASE | `RESONANCE_MULTIPLIER` |
| ルートディレクトリ | kebab-case | `study-book/` |
| 世界観固有の概念 | ローマ字で統一（§1.4 用語集に従う） | `akari`, `ritsudo`, `mukyu`, `shuin` |

### 7.4 Tailwind の書き方

- 色・フォントは **必ずデザイントークン経由**（`bg-kinari`, `text-matcha`, `font-serif`）。任意値 `bg-[#xxxxxx]` は原則禁止。
- ダークモードは `dark:` バリアントで記述（夜の縁側）。
- クラスの条件分岐は `clsx`（+ `tailwind-merge` の `cn()` ヘルパー）を使う。文字列連結はしない。
- クラス順序は Prettier + `prettier-plugin-tailwindcss` に任せる。
- 繰り返し出る見た目は `@apply` ではなく **コンポーネント化** で共通化する（和紙カード、木札等）。
- アニメーションは `motion-safe:` / `motion-reduce:` バリアントと省電力フラグを併用して制御する。

### 7.5 品質・Git

- ESLint（`next/core-web-vitals`）+ Prettier を導入し、警告ゼロを維持。
- コミットメッセージは Conventional Commits（`feat:`, `fix:`, `style:`, `refactor:`, `docs:`, `chore:`）。
- ブランチ：`main`（本番 / Vercel Production）、作業は `feat/xxx` ブランチ → PR（Vercel Preview で確認）。
- コミット・プッシュはユーザーの指示があった場合のみ行う。
