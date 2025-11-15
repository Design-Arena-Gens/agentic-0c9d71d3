"use client";

import { useEffect, useMemo, useRef } from "react";
import { Group, Vector3 } from "three";
import { useFrame } from "@react-three/fiber";
import { useGameStore } from "../store";

const tempVec = new Vector3();
const pulseOrigin = new Vector3();

export function Sentinel() {
  const group = useRef<Group>(null);
  const health = useRef(140);
  const isAlive = useRef(true);
  const attackCooldown = useRef(0);
  const damage = useGameStore((state) => state.damage);
  const addXP = useGameStore((state) => state.addXP);
  const addLog = useGameStore((state) => state.addLog);
  const defeatSentinel = useGameStore((state) => state.defeatSentinel);
  const pulseEvent = useGameStore((state) => state.pulseEvent);

  useEffect(() => {
    if (!pulseEvent || !group.current || !isAlive.current) return;
    pulseOrigin.fromArray(pulseEvent.origin);
    const dist = group.current.position.distanceTo(pulseOrigin);
    if (dist > 9) return;
    const intensity = Math.max(0.4, 1 - dist / 9);
    health.current -= 45 * intensity;
    addLog("The pulse destabilises the sentinel.");
    group.current.position.addScaledVector(
      group.current.position.clone().sub(pulseOrigin).normalize(),
      1.4
    );
    if (health.current <= 0 && isAlive.current) {
      isAlive.current = false;
      group.current.visible = false;
      addXP(160);
      defeatSentinel();
    }
  }, [pulseEvent, addLog, addXP, defeatSentinel]);

  useFrame(({ clock }, delta) => {
    if (!group.current) return;
    if (!isAlive.current) return;

    const t = clock.getElapsedTime();
    const radius = 14;
    const y = 1.7 + Math.sin(t * 1.4) * 0.6;
    group.current.position.set(
      Math.cos(t * 0.32) * radius,
      y,
      Math.sin(t * 0.28) * radius
    );

    attackCooldown.current = Math.max(0, attackCooldown.current - delta);

    const playerPosition = useGameStore.getState().playerPosition;
    tempVec.fromArray(playerPosition);

    const dist = group.current.position.distanceTo(tempVec);
    if (dist < 12) {
      group.current.lookAt(tempVec);
    }

    if (dist < 2.8 && attackCooldown.current <= 0) {
      damage(12);
      addLog("The sentinel lashes out!");
      attackCooldown.current = 1.4;
    }
  });

  const spikes = useMemo(() => {
    return Array.from({ length: 5 }).map((_, index) => {
      const angle = (index / 5) * Math.PI * 2;
      return {
        position: [
          Math.cos(angle) * 0.9,
          0.2 + Math.sin(angle * 2) * 0.2,
          Math.sin(angle) * 0.9
        ] as [number, number, number],
        rotation: [0, angle, 0] as [number, number, number]
      };
    });
  }, []);

  return (
    <group ref={group} position={[14, 2, 0]}>
      <mesh castShadow>
        <dodecahedronGeometry args={[1.2, 0]} />
        <meshStandardMaterial
          color="#f97316"
          emissive="#fb923c"
          emissiveIntensity={1.2}
          metalness={0.4}
          roughness={0.25}
        />
      </mesh>
      {spikes.map((spike, index) => (
        <mesh key={index} position={spike.position} rotation={spike.rotation}>
          <coneGeometry args={[0.2, 1.6, 10]} />
          <meshStandardMaterial color="#fb7185" emissive="#f43f5e" emissiveIntensity={0.8} />
        </mesh>
      ))}
      <pointLight intensity={1.6} distance={6} color="#fb923c" />
    </group>
  );
}
