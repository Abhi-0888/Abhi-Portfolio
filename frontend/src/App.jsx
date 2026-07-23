import { useState, useEffect } from 'react'
import Agent3D from './components/Agent3D'
import ChatBox from './components/ChatBox'
import useGameStore from './stores/gameStore'
import VirtualJoystick from './components/ui/VirtualJoystick'

function App() {
  const [isThinking, setIsThinking] = useState(false)
  const [showIntro, setShowIntro] = useState(true)

  useEffect(() => {
    // Hide intro after 3 seconds
    const timer = setTimeout(() => {
      setShowIntro(false)
    }, 3000)
    return () => clearTimeout(timer)
  }, [])

  // Sync isThinking to gameStore
  useEffect(() => {
    useGameStore.getState().setChatState({ isProcessing: isThinking })
  }, [isThinking])


  return (
    <div className="relative w-screen h-screen overflow-hidden bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Animated grid background */}
      <div className="absolute inset-0 grid-bg opacity-20"></div>
      
      {/* Animated background particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(80)].map((_, i) => (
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
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${15 + Math.random() * 15}s`,
            }}
          />
        ))}
      </div>

      {/* Glowing orbs */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-neon-purple/10 blur-3xl animate-pulse-slow"></div>
      <div className="absolute bottom-1/3 right-1/4 w-96 h-96 rounded-full bg-neon-blue/10 blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }}></div>

      {/* 3D Agent */}
      <div className="absolute inset-0">
        <Agent3D isThinking={isThinking} />
      </div>

      {/* Intro overlay */}
      {showIntro && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/80 animate-fadeOut">
          <h1 className="text-6xl font-bold bg-gradient-to-r from-neon-blue via-neon-purple to-neon-cyan bg-clip-text text-transparent animate-pulse-slow">
            ENTERING DIGITAL SPACE
          </h1>
        </div>
      )}

      {/* Chat Interface */}
      <ChatBox setIsThinking={setIsThinking} />

      {/* Top header */}
      <div className="absolute top-8 left-8 z-10 animate-fadeIn">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-neon-blue via-neon-purple to-neon-cyan bg-clip-text text-transparent">
          AGENT
        </h1>
        <p className="text-neon-cyan text-sm mt-1">AI Assistant Interface</p>
      </div>
      
      {/* Info panel */}
      <div className="absolute top-8 right-8 z-10 bg-black/30 backdrop-blur-xl p-4 rounded-xl border border-neon-blue/20 animate-fadeIn" style={{ animationDelay: '1s' }}>
        <div className="flex items-center space-x-2 mb-2">
          <div className="w-2 h-2 rounded-full bg-neon-cyan animate-pulse"></div>
          <p className="text-neon-cyan text-xs">SYSTEM ONLINE</p>
        </div>
        <div className="text-xs text-gray-400">
          <p>Model: Llama3</p>
          <p>Status: Active</p>
        </div>
      </div>

      <VirtualJoystick />
    </div>
  )
}

export default App

