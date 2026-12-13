import { useEffect, useRef } from 'react'
import useGameStore from '../stores/gameStore'

const MAP_SIZE    = 150
const WORLD_RANGE = 80

// Inline landmarks — no external file needed
const LANDMARKS = [
  { x:  30, z:   0, color: '#00e5ff', label: 'Portal'   },
  { x: -35, z: -20, color: '#9d4edd', label: 'Platform' },
  { x: -15, z:  30, color: '#6366f1', label: 'Crystals' },
]

export default function MiniMap() {
  const canvasRef   = useRef()
  const showMinimap = useGameStore(s => s.world.showMinimap)

  useEffect(() => {
    // Always run effect — guard visibility inside
    let animId

    function draw() {
      const canvas = canvasRef.current
      if (!canvas) { animId = requestAnimationFrame(draw); return }

      const ctx     = canvas.getContext('2d')
      const s       = MAP_SIZE
      const state   = useGameStore.getState()
      const pos     = state.character.position
      const facing  = state.character.facing

      ctx.clearRect(0, 0, s, s)

      // Background circle
      ctx.fillStyle = 'rgba(2,6,23,0.85)'
      ctx.beginPath()
      ctx.arc(s / 2, s / 2, s / 2, 0, Math.PI * 2)
      ctx.fill()

      // Border
      ctx.strokeStyle = 'rgba(0,229,255,0.4)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(s / 2, s / 2, s / 2 - 1, 0, Math.PI * 2)
      ctx.stroke()

      function worldToMap(wx, wz) {
        const rx = wx - pos.x
        const rz = wz - pos.z
        return {
          x: s / 2 + (rx / WORLD_RANGE) * (s / 2),
          y: s / 2 + (rz / WORLD_RANGE) * (s / 2),
        }
      }

      // Grid
      ctx.strokeStyle = 'rgba(99,102,241,0.12)'
      ctx.lineWidth = 0.8
      for (let g = -WORLD_RANGE; g <= WORLD_RANGE; g += 20) {
        const gx = worldToMap(g, 0).x
        const gy = worldToMap(0, g).y
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, s); ctx.stroke()
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(s, gy); ctx.stroke()
      }

      // Clip to circle
      ctx.save()
      ctx.beginPath()
      ctx.arc(s / 2, s / 2, s / 2 - 2, 0, Math.PI * 2)
      ctx.clip()

      // Landmarks
      for (const lm of LANDMARKS) {
        const mp = worldToMap(lm.x, lm.z)
        if (mp.x < 2 || mp.x > s - 2 || mp.y < 2 || mp.y > s - 2) continue
        ctx.fillStyle = lm.color
        ctx.shadowColor = lm.color
        ctx.shadowBlur = 6
        ctx.beginPath()
        ctx.arc(mp.x, mp.y, 4, 0, Math.PI * 2)
        ctx.fill()
        ctx.shadowBlur = 0
        ctx.fillStyle = 'rgba(255,255,255,0.6)'
        ctx.font = '8px monospace'
        ctx.fillText(lm.label, mp.x + 5, mp.y + 3)
      }

      ctx.restore()

      // Player arrow (always centre)
      const cx = s / 2, cy = s / 2
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(facing + Math.PI)
      ctx.fillStyle = '#00e5ff'
      ctx.shadowColor = '#00e5ff'
      ctx.shadowBlur = 8
      ctx.beginPath()
      ctx.moveTo(0, -8)
      ctx.lineTo(-4, 5)
      ctx.lineTo(0, 2)
      ctx.lineTo(4, 5)
      ctx.closePath()
      ctx.fill()
      ctx.restore()

      // Glow ring
      ctx.strokeStyle = 'rgba(0,229,255,0.5)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(cx, cy, 7, 0, Math.PI * 2)
      ctx.stroke()

      // Coords
      ctx.fillStyle = 'rgba(0,229,255,0.55)'
      ctx.font = '9px monospace'
      ctx.fillText(`${pos.x.toFixed(0)}, ${pos.z.toFixed(0)}`, 6, s - 6)

      animId = requestAnimationFrame(draw)
    }

    draw()
    return () => cancelAnimationFrame(animId)
  }, [])   // runs once on mount

  // Visibility guard INSIDE the component function (not at module scope)
  if (!showMinimap) return null

  return (
    <div style={{
      position: 'fixed',
      top: '80px',
      right: '16px',
      width: MAP_SIZE,
      height: MAP_SIZE,
      zIndex: 40,
      borderRadius: '50%',
      overflow: 'hidden',
      boxShadow: '0 0 20px rgba(0,229,255,0.25), 0 0 0 1px rgba(0,229,255,0.15)',
      pointerEvents: 'none',
    }}>
      <canvas ref={canvasRef} width={MAP_SIZE} height={MAP_SIZE} style={{ display: 'block' }} />
    </div>
  )
}
