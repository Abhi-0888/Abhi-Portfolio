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

  const { scene: astronautScene } = useGLTF('/models/Astronaut.glb')

  const { animations: idleAnim }     = useGLTF('/models/Idle.glb')
  const { animations: walkAnim }     = useGLTF('/models/Walking.glb')
  const { animations: runAnim }      = useGLTF('/models/Running.glb')
  const { animations: walkBackAnim } = useGLTF('/models/WalkingBack.glb')

  const animations = useMemo(() => {
    const clips = []
    if (idleAnim?.length)     { const c = idleAnim[0].clone();     c.name = 'Idle';     clips.push(c) }
    if (walkAnim?.length)     { const c = walkAnim[0].clone();     c.name = 'Walk';     clips.push(c) }
    if (runAnim?.length)      { const c = runAnim[0].clone();      c.name = 'Run';      clips.push(c) }
    if (walkBackAnim?.length) { const c = walkBackAnim[0].clone(); c.name = 'WalkBack'; clips.push(c) }
    return clips
  }, [idleAnim, walkAnim, runAnim, walkBackAnim])

  const { actions, mixer } = useAnimations(animations, group)

  const input            = useGameStore(s => s.input)
  const joystick         = useGameStore(s => s.joystick)
  const chat             = useGameStore(s => s.chat)
  const setCharacterState = useGameStore(s => s.setCharacterState)

  const currentSpeed  = useRef(0)
  const currentFacing = useRef(0)
  const [currentAction, setCurrentAction] = useState('Idle')

  useEffect(() => {
    astronautScene.traverse(child => {
      if (child.isMesh) { child.castShadow = true; child.receiveShadow = true }
    })
  }, [astronautScene])

  useEffect(() => {
    if (!actions || !actions[currentAction]) return
    const action = actions[currentAction]
    action.reset().fadeIn(0.2).play()
    return () => { action.fadeOut(0.2) }
  }, [currentAction, actions])

  useFrame((state, delta) => {
    if (!group.current) return

    const canMove = !chat.isProcessing && !chat.isActive
    let inputVector = new THREE.Vector3()

    if (canMove) {
      const camera = state.camera
      const camForward = new THREE.Vector3()
      camera.getWorldDirection(camForward)
      camForward.y = 0
      camForward.normalize()

      const camRight = new THREE.Vector3()
      camRight.crossVectors(camForward, camera.up).normalize()

      const moveForward = (input.forward ? -1 : 0) + (input.backward ? 1 : 0) + (Math.abs(joystick.y) > 0.1 ? joystick.y : 0)
      const moveRight   = (input.right   ?  1 : 0) + (input.left    ? -1 : 0) + (Math.abs(joystick.x) > 0.1 ? joystick.x : 0)

      if (moveForward !== 0 || moveRight !== 0) {
        inputVector.addScaledVector(camForward, -moveForward)
        inputVector.addScaledVector(camRight,    moveRight)
      }
    }

    const hasInput = inputVector.lengthSq() > 0.01
    if (hasInput) inputVector.normalize()

    const isRunning   = input.sprint || (Math.abs(joystick.y) > 0.8)
    const targetSpeed = hasInput ? (isRunning ? RUN_SPEED : WALK_SPEED) : 0

    if (targetSpeed > currentSpeed.current) {
      currentSpeed.current = Math.min(targetSpeed, currentSpeed.current + ACCELERATION * delta)
    } else {
      currentSpeed.current = Math.max(targetSpeed, currentSpeed.current - DECELERATION * delta)
    }

    if (hasInput) {
      const targetAngle = Math.atan2(inputVector.x, inputVector.z)
      let diff = targetAngle - currentFacing.current
      while (diff < -Math.PI) diff += Math.PI * 2
      while (diff >  Math.PI) diff -= Math.PI * 2
      currentFacing.current += diff * Math.min(1, TURN_SPEED * delta)
      group.current.rotation.y = currentFacing.current
    } else if (chat.isActive) {
      let diff = 0 - currentFacing.current
      while (diff < -Math.PI) diff += Math.PI * 2
      while (diff >  Math.PI) diff -= Math.PI * 2
      currentFacing.current += diff * Math.min(1, TURN_SPEED * delta)
      group.current.rotation.y = currentFacing.current
    }

    const movement = new THREE.Vector3(0, 0, 1)
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), currentFacing.current)
      .multiplyScalar(currentSpeed.current * delta)

    group.current.position.add(movement)

    // Terrain height follow
    const groundHeight = getTerrainHeight(group.current.position.x, group.current.position.z)
    group.current.position.y += (groundHeight - group.current.position.y) * 15 * delta

    // Animation
    let nextAction = 'Idle'
    if (currentSpeed.current > 0.1) {
      if (input.backward && !input.forward && !input.left && !input.right) nextAction = 'WalkBack'
      else if (currentSpeed.current > WALK_SPEED + 0.5) nextAction = 'Run'
      else nextAction = 'Walk'
    }
    if (nextAction !== currentAction && actions[nextAction]) setCurrentAction(nextAction)

    setCharacterState({
      position: group.current.position.clone(),
      velocity: movement.clone().divideScalar(delta),
      facing:   currentFacing.current,
      isMoving: currentSpeed.current > 0.1,
      speed:    currentSpeed.current,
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
