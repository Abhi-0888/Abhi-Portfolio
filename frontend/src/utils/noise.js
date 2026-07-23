// PCG Hash function for 2D inputs
// Inspired by https://www.pcg-random.org/
function pcgHash2D(x, y) {
  // Convert float coordinates to integers if they aren't already
  // Use prime numbers to mix coordinates
  let seed = (Math.floor(x) * 374761393 + Math.floor(y) * 668265263) >>> 0;
  
  let state = seed * 747796405 + 2891336453;
  let word = ((state >>> ((state >>> 28) + 4)) ^ state) * 277803737;
  let result = (word >>> 22) ^ word;
  
  // Return a float between -1.0 and 1.0
  return ((result >>> 0) / 4294967295.0) * 2.0 - 1.0;
}

// Smoothstep interpolation
function smoothstep(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

// 2D Value Noise
function valueNoise(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  
  const fx = x - ix;
  const fy = y - iy;
  
  // Get random values at the corners of the cell
  const v00 = pcgHash2D(ix, iy);
  const v10 = pcgHash2D(ix + 1, iy);
  const v01 = pcgHash2D(ix, iy + 1);
  const v11 = pcgHash2D(ix + 1, iy + 1);
  
  // Smoothly interpolate the coordinates
  const sx = smoothstep(0, 1, fx);
  const sy = smoothstep(0, 1, fy);
  
  // Interpolate along x
  const nx0 = v00 + sx * (v10 - v00);
  const nx1 = v01 + sx * (v11 - v01);
  
  // Interpolate along y
  return nx0 + sy * (nx1 - nx0);
}

// Fractal Brownian Motion (FBM)
export function fbm(x, y, octaves = 5, persistence = 0.5, lacunarity = 2.0) {
  let total = 0;
  let frequency = 1.0;
  let amplitude = 1.0;
  let maxValue = 0; // Used for normalizing result to 0.0 - 1.0

  for (let i = 0; i < octaves; i++) {
    total += valueNoise(x * frequency, y * frequency) * amplitude;
    maxValue += amplitude;
    
    amplitude *= persistence;
    frequency *= lacunarity;
  }
  
  // Normalize and remap to roughly 0..1 range (valueNoise returns -1 to 1)
  return (total / maxValue + 1.0) * 0.5;
}

// Main terrain height function
export function getTerrainHeight(x, z) {
  // Scale down coordinates so features are large
  const scale = 0.03;
  const heightMult = 15.0; // Max height
  
  // Add some large scale hills
  const baseTerrain = fbm(x * scale, z * scale, 4, 0.5, 2.0);
  
  // Add some smaller details
  const detailTerrain = fbm(x * scale * 4, z * scale * 4, 3, 0.5, 2.0) * 0.2;
  
  // Combine, flatten bottoms (valleys), and multiply by height multiplier
  let finalHeight = baseTerrain + detailTerrain;
  
  // Create flatter valleys and steeper hills
  finalHeight = Math.pow(finalHeight, 1.5) * heightMult;
  
  // Offset to make sure the center is relatively flat and near 0
  return finalHeight - (Math.pow(0.5, 1.5) * heightMult);
}
