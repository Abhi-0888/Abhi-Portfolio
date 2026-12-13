import { useState, useEffect } from 'react'
import useGameStore from '../stores/gameStore'

// Read real local time directly — no computation from t needed
function getRealTimeLabel() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })
}

function getTimeIcon(t) {
  // t = hour/24 (0–1)
  if (t < 0.208 || t > 0.875) return '🌑'  // 00:00–05:00 / 21:00–24:00 night
  if (t < 0.271) return '🌅'                // 05:00–06:30 pre-dawn / sunrise
  if (t < 0.333) return '🌄'                // 06:30–08:00 early morning
  if (t < 0.625) return '☀️'                // 08:00–15:00 daytime
  if (t < 0.708) return '🌤'                // 15:00–17:00 afternoon
  if (t < 0.792) return '🌇'                // 17:00–19:00 sunset
  return '🌙'                               // 19:00–21:00 dusk/night
}

export default function WorldControls() {
  const timeOfDay    = useGameStore(s => s.world.timeOfDay)
  const showMinimap  = useGameStore(s => s.world.showMinimap)
  const soundEnabled = useGameStore(s => s.world.soundEnabled)
  const setWorldState = useGameStore(s => s.setWorldState)

  // Live clock — ticks every second independently of the 3D frame loop
  const [clockLabel, setClockLabel] = useState(getRealTimeLabel)
  useEffect(() => {
    const id = setInterval(() => setClockLabel(getRealTimeLabel()), 1000)
    return () => clearInterval(id)
  }, [])

  const btnStyle = (active) => ({
    padding: '4px 10px',
    borderRadius: '6px',
    border: `1px solid ${active ? 'rgba(0,229,255,0.6)' : 'rgba(0,229,255,0.2)'}`,
    background: active ? 'rgba(0,229,255,0.12)' : 'rgba(0,0,0,0.3)',
    color: active ? '#00e5ff' : '#64748b',
    fontSize: '11px',
    fontFamily: 'monospace',
    cursor: 'pointer',
    transition: 'all 0.2s',
    backdropFilter: 'blur(8px)',
    letterSpacing: '0.04em',
  })

  return (
    <div style={{
      position: 'fixed',
      bottom: '16px',
      left: '16px',
      zIndex: 40,
      display: 'flex',
      flexDirection: 'column',
      gap: '6px',
      pointerEvents: 'auto',
    }}>
      {/* Time display — shows real local time */}
      <div style={{
        background: 'rgba(2,6,23,0.75)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(0,229,255,0.15)',
        borderRadius: '8px',
        padding: '5px 12px',
        color: '#00e5ff',
        fontFamily: 'monospace',
        fontSize: '12px',
        letterSpacing: '0.06em',
        display: 'flex',
        alignItems: 'center',
        gap: '7px',
      }}>
        <span>{getTimeIcon(timeOfDay)}</span>
        <span>{clockLabel}</span>
        <span style={{ color: '#334155', fontSize: '10px' }}>LOCAL</span>
      </div>

      {/* Controls row */}
      <div style={{ display: 'flex', gap: '6px' }}>
        <button
          style={btnStyle(showMinimap)}
          onClick={() => setWorldState({ showMinimap: !showMinimap })}
          title="Toggle mini-map"
        >
          🗺 Map
        </button>
        <button
          style={btnStyle(soundEnabled)}
          onClick={() => setWorldState({ soundEnabled: !soundEnabled })}
          title="Toggle ambient sound"
        >
          {soundEnabled ? '🔊' : '🔇'} Sound
        </button>
      </div>

      {/* Controls hint */}
      <div style={{
        background: 'rgba(2,6,23,0.6)',
        backdropFilter: 'blur(8px)',
        border: '1px solid rgba(99,102,241,0.15)',
        borderRadius: '8px',
        padding: '5px 10px',
        color: '#475569',
        fontFamily: 'monospace',
        fontSize: '10px',
        letterSpacing: '0.04em',
        lineHeight: 1.7,
      }}>
        WASD · move &nbsp;|&nbsp; Shift · sprint<br />
        Mouse drag · look &nbsp;|&nbsp; Click · lock
      </div>
    </div>
  )
}
