import { useState, useEffect } from 'react'
import Agent3D       from './components/Agent3D'
import ChatBox       from './components/ChatBox'
import MiniMap       from './components/MiniMap'
import WorldControls from './components/WorldControls'
import useGameStore  from './stores/gameStore'
import VirtualJoystick from './components/ui/VirtualJoystick'

function App() {
  const [isThinking, setIsThinking] = useState(false)
  const [showIntro,  setShowIntro]  = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setShowIntro(false), 3000)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    useGameStore.getState().setChatState({ isProcessing: isThinking })
  }, [isThinking])

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Animated grid background */}
      <div className="absolute inset-0 grid-bg opacity-20" />

      {/* Floating particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className={`absolute rounded-full ${
              i % 3 === 0
                ? 'w-1 h-1 bg-neon-blue animate-float-slow'
                : i % 3 === 1
                  ? 'w-2 h-2 bg-neon-purple/70 animate-float-medium'
                  : 'w-[3px] h-[3px] bg-neon-cyan/60 animate-float-fast'
            }`}
            style={{
              left: `${(i * 2.1) % 100}%`,
              top:  `${(i * 3.7) % 100}%`,
              animationDelay:    `${(i * 0.3) % 8}s`,
              animationDuration: `${15 + (i % 10)}s`,
            }}
          />
        ))}
      </div>

      {/* Glowing orbs */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-neon-purple/10 blur-3xl animate-pulse-slow" />
      <div className="absolute bottom-1/3 right-1/4 w-96 h-96 rounded-full bg-neon-blue/10 blur-3xl animate-pulse-slow"
           style={{ animationDelay: '2s' }} />

      {/* 3D World */}
      <div className="absolute inset-0">
        <Agent3D isThinking={isThinking} />
      </div>

      {/* Intro overlay */}
      {showIntro && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/85 animate-fadeOut">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-neon-blue via-neon-purple to-neon-cyan bg-clip-text text-transparent animate-pulse-slow mb-3">
            ABISEKH'S WORLD
          </h1>
          <p className="text-neon-cyan/60 text-sm font-mono tracking-widest">ENTERING DIGITAL SPACE…</p>
        </div>
      )}

      {/* Top-left header */}
      <div className="absolute top-4 left-4 z-10 animate-fadeIn">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-neon-blue to-neon-purple flex items-center justify-center text-white font-bold text-sm">
            A
          </div>
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-neon-blue to-neon-cyan bg-clip-text text-transparent leading-tight">
              ABISEKH'S WORLD
            </h1>
            <p className="text-neon-cyan/50 text-xs font-mono">Interactive Portfolio Agent</p>
          </div>
        </div>
      </div>

      {/* Top-right system status */}
      <div
        className="absolute top-4 right-4 z-10 bg-black/30 backdrop-blur-xl p-3 rounded-xl border border-neon-blue/20 animate-fadeIn"
        style={{ animationDelay: '0.5s' }}
      >
        <div className="flex items-center gap-2 mb-1">
          <div className={`w-2 h-2 rounded-full ${isThinking ? 'bg-yellow-400 animate-pulse' : 'bg-neon-cyan animate-pulse'}`} />
          <p className="text-neon-cyan text-xs font-mono">{isThinking ? 'PROCESSING…' : 'SYSTEM ONLINE'}</p>
        </div>
        <div className="text-xs text-gray-500 font-mono space-y-0.5">
          <p>Agent: Llama3</p>
          <p>World: v2.0</p>
        </div>
      </div>

      {/* Minimap */}
      <MiniMap />

      {/* World controls (time, map toggle, sound) */}
      <WorldControls />

      {/* Chat UI */}
      <ChatBox setIsThinking={setIsThinking} />

      {/* Touch joystick */}
      <VirtualJoystick />
    </div>
  )
}

export default App
