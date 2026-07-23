import { create } from 'zustand';
import * as THREE from 'three';

const useGameStore = create((set) => ({
  input: {
    forward: false,
    backward: false,
    left: false,
    right: false,
    sprint: false,
  },
  joystick: {
    x: 0,
    y: 0,
  },
  character: {
    position: new THREE.Vector3(0, 0, 0),
    velocity: new THREE.Vector3(0, 0, 0),
    facing: 0,
    isMoving: false,
    speed: 0,
  },
  camera: {
    mode: 'follow', // 'follow' | 'chat'
    transitionProgress: 0,
    angles: { theta: Math.PI, phi: Math.PI / 3 },
  },
  chat: {
    isActive: false,
    isProcessing: false,
  },
  
  setInput: (key, value) => set((state) => ({
    input: { ...state.input, [key]: value }
  })),
  
  setJoystick: (x, y) => set((state) => ({
    joystick: { x, y }
  })),
  
  setCharacterState: (updates) => set((state) => ({
    character: { ...state.character, ...updates }
  })),
  
  setCameraMode: (mode) => set((state) => ({
    camera: { ...state.camera, mode }
  })),
  
  setCameraAngles: (thetaDelta, phiDelta) => set((state) => {
    let newTheta = state.camera.angles.theta - thetaDelta;
    let newPhi = state.camera.angles.phi - phiDelta;
    // Clamp phi to avoid flipping
    newPhi = Math.max(0.1, Math.min(Math.PI / 1.5, newPhi));
    
    return {
      camera: { ...state.camera, angles: { theta: newTheta, phi: newPhi } }
    };
  }),
  
  setChatState: (updates) => set((state) => ({
    chat: { ...state.chat, ...updates }
  })),
}));

export default useGameStore;
