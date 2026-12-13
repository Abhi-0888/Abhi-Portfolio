import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import useGameStore from '../stores/gameStore'

// ── Colour helpers ──────────────────────────────────────────────────────────
function lerpColor(a, b, t) {
  return new THREE.Color(
    a.r + (b.r - a.r) * t,
    a.g + (b.g - a.g) * t,
    a.b + (b.b - a.b) * t,
  )
}

/**
 * Sample a gradient defined as an array of { t, color } stops.
 * t values must be sorted 0→1.
 */
function sampleGradient(stops, t) {
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i], b = stops[i + 1]
    if (t >= a.t && t <= b.t) {
      const f = (t - a.t) / (b.t - a.t)
      return lerpColor(a.color, b.color, f)
    }
  }
  return stops[stops.length - 1].color.clone()
}

// ── Sky colour keyframes (keyed to real 24-hour time, t = hour/24) ──────────
//  0.00 = midnight  0.083 = 2am  0.25 = 6am  0.333 = 8am  0.417 = 10am
//  0.50 = noon      0.625 = 3pm  0.708 = 5pm 0.75 = 6pm   0.833 = 8pm  1.0 = midnight
const SKY_STOPS = [
  { t: 0.000, color: new THREE.Color('#010510') },  // 00:00 deep midnight
  { t: 0.083, color: new THREE.Color('#010510') },  // 02:00 still night
  { t: 0.208, color: new THREE.Color('#0a0520') },  // 05:00 pre-dawn, deep purple
  { t: 0.250, color: new THREE.Color('#1a0830') },  // 06:00 dawn — violet
  { t: 0.292, color: new THREE.Color('#3d1255') },  // 07:00 sunrise — deep magenta
  { t: 0.333, color: new THREE.Color('#1a0e45') },  // 08:00 morning blue
  { t: 0.417, color: new THREE.Color('#0d1640') },  // 10:00 brightening
  { t: 0.500, color: new THREE.Color('#050d30') },  // 12:00 noon — deep cyber blue
  { t: 0.583, color: new THREE.Color('#061235') },  // 14:00 midday
  { t: 0.667, color: new THREE.Color('#0e1040') },  // 16:00 afternoon
  { t: 0.708, color: new THREE.Color('#2a0e42') },  // 17:00 golden hour start
  { t: 0.750, color: new THREE.Color('#4a1040') },  // 18:00 sunset — crimson-purple
  { t: 0.792, color: new THREE.Color('#2d0826') },  // 19:00 dusk
  { t: 0.833, color: new THREE.Color('#120620') },  // 20:00 twilight
  { t: 0.875, color: new THREE.Color('#050515') },  // 21:00 night falls
  { t: 1.000, color: new THREE.Color('#010510') },  // 24:00 = 00:00 midnight
]

// ── Fog colour keyframes (slightly warmer / lighter than sky) ───────────────
const FOG_STOPS = [
  { t: 0.000, color: new THREE.Color('#020820') },
  { t: 0.083, color: new THREE.Color('#020820') },
  { t: 0.208, color: new THREE.Color('#0d0830') },
  { t: 0.250, color: new THREE.Color('#200b40') },
  { t: 0.292, color: new THREE.Color('#3a1560') },
  { t: 0.333, color: new THREE.Color('#1a1250') },
  { t: 0.417, color: new THREE.Color('#0f1a50') },
  { t: 0.500, color: new THREE.Color('#071040') },
  { t: 0.583, color: new THREE.Color('#081445') },
  { t: 0.667, color: new THREE.Color('#101250') },
  { t: 0.708, color: new THREE.Color('#2a1050') },
  { t: 0.750, color: new THREE.Color('#4a1248') },
  { t: 0.792, color: new THREE.Color('#2a0a30') },
  { t: 0.833, color: new THREE.Color('#100825') },
  { t: 0.875, color: new THREE.Color('#050620') },
  { t: 1.000, color: new THREE.Color('#020820') },
]

// ── Sun & moon orbit ────────────────────────────────────────────────────────
const ORBIT_R = 60

// Sun colour shifts from orange at sunrise to white at noon to orange at sunset
function sunColor(t) {
  // t = 0–1 (full day)
  // Sunrise ~0.25, noon ~0.50, sunset ~0.75
  const sunStops = [
    { t: 0.20, color: new THREE.Color('#100820') },  // below horizon
    { t: 0.25, color: new THREE.Color('#ff7730') },  // sunrise orange
    { t: 0.35, color: new THREE.Color('#ffe0a0') },  // morning warm white
    { t: 0.50, color: new THREE.Color('#fffbe8') },  // noon white
    { t: 0.65, color: new THREE.Color('#ffe0a0') },  // afternoon
    { t: 0.75, color: new THREE.Color('#ff6020') },  // sunset red-orange
    { t: 0.80, color: new THREE.Color('#100820') },  // below horizon
  ]
  // clamp
  const ct = Math.max(0.20, Math.min(0.80, t))
  return sampleGradient(sunStops, ct)
}

