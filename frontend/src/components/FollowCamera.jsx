import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import useGameStore from '../stores/gameStore'

export default function FollowCamera() {
  const { camera } = useThree()
  
  // Store smoothed positions for camera movement
  const currentCameraPos = useRef(new THREE.Vector3(0, 4, 8))
  const currentTargetPos = useRef(new THREE.Vector3(0, 1, 0))

  useFrame((state, delta) => {
    const gameState = useGameStore.getState()
    const charPos = gameState.character.position
    const chatActive = gameState.chat.isActive || gameState.chat.isProcessing

    // Desired positions
    const targetCameraPos = new THREE.Vector3()
    const targetLookAt = new THREE.Vector3()

    if (chatActive) {
      // Chat mode: Close up, face-to-face
      targetCameraPos.copy(charPos).add(new THREE.Vector3(0, 1.5, 3))
      targetLookAt.copy(charPos).add(new THREE.Vector3(0, 1.2, 0))
    } else {
      // Follow mode: Orbit around character based on mouse look
      const distance = 8
      const { theta, phi } = gameState.camera.angles
      
      // Convert spherical to cartesian
      const offset = new THREE.Vector3(
        distance * Math.sin(phi) * Math.sin(theta),
        distance * Math.cos(phi),
        distance * Math.sin(phi) * Math.cos(theta)
      )
      
      targetCameraPos.copy(charPos).add(offset)
      targetLookAt.copy(charPos).add(new THREE.Vector3(0, 1.5, 0))
    }

    // Lerp camera position and look target for smooth transition
    const lerpSpeed = chatActive ? 3.0 : 5.0
    currentCameraPos.current.lerp(targetCameraPos, lerpSpeed * delta)
    currentTargetPos.current.lerp(targetLookAt, lerpSpeed * delta)

    // Apply to Three.js camera
    camera.position.copy(currentCameraPos.current)
    camera.lookAt(currentTargetPos.current)
  })

  return null
}
