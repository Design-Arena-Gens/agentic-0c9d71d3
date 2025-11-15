"use client";

import { useMemo } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  ShaderMaterial
} from "three";
import { useFrame } from "@react-three/fiber";

type Props = {
  count?: number;
};

export function Fireflies({ count = 60 }: Props) {
  const geometry = useMemo(() => {
    const geo = new BufferGeometry();
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 40;
      positions[i * 3 + 1] = Math.random() * 6 + 1;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 40;
      scales[i] = Math.random() * 1.5 + 0.5;
    }
    geo.setAttribute("position", new BufferAttribute(positions, 3));
    geo.setAttribute("aScale", new BufferAttribute(scales, 1));
    return geo;
  }, [count]);

  const material = useMemo(() => {
    const mat = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new Color("#60a5fa") }
      },
      vertexShader: `
        uniform float uTime;
        attribute float aScale;
        void main() {
          vec3 pos = position;
          pos.y += sin(uTime * 1.2 + position.x * 0.7) * 0.6;
          pos.x += sin(uTime + position.z * 0.3) * 0.3;
          pos.z += cos(uTime + position.x * 0.25) * 0.3;
          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = aScale * 6.0 * (1.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          float alpha = smoothstep(0.4, 0.0, dist);
          gl_FragColor = vec4(uColor, alpha);
        }
      `
    });
    return mat;
  }, []);

  useFrame(({ clock }) => {
    if (!material) return;
    material.uniforms.uTime.value = clock.getElapsedTime();
  });

  return <points geometry={geometry} material={material} />;
}
