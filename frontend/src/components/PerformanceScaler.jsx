import { useEffect, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'

export default function PerformanceScaler() {
  const { gl, setDpr } = useThree()
  const frameTimes = useRef([])
  const lastTime = useRef(performance.now())
  const currentDpr = useRef(2) // Start at max DPR

  useFrame(() => {
    const now = performance.now()
    const delta = now - lastTime.current
    lastTime.current = now

    frameTimes.current.push(delta)
    
    // Evaluate every 60 frames
    if (frameTimes.current.length >= 60) {
      let total = 0
      for (let i = 0; i < frameTimes.current.length; i++) {
        total += frameTimes.current[i]
      }
      const avgFrameTime = total / frameTimes.current.length
      const avgFps = 1000 / avgFrameTime

      let newDpr = currentDpr.current

      if (avgFps < 45) {
        newDpr = Math.max(1.0, currentDpr.current - 0.25)
      } else if (avgFps > 55) {
        newDpr = Math.min(2.0, currentDpr.current + 0.25)
      }

      if (newDpr !== currentDpr.current) {
        currentDpr.current = newDpr
        setDpr(newDpr)
        // gl.setPixelRatio(newDpr) is handled by setDpr in R3F
      }

      // Reset
      frameTimes.current = []
    }
  })

  return null
}
