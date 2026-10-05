# sv

## Jetstream notifications

To receive Jetstream alerts through your existing Coolify Telegram bot, copy its
bot token and chat ID from Coolify's notification settings into this application's
runtime environment variables, then redeploy:

```env
TELEGRAM_BOT_TOKEN=your-existing-bot-token
TELEGRAM_CHAT_ID=your-existing-chat-id
```

The bot must already be able to message that chat (as it does for Coolify alerts).
This app calls Telegram's `sendMessage` API directly, so it can share the bot with
Coolify without changing its webhook or polling for messages.

- An alert is sent after **5 consecutive connection failures**, including startup failures.
- Only one successfully delivered alert is sent per outage, followed by a recovery
  message when Jetstream reconnects.
- Failed alert deliveries are retried on subsequent connection failures, at most
  once per minute. Notification requests time out after 10 seconds and do not
  block Jetstream reconnection.
- Both variables are optional; alerts are disabled unless both are set. State is
  kept per server process and resets on restart.

Run the notification tests with `node --test tests/jetstream-alerts.test.ts tests/telegram.test.ts`.

Everything you need to build a Svelte project, powered by [`sv`](https://github.com/sveltejs/cli).

## Creating a project

If you're seeing this, you've probably already done this step. Congrats!

```sh
# create a new project
npx sv create my-app
```

To recreate this project with the same configuration:

```sh
# recreate this project
pnpm dlx sv@0.17.0 create --template minimal --types ts --add drizzle="database:sqlite+sqlite:better-sqlite3" sveltekit-adapter="adapter:node" prettier eslint ai-tools="ide:opencode" experimental="versions:kit+features:async,remoteFunctions,explicitEnvironmentVariables,handleRenderingErrors" --install pnpm bsky-svelte-feed
```

## Developing

Once you've created a project and installed dependencies with `npm install` (or `pnpm install` or `yarn`), start a development server:

```sh
npm run dev

# or start the server and open the app in a new browser tab
npm run dev -- --open
```

## Building

To create a production version of your app:

```sh
npm run build
```

You can preview the production build with `npm run preview`.

> To deploy your app, you may need to install an [adapter](https://svelte.dev/docs/kit/adapters) for your target environment.
