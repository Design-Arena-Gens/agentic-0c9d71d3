"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import {
  KeyboardControls,
  OrbitControls,
  Stars,
  Stats as DreiStats
} from "@react-three/drei";
import type { KeyboardControlsEntry } from "@react-three/drei";
import { Vector3 } from "three";
import { Player } from "./components/Player";
import { Terrain } from "./components/Terrain";
import { CrystalField } from "./components/CrystalField";
import { Sentinel } from "./components/Sentinel";
import { Fireflies } from "./components/Fireflies";
import { CameraRig } from "./components/CameraRig";
import { HUD } from "./components/HUD";
import { UIController } from "./components/UIController";

export type ControlName =
  | "forward"
  | "backward"
  | "left"
  | "right"
  | "run"
  | "dash"
  | "cast";

export type Controls = Record<ControlName, boolean>;

const crystalPositions = Array.from({ length: 14 }).map((_, index) => {
  const angle = (index / 14) * Math.PI * 2;
  const radius = 8 + Math.random() * 12;
  const height = 0.4 + Math.random() * 0.6;
  return new Vector3(
    Math.cos(angle) * radius,
    height,
    Math.sin(angle) * radius
  );
});

const keyboardMap: KeyboardControlsEntry<ControlName>[] = [
  { name: "forward", keys: ["KeyW", "ArrowUp"] },
  { name: "backward", keys: ["KeyS", "ArrowDown"] },
  { name: "left", keys: ["KeyA", "ArrowLeft"] },
  { name: "right", keys: ["KeyD", "ArrowRight"] },
  { name: "run", keys: ["ShiftLeft", "ShiftRight"] },
  { name: "dash", keys: ["Space"] },
  { name: "cast", keys: ["KeyF"] }
];

export function Game() {
  return (
    <>
      <KeyboardControls map={keyboardMap}>
        <Canvas
          shadows
          camera={{ position: [0, 12, 16], fov: 48, near: 0.1, far: 180 }}
          gl={{ toneMappingExposure: 1.2 }}
        >
          <color attach="background" args={["#05070f"]} />
          <fog attach="fog" args={["#05070f", 16, 72]} />

          <Suspense fallback={null}>
            <ambientLight intensity={0.45} />
            <directionalLight
              castShadow
              position={[16, 20, 12]}
              intensity={1.4}
              shadow-mapSize-width={2048}
              shadow-mapSize-height={2048}
            />
            <pointLight position={[0, 12, 0]} intensity={1.6} color="#60a5fa" />

            <Stars radius={80} depth={40} count={2400} factor={4} fade />
            <Fireflies count={60} />

            <Terrain />
            <CrystalField positions={crystalPositions} />
            <Sentinel />
            <Player />
            <CameraRig />
            <UIController />
          </Suspense>

          <DreiStats showPanel={0} className="perf-stats" />
          <axesHelper args={[24]} visible={false} />
          <OrbitControls enabled={false} />
        </Canvas>
      </KeyboardControls>
      <div className="crosshair" />
      <HUD />
    </>
  );
}
