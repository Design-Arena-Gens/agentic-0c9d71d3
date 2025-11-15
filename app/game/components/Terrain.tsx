"use client";

import { useMemo } from "react";
import { PlaneGeometry, RepeatWrapping, Texture } from "three";

const planeSize = 120;

function createGradientTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const gradient = ctx.createLinearGradient(0, 0, 0, 512);
  gradient.addColorStop(0, "#0f172a");
  gradient.addColorStop(1, "#1e293b");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 512);

  const image = new Image();
  image.src = canvas.toDataURL();

  const texture = new Texture(image);
  image.onload = () => {
    texture.needsUpdate = true;
    texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.repeat.set(6, 6);
  };

  return texture;
}

export function Terrain() {
  const geometry = useMemo(() => {
    const plane = new PlaneGeometry(planeSize, planeSize, 160, 160);
    const position = plane.attributes.position;

    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i);
      const y = position.getY(i);
      const height =
        Math.sin(x * 0.18) * 0.8 +
        Math.cos(y * 0.14) * 0.6 +
        Math.sin((x + y) * 0.08) * 0.6;
      position.setZ(i, height);
    }

    position.needsUpdate = true;
    plane.computeVertexNormals();
    return plane;
  }, []);

  const texture = useMemo(() => {
    if (typeof window === "undefined") return null;
    return createGradientTexture();
  }, []);

  return (
    <group>
      <mesh geometry={geometry} rotation-x={-Math.PI / 2} receiveShadow>
        <meshStandardMaterial
          color="#1e293b"
          metalness={0.12}
          roughness={0.85}
          envMapIntensity={0.3}
          map={texture ?? undefined}
        />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[planeSize, planeSize, 1, 1]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
    </group>
  );
}
