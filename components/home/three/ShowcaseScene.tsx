"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Sparkles } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";
import { BRAND, Cooktop, Fridge, Lighting, Oven, Washer } from "./HeroScene";

const SPACING = 4.2;

// Each appliance keeps its hero-scene offsets internally; `origin` cancels them so the slot is centred.
const ITEMS = [
  { Comp: Fridge, origin: [-1.75, 0, -0.4] as const, dy: 0 },
  { Comp: Oven, origin: [0, 0, 0.3] as const, dy: 0.1 },
  { Comp: Washer, origin: [1.7, 0, 0.2] as const, dy: 0.1 },
  { Comp: Cooktop, origin: [0, 0, 0.3] as const, dy: -0.9 },
];

function Rig({ progress }: { progress: React.RefObject<number> }) {
  const root = useRef<THREE.Group>(null!);
  const slots = useRef<(THREE.Group | null)[]>([]);
  const { viewport } = useThree();

  useFrame(({ clock }, dt) => {
    const f = THREE.MathUtils.clamp(progress.current, 0, 1) * (ITEMS.length - 1);
    const narrow = viewport.width < 7;
    const base = narrow ? 0.8 : 1.3;
    root.current.position.x = THREE.MathUtils.damp(root.current.position.x, -f * SPACING, 6, dt);
    slots.current.forEach((g, i) => {
      if (!g) return;
      const d = i - f;
      const focus = 1 - Math.min(Math.abs(d), 1);
      const s = base * (0.72 + 0.38 * focus);
      g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, s, 6, dt));
      g.rotation.y = THREE.MathUtils.damp(g.rotation.y, -d * 0.7 + Math.sin(clock.elapsedTime * 0.6 + i) * 0.12, 4, dt);
      g.position.y = THREE.MathUtils.damp(g.position.y, focus * 0.15, 5, dt);
    });
  });

  return (
    <group ref={root}>
      {ITEMS.map(({ Comp, origin, dy }, i) => (
        <group key={i} position={[i * SPACING, 0, 0]} ref={(el) => void (slots.current[i] = el)}>
          <group position={[-origin[0], dy, -origin[2]]}>
            <Comp />
          </group>
        </group>
      ))}
      <mesh position={[(ITEMS.length - 1) * SPACING * 0.5, -1.36, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[ITEMS.length * SPACING + 8, 6]} />
        <meshStandardMaterial color="#0d0a07" metalness={0.8} roughness={0.4} transparent opacity={0.7} />
      </mesh>
      <mesh position={[(ITEMS.length - 1) * SPACING * 0.5, -1.35, 3]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[ITEMS.length * SPACING + 8, 0.03]} />
        <meshBasicMaterial color={BRAND} />
      </mesh>
      <ContactShadows position={[(ITEMS.length - 1) * SPACING * 0.5, -1.34, 0]} opacity={0.7} scale={[ITEMS.length * SPACING + 6, 8]} blur={2.6} far={3} />
    </group>
  );
}

export default function ShowcaseScene({ active, progress }: { active: boolean; progress: React.RefObject<number> }) {
  return (
    <Canvas
      className="!pointer-events-none"
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.6]}
      camera={{ position: [0, 2.2, 8], fov: 35 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ gl, camera }) => {
        camera.lookAt(0, 0, 0);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.15;
      }}
    >
      <Lighting />
      <Rig progress={progress} />
      <Sparkles count={60} scale={[14, 6, 6]} size={3} speed={0.3} color="#b9db92" opacity={0.7} />
    </Canvas>
  );
}
