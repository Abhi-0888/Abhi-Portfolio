import { create } from 'zustand'
import * as THREE from 'three'

const useGameStore = create((set) => ({
  // ── Input ────────────────────────────────────────────────────────────────────
  input: {
    forward:  false,
    backward: false,
    left:     false,
    right:    false,
    sprint:   false,
  },

  // ── Touch joystick ───────────────────────────────────────────────────────────
  joystick: { x: 0, y: 0 },

  // ── Character state ──────────────────────────────────────────────────────────
  character: {
    position: new THREE.Vector3(0, 0, 0),
    velocity: new THREE.Vector3(0, 0, 0),
    facing:   0,
    isMoving: false,
    speed:    0,
  },

  // ── Camera ───────────────────────────────────────────────────────────────────
  camera: {
    mode:   'follow',           // 'follow' | 'chat'
    angles: { theta: Math.PI, phi: Math.PI / 3 },
  },

  // ── Chat ─────────────────────────────────────────────────────────────────────
  chat: {
    isActive:     false,
    isProcessing: false,
  },

  // ── World ────────────────────────────────────────────────────────────────────
  world: {
    timeOfDay:   0.5,   // 0–1 fraction of day, synced from real clock every frame
    showMinimap: true,
  },

  // ── Actions ───────────────────────────────────────────────────────────────────
  setInput: (key, value) =>
    set(s => ({ input: { ...s.input, [key]: value } })),

  setJoystick: (x, y) =>
    set(() => ({ joystick: { x, y } })),

  setCharacterState: (updates) =>
    set(s => ({ character: { ...s.character, ...updates } })),

  setCameraAngles: (thetaDelta, phiDelta) =>
    set(s => {
      const newTheta = s.camera.angles.theta - thetaDelta
      const newPhi   = Math.max(0.1, Math.min(Math.PI / 1.5, s.camera.angles.phi - phiDelta))
      return { camera: { ...s.camera, angles: { theta: newTheta, phi: newPhi } } }
    }),

  setChatState: (updates) =>
    set(s => ({ chat: { ...s.chat, ...updates } })),

  setWorldState: (updates) =>
    set(s => ({ world: { ...s.world, ...updates } })),

  // Sync timeOfDay from the real wall clock (called by DayNightCycle once/sec)
  syncRealTime: () =>
    set(s => {
      const now  = new Date()
      const secs = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds()
      return { world: { ...s.world, timeOfDay: secs / 86400 } }
    }),
}))

export default useGameStore
