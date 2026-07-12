import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { Sparkle, ArrowUp, Clipboard, Check } from './icons'
import { TextEffect } from './components/TextEffect'
import { AnimatedGroup } from './components/AnimatedGroup'
import { ThinkingDots } from './components/ThinkingDots'

const MAX_CHARS = 6000
const TYPE_CHARS_PER_SEC = 220 // reveal speed for the optimized output

/**
 * Smoothly reveals `full` character-by-character. Returns the visible slice and
 * whether it is still typing. Frame-rate independent via requestAnimationFrame.
 */
function useTypewriter(full) {
  const [shown, setShown] = useState('')
  const rafRef = useRef(null)

  useEffect(() => {
    if (!full) {
      setShown('')
      return
    }
    let start = null
    const step = (ts) => {
      if (start == null) start = ts
      const count = Math.min(full.length, Math.floor(((ts - start) / 1000) * TYPE_CHARS_PER_SEC))
      setShown(full.slice(0, count))
      if (count < full.length) rafRef.current = requestAnimationFrame(step)
    }
    rafRef.current = requestAnimationFrame(step)
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
    }
  }, [full])

  return { shown, typing: shown.length < full.length }
}

export default function PromptOptimizer() {
  const [input, setInput] = useState('')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  const { shown, typing } = useTypewriter(result)
  const outRef = useRef(null)

  useEffect(() => {
    const el = outRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [shown])

  const optimize = async () => {
    const prompt = input.trim()
    if (!prompt || loading) return
    setLoading(true)
    setError('')
    setResult('')
    setCopied(false)
    try {
      const res = await fetch('/api/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      })
      const data = await res.json()
      if (!res.ok) {
        const raw = data.detail || data.error || `Request failed (${res.status})`
        const overloaded = /sovraccarico|overload|529|429/i.test(raw)
        throw new Error(
          overloaded
            ? 'The Opus 4.8 router is overloaded right now. Wait a few seconds and try again.'
            : raw,
        )
      }
      setResult(data.optimized || '(empty response)')
    } catch (err) {
      setError(String(err.message || err))
    } finally {
      setLoading(false)
    }
  }

  const copyOut = async () => {
    if (!result) return
    try {
      await navigator.clipboard.writeText(result)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* clipboard blocked — ignore */
    }
  }

  const onKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') optimize()
  }

  const canSubmit = !loading && !!input.trim()

  return (
    <main
      className="flex flex-1 flex-col items-center"
      style={{ padding: 'clamp(24px, 5vw, 48px) clamp(16px, 6vw, 120px) 60px' }}
    >
      {/* Header — motion-primitives AnimatedGroup staggers each line in */}
      <AnimatedGroup
        preset="blur-slide"
        className="flex flex-col items-center text-center"
        style={{ gap: 14, marginBottom: 32, width: '100%' }}
      >
        <span
          className="inline-flex items-center gap-1.5 text-white"
          style={{ background: '#0e1311', borderRadius: 999, padding: '5px 12px' }}
        >
          <Sparkle width={13} height={13} />
          <span className="font-inter" style={{ fontSize: 14 }}>
            Powered by Opus 4.8
          </span>
        </span>

        <TextEffect
          as="h1"
          per="char"
          preset="blur"
          delay={0.2}
          className="font-fustat text-black"
          style={{
            fontWeight: 700,
            fontSize: 'clamp(34px, 9vw, 56px)',
            letterSpacing: '-3px',
            lineHeight: 1.05,
          }}
        >
          Prompt Optimizer
        </TextEffect>

        <p
          className="font-fustat"
          style={{
            fontWeight: 500,
            fontSize: 'clamp(15px, 4vw, 18px)',
            letterSpacing: '-0.4px',
            color: '#505050',
            maxWidth: 620,
          }}
        >
          Paste a rough prompt and get a sharpened version engineered to squeeze the
          most out of Claude Opus 4.8.
        </p>
      </AnimatedGroup>

      {/* Editor — single column on mobile, two on md+ */}
      <AnimatedGroup
        preset="slide"
        className="grid w-full grid-cols-1 md:grid-cols-2 items-stretch"
        childClassName="flex"
        style={{ maxWidth: 980, gap: 16 }}
      >
        {/* Input */}
        <div className="field-card smooth flex flex-1 flex-col bg-white" style={{ borderRadius: 16, padding: 16 }}>
          <label className="font-schibsted" style={{ fontSize: 12, fontWeight: 600, color: '#505050', marginBottom: 8 }}>
            YOUR PROMPT
          </label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value.slice(0, MAX_CHARS))}
            onKeyDown={onKeyDown}
            placeholder="e.g. write me a blog post about coffee"
            className="smooth-field flex-1 border-0 outline-none resize-none font-schibsted"
            style={{ fontSize: 15, lineHeight: 1.6, minHeight: 200, color: 'rgba(0,0,0,0.85)' }}
          />
          <div className="flex items-center justify-between" style={{ marginTop: 12 }}>
            <span className="font-schibsted" style={{ fontSize: 12, color: '#505050' }}>
              {input.length}/{MAX_CHARS}
            </span>
            <motion.button
              onClick={optimize}
              disabled={!canSubmit}
              whileHover={canSubmit ? { scale: 1.03 } : undefined}
              whileTap={canSubmit ? { scale: 0.96 } : undefined}
              animate={loading ? { opacity: [1, 0.6, 1] } : { opacity: canSubmit ? 1 : 0.5 }}
              transition={loading ? { duration: 1.1, repeat: Infinity, ease: 'easeInOut' } : { type: 'spring', stiffness: 400, damping: 25 }}
              className="inline-flex items-center gap-2 border-0 cursor-pointer text-white font-schibsted"
              style={{
                background: '#000',
                borderRadius: 10,
                padding: '10px 16px',
                fontSize: 14,
                fontWeight: 500,
              }}
            >
              {loading ? 'Optimizing…' : 'Optimize'}
              {!loading && <ArrowUp width={15} height={15} style={{ color: '#fff' }} />}
            </motion.button>
          </div>
        </div>

        {/* Output */}
        <div className="field-card smooth flex flex-1 flex-col bg-white" style={{ borderRadius: 16, padding: 16 }}>
          <div className="flex items-center justify-between" style={{ marginBottom: 8, minHeight: 26 }}>
            <label className="font-schibsted" style={{ fontSize: 12, fontWeight: 600, color: '#505050' }}>
              OPTIMIZED PROMPT
            </label>
            {result && (
              <motion.button
                onClick={copyOut}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                whileTap={{ scale: 0.94 }}
                transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                className="inline-flex items-center gap-1.5 border-0 cursor-pointer font-schibsted"
                style={{
                  background: copied ? 'rgba(90,225,76,0.18)' : '#f8f8f8',
                  color: copied ? '#1a7f2e' : '#000',
                  borderRadius: 6,
                  padding: '5px 10px',
                  fontSize: 12,
                  fontWeight: 500,
                }}
              >
                {copied ? <Check width={13} height={13} /> : <Clipboard width={13} height={13} />}
                {copied ? 'Copied' : 'Copy'}
              </motion.button>
            )}
          </div>
          <div
            ref={outRef}
            className={`smooth-scroll flex-1 font-schibsted${typing ? ' caret' : ''}`}
            style={{
              fontSize: 15,
              lineHeight: 1.6,
              minHeight: 200,
              maxHeight: 360,
              overflowY: 'auto',
              whiteSpace: 'pre-wrap',
              color: 'rgba(0,0,0,0.85)',
            }}
          >
            {error ? (
              <span style={{ color: '#c0392b' }}>{error}</span>
            ) : shown ? (
              shown
            ) : loading ? (
              <ThinkingDots />
            ) : (
              <span style={{ color: 'rgba(0,0,0,0.35)' }}>
                Your optimized prompt will appear here.
              </span>
            )}
          </div>
        </div>
      </AnimatedGroup>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="font-schibsted text-center"
        style={{ fontSize: 12, color: '#505050', marginTop: 16 }}
      >
        Tip: press ⌘/Ctrl + Enter to optimize.
      </motion.p>
    </main>
  )
}
