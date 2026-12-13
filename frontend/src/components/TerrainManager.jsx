import { useState, useRef, useCallback } from 'react'
import { useFrame } from '@react-three/fiber'
import useGameStore from '../stores/gameStore'
import TerrainChunk from './TerrainChunk'

const CHUNK_SIZE = 40
const CHUNK_SEGMENTS = 22   // reduced from 30 for better perf (still smooth)
const VISIBLE_RADIUS = 2     // 5×5 grid

function chunkKey(x, z) { return `${x}_${z}` }

export default function TerrainManager() {
  // Map of id → chunk object, so we only add/remove changed edges
  const [chunkMap, setChunkMap] = useState(() => {
    const initial = {}
    for (let x = -VISIBLE_RADIUS; x <= VISIBLE_RADIUS; x++) {
      for (let z = -VISIBLE_RADIUS; z <= VISIBLE_RADIUS; z++) {
        const key = chunkKey(x, z)
        initial[key] = { id: key, cx: x, cz: z, position: [x * CHUNK_SIZE, 0, z * CHUNK_SIZE] }
      }
    }
    return initial
  })

  const lastChunkIndex = useRef({ x: 0, z: 0 })

  useFrame(() => {
    const pos = useGameStore.getState().character.position
    const currentChunkX = Math.floor((pos.x + CHUNK_SIZE / 2) / CHUNK_SIZE)
    const currentChunkZ = Math.floor((pos.z + CHUNK_SIZE / 2) / CHUNK_SIZE)

    if (currentChunkX === lastChunkIndex.current.x && currentChunkZ === lastChunkIndex.current.z) return
    lastChunkIndex.current = { x: currentChunkX, z: currentChunkZ }

    // Build the desired set
    const desired = new Map()
    for (let dx = -VISIBLE_RADIUS; dx <= VISIBLE_RADIUS; dx++) {
      for (let dz = -VISIBLE_RADIUS; dz <= VISIBLE_RADIUS; dz++) {
        const cx = currentChunkX + dx
        const cz = currentChunkZ + dz
        const key = chunkKey(cx, cz)
        desired.set(key, { id: key, cx, cz, position: [cx * CHUNK_SIZE, 0, cz * CHUNK_SIZE] })
      }
    }

    setChunkMap(prev => {
      // Check if anything actually changed
      let same = true
      if (desired.size !== Object.keys(prev).length) { same = false }
      else {
        for (const key of desired.keys()) {
          if (!prev[key]) { same = false; break }
        }
      }
      if (same) return prev

      // Build new map: keep existing chunks that are still desired, add new ones
      const next = {}
      for (const [key, chunk] of desired) {
        next[key] = prev[key] || chunk  // reuse existing object to prevent remount
      }
      return next
    })
  })

  return (
    <group>
      {Object.values(chunkMap).map(chunk => (
        <TerrainChunk
          key={chunk.id}
          position={chunk.position}
          size={CHUNK_SIZE}
          segments={CHUNK_SEGMENTS}
        />
      ))}
    </group>
  )
}
