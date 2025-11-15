"use client";

import { useRef } from "react";
import { Color, Vector3 } from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useGameStore } from "../store";

const tempColor = new Color("#05070f");
const targetColor = new Color("#0f172a");
const offset = new Vector3();

export function CameraRig() {
  const { scene, pointer } = useThree();
  const basePosition = useRef(new Vector3());
  const playerPosition = useGameStore((state) => state.playerPosition);

  useFrame(({ camera, clock, scene }) => {
    basePosition.current.fromArray(playerPosition);
    offset.set(pointer.x * 1.2, pointer.y * 0.6, 0);
    camera.position.addScaledVector(offset, 0.02);

    const pulse = (Math.sin(clock.getElapsedTime() * 0.2) + 1) * 0.5;
    tempColor.lerpColors(targetColor, new Color("#030712"), pulse);
    if (scene.fog) {
      scene.fog.color.lerp(tempColor, 0.03);
    }
    if (scene.background instanceof Color) {
      scene.background.lerp(tempColor, 0.02);
    }
  });

  return null;
}
