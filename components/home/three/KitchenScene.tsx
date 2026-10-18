"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox, Sparkles } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const GOLD = "#d9b468";
const STEEL = { color: "#9aa0a6", metalness: 0.95, roughness: 0.34 } as const;
const STEEL_BRIGHT = { color: "#c9ced2", metalness: 1, roughness: 0.22 } as const;
const GLASS = { color: "#050607", metalness: 0.4, roughness: 0.08, envMapIntensity: 1.4 } as const;

const scrollState = { v: 0 };

/** Drawer front that slides out as the page scrolls. */
function Drawer({ y, index, children }: { y: number; index: number; children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null!);
  useFrame((_, dt) => {
    const open = Math.min(Math.max(scrollState.v - 0.15 * index, 0), 1) * 0.45;
    g.current.position.z = THREE.MathUtils.damp(g.current.position.z, open, 5, dt);
  });
  return (
    <group ref={g} position={[0, 0, 0]} userData={{ y }}>
      {children}
    </group>
  );
}

function useConcrete(base: string, repeat: [number, number]) {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const g = c.getContext("2d")!;
    // Seeded PRNG so the texture is deterministic (and render stays pure).
    const st = { seed: 1337 };
    const rnd = () => {
      st.seed = (st.seed * 16807) % 2147483647;
      return (st.seed - 1) / 2147483646;
    };
    g.fillStyle = base;
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 40; i++) {
      const x = rnd() * 512, y = rnd() * 512, r = 40 + rnd() * 120;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      const dark = rnd() > 0.5;
      gr.addColorStop(0, dark ? "rgba(0,0,0,0.10)" : "rgba(255,255,255,0.06)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, 512, 512);
    }
    for (let i = 0; i < 9000; i++) {
      const v = rnd() > 0.5 ? 255 : 0;
      g.fillStyle = `rgba(${v},${v},${v},${rnd() * 0.07})`;
      g.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 3, 1 + rnd() * 3);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, [base, repeat]);
}

function Rod({ a, b, r = 0.012, color = GOLD }: { a: THREE.Vector3; b: THREE.Vector3; r?: number; color?: string }) {
  const { pos, len, quat } = useMemo(() => {
    const dir = b.clone().sub(a);
    return {
      pos: a.clone().add(b).multiplyScalar(0.5),
      len: dir.length(),
      quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()),
    };
  }, [a, b]);
  return (
    <mesh position={pos} quaternion={quat}>
      <cylinderGeometry args={[r, r, len, 6]} />
      <meshStandardMaterial color={color} metalness={1} roughness={0.25} emissive={color} emissiveIntensity={0.25} />
    </mesh>
  );
}

function Lamp() {
  const rods = useMemo(() => {
    const out: [THREE.Vector3, THREE.Vector3][] = [];
    const N = 12;
    for (let i = 0; i < N; i++) {
      const a0 = (i / N) * Math.PI * 2;
      const a1 = a0 + 0.9;
      out.push([new THREE.Vector3(Math.cos(a0) * 0.26, 0, Math.sin(a0) * 0.26), new THREE.Vector3(Math.cos(a1) * 0.26, 0.7, Math.sin(a1) * 0.26)]);
      const a2 = a0 - 0.9;
      out.push([new THREE.Vector3(Math.cos(a0) * 0.26, 0, Math.sin(a0) * 0.26), new THREE.Vector3(Math.cos(a2) * 0.26, 0.7, Math.sin(a2) * 0.26)]);
    }
    return out;
  }, []);
  const core = useRef<THREE.MeshStandardMaterial>(null!);
  useFrame(({ clock }) => {
    core.current.emissiveIntensity = 3 + Math.sin(clock.elapsedTime * 2.1) * 0.25;
  });
  return (
    <group position={[2.9, 1.01, -0.55]}>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.3, 0.32, 0.04, 32]} />
        <meshStandardMaterial color={GOLD} metalness={1} roughness={0.3} />
      </mesh>
      <group position={[0, 0.04, 0]}>
        {rods.map(([a, b], i) => (
          <Rod key={i} a={a} b={b} />
        ))}
        {[0, 0.7].map((y) => (
          <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.26, 0.014, 8, 40]} />
            <meshStandardMaterial color={GOLD} metalness={1} roughness={0.25} />
          </mesh>
        ))}
        <mesh position={[0, 0.34, 0]}>
          <sphereGeometry args={[0.15, 24, 24]} />
          <meshStandardMaterial ref={core} color="#ffe2b0" emissive="#ffc46b" emissiveIntensity={3} />
        </mesh>
        <pointLight position={[0, 0.35, 0.1]} intensity={9} distance={7} color="#ffc77a" />
      </group>
    </group>
  );
}

