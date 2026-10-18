"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Float, Lightformer, RoundedBox, Sparkles } from "@react-three/drei";
import { useEffect, useRef } from "react";
import * as THREE from "three";

const STEEL = { color: "#c4c8cc", metalness: 1, roughness: 0.26 } as const;
const GLASS = { color: "#07080a", metalness: 0.3, roughness: 0.06, envMapIntensity: 1.6 } as const;
export const BRAND = "#66a838";

export function Oven() {
  const glow = useRef<THREE.MeshStandardMaterial>(null!);
  useFrame(({ clock }) => {
    glow.current.emissiveIntensity = 0.9 + Math.sin(clock.elapsedTime * 1.6) * 0.25;
  });
  return (
    <group position={[0, -0.6, 0.3]}>
      <RoundedBox args={[1.5, 1.5, 1.2]} radius={0.04} smoothness={4}>
        <meshStandardMaterial {...STEEL} />
      </RoundedBox>
      <mesh position={[0, -0.1, 0.606]}>
        <boxGeometry args={[1.26, 0.86, 0.02]} />
        <meshPhysicalMaterial {...GLASS} clearcoat={1} />
      </mesh>
      <mesh position={[0, -0.1, 0.62]}>
        <planeGeometry args={[1.0, 0.55]} />
        <meshStandardMaterial ref={glow} color="#2a1405" emissive="#ff8a1f" emissiveIntensity={1} transparent opacity={0.28} />
      </mesh>
      <mesh position={[0, 0.42, 0.74]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.022, 0.022, 1.22, 20]} />
        <meshStandardMaterial {...STEEL} />
      </mesh>
      {[-0.55, 0.55].map((x) => (
        <mesh key={x} position={[x, 0.42, 0.67]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.14, 12]} />
          <meshStandardMaterial {...STEEL} />
        </mesh>
      ))}
      {[-0.52, -0.26, 0, 0.26, 0.52].map((x) => (
        <mesh key={x} position={[x, 0.63, 0.62]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.055, 0.06, 0.06, 24]} />
          <meshStandardMaterial color="#15171a" metalness={0.8} roughness={0.25} />
        </mesh>
      ))}
    </group>
  );
}

export function Cooktop() {
  const ring = useRef<THREE.MeshStandardMaterial>(null!);
  useFrame(({ clock }) => {
    ring.current.emissiveIntensity = 1.6 + Math.sin(clock.elapsedTime * 2.2) * 0.8;
  });
  const spots: [number, number, number][] = [
    [-0.42, 0.04, -0.28],
    [0.42, 0.04, -0.28],
    [-0.42, 0.04, 0.28],
    [0.42, 0.04, 0.28],
  ];
  return (
    <Float speed={1.6} floatIntensity={0.35} rotationIntensity={0.15}>
      <group position={[0, 0.78, 0.3]}>
        <RoundedBox args={[1.8, 0.06, 1.25]} radius={0.02} smoothness={4}>
          <meshPhysicalMaterial {...GLASS} clearcoat={1} />
        </RoundedBox>
        {spots.map((p, i) => (
          <group key={i} position={p} rotation={[Math.PI / 2, 0, 0]}>
            <mesh>
              <torusGeometry args={[0.2, 0.01, 12, 64]} />
              <meshStandardMaterial ref={i === 0 ? ring : undefined} color="#3a1a08" emissive="#ff6a1a" emissiveIntensity={1.8} />
            </mesh>
            <mesh>
              <torusGeometry args={[0.1, 0.006, 12, 48]} />
              <meshStandardMaterial color="#3a1a08" emissive="#ff6a1a" emissiveIntensity={1.4} />
            </mesh>
          </group>
        ))}
      </group>
    </Float>
  );
}

export function Washer() {
  const drum = useRef<THREE.Mesh>(null!);
  useFrame((_, dt) => {
    drum.current.rotation.z += dt * 1.4;
    drum.current.rotation.x += dt * 0.6;
  });
  return (
    <group position={[1.7, -0.7, 0.2]}>
      <RoundedBox args={[1.3, 1.3, 1.2]} radius={0.05} smoothness={4}>
        <meshStandardMaterial color="#e8eaec" metalness={0.6} roughness={0.25} />
      </RoundedBox>
      <mesh position={[0, -0.1, 0.61]}>
        <torusGeometry args={[0.38, 0.055, 24, 64]} />
        <meshStandardMaterial {...STEEL} />
      </mesh>
      <mesh position={[0, -0.1, 0.612]}>
        <circleGeometry args={[0.33, 48]} />
        <meshPhysicalMaterial {...GLASS} color="#0a1520" clearcoat={1} />
      </mesh>
      <mesh ref={drum} position={[0, -0.1, 0.5]}>
        <torusKnotGeometry args={[0.13, 0.04, 100, 12]} />
        <meshStandardMaterial color="#10222e" emissive="#3aa0ff" emissiveIntensity={1.6} />
      </mesh>
      <mesh position={[0.32, 0.5, 0.61]}>
        <boxGeometry args={[0.36, 0.1, 0.01]} />
        <meshStandardMaterial color="#021208" emissive={BRAND} emissiveIntensity={2} />
      </mesh>
      <mesh position={[-0.32, 0.5, 0.62]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.05, 32]} />
        <meshStandardMaterial {...STEEL} />
      </mesh>
    </group>
  );
}

