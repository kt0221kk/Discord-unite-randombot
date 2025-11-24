# Pokemon Unite Random Bot - Walkthrough

ポケモンユナイトのランダムチーム・キャラ割り振りサイトの構築が完了しました。

## 機能概要
- **Discordログイン**: ユーザーの所属サーバーを取得します。
- **メンバー取得**: 選択したサーバー（およびボイスチャンネル）のメンバーを取得します。
- **ランダム割り振り**: メンバーを2チームに分け、ランダムなポケモンを割り当てます。
- **リッチなUI**: ダークモードを基調としたモダンなデザイン。

## セットアップ手順

### 1. Discord Developer Portalでの設定
1. [Discord Developer Portal](https://discord.com/developers/applications)にアクセスし、New Applicationを作成します。
2. **Bot**タブでBotを作成し、Tokenをコピーします。
   - `Public Bot`: ON
   - `Privileged Gateway Intents`: **Server Members Intent**, **Message Content Intent**, **Presence Intent** をONにします（メンバー取得に必要）。
3. **OAuth2**タブでClient IDとClient Secretをコピーします。
   - Redirectsに `http://localhost:3000/api/auth/callback/discord` を追加します。

### 2. 環境変数の設定
`.env.local` ファイルを開き、以下の情報を入力してください。

```env
DISCORD_CLIENT_ID=あなたのClient_ID
DISCORD_CLIENT_SECRET=あなたのClient_Secret
DISCORD_BOT_TOKEN=あなたのBot_Token
NEXTAUTH_SECRET=ランダムな文字列 (例: openssl rand -base64 32)
NEXTAUTH_URL=http://localhost:3000
```

### 3. Botの招待
以下のURL形式でBotをサーバーに招待してください（CLIENT_IDを置き換え）。
`https://discord.com/api/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=8&scope=bot`

### 4. 起動
```bash
npm run dev
```
ブラウザで `http://localhost:3000` にアクセスしてください。

## 注意点
- **メンバー取得**: 現在の実装では、Discord APIの制限により「ボイスチャンネルのメンバーのみ」を厳密に取得するのが難しい場合があります（BotがGateway接続していないため）。そのため、サーバーの全メンバーを取得して表示する仕様になっています。
- **NextAuth**: ログイン時に `identify guilds` スコープを使用しています。

## スクリーンショット
(起動後に確認できます)
- **Home**: ログインボタン
- **Dashboard**: サーバー選択 -> メンバー表示 -> 生成ボタン -> チーム表示
