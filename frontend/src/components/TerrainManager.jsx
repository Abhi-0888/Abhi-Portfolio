import { useState, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import useGameStore from '../stores/gameStore'
import TerrainChunk from './TerrainChunk'
import { getTerrainHeight } from '../utils/noise'

const CHUNK_SIZE = 40
const CHUNK_SEGMENTS = 30
const VISIBLE_RADIUS = 2 // 2 chunks in each direction, so 5x5 grid

export default function TerrainManager() {
  const [chunks, setChunks] = useState([])
  const lastChunkIndex = useRef({ x: Infinity, z: Infinity })
  
  // Track character position to spawn chunks
  useFrame(() => {
    const state = useGameStore.getState()
    const pos = state.character.position
    
    // Check if we need to spawn new chunks
    const currentChunkX = Math.floor((pos.x + CHUNK_SIZE / 2) / CHUNK_SIZE)
    const currentChunkZ = Math.floor((pos.z + CHUNK_SIZE / 2) / CHUNK_SIZE)
    
    if (currentChunkX !== lastChunkIndex.current.x || currentChunkZ !== lastChunkIndex.current.z) {
      lastChunkIndex.current = { x: currentChunkX, z: currentChunkZ }
      
      const newChunks = []
      for (let x = -VISIBLE_RADIUS; x <= VISIBLE_RADIUS; x++) {
        for (let z = -VISIBLE_RADIUS; z <= VISIBLE_RADIUS; z++) {
          const chunkX = currentChunkX + x
          const chunkZ = currentChunkZ + z
          newChunks.push({
            id: `${chunkX}_${chunkZ}`,
            position: [chunkX * CHUNK_SIZE, 0, chunkZ * CHUNK_SIZE]
          })
        }
      }
      setChunks(newChunks)
    }
  })

  return (
    <group>
      {chunks.map(chunk => (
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