export function Fridge() {
  return (
    <group position={[-1.75, 0.05, -0.4]}>
      <RoundedBox args={[1.1, 2.8, 1.0]} radius={0.04} smoothness={4}>
        <meshStandardMaterial {...STEEL} />
      </RoundedBox>
      <mesh position={[0, 0, 0.506]}>
        <boxGeometry args={[0.9, 2.5, 0.02]} />
        <meshPhysicalMaterial {...GLASS} clearcoat={1} />
      </mesh>
      {[-0.8, -0.3, 0.2, 0.7, 1.1].map((y) => (
        <mesh key={y} position={[0, y, 0.52]}>
          <boxGeometry args={[0.8, 0.014, 0.01]} />
          <meshStandardMaterial color="#201a10" emissive="#ffd9a0" emissiveIntensity={2.2} />
        </mesh>
      ))}
      <mesh position={[-0.5, 0, 0.53]}>
        <boxGeometry args={[0.03, 2.3, 0.03]} />
        <meshStandardMaterial color="#04140a" emissive={BRAND} emissiveIntensity={2.5} />
      </mesh>
    </group>
  );
}

function Rig({ children, hostRef }: { children: React.ReactNode; hostRef: React.RefObject<HTMLElement | null> }) {
  const g = useRef<THREE.Group>(null!);
  const mouse = useRef({ x: 0, y: 0 });
  const { viewport } = useThree();

  useEffect(() => {
    const move = (e: PointerEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useFrame((_, dt) => {
    const h = hostRef.current?.offsetHeight ?? window.innerHeight;
    const scroll = Math.min(Math.max(window.scrollY / h, 0), 1.2);
    const wide = viewport.width / viewport.height > 1.15;
    const scale = wide ? Math.min(1, viewport.height / 5.4) : Math.min(1, viewport.width / 5.4);
    const tx = wide ? -viewport.width * 0.2 : 0;
    const ty = (wide ? 0 : -0.1) + scroll * 1.1;
    const ry = -0.45 + mouse.current.x * 0.4 + scroll * 1.6;
    const rx = 0.08 + mouse.current.y * 0.08;
    g.current.position.x = THREE.MathUtils.damp(g.current.position.x, tx, 4, dt);
    g.current.position.y = THREE.MathUtils.damp(g.current.position.y, ty, 4, dt);
    g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, ry, 3, dt);
    g.current.rotation.x = THREE.MathUtils.damp(g.current.rotation.x, rx, 3, dt);
    g.current.scale.setScalar(THREE.MathUtils.damp(g.current.scale.x, scale, 4, dt));
  });

  return <group ref={g}>{children}</group>;
}

export function Lighting() {
  return (
    <>
      <ambientLight intensity={0.25} />
      <spotLight position={[4, 6, 6]} angle={0.5} penumbra={1} intensity={90} color="#ffe2bd" />
      <pointLight position={[-5, 1, -3]} intensity={40} color={BRAND} />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={7} position={[0, 5, 3]} scale={[12, 2, 1]} />
        <Lightformer form="rect" intensity={2.5} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[1, 6, 1]} />
        <Lightformer form="rect" intensity={2.5} position={[6, 1, 2]} rotation-y={-Math.PI / 2} scale={[1, 6, 1]} />
        <Lightformer form="ring" intensity={2} color="#ffd9a0" position={[0, 2, -5]} scale={6} />
      </Environment>
    </>
  );
}

export default function HeroScene({ active, hostRef }: { active: boolean; hostRef: React.RefObject<HTMLElement | null> }) {
  return (
    <Canvas
      className="!pointer-events-none"
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.6]}
      camera={{ position: [0, 2.4, 9], fov: 35 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl, camera }) => {
        camera.lookAt(0, 0, 0);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.15;
      }}
    >
      <Lighting />

      <Rig hostRef={hostRef}>
        <Float speed={1.2} floatIntensity={0.15} rotationIntensity={0.05}>
          <Fridge />
          <Oven />
          <Washer />
        </Float>
        <Cooktop />
        <mesh position={[0, -1.36, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.4, 3.43, 128]} />
          <meshBasicMaterial color={BRAND} transparent opacity={0.7} />
        </mesh>
        <mesh position={[0, -1.361, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[3.4, 96]} />
          <meshStandardMaterial color="#0d0a07" metalness={0.8} roughness={0.35} transparent opacity={0.75} />
        </mesh>
        <ContactShadows position={[0, -1.35, 0]} opacity={0.7} scale={10} blur={2.6} far={3} />
      </Rig>

      <Sparkles count={70} scale={[11, 6, 6]} size={3} speed={0.3} color="#b9db92" opacity={0.8} />
    </Canvas>
  );
}
