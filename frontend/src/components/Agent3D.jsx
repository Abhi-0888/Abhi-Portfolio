import { Suspense, useRef, useState, useEffect, useMemo, useCallback } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { 
  OrbitControls, 
  useGLTF, 
  useAnimations,
  Environment, 
  Stars, 
  Sparkles,
} from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import * as THREE from 'three'

// ===== PROCEDURAL 3D ENVIRONMENT =====

// Ground plane with grass-like appearance
function Ground() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]} receiveShadow>
      <planeGeometry args={[80, 80, 40, 40]} />
      <meshStandardMaterial 
        color="#1a3a1a" 
        roughness={0.9} 
        metalness={0.05}
      />
    </mesh>
  )
}

// A single house component
function House({ position, rotation = 0, scale = 1, color = '#4a3728' }) {
  const roofColor = '#8b2500'
  return (
    <group position={position} rotation={[0, rotation, 0]} scale={scale}>
      {/* House body */}
      <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 1.2, 1.4]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
      {/* Roof */}
      <mesh position={[0, 1.5, 0]} castShadow>
        <coneGeometry args={[1.3, 0.8, 4]} />
        <meshStandardMaterial color={roofColor} roughness={0.7} />
      </mesh>
      {/* Door */}
      <mesh position={[0, 0.25, 0.71]}>
        <boxGeometry args={[0.35, 0.5, 0.02]} />
        <meshStandardMaterial color="#2a1a0a" />
      </mesh>
      {/* Window left */}
      <mesh position={[-0.45, 0.7, 0.71]}>
        <boxGeometry args={[0.25, 0.25, 0.02]} />
        <meshStandardMaterial color="#87ceeb" emissive="#445566" emissiveIntensity={0.3} />
      </mesh>
      {/* Window right */}
      <mesh position={[0.45, 0.7, 0.71]}>
        <boxGeometry args={[0.25, 0.25, 0.02]} />
        <meshStandardMaterial color="#87ceeb" emissive="#445566" emissiveIntensity={0.3} />
      </mesh>
      {/* Chimney */}
      <mesh position={[0.5, 1.7, -0.2]} castShadow>
        <boxGeometry args={[0.2, 0.5, 0.2]} />
        <meshStandardMaterial color="#555" roughness={0.9} />
      </mesh>
    </group>
  )
}

// Tree component
function Tree({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      {/* Trunk */}
      <mesh position={[0, 0.4, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.12, 0.8, 6]} />
        <meshStandardMaterial color="#4a3020" roughness={0.9} />
      </mesh>
      {/* Foliage layers */}
      <mesh position={[0, 1.1, 0]} castShadow>
        <coneGeometry args={[0.5, 0.7, 6]} />
        <meshStandardMaterial color="#1a5c1a" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.5, 0]} castShadow>
        <coneGeometry args={[0.4, 0.6, 6]} />
        <meshStandardMaterial color="#1f6b1f" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.85, 0]} castShadow>
        <coneGeometry args={[0.25, 0.5, 6]} />
        <meshStandardMaterial color="#228b22" roughness={0.8} />
      </mesh>
    </group>
  )
}

// Street lamp
function StreetLamp({ position }) {
  return (
    <group position={position}>
      {/* Pole */}
      <mesh position={[0, 1, 0]}>
        <cylinderGeometry args={[0.03, 0.04, 2, 6]} />
        <meshStandardMaterial color="#333" metalness={0.6} roughness={0.3} />
      </mesh>
      {/* Lamp head */}
      <mesh position={[0, 2.1, 0]}>
        <sphereGeometry args={[0.12, 8, 8]} />
        <meshStandardMaterial color="#ffeeaa" emissive="#ffcc44" emissiveIntensity={1.5} />
      </mesh>
      {/* Light source */}
      <pointLight position={[0, 2.1, 0]} color="#ffcc66" intensity={0.8} distance={6} castShadow />
    </group>
  )
}

// Path / Road
function Path() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.98, 0]}>
      <planeGeometry args={[2, 40]} />
      <meshStandardMaterial color="#555555" roughness={0.95} />
    </mesh>
  )
}

