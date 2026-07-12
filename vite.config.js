import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// System prompt that turns the model into a prompt engineer for Opus 4.8.
const OPTIMIZER_SYSTEM = `You are a world-class prompt engineer specializing in Anthropic's Claude Opus 4.8.
Rewrite the user's raw prompt into a single, maximally effective prompt that gets the best possible
result from Opus 4.8. Apply these principles:
- Be explicit and specific about the task, desired output format, and success criteria.
- Add helpful role/context framing when it improves results.
- Encourage step-by-step reasoning for complex tasks; keep simple tasks concise.
- Remove ambiguity; state constraints, tone, length, and audience where relevant.
- Preserve the user's original intent exactly — never answer the prompt, only improve it.
Return ONLY the optimized prompt text. No preamble, no explanation, no markdown code fences.`

/**
 * Dev-only middleware that keeps the API key server-side. The browser POSTs
 * { prompt } to /api/optimize; we forward to the Anthropic-native Messages API.
 */
function optimizerProxy(env) {
  return {
    name: 'optimizer-proxy',
    configureServer(server) {
      server.middlewares.use('/api/optimize', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end(JSON.stringify({ error: 'Method not allowed' }))
          return
        }

        const apiKey = env.OPTIMIZER_API_KEY
        const baseUrl = (env.OPTIMIZER_BASE_URL || '').replace(/\/$/, '')
        const model = env.OPTIMIZER_MODEL || 'claude-opus-4-8'

        if (!apiKey || !baseUrl) {
          res.statusCode = 500
          res.end(JSON.stringify({ error: 'Server missing OPTIMIZER_API_KEY or OPTIMIZER_BASE_URL' }))
          return
        }

        try {
          const body = await readJson(req)
          const prompt = (body.prompt || '').trim()
          if (!prompt) {
            res.statusCode = 400
            res.end(JSON.stringify({ error: 'Empty prompt' }))
            return
          }

          // The router speaks the Anthropic-native Messages API.
          const payload = JSON.stringify({
            model,
            max_tokens: 2048,
            temperature: 0.4,
            system: OPTIMIZER_SYSTEM,
            messages: [{ role: 'user', content: `Raw prompt to optimize:\n\n${prompt}` }],
          })

          // Retry a few times on transient overload (HTTP 529 / overloaded_error).
          const MAX_TRIES = 4
          let data = null
          let lastErr = ''
          let lastStatus = 502

          for (let attempt = 1; attempt <= MAX_TRIES; attempt++) {
            const upstream = await fetch(`${baseUrl}/v1/messages`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'x-api-key': apiKey,
                'anthropic-version': '2023-06-01',
              },
              body: payload,
            })
            const text = await upstream.text()
            let parsed
            try {
              parsed = JSON.parse(text)
            } catch {
              parsed = null
            }

            const overloaded =
              upstream.status === 429 ||
              upstream.status === 529 ||
              parsed?.error?.type === 'overloaded_error'

            if (upstream.ok && parsed?.type !== 'error') {
              data = parsed
              break
            }

            lastStatus = upstream.status || 502
            lastErr = parsed?.error?.message || text.slice(0, 500)
            if (!overloaded) break
            if (attempt < MAX_TRIES) await sleep(800 * attempt) // linear backoff
          }

          if (!data) {
            res.statusCode = lastStatus === 200 ? 502 : lastStatus
            res.end(JSON.stringify({ error: 'Upstream error', detail: lastErr || 'Model unavailable, retry shortly.' }))
            return
          }

          const optimized =
            data?.content?.[0]?.text ?? // Anthropic-native
            data?.choices?.[0]?.message?.content ?? // OpenAI fallback
            ''

          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ optimized: optimized.trim() }))
        } catch (err) {
          res.statusCode = 502
          res.end(JSON.stringify({ error: 'Proxy failure', detail: String(err).slice(0, 500) }))
        }
      })
    },
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let raw = ''
    req.on('data', (c) => (raw += c))
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {})
      } catch (e) {
        reject(e)
      }
    })
    req.on('error', reject)
  })
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), optimizerProxy(env)],
  }
})
