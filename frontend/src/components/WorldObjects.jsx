import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getTerrainHeight } from '../utils/noise'

// ─── Deterministic seeded random ─────────────────────────────────────────────
function seededRand(seed) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff
    return (s >>> 0) / 0xffffffff
  }
}

// ─── Tree ─────────────────────────────────────────────────────────────────────
function Tree({ position, scale = 1, variant = 0 }) {
  const leafColors = ['#1a3a1a', '#16421e', '#0f3320', '#1e4a1e']
  const leaf = leafColors[variant % leafColors.length]
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.9, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.18, 1.8, 7]} />
        <meshStandardMaterial color="#3d2b1f" roughness={1} />
      </mesh>
      <mesh position={[0, 2.5, 0]} castShadow>
        <coneGeometry args={[1.1, 2.0, 7]} />
        <meshStandardMaterial color={leaf} roughness={0.9} />
      </mesh>
      <mesh position={[0, 3.6, 0]} castShadow>
        <coneGeometry args={[0.8, 1.6, 7]} />
        <meshStandardMaterial color={leaf} roughness={0.9} />
      </mesh>
      <mesh position={[0, 4.5, 0]} castShadow>
        <coneGeometry args={[0.5, 1.2, 6]} />
        <meshStandardMaterial color={leaf} roughness={0.9} />
      </mesh>
    </group>
  )
}

// ─── Rock ─────────────────────────────────────────────────────────────────────
function Rock({ position, scale = 1, rotation = 0 }) {
  return (
    <mesh position={position} rotation={[0.2, rotation, 0.1]} scale={scale} castShadow receiveShadow>
      <dodecahedronGeometry args={[0.6, 0]} />
      <meshStandardMaterial color="#4a5568" roughness={0.95} metalness={0.05} />
    </mesh>
  )
}

// ─── Glowing Crystal ─────────────────────────────────────────────────────────
function Crystal({ position, color = '#6366f1', height = 1.5 }) {
  const ref = useRef()
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.4
  })
  return (
    <group ref={ref} position={position}>
      <mesh position={[0, height / 2, 0]} castShadow>
        <coneGeometry args={[0.22, height, 5]} />
        <meshStandardMaterial
          color={color} emissive={color} emissiveIntensity={0.8}
          roughness={0.1} metalness={0.6} transparent opacity={0.9}
        />
      </mesh>
      <mesh position={[0, -0.2, 0]}>
        <coneGeometry args={[0.22, height * 0.4, 5]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.4} transparent opacity={0.7} />
      </mesh>
      <pointLight color={color} intensity={1.5} distance={6} />
    </group>
  )
}

// ─── Portal landmark ─────────────────────────────────────────────────────────
function Portal({ position }) {
  const ringRef  = useRef()
  const innerRef = useRef()

  useFrame((state) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += 0.008
      ringRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.08
    }
    if (innerRef.current) {
      innerRef.current.material.opacity = 0.4 + Math.sin(state.clock.elapsedTime * 1.5) * 0.2
    }
  })

  return (
    <group position={position}>
      {[-1.6, 1.6].map((x, i) => (
        <group key={i} position={[x, 0, 0]}>
          <mesh position={[0, 2.2, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.22, 4.4, 8]} />
            <meshStandardMaterial color="#1e293b" roughness={0.7} metalness={0.4} />
          </mesh>
          <mesh position={[0, 4.6, 0]}>
            <sphereGeometry args={[0.28, 10, 10]} />
            <meshStandardMaterial color="#6366f1" emissive="#6366f1" emissiveIntensity={1.5} />
          </mesh>
          <pointLight position={[0, 4.6, 0]} color="#6366f1" intensity={1.2} distance={8} />
        </group>
      ))}
      <mesh position={[0, 4.8, 0]} castShadow>
        <torusGeometry args={[1.65, 0.14, 8, 32, Math.PI]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} metalness={0.5} />
      </mesh>
      <mesh ref={ringRef} position={[0, 2.4, 0]}>
        <torusGeometry args={[1.4, 0.06, 8, 48]} />
        <meshStandardMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={2} />
      </mesh>
      <mesh ref={innerRef} position={[0, 2.4, 0]}>
        <circleGeometry args={[1.3, 32]} />
        <meshBasicMaterial color="#3b00ff" transparent opacity={0.45} side={THREE.DoubleSide} />
      </mesh>
      <pointLight position={[0, 2.4, 0]} color="#00e5ff" intensity={2} distance={12} />
    </group>
  )
}