function Espresso() {
  return (
    <group position={[-2.35, 1.01, -0.55]}>
      <RoundedBox args={[0.95, 0.62, 0.55]} radius={0.04} smoothness={4} position={[0, 0.34, 0]}>
        <meshStandardMaterial {...STEEL_BRIGHT} />
      </RoundedBox>
      <RoundedBox args={[0.95, 0.12, 0.55]} radius={0.03} smoothness={4} position={[0, 0.7, 0]}>
        <meshStandardMaterial {...STEEL} />
      </RoundedBox>
      <mesh position={[0, 0.2, 0.29]}>
        <boxGeometry args={[0.7, 0.28, 0.02]} />
        <meshStandardMaterial color="#0a0a0b" metalness={0.4} roughness={0.3} />
      </mesh>
      {[-0.17, 0.17].map((x) => (
        <mesh key={x} position={[x, 0.28, 0.34]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.08, 20]} />
          <meshStandardMaterial {...STEEL_BRIGHT} />
        </mesh>
      ))}
      <mesh position={[0, 0.56, 0.3]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.12, 0.012, 10, 30]} />
        <meshStandardMaterial color={GOLD} metalness={1} roughness={0.3} emissive={GOLD} emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[0.32, 0.5, 0.31]}>
        <sphereGeometry args={[0.03, 12, 12]} />
        <meshStandardMaterial color="#1a1208" emissive="#ffb347" emissiveIntensity={2.5} />
      </mesh>
      <mesh position={[0, 0.02, 0.2]}>
        <boxGeometry args={[0.8, 0.03, 0.3]} />
        <meshStandardMaterial color="#1b1d20" metalness={0.8} roughness={0.4} />
      </mesh>
    </group>
  );
}

function Cooktop() {
  const mat = useRef<THREE.MeshStandardMaterial>(null!);
  useFrame(({ clock }) => {
    mat.current.emissiveIntensity = 0.35 + Math.sin(clock.elapsedTime * 1.5) * 0.15;
  });
  const spots: [number, number][] = [[-0.38, -0.2], [0.38, -0.2], [-0.38, 0.22], [0.38, 0.22]];
  return (
    <group position={[0.1, 1.012, -0.4]}>
      <mesh>
        <boxGeometry args={[1.7, 0.012, 0.95]} />
        <meshPhysicalMaterial {...GLASS} clearcoat={1} />
      </mesh>
      {spots.map(([x, z], i) => (
        <mesh key={i} position={[x, 0.008, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.17, 0.178, 48]} />
          <meshStandardMaterial ref={i === 0 ? mat : undefined} color="#1a0f08" emissive="#ff7a2a" emissiveIntensity={0.4} />
        </mesh>
      ))}
    </group>
  );
}

function Cabinets() {
  const handle = (x: number, y: number, w: number) => (
    <mesh position={[x, y, 0.74]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.013, 0.013, w, 12]} />
      <meshStandardMaterial {...STEEL_BRIGHT} />
    </mesh>
  );
  return (
    <group position={[0, 0, -0.4]}>
      {/* Lower run */}
      {[-2.4, 2.4].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <RoundedBox args={[2.3, 0.9, 1.4]} radius={0.015} smoothness={3} position={[0, 0.45, 0]}>
            <meshStandardMaterial {...STEEL} />
          </RoundedBox>
          {[0.67, 0.25].map((y, k) => (
            <Drawer key={y} y={y} index={k + (x > 0 ? 1 : 0)}>
              <mesh position={[0, y, 0.71]}>
                <boxGeometry args={[2.2, 0.38, 0.03]} />
                <meshStandardMaterial {...STEEL} color="#8d949a" />
              </mesh>
              {handle(0, y + 0.1, 1.6)}
            </Drawer>
          ))}
        </group>
      ))}
      <RoundedBox args={[2.4, 0.9, 1.4]} radius={0.015} smoothness={3} position={[0, 0.45, 0]}>
        <meshStandardMaterial {...STEEL} />
      </RoundedBox>
      {/* Built-in oven */}
      <group position={[0, 0.58, 0.72]}>
        <mesh>
          <boxGeometry args={[2.1, 0.58, 0.04]} />
          <meshStandardMaterial {...STEEL_BRIGHT} />
        </mesh>
        <mesh position={[0, -0.04, 0.025]}>
          <boxGeometry args={[1.85, 0.36, 0.02]} />
          <meshPhysicalMaterial {...GLASS} clearcoat={1} />
        </mesh>
        <mesh position={[0, 0.22, 0.03]}>
          <boxGeometry args={[0.7, 0.025, 0.01]} />
          <meshStandardMaterial color="#071208" emissive="#7dd3a8" emissiveIntensity={1.4} />
        </mesh>
        <mesh position={[0, 0.17, 0.09]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.014, 0.014, 1.9, 12]} />
          <meshStandardMaterial {...STEEL_BRIGHT} />
        </mesh>
      </group>
      <mesh position={[0, 0.2, 0.71]}>
        <boxGeometry args={[2.3, 0.3, 0.03]} />
        <meshStandardMaterial {...STEEL} color="#8d949a" />
      </mesh>
      {handle(0, 0.27, 1.8)}
      {/* Upper cabinets + hood */}
      {[-2.55, 2.55].map((x) => (
        <RoundedBox key={x} args={[2.3, 0.95, 0.6]} radius={0.015} smoothness={3} position={[x, 2.55, -0.3]}>
          <meshStandardMaterial {...STEEL} />
        </RoundedBox>
      ))}
      <RoundedBox args={[1.9, 0.25, 0.8]} radius={0.02} smoothness={3} position={[0.1, 2.15, -0.15]}>
        <meshStandardMaterial {...STEEL_BRIGHT} />
      </RoundedBox>
      {/* Warm under-cabinet strips */}
      {[-2.55, 2.55].map((x) => (
        <mesh key={x} position={[x, 2.06, -0.05]}>
          <boxGeometry args={[2.2, 0.018, 0.03]} />
          <meshStandardMaterial color="#3a2a10" emissive="#ffc77a" emissiveIntensity={4} />
        </mesh>
      ))}
      <mesh position={[0.1, 2.0, 0.2]}>
        <boxGeometry args={[1.7, 0.018, 0.03]} />
        <meshStandardMaterial color="#3a2a10" emissive="#ffc77a" emissiveIntensity={4} />
      </mesh>
    </group>
  );
}

