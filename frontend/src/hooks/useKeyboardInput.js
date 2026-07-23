import { useEffect } from 'react'
import useGameStore from '../stores/gameStore'

export function useKeyboardInput() {
  const setInput = useGameStore((state) => state.setInput)
  const setCameraAngles = useGameStore((state) => state.setCameraAngles)

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Don't capture input if typing in chat
      if (document.activeElement.tagName === 'TEXTAREA' || document.activeElement.tagName === 'INPUT') {
        return
      }

      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          setInput('forward', true)
          break
        case 'KeyS':
        case 'ArrowDown':
          setInput('backward', true)
          break
        case 'KeyA':
        case 'ArrowLeft':
          setInput('left', true)
          break
        case 'KeyD':
        case 'ArrowRight':
          setInput('right', true)
          break
        case 'ShiftLeft':
        case 'ShiftRight':
          setInput('sprint', true)
          break
      }
    }

    const handleKeyUp = (e) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          setInput('forward', false)
          break
        case 'KeyS':
        case 'ArrowDown':
          setInput('backward', false)
          break
        case 'KeyA':
        case 'ArrowLeft':
          setInput('left', false)
          break
        case 'KeyD':
        case 'ArrowRight':
          setInput('right', false)
          break
        case 'ShiftLeft':
        case 'ShiftRight':
          setInput('sprint', false)
          break
      }
    }

    const handleMouseMove = (e) => {
      if (document.pointerLockElement) {
        const sensitivity = 0.003
        setCameraAngles(e.movementX * sensitivity, e.movementY * sensitivity)
      }
    }

    const handleClick = () => {
      // Don't lock if clicking on chat or other UI
      if (document.activeElement.tagName === 'TEXTAREA' || document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'BUTTON') {
        return
      }
      if (!document.pointerLockElement) {
        document.body.requestPointerLock()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    window.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('click', handleClick)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      window.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('click', handleClick)
    }
  }, [setInput, setCameraAngles])
}
