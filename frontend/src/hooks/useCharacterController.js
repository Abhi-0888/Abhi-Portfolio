import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import useGameStore from '../stores/gameStore';
// import { getTerrainHeight } from '../core/noise';

const WALK_SPEED = 3;
const SPRINT_SPEED = 6;
const TURN_SPEED = 10;

export function useCharacterController() {
  const { camera } = useThree();
  const setCharacterState = useGameStore((state) => state.setCharacterState);

  useFrame((state, delta) => {
    const gameStore = useGameStore.getState();
    const { input, joystick, chat } = gameStore;
    const character = gameStore.character;

    // Don't move if chat is processing
    if (chat.isProcessing || chat.isActive) {
      if (character.isMoving) {
        setCharacterState({ isMoving: false, speed: 0 });
      }
      return;
    }

    // Determine movement intent
    let moveX = 0;
    let moveZ = 0;

    if (input.forward) moveZ -= 1;
    if (input.backward) moveZ += 1;
    if (input.left) moveX -= 1;
    if (input.right) moveX += 1;

    // Add joystick input
    if (joystick.x !== 0 || joystick.y !== 0) {
      moveX += joystick.x;
      moveZ -= joystick.y; // Y is inverted for joystick
    }

    const isMovingIntent = moveX !== 0 || moveZ !== 0;
    const targetSpeed = isMovingIntent ? (input.sprint ? SPRINT_SPEED : WALK_SPEED) : 0;

    // Calculate direction relative to camera
    const cameraDirection = new THREE.Vector3();
    camera.getWorldDirection(cameraDirection);
    cameraDirection.y = 0;
    cameraDirection.normalize();

    const cameraRight = new THREE.Vector3().crossVectors(camera.up, cameraDirection).normalize();

    const moveDirection = new THREE.Vector3();
    if (isMovingIntent) {
      moveDirection.addScaledVector(cameraRight, moveX);
      moveDirection.addScaledVector(cameraDirection, -moveZ);
      moveDirection.normalize();
    }

    // Calculate facing angle
    let targetFacing = character.facing;
    if (isMovingIntent) {
      targetFacing = Math.atan2(moveDirection.x, moveDirection.z);
    }

    // Smooth turn (shortest path)
    let currentFacing = character.facing;
    let diff = targetFacing - currentFacing;
    while (diff < -Math.PI) diff += Math.PI * 2;
    while (diff > Math.PI) diff -= Math.PI * 2;
    currentFacing += diff * Math.min(TURN_SPEED * delta, 1);

    // Smooth speed
    const currentSpeed = THREE.MathUtils.lerp(character.speed, targetSpeed, 10 * delta);

    // Update position
    const newPosition = character.position.clone();
    if (currentSpeed > 0.01) {
      newPosition.x += Math.sin(currentFacing) * currentSpeed * delta;
      newPosition.z += Math.cos(currentFacing) * currentSpeed * delta;
    }

    // Clamp to terrain
    // const terrainY = getTerrainHeight(newPosition.x, newPosition.z);
    const terrainY = 0; // Flat ground for now
    newPosition.y = terrainY;

    // Apply updates
    setCharacterState({
      position: newPosition,
      facing: currentFacing,
      speed: currentSpeed,
      isMoving: currentSpeed > 0.1
    });
  });
}
