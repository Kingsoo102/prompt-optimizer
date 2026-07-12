import { Sparkle } from './icons'

export default function Navigation() {
  return (
    <nav
      className="flex items-center justify-between"
      style={{ padding: 'clamp(12px, 3vw, 16px) clamp(16px, 6vw, 120px)' }}
    >
      {/* Brand */}
      <div
        className="font-schibsted text-black"
        style={{ fontWeight: 600, fontSize: 'clamp(18px, 5vw, 24px)', letterSpacing: '-1.44px' }}
      >
        Logoipsum
      </div>

      {/* Active tab */}
      <div
        className="flex items-center gap-1.5 font-schibsted text-black"
        style={{ fontWeight: 500, fontSize: 'clamp(13px, 3.5vw, 16px)', letterSpacing: '-0.2px' }}
      >
        <Sparkle width={15} height={15} />
        Prompt Optimizer
      </div>
    </nav>
  )
}