// Fence section
function Fence({ position, rotation = 0 }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {[0, 0.5, 1, 1.5, 2].map((x, i) => (
        <mesh key={i} position={[x - 1, -1.5, 0]} castShadow>
          <boxGeometry args={[0.04, 0.6, 0.04]} />
          <meshStandardMaterial color="#8b7355" roughness={0.9} />
        </mesh>
      ))}
      {/* Rails */}
      <mesh position={[0, -1.35, 0]}>
        <boxGeometry args={[2.2, 0.04, 0.04]} />
        <meshStandardMaterial color="#8b7355" roughness={0.9} />
      </mesh>
      <mesh position={[0, -1.6, 0]}>
        <boxGeometry args={[2.2, 0.04, 0.04]} />
        <meshStandardMaterial color="#8b7355" roughness={0.9} />
      </mesh>
    </group>
  )
}

// Complete village environment
function Village() {
  return (
    <group>
      <Ground />
      <Path />
      
      {/* Houses - arranged around the scene */}
      <House position={[-5, -2, -4]} rotation={0.3} scale={1.2} color="#5a4030" />
      <House position={[5, -2, -5]} rotation={-0.4} scale={1} color="#6a5040" />
      <House position={[-4, -2, -8]} rotation={0.6} scale={0.9} color="#4a3020" />
      <House position={[6, -2, -9]} rotation={-0.2} scale={1.1} color="#5a4535" />
      <House position={[-7, -2, -6]} rotation={0.8} scale={0.85} color="#654321" />
      <House position={[3, -2, -12]} rotation={0.1} scale={1.3} color="#5a3828" />
      <House position={[-3, -2, -14]} rotation={-0.5} scale={1} color="#6a4a3a" />
      <House position={[8, -2, -3]} rotation={-0.7} scale={0.9} color="#4a3525" />

      {/* Trees scattered around */}
      <Tree position={[-2, -2, -3]} scale={1.2} />
      <Tree position={[2, -2, -6]} scale={1} />
      <Tree position={[-6, -2, -2]} scale={1.5} />
      <Tree position={[4, -2, -2]} scale={0.9} />
      <Tree position={[-3, -2, -10]} scale={1.3} />
      <Tree position={[7, -2, -7]} scale={1.1} />
      <Tree position={[-8, -2, -10]} scale={1.4} />
      <Tree position={[1, -2, -15]} scale={1.2} />
      <Tree position={[9, -2, -11]} scale={1} />
      <Tree position={[-5, -2, -16]} scale={0.8} />
      <Tree position={[3, -2, 3]} scale={1.3} />
      <Tree position={[-4, -2, 4]} scale={1.1} />

      {/* Street lamps along the path */}
      <StreetLamp position={[1.3, 0, -2]} />
      <StreetLamp position={[-1.3, 0, -6]} />
      <StreetLamp position={[1.3, 0, -10]} />
      <StreetLamp position={[-1.3, 0, -14]} />

      {/* Fences */}
      <Fence position={[-2.5, 0, -3.5]} rotation={0} />
      <Fence position={[2.5, 0, -5]} rotation={0} />
    </group>
  )
}

