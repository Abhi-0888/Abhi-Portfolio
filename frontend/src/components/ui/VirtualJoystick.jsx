import { useEffect, useState, useRef } from 'react'
import useGameStore from '../../stores/gameStore'

export default function VirtualJoystick() {
  const [isTouch, setIsTouch] = useState(false)
  const joystickRef = useRef(null)
  const setJoystick = useGameStore(state => state.setJoystick)
  
  const [active, setActive] = useState(false)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const basePos = useRef({ x: 0, y: 0 })

  useEffect(() => {
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
      setIsTouch(true)
    }
  }, [])

  if (!isTouch) return null

  const handleTouchStart = (e) => {
    const touch = e.targetTouches[0]
    const rect = joystickRef.current.getBoundingClientRect()
    
    // Center of the joystick base
    basePos.current = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2
    }
    
    setActive(true)
    updateJoystick(touch.clientX, touch.clientY)
  }

  const handleTouchMove = (e) => {
    if (!active) return
    e.preventDefault() // prevent scrolling
    const touch = e.targetTouches[0]
    updateJoystick(touch.clientX, touch.clientY)
  }

  const handleTouchEnd = () => {
    setActive(false)
    setPosition({ x: 0, y: 0 })
    setJoystick(0, 0)
  }

  const updateJoystick = (clientX, clientY) => {
    const maxDistance = 40 // pixels
    
    let deltaX = clientX - basePos.current.x
    let deltaY = clientY - basePos.current.y
    
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY)
    
    if (distance > maxDistance) {
      deltaX = (deltaX / distance) * maxDistance
      deltaY = (deltaY / distance) * maxDistance
    }
    
    setPosition({ x: deltaX, y: deltaY })
    
    // Normalize to -1 to 1 for the game store
    setJoystick(deltaX / maxDistance, deltaY / maxDistance)
  }

  return (
    <div 
      className="fixed bottom-8 left-8 z-50 pointer-events-auto"
      style={{ width: '120px', height: '120px' }}
    >
      <div 
        ref={joystickRef}
        className="w-full h-full rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center touch-none"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
      >
        <div 
          className="w-12 h-12 rounded-full bg-white/60 shadow-lg"
          style={{ 
            transform: `translate(${position.x}px, ${position.y}px)`,
            transition: active ? 'none' : 'transform 0.2s ease-out'
          }}
        />
      </div>
    </div>
  )
}
