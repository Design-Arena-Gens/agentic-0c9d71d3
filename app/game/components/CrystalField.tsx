"use client";

import { useRef } from "react";
import { Group, Vector3 } from "three";
import { useFrame } from "@react-three/fiber";
import { useGameStore } from "../store";

const tempVec = new Vector3();

type Props = {
  positions: Vector3[];
};

export function CrystalField({ positions }: Props) {
  return (
    <group>
      {positions.map((position, index) => (
        <Crystal
          key={`${position.x}-${position.y}-${position.z}-${index}`}
          position={[position.x, position.y, position.z]}
        />
      ))}
    </group>
  );
}

function Crystal({ position }: { position: [number, number, number] }) {
  const group = useRef<Group>(null);
  const collected = useRef(false);
  const collectCrystal = useGameStore((state) => state.collectCrystal);
  const addXP = useGameStore((state) => state.addXP);
  const playerPosition = useGameStore((state) => state.playerPosition);

  useFrame((_, delta) => {
    if (!group.current) return;
    group.current.rotation.y += delta * 0.9;
    const bob = Math.sin(performance.now() * 0.001 + position[0]) * 0.2;
    group.current.position.y = position[1] + bob;

    if (collected.current) return;
    tempVec.fromArray(playerPosition);
    if (group.current.position.distanceTo(tempVec) < 1.3) {
      collected.current = true;
      collectCrystal();
      addXP(40);
      group.current.visible = false;
    }
  });

  return (
    <group ref={group} position={position} scale={[1, 1.2, 1]}>
      <mesh castShadow>
        <octahedronGeometry args={[0.7, 0]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#0ea5e9"
          emissiveIntensity={1.5}
          roughness={0.3}
          metalness={0.4}
        />
      </mesh>
      <mesh position={[0, -0.6, 0]} scale={[0.3, 0.1, 0.3]}>
        <cylinderGeometry args={[0.4, 0.2, 0.3, 16]} />
        <meshStandardMaterial color="#1d4ed8" roughness={0.6} metalness={0.2} />
      </mesh>
      <pointLight distance={3.5} intensity={1.8} color="#bae6fd" />
    </group>
  );
}
