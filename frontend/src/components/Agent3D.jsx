import { Suspense, useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { 
  Environment, 
  Stars, 
  Sparkles,
  OrbitControls,
} from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import CharacterController from './CharacterController'
import TerrainManager from './TerrainManager'
import FollowCamera from './FollowCamera'
import { useKeyboardInput } from '../hooks/useKeyboardInput'
import useGameStore from '../stores/gameStore'
import PerformanceScaler from './PerformanceScaler'

export default function Agent3D({ isThinking }) {
  // Initialize keyboard input hook
  useKeyboardInput()

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas
        shadows
        camera={{ position: [0, 4, 8], fov: 50 }}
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
            shadow-mapSize={[2048, 2048]}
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

          {/* Terrain Environment */}
          <TerrainManager />
          
          {/* Character */}
          <CharacterController isThinking={isThinking} />

          {/* Camera */}
          <FollowCamera />

          {/* Performance Scaling */}
          <PerformanceScaler />

          {/* Post-processing */}
          <EffectComposer>
            <Bloom 
              intensity={0.15} 
              luminanceThreshold={0.6} 
              luminanceSmoothing={0.9} 
            />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  )
}
