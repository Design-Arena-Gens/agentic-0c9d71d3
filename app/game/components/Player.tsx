"use client";

import { useRef, useEffect } from "react";
import { Group, Vector3, Euler } from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import type { ControlName, Controls } from "../Game";
import { useGameStore } from "../store";

const movementVector = new Vector3();
const frontVector = new Vector3();
const sideVector = new Vector3();
const velocity = new Vector3();
const euler = new Euler(0, 0, 0, "YXZ");

const BOUNDS = 38;
const minBound = new Vector3(-BOUNDS, 0.8, -BOUNDS);
const maxBound = new Vector3(BOUNDS, 3, BOUNDS);
const cameraTarget = new Vector3();
const cameraOffset = new Vector3(-6, 9, 9);

export function Player() {
  const mesh = useRef<Group>(null);
  const { camera } = useThree();
  const stamina = useGameStore((state) => state.stamina);
  const drainStamina = useGameStore((state) => state.drainStamina);
  const restoreStamina = useGameStore((state) => state.restoreStamina);
  const setPlayerPosition = useGameStore((state) => state.setPlayerPosition);
  const addLog = useGameStore((state) => state.addLog);
  const emitPulse = useGameStore((state) => state.emitPulse);
  const spendMana = useGameStore((state) => state.spendMana);
  const restoreMana = useGameStore((state) => state.restoreMana);

  const [subscribeKeys, getKeys] = useKeyboardControls<ControlName>();

  useEffect(
    () =>
      subscribeKeys(
        (state) => state.dash,
        (pressed) => {
          if (!pressed || !mesh.current) return;
          if (useGameStore.getState().stamina < 15) return;
          drainStamina(15);

          const { forward, backward, left, right } = getKeys() as Controls;
          frontVector.set(0, 0, Number(backward) - Number(forward));
          sideVector.set(Number(left) - Number(right), 0, 0);
          movementVector
            .set(0, 0, 0)
            .addVectors(frontVector, sideVector)
            .normalize()
            .multiplyScalar(6);

          if (movementVector.lengthSq() === 0) {
            movementVector.set(0, 0, -1);
          }

          mesh.current.position.add(movementVector);
        }
      ),
    [subscribeKeys, drainStamina, getKeys]
  );

  useEffect(
    () =>
      subscribeKeys(
        (state) => state.cast,
        (pressed) => {
          if (!pressed || !mesh.current) return;
          const ok = spendMana(8);
          if (!ok) {
            addLog("Not enough mana to cast pulse.");
            return;
          }
          emitPulse(mesh.current.position.toArray() as [number, number, number]);
          addLog("You release an astral pulse.");
        }
      ),
    [subscribeKeys, spendMana, emitPulse, addLog]
  );

  useFrame((_, delta) => {
    if (!mesh.current) return;
    const { forward, backward, left, right, run } = getKeys() as Controls;

    const speed = run && stamina > 1 ? 7 : 3.6;

    frontVector.set(0, 0, Number(backward) - Number(forward));
    sideVector.set(Number(left) - Number(right), 0, 0);
    movementVector
      .set(0, 0, 0)
      .addVectors(frontVector, sideVector)
      .normalize()
      .multiplyScalar(speed * delta);

    if (run && movementVector.lengthSq() > 0) {
      drainStamina(delta * 9);
    } else {
      restoreStamina(delta * 6);
    }

    if (movementVector.lengthSq() === 0) {
      restoreMana(delta * 2);
    }

    mesh.current.position.add(movementVector);
    mesh.current.position.clamp(minBound, maxBound);

    if (movementVector.lengthSq() > 0) {
      velocity.lerp(movementVector.clone().setY(0), 0.2);
      euler.y = Math.atan2(velocity.x, velocity.z);
      mesh.current.rotation.copy(euler);
    }

    const playerPosition = mesh.current.position;
    cameraTarget.copy(playerPosition).add(cameraOffset);
    camera.position.lerp(cameraTarget, 0.08);
    camera.lookAt(playerPosition);

    setPlayerPosition(playerPosition.toArray() as [number, number, number]);
  });

  return (
    <group ref={mesh} position={[0, 1, 0]}>
      <mesh castShadow>
        <capsuleGeometry args={[0.6, 1.2, 8, 16]} />
        <meshStandardMaterial
          color="#7dd3fc"
          emissive="#38bdf8"
          emissiveIntensity={0.4}
          metalness={0.15}
          roughness={0.35}
        />
      </mesh>
      <mesh position={[0, 1.1, 0]}>
        <icosahedronGeometry args={[0.3, 0]} />
        <meshStandardMaterial color="#f8fafc" emissive="#bae6fd" emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
}
