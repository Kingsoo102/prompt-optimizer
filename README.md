# Prompt Optimizer

A small web app that rewrites a rough prompt into a sharper one tuned for Claude Opus 4.8.
Paste what you've got on the left, hit Optimize, and the improved prompt types itself out on
the right.

Built with React + Vite. Animations use [motion-primitives](https://motion-primitives.com)
(on top of the `motion` library). The API key never touches the browser — a small Vite
dev-server middleware proxies requests and holds the key server-side.

## Running it

```bash
npm install
cp .env.example .env      # then paste your key + base URL into .env
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

## Configuration

The proxy reads three values from `.env`:

| Variable              | What it is                                              |
| --------------------- | ------------------------------------------------------- |
| `OPTIMIZER_API_KEY`   | API key for your model endpoint                         |
| `OPTIMIZER_BASE_URL`  | Base URL of an Anthropic-native Messages API            |
| `OPTIMIZER_MODEL`     | Model id (defaults to `claude-opus-4-8`)                |

`.env` is gitignored. Don't commit it.

## How it works

The browser posts `{ prompt }` to `/api/optimize`. The middleware in
[vite.config.js](vite.config.js) forwards it to `POST {BASE_URL}/v1/messages` with the key in an
`x-api-key` header, wraps the prompt in a system prompt that asks the model to rewrite (not
answer) it, and retries a few times if the upstream is briefly overloaded. Only the optimized
text comes back to the client.

Note: the proxy lives in the Vite dev server, so this runs under `npm run dev`. A production
build (`npm run build` / `npm run preview`) serves the static UI but not the `/api/optimize`
route — you'd need a real backend for that.

## Layout

```
src/
  App.jsx                 shell
  Navigation.jsx          top bar
  PromptOptimizer.jsx     the two-panel editor + typewriter reveal
  icons.jsx               inline SVGs
  components/
    TextEffect.jsx        motion-primitives: per-character text reveal
    AnimatedGroup.jsx     motion-primitives: staggered entrance
vite.config.js            the /api/optimize proxy
```

## License

MIT — see [LICENSE](LICENSE).