// ===== ANIMATED 3D MODEL =====
function AnimatedModel({ isThinking, currentGesture, onGestureComplete }) {
  const group = useRef()
  const { scene, animations } = useGLTF('/models/1st_model_Animation_All_Night_Dance_withSkin.glb')
  const { actions, mixer } = useAnimations(animations, group)
  const [targetPos, setTargetPos] = useState([0, -2, 0])
  const posRef = useRef(new THREE.Vector3(0, -2, 0))
  const targetRef = useRef(new THREE.Vector3(0, -2, 0))
  const isMovingRef = useRef(false)

  // Play first available animation as idle
  useEffect(() => {
    if (actions && Object.keys(actions).length > 0) {
      const firstAction = actions[Object.keys(actions)[0]]
      if (firstAction) {
        firstAction.reset().fadeIn(0.5).play()
      }
    }
    return () => {
      if (mixer) mixer.stopAllAction()
    }
  }, [actions, mixer])

  // Handle gesture commands
  useEffect(() => {
    if (!currentGesture || !group.current) return

    switch (currentGesture) {
      case 'wave': {
        // Wave animation: rotate arm-like behavior via model rotation
        const tl = { val: 0 }
        const waveAnim = () => {
          tl.val += 0.15
          if (group.current) {
            group.current.rotation.z = Math.sin(tl.val * 3) * 0.15
            group.current.rotation.y = Math.sin(tl.val * 2) * 0.1
          }
          if (tl.val < Math.PI * 2) {
            requestAnimationFrame(waveAnim)
          } else {
            if (group.current) {
              group.current.rotation.z = 0
              group.current.rotation.y = 0
            }
            onGestureComplete?.()
          }
        }
        waveAnim()
        break
      }
      case 'nod': {
        const tl = { val: 0 }
        const nodAnim = () => {
          tl.val += 0.12
          if (group.current) {
            group.current.rotation.x = Math.sin(tl.val * 4) * 0.12
          }
          if (tl.val < Math.PI * 1.5) {
            requestAnimationFrame(nodAnim)
          } else {
            if (group.current) group.current.rotation.x = 0
            onGestureComplete?.()
          }
        }
        nodAnim()
        break
      }
      case 'moveLeft': {
        targetRef.current.set(-3, -2, 0)
        isMovingRef.current = true
        setTimeout(() => onGestureComplete?.(), 2000)
        break
      }
      case 'moveRight': {
        targetRef.current.set(3, -2, 0)
        isMovingRef.current = true
        setTimeout(() => onGestureComplete?.(), 2000)
        break
      }
      case 'moveCenter': {
        targetRef.current.set(0, -2, 0)
        isMovingRef.current = true
        setTimeout(() => onGestureComplete?.(), 2000)
        break
      }
      case 'spin': {
        const tl = { val: 0 }
        const spinAnim = () => {
          tl.val += 0.08
          if (group.current) {
            group.current.rotation.y = tl.val * 2
          }
          if (tl.val < Math.PI) {
            requestAnimationFrame(spinAnim)
          } else {
            if (group.current) group.current.rotation.y = 0
            onGestureComplete?.()
          }
        }
        spinAnim()
        break
      }
      default:
        onGestureComplete?.()
    }
  }, [currentGesture, onGestureComplete])

  // Smooth movement + idle animation
  useFrame((state, delta) => {
    if (!group.current) return
    
    // Smooth movement towards target
    if (isMovingRef.current) {
      posRef.current.lerp(targetRef.current, 0.02)
      group.current.position.copy(posRef.current)
      
      if (posRef.current.distanceTo(targetRef.current) < 0.05) {
        isMovingRef.current = false
        posRef.current.copy(targetRef.current)
      }
    }
    
    // Subtle idle breathing animation
    if (!isMovingRef.current && currentGesture === null) {
      group.current.position.y = -2 + Math.sin(state.clock.elapsedTime * 1.5) * 0.03
    }

    // Update animation mixer
    if (mixer) mixer.update(delta)
  })

  return (
    <group ref={group} position={[0, -2, 0]} scale={2.2}>
      <spotLight 
        position={[0, 5, 2]} 
        intensity={2} 
        angle={0.5} 
        penumbra={0.5} 
        castShadow 
        color="#ffffff"
      />
      <primitive object={scene} castShadow />
      {isThinking && (
        <pointLight position={[0, 1.5, 0]} color="#6366f1" intensity={3} distance={4} />
      )}
    </group>
  )
}

// Fallback model if animated one fails
function StaticModel({ isThinking }) {
  const { scene } = useGLTF('/models/crt_model.glb')
  const modelRef = useRef()
  
  useFrame((state) => {
    if (modelRef.current) {
      modelRef.current.position.y = -1.8 + Math.sin(state.clock.elapsedTime * 1.5) * 0.03
    }
  })

  return (
    <>
      <spotLight position={[0, 5, 0]} intensity={1.5} angle={0.6} penumbra={0.5} castShadow color="#ffffff" />
      <primitive object={scene} ref={modelRef} scale={2.5} position={[0, -1.8, 0]} castShadow />
      {isThinking && (
        <pointLight position={[0, 1, 0]} color="#6366f1" intensity={2} distance={5} />
      )}
    </>
  )
}

