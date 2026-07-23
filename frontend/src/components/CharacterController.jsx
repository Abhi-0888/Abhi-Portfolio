import { useRef, useEffect, useState, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF, useAnimations } from '@react-three/drei'
import * as THREE from 'three'
import useGameStore from '../stores/gameStore'
import { getTerrainHeight } from '../utils/noise'

const WALK_SPEED = 4
const RUN_SPEED = 7
const TURN_SPEED = 10
const ACCELERATION = 10
const DECELERATION = 15

export default function CharacterController({ isThinking }) {
  const group = useRef()
  
  // Load models
  const { scene: astronautScene } = useGLTF('/models/Astronaut.glb')
  
  // Load animations (these are usually Mixamo animations retargeted to the same skeleton)
  const { animations: idleAnim } = useGLTF('/models/Idle.glb')
  const { animations: walkAnim } = useGLTF('/models/Walking.glb')
  const { animations: runAnim } = useGLTF('/models/Running.glb')
  const { animations: walkBackAnim } = useGLTF('/models/WalkingBack.glb')

  // Prepare animation clips, renaming them so they are unique
  const animations = useMemo(() => {
    const clips = []
    if (idleAnim?.length) {
      const clip = idleAnim[0].clone()
      clip.name = 'Idle'
      clips.push(clip)
    }
    if (walkAnim?.length) {
      const clip = walkAnim[0].clone()
      clip.name = 'Walk'
      clips.push(clip)
    }
    if (runAnim?.length) {
      const clip = runAnim[0].clone()
      clip.name = 'Run'
      clips.push(clip)
    }
    if (walkBackAnim?.length) {
      const clip = walkBackAnim[0].clone()
      clip.name = 'WalkBack'
      clips.push(clip)
    }
    return clips
  }, [idleAnim, walkAnim, runAnim, walkBackAnim])

  const { actions, mixer } = useAnimations(animations, group)
  
  const input = useGameStore(state => state.input)
  const joystick = useGameStore(state => state.joystick)
  const chat = useGameStore(state => state.chat)
  const setCharacterState = useGameStore(state => state.setCharacterState)
  
  // Local state for physics-ish movement
  const currentVelocity = useRef(new THREE.Vector3())
  const currentSpeed = useRef(0)
  const currentFacing = useRef(0)
  const [currentAction, setCurrentAction] = useState('Idle')

  // Handle scene setup (shadows, materials)
  useEffect(() => {
    astronautScene.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true
        child.receiveShadow = true
      }
    })
  }, [astronautScene])

  // Play animation transitions
  useEffect(() => {
    if (!actions || !actions[currentAction]) return

    const action = actions[currentAction]
    action.reset().fadeIn(0.2).play()
    
    return () => {
      action.fadeOut(0.2)
    }
  }, [currentAction, actions])

  useFrame((state, delta) => {
    if (!group.current) return

    // Can't move if chat is processing
    const canMove = !chat.isProcessing && !chat.isActive

    // 1. Calculate input direction
    let inputVector = new THREE.Vector3()
    
    if (canMove) {
      // Get camera directions (ignore Y axis)
      const camera = state.camera
      const camForward = new THREE.Vector3()
      camera.getWorldDirection(camForward)
      camForward.y = 0
      camForward.normalize()
      
      const camRight = new THREE.Vector3()
      camRight.crossVectors(camForward, camera.up).normalize()

      // Calculate movement relative to camera
      const moveForward = (input.forward ? -1 : 0) + (input.backward ? 1 : 0) + (Math.abs(joystick.y) > 0.1 ? joystick.y : 0)
      const moveRight = (input.right ? 1 : 0) + (input.left ? -1 : 0) + (Math.abs(joystick.x) > 0.1 ? joystick.x : 0)

      if (moveForward !== 0 || moveRight !== 0) {
        inputVector.addScaledVector(camForward, -moveForward) // W moves away from camera
        inputVector.addScaledVector(camRight, moveRight)
      }
    }

    const hasInput = inputVector.lengthSq() > 0.01

    if (hasInput) {
      inputVector.normalize()
    }

    // 2. Determine target speed
    const isRunning = input.sprint || (Math.abs(joystick.y) > 0.8)
    const targetSpeed = hasInput ? (isRunning ? RUN_SPEED : WALK_SPEED) : 0
    
    // 3. Accelerate / Decelerate
    if (targetSpeed > currentSpeed.current) {
      currentSpeed.current = Math.min(targetSpeed, currentSpeed.current + ACCELERATION * delta)
    } else {
      currentSpeed.current = Math.max(targetSpeed, currentSpeed.current - DECELERATION * delta)
    }

    // 4. Update Rotation
    if (hasInput) {
      // Calculate target angle based on input direction
      const targetAngle = Math.atan2(inputVector.x, inputVector.z)
      
      // Smooth rotation
      // Need to handle wrap around -PI and PI
      let diff = targetAngle - currentFacing.current
      while (diff < -Math.PI) diff += Math.PI * 2
      while (diff > Math.PI) diff -= Math.PI * 2
      
      currentFacing.current += diff * Math.min(1, TURN_SPEED * delta)
      group.current.rotation.y = currentFacing.current
    } else if (chat.isActive) {
      // If chat is active, face the camera (Z=1 direction)
      const targetAngle = 0
      let diff = targetAngle - currentFacing.current
      while (diff < -Math.PI) diff += Math.PI * 2
      while (diff > Math.PI) diff -= Math.PI * 2
      currentFacing.current += diff * Math.min(1, TURN_SPEED * delta)
      group.current.rotation.y = currentFacing.current
    }

    // 5. Update Position
    const movement = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), currentFacing.current)
    movement.multiplyScalar(currentSpeed.current * delta)
    
    group.current.position.add(movement)
    
    // Sample terrain height
    const groundHeight = getTerrainHeight(group.current.position.x, group.current.position.z)
    // Lerp Y to prevent snapping
    group.current.position.y += (groundHeight - group.current.position.y) * 15 * delta
    
    // 6. Select Animation
    let nextAction = 'Idle'
    if (currentSpeed.current > 0.1) {
      if (input.backward && !input.forward && !input.left && !input.right) {
        nextAction = 'WalkBack'
      } else if (currentSpeed.current > WALK_SPEED + 0.5) {
        nextAction = 'Run'
      } else {
        nextAction = 'Walk'
      }
    }
    
    if (nextAction !== currentAction && actions[nextAction]) {
      setCurrentAction(nextAction)
    }

    // 7. Update store state so terrain/camera can follow
    setCharacterState({
      position: group.current.position.clone(),
      velocity: movement.clone().divideScalar(delta),
      facing: currentFacing.current,
      isMoving: currentSpeed.current > 0.1,
      speed: currentSpeed.current
    })

    if (mixer) mixer.update(delta)
  })

  return (
    <group ref={group}>
      <primitive object={astronautScene} />
      {isThinking && (
        <pointLight position={[0, 1.5, 0.5]} color="#6366f1" intensity={3} distance={4} />
      )}
    </group>
  )
}

useGLTF.preload('/models/Astronaut.glb')
useGLTF.preload('/models/Idle.glb')
useGLTF.preload('/models/Walking.glb')
useGLTF.preload('/models/Running.glb')
useGLTF.preload('/models/WalkingBack.glb')
