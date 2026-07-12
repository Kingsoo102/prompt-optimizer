import { Sparkle } from './icons'
import { Logo } from './Logo'

export default function Navigation() {
  return (
    <nav
      className="flex items-center justify-between"
      style={{ padding: 'clamp(12px, 3vw, 16px) clamp(16px, 6vw, 120px)' }}
    >
      {/* Brand */}
      <Logo />

      {/* Model chip */}
      <div
        className="flex items-center gap-1.5 text-white"
        style={{ background: '#0e1311', borderRadius: 999, padding: '6px 12px' }}
      >
        <Sparkle width={13} height={13} />
        <span className="font-schibsted" style={{ fontWeight: 500, fontSize: 'clamp(12px, 3vw, 13px)', letterSpacing: '-0.2px' }}>
          Opus 4.8
        </span>
      </div>
    </nav>
  )
}