// ─── Floating platform ────────────────────────────────────────────────────────
function FloatingPlatform({ position }) {
  const ref = useRef()
  useFrame((state) => {
    if (ref.current) {
      ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.6) * 0.4
      ref.current.rotation.y += 0.003
    }
  })
  return (
    <group ref={ref} position={position}>
      <mesh receiveShadow castShadow>
        <cylinderGeometry args={[3, 2.5, 0.4, 12]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} metalness={0.7} emissive="#1e3a5f" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[0, 0.22, 0]}>
        <torusGeometry args={[2.9, 0.08, 8, 36]} />
        <meshStandardMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={1.5} />
      </mesh>
      <pointLight color="#00e5ff" intensity={1.2} distance={10} position={[0, 1, 0]} />
      <Crystal position={[0, 0.5, 0]} color="#9d4edd" height={2} />
    </group>
  )
}

// ─── Main export ──────────────────────────────────────────────────────────────
export default function WorldObjects() {
  const { trees, rocks, crystals } = useMemo(() => {
    const rand    = seededRand(42)
    const trees   = []
    const rocks   = []
    const crystals = []

    for (let i = 0; i < 60; i++) {
      const angle = rand() * Math.PI * 2
      const dist  = 20 + rand() * 100
      const x = Math.cos(angle) * dist
      const z = Math.sin(angle) * dist
      const y = getTerrainHeight(x, z)
      if (y < 3) {
        trees.push({ id: `t${i}`, position: [x, y, z], scale: 0.6 + rand() * 0.8, variant: Math.floor(rand() * 4) })
      }
    }

    for (let i = 0; i < 40; i++) {
      const angle = rand() * Math.PI * 2
      const dist  = 15 + rand() * 80
      const x = Math.cos(angle) * dist
      const z = Math.sin(angle) * dist
      const y = getTerrainHeight(x, z)
      rocks.push({ id: `r${i}`, position: [x, y - 0.2, z], scale: 0.4 + rand() * 1.2, rotation: rand() * Math.PI * 2 })
    }

    const crystalColors = ['#6366f1', '#00e5ff', '#9d4edd', '#39ff14', '#f97316']
    for (let i = 0; i < 20; i++) {
      const angle = rand() * Math.PI * 2
      const dist  = 25 + rand() * 70
      const x = Math.cos(angle) * dist
      const z = Math.sin(angle) * dist
      const y = getTerrainHeight(x, z)
      crystals.push({ id: `c${i}`, position: [x, y, z], color: crystalColors[Math.floor(rand() * crystalColors.length)], height: 0.8 + rand() * 1.6 })
    }

    return { trees, rocks, crystals }
  }, [])

  return (
    <group>
      {trees.map(t => <Tree key={t.id} position={t.position} scale={t.scale} variant={t.variant} />)}
      {rocks.map(r => <Rock key={r.id} position={r.position} scale={r.scale} rotation={r.rotation} />)}
      {crystals.map(c => <Crystal key={c.id} position={c.position} color={c.color} height={c.height} />)}

      {/* Fixed landmarks */}
      <Portal position={[30, getTerrainHeight(30, 0), 0]} />
      <FloatingPlatform position={[-35, getTerrainHeight(-35, -20) + 8, -20]} />

      {/* Crystal cluster */}
      <Crystal position={[-15, getTerrainHeight(-15, 30),    30]} color="#00e5ff" height={2.5} />
      <Crystal position={[-13, getTerrainHeight(-13, 32),    32]} color="#6366f1" height={1.8} />
      <Crystal position={[-17, getTerrainHeight(-17, 28),    28]} color="#9d4edd" height={2.0} />
    </group>
  )
}