function Room() {
  const wall = useConcrete("#5b5e61", [4, 1.6]);
  const slab = useConcrete("#4a4c4f", [2, 1]);
  const floor = useConcrete("#1a1c1f", [4, 2]);
  return (
    <>
      <mesh position={[0, 2.4, -1.25]}>
        <planeGeometry args={[22, 7]} />
        <meshStandardMaterial map={wall} roughness={0.95} metalness={0.05} />
      </mesh>
      {[-5.2, -2.6, 0, 2.6, 5.2].map((x) => (
        <mesh key={x} position={[x, 2.4, -1.24]}>
          <boxGeometry args={[0.012, 7, 0.01]} />
          <meshBasicMaterial color="#222426" />
        </mesh>
      ))}
      <mesh position={[0, 0.955, -0.4]}>
        <boxGeometry args={[7.6, 0.12, 1.5]} />
        <meshStandardMaterial map={slab} roughness={0.6} metalness={0.15} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1]}>
        <planeGeometry args={[22, 9]} />
        <meshStandardMaterial map={floor} roughness={0.5} metalness={0.4} />
      </mesh>
    </>
  );
}

function CameraRig({ hostRef }: { hostRef: React.RefObject<HTMLElement | null> }) {
  const mouse = useRef({ x: 0, y: 0 });
  const { viewport } = useThree();
  const look = useRef(new THREE.Vector3(0, 1.3, -0.4));

  useEffect(() => {
    const move = (e: PointerEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useFrame(({ clock, camera }, dt) => {
    const h = hostRef.current?.offsetHeight ?? window.innerHeight;
    const scroll = Math.min(Math.max(window.scrollY / h, 0), 1.2);
    const wide = viewport.width / viewport.height > 1.15;
    const t = clock.elapsedTime;
    const sc = Math.min(scroll / 0.9, 1);
    scrollState.v = sc;
    const targetX = (wide ? 1.6 : 0.4) - sc * (wide ? 1.9 : 0.4);
    const targetY = (wide ? 1.35 : 0.55) - sc * 0.15;
    const cx = mouse.current.x * 0.7 + Math.sin(t * 0.25) * 0.25 - sc * 2.2;
    const cy = 1.9 - mouse.current.y * 0.25 - sc * 0.55;
    const cz = (wide ? 8.6 : 10.5) - sc * (wide ? 4.4 : 3.5);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, cx, 3, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, cy, 3, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, cz, 3, dt);
    look.current.x = THREE.MathUtils.damp(look.current.x, targetX, 3, dt);
    look.current.y = THREE.MathUtils.damp(look.current.y, targetY, 3, dt);
    camera.lookAt(look.current);
  });
  return null;
}

export default function KitchenScene({ active, hostRef }: { active: boolean; hostRef: React.RefObject<HTMLElement | null> }) {
  return (
    <Canvas
      className="!pointer-events-none"
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.6]}
      camera={{ position: [0, 1.6, 5.6], fov: 38 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        scene.background = new THREE.Color("#0e1013");
        scene.fog = new THREE.Fog("#0e1013", 9, 18);
      }}
    >
      <ambientLight intensity={0.28} />
      <directionalLight position={[-4, 3, 4]} intensity={0.9} color="#a9bdd1" />
      <pointLight position={[-2.55, 1.9, 0.3]} intensity={14} distance={6} color="#ffb867" />
      <pointLight position={[2.55, 1.9, 0.3]} intensity={14} distance={6} color="#ffb867" />
      <pointLight position={[0.1, 1.8, 0.5]} intensity={8} distance={5} color="#ffc98a" />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={2.5} color="#ffd9a0" position={[0, 4, 2]} scale={[10, 1.5, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#b8cbe0" position={[-6, 2, 2]} rotation-y={Math.PI / 2} scale={[1, 5, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#ffcf8a" position={[5, 1.5, 3]} rotation-y={-Math.PI / 2} scale={[1, 4, 1]} />
      </Environment>
      <Room />
      <Cabinets />
      <Cooktop />
      <Espresso />
      <Lamp />
      <Sparkles count={50} scale={[12, 4, 4]} position={[0, 1.8, 0]} size={2.2} speed={0.25} color="#ffd9a0" opacity={0.6} />
      <CameraRig hostRef={hostRef} />
    </Canvas>
  );
}
