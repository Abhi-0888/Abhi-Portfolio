import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { Stars, Sparkles } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'

import CharacterController from './CharacterController'
import TerrainManager      from './TerrainManager'
import FollowCamera        from './FollowCamera'
import WorldObjects        from './WorldObjects'
import DayNightCycle       from './DayNightCycle'
import PerformanceScaler   from './PerformanceScaler'
import { useKeyboardInput } from '../hooks/useKeyboardInput'

export default function Agent3D({ isThinking }) {
  useKeyboardInput()

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas
        shadows="soft"
        camera={{ position: [0, 4, 8], fov: 55 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          stencil: false,
          depth: true,
        }}
        dpr={[1, 1.5]}
        frameloop="always"
      >
        <fog attach="fog" args={['#070b34', 30, 90]} />

        <Suspense fallback={null}>
          {/* Real-time day/night cycle */}
          <DayNightCycle />

          {/* Stars and sparkles */}
          <Stars radius={100} depth={60} count={1200} factor={3} saturation={0.2} fade speed={0.2} />
          <Sparkles count={40} scale={25} size={2} speed={0.2} color="#6366f1" opacity={0.25} />

          {/* Terrain */}
          <TerrainManager />

          {/* World objects — trees, rocks, crystals, portal */}
          <WorldObjects />

          {/* Character */}
          <CharacterController isThinking={isThinking} />

          {/* Camera */}
          <FollowCamera />

          {/* Adaptive DPR */}
          <PerformanceScaler />

          {/* Post-processing */}
          <EffectComposer multisampling={0}>
            <Bloom
              intensity={0.2}
              luminanceThreshold={0.55}
              luminanceSmoothing={0.85}
              mipmapBlur
            />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  )
}
