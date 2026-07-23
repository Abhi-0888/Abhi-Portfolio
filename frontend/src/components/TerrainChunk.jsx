import { useMemo } from 'react'
import * as THREE from 'three'
import { getTerrainHeight } from '../utils/noise'

export default function TerrainChunk({ position, size, segments }) {
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(size, size, segments, segments)
    geo.rotateX(-Math.PI / 2)
    
    const posAttribute = geo.attributes.position
    
    for (let i = 0; i < posAttribute.count; i++) {
      // Get local vertex position
      const vx = posAttribute.getX(i)
      const vz = posAttribute.getZ(i)
      
      // Convert to world position to sample noise
      const worldX = vx + position[0]
      const worldZ = vz + position[2]
      
      const height = getTerrainHeight(worldX, worldZ)
      posAttribute.setY(i, height)
    }
    
    geo.computeVertexNormals()
    return geo
  }, [position[0], position[2], size, segments])

  return (
    <group>
      <mesh geometry={geometry} position={[position[0], 0, position[2]]} receiveShadow>
        <meshStandardMaterial 
          color="#2d4c1e" 
          roughness={0.9} 
          metalness={0.1}
        />
      </mesh>
    </group>
  )
}

