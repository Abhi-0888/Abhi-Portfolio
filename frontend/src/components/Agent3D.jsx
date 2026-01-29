import { Suspense, useRef, useState, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { 
  OrbitControls, 
  useGLTF, 
  Environment, 
  Stars, 
  Cloud, 
  Float, 
  Text, 
  Sparkles,
  useTexture,
  MeshDistortMaterial
} from '@react-three/drei'
import { EffectComposer, Bloom, ChromaticAberration, Noise } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import * as THREE from 'three'

// Removed platform completely for better agent visibility
function Platform() {
  return null; // Platform completely removed
}

// No floating particles
function FloatingParticles() {
  return null; // Removed particles completely
}

// Simplified holographic elements
function HolographicElements({ isThinking }) {
  return (
    <group>
      {/* Only show thinking indicator */}
      {isThinking && (
        <group position={[0, 2, 0]}>
          <pointLight color="#4d00ff" intensity={1.5} distance={3} />
        </group>
      )}
    </group>
  )
}

// Main 3D model - improved visibility
function Model({ isThinking }) {
  const { scene } = useGLTF('/models/crt_model.glb')
  const modelRef = useRef()
  
  // No floating animation to keep agent stable and visible
  
  return (
    <>
      {/* Spotlight to highlight the agent */}
      <spotLight 
        position={[0, 5, 0]} 
        intensity={1.5} 
        angle={0.6} 
        penumbra={0.5} 
        castShadow 
        color="#ffffff"
      />
      
      {/* Increased scale and adjusted position for better visibility */}
      <primitive 
        object={scene} 
        ref={modelRef} 
        scale={2.5} 
        position={[0, -1.8, 0]} 
        castShadow
      />
      
      {/* Simple thinking indicator */}
      {isThinking && (
        <pointLight position={[0, 1, 0]} color="#4d00ff" intensity={2} distance={5} />
      )}
    </>
  )
}

export default function Agent3D({ isThinking }) {
  return (
    <Canvas
      shadows
      camera={{ position: [0, 0, 8], fov: 45 }}
      gl={{ antialias: true, alpha: true }}
      dpr={[1, 2]}
    >
      <color attach="background" args={['#050816']} />
      
      {/* Reduced fog for better visibility */}
      <fog attach="fog" args={['#070b34', 15, 30]} />
      
      <Suspense fallback={null}>
        {/* Improved lighting for better agent visibility */}
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 5, 5]} intensity={0.8} castShadow />
        
        {/* Environment */}
        <Environment preset="night" />
        <Stars radius={50} depth={50} count={500} factor={3} saturation={0} fade speed={0.5} />
        
        {/* Minimal scene elements */}
        <Platform />
        <FloatingParticles />
        <HolographicElements isThinking={isThinking} />
        <Model isThinking={isThinking} />

        {/* Camera controls - limited rotation for better visibility */}
        <OrbitControls
          autoRotate={false}
          enablePan={false}
          enableZoom={true}
          minDistance={5}
          maxDistance={10}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 2.2}
        />

        {/* Simplified post-processing */}
        <EffectComposer>
          <Bloom 
            intensity={0.3} 
            luminanceThreshold={0.3} 
            luminanceSmoothing={0.9} 
          />
        </EffectComposer>
      </Suspense>
    </Canvas>
  )
}