// ===== GESTURE CONTROL PANEL =====
function GesturePanel({ onGesture, activeGesture }) {
  const gestures = [
    { id: 'wave', label: 'Wave Hi', icon: '👋' },
    { id: 'nod', label: 'Hello Nod', icon: '🙂' },
    { id: 'spin', label: 'Spin', icon: '🔄' },
    { id: 'moveLeft', label: 'Move Left', icon: '⬅️' },
    { id: 'moveCenter', label: 'Center', icon: '🏠' },
    { id: 'moveRight', label: 'Move Right', icon: '➡️' },
  ]

  return (
    <div style={{
      position: 'absolute',
      bottom: 16,
      left: 16,
      zIndex: 20,
      display: 'flex',
      flexWrap: 'wrap',
      gap: 6,
      maxWidth: 280,
    }}>
      {gestures.map(g => (
        <button
          key={g.id}
          onClick={() => onGesture(g.id)}
          disabled={activeGesture !== null}
          style={{
            padding: '6px 12px',
            borderRadius: 8,
            border: '1px solid rgba(99,102,241,0.3)',
            background: activeGesture === g.id 
              ? 'rgba(99,102,241,0.4)' 
              : 'rgba(0,0,0,0.5)',
            color: '#c4b5fd',
            fontSize: 12,
            fontWeight: 600,
            cursor: activeGesture ? 'not-allowed' : 'pointer',
            backdropFilter: 'blur(10px)',
            transition: 'all 0.2s',
            opacity: activeGesture && activeGesture !== g.id ? 0.5 : 1,
          }}
        >
          {g.icon} {g.label}
        </button>
      ))}
    </div>
  )
}

// ===== MAIN EXPORT =====
export default function Agent3D({ isThinking }) {
  const [currentGesture, setCurrentGesture] = useState(null)
  const [useAnimatedModel, setUseAnimatedModel] = useState(true)

  const handleGesture = useCallback((gestureId) => {
    setCurrentGesture(gestureId)
  }, [])

  const handleGestureComplete = useCallback(() => {
    setCurrentGesture(null)
  }, [])

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas
        shadows
        camera={{ position: [0, 2, 12], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 2]}
      >
        <color attach="background" args={['#050816']} />
        <fog attach="fog" args={['#070b34', 20, 50]} />
        
        <Suspense fallback={null}>
          {/* Lighting */}
          <ambientLight intensity={0.25} />
          <directionalLight 
            position={[10, 15, 10]} 
            intensity={0.6} 
            castShadow 
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
            shadow-camera-far={50}
            shadow-camera-left={-20}
            shadow-camera-right={20}
            shadow-camera-top={20}
            shadow-camera-bottom={-20}
          />
          {/* Moonlight */}
          <directionalLight position={[-5, 10, -5]} intensity={0.15} color="#aabbff" />
          
          {/* Sky and stars */}
          <Environment preset="night" />
          <Stars radius={80} depth={60} count={1500} factor={3} saturation={0.2} fade speed={0.3} />
          <Sparkles count={50} scale={20} size={2} speed={0.3} color="#6366f1" opacity={0.3} />

          {/* 3D Village Environment */}
          <Village />
          
          {/* Character Model with animations */}
          {useAnimatedModel ? (
            <AnimatedModel 
              isThinking={isThinking} 
              currentGesture={currentGesture}
              onGestureComplete={handleGestureComplete}
            />
          ) : (
            <StaticModel isThinking={isThinking} />
          )}

          {/* Camera controls */}
          <OrbitControls
            autoRotate={false}
            enablePan={true}
            enableZoom={true}
            minDistance={4}
            maxDistance={25}
            minPolarAngle={Math.PI / 6}
            maxPolarAngle={Math.PI / 2.1}
            target={[0, 0, 0]}
          />

          {/* Post-processing */}
          <EffectComposer>
            <Bloom 
              intensity={0.4} 
              luminanceThreshold={0.25} 
              luminanceSmoothing={0.9} 
            />
          </EffectComposer>
        </Suspense>
      </Canvas>

      {/* Gesture Control Buttons */}
      <GesturePanel onGesture={handleGesture} activeGesture={currentGesture} />
      
      {/* Model toggle */}
      <button
        onClick={() => setUseAnimatedModel(!useAnimatedModel)}
        style={{
          position: 'absolute',
          top: 80,
          left: 16,
          zIndex: 20,
          padding: '6px 12px',
          borderRadius: 8,
          border: '1px solid rgba(99,102,241,0.3)',
          background: 'rgba(0,0,0,0.5)',
          color: '#94a3b8',
          fontSize: 11,
          cursor: 'pointer',
          backdropFilter: 'blur(10px)',
        }}
      >
        {useAnimatedModel ? '🎭 Animated Model' : '🗿 Static Model'}
      </button>
    </div>
  )
}