export default function DayNightCycle() {
  const sunRef       = useRef()
  const moonRef      = useRef()
  const sunLightRef  = useRef()
  const moonLightRef = useRef()
  const ambientRef   = useRef()
  const sunMatRef    = useRef()

  // How often (in seconds) we re-read the clock — every second is fine
  const lastSyncTime = useRef(0)

  useFrame((state, delta) => {
    // ── 1. Sync real time once per second (cheap) ───────────────────────────
    lastSyncTime.current += delta
    if (lastSyncTime.current >= 1.0) {
      lastSyncTime.current = 0
      useGameStore.getState().syncRealTime()
    }

    const t = useGameStore.getState().world.timeOfDay  // 0–1

    // ── 2. Sun angle — 0.25 (6am) = rising, 0.5 (noon) = top, 0.75 (6pm) = set
    // Map t → angle so that t=0.25 → angle=0 (horizon east), t=0.5 → π/2 (zenith)
    const sunAngle = (t - 0.25) * Math.PI * 2  // 0 at 6am, π/2 at noon, π at 6pm
    const sunX = Math.cos(sunAngle - Math.PI / 2) * ORBIT_R  // east at sunrise
    const sunY = Math.sin(sunAngle) * ORBIT_R
    const sunZ = -10  // slight depth offset

    if (sunRef.current) {
      sunRef.current.position.set(sunX, sunY, sunZ)
      sunRef.current.visible = sunY > -4
    }
    const sc = sunColor(t)
    if (sunMatRef.current) {
      sunMatRef.current.color.copy(sc)
    }
    if (sunLightRef.current) {
      sunLightRef.current.position.set(sunX, Math.max(sunY, 1), sunZ)
      // Intensity: 0 at horizon, peaks ~1.6 at noon, warm orange tint at dawn/dusk
      const elevation = Math.sin(sunAngle)  // -1 to 1
      const sunIntensity = Math.max(0, elevation) * 1.6
      sunLightRef.current.intensity = sunIntensity
      sunLightRef.current.color.copy(sc)
      sunLightRef.current.visible = sunY > -4
    }

    // ── 3. Moon (always opposite sun) ───────────────────────────────────────
    const moonAngle = sunAngle + Math.PI
    const moonX = Math.cos(moonAngle - Math.PI / 2) * ORBIT_R
    const moonY = Math.sin(moonAngle) * ORBIT_R

    if (moonRef.current) {
      moonRef.current.position.set(moonX, moonY, 10)
      moonRef.current.visible = moonY > -4
    }
    if (moonLightRef.current) {
      moonLightRef.current.position.set(moonX, Math.max(moonY, 1), 10)
      const moonElevation = Math.sin(moonAngle)
      moonLightRef.current.intensity = Math.max(0, moonElevation) * 0.3
      moonLightRef.current.visible = moonY > -4
    }

    // ── 4. Ambient light — follows real daylight ────────────────────────────
    if (ambientRef.current) {
      const elev = Math.sin(sunAngle)
      // Night: 0.06  |  Twilight: 0.12  |  Noon: 0.40
      ambientRef.current.intensity = 0.06 + Math.max(0, elev) * 0.34
    }

    // ── 5. Sky and fog colours from gradient ────────────────────────────────
    state.scene.background = sampleGradient(SKY_STOPS, t)
    if (state.scene.fog) {
      state.scene.fog.color.copy(sampleGradient(FOG_STOPS, t))
    }
  })

  return (
    <>
      {/* Ambient */}
      <ambientLight ref={ambientRef} intensity={0.15} />

      {/* Sun directional light */}
      <directionalLight
        ref={sunLightRef}
        position={[30, 40, -10]}
        intensity={1.2}
        color="#fffbe0"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-far={80}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
      />

      {/* Moon directional light */}
      <directionalLight
        ref={moonLightRef}
        position={[-30, 40, 10]}
        intensity={0.2}
        color="#aabbff"
      />

      {/* Sun sphere */}
      <mesh ref={sunRef} position={[30, 40, -10]}>
        <sphereGeometry args={[2.8, 14, 14]} />
        <meshBasicMaterial ref={sunMatRef} color="#fffbe0" />
        <pointLight color="#fffbe0" intensity={2.5} distance={130} />
      </mesh>

      {/* Moon sphere */}
      <mesh ref={moonRef} position={[-30, 40, 10]}>
        <sphereGeometry args={[1.6, 10, 10]} />
        <meshBasicMaterial color="#d0e8ff" />
        <pointLight color="#aabbff" intensity={0.6} distance={90} />
      </mesh>
    </>
  )
}
