import Navigation from './Navigation'
import PromptOptimizer from './PromptOptimizer'

export default function App() {
  return (
    <div className="flex flex-col w-full min-h-screen" style={{ background: '#f8f8f8' }}>
      <Navigation />
      <PromptOptimizer />
    </div>
  )
}
