"use client";

import { useEffect, useRef, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Edges } from "@react-three/drei";
import type { Group } from "three";
import { parts, explodeAt, type Box, type Fan } from "./pc-parts";

const ORANGE = "#f47133";
const S = 1 / 100; // drawing units to scene units
const CX = 210, CY = 200; // centre of the case footprint

function Solid({ b, on }: { b: Box; on: boolean }) {
    const pos: [number, number, number] = [(b.x + b.w / 2 - CX) * S, (b.z + b.h / 2) * S, (b.y + b.d / 2 - CY) * S];
    const glass = b.tone === "glass";
    return (
        <mesh position={pos}>
            <boxGeometry args={[b.w * S, b.h * S, b.d * S]} />
            {glass ? (
                <meshStandardMaterial color="#ffffff" transparent opacity={0.06} depthWrite={false} />
            ) : (
                <meshStandardMaterial color={b.tone === "accent" ? ORANGE : "#1b1917"} roughness={0.55} metalness={0.35} />
            )}
            <Edges color={on ? ORANGE : "#ffffff"} transparent opacity={on ? 1 : glass ? 0.25 : 0.4} />
        </mesh>
    );
}

function FanDisc({ f }: { f: Fan }) {
    const standing = f.axis === "x";
    // a flat fan sits just above its part; a standing one faces out of the case's front wall
    const pos: [number, number, number] = standing
        ? [(f.cx - CX + 5) * S, f.z * S, (f.cy - CY) * S]
        : [(f.cx - CX) * S, (f.z + 1) * S, (f.cy - CY) * S];
    return (
        <group position={pos} rotation={standing ? [0, 0, Math.PI / 2] : [0, 0, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[f.r * S, 0.012, 8, 40]} />
                <meshBasicMaterial color="#ffffff" transparent opacity={0.5} />
            </mesh>
            <mesh>
                <cylinderGeometry args={[f.r * S * 0.28, f.r * S * 0.28, 0.02, 24]} />
                <meshBasicMaterial color={ORANGE} />
            </mesh>
        </group>
    );
}

type Props = { progress: RefObject<number>; active: number; still: boolean };

function Pc({ progress, active, still }: Props) {
    const root = useRef<Group>(null);
    const groups = useRef<(Group | null)[]>([]);
    const pointer = useRef({ x: 0, y: 0 });

    useEffect(() => {
        if (still) return;
        const move = (e: PointerEvent) => {
            pointer.current = { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 };
        };
        addEventListener("pointermove", move, { passive: true });
        return () => removeEventListener("pointermove", move);
    }, [still]);

    useFrame(({ clock }, dt) => {
        const e = explodeAt(progress.current ?? 0);
        const k = still ? 1 : 1 - Math.exp(-dt * 10); // frame-rate independent easing toward the target
        parts.forEach((part, i) => {
            const g = groups.current[i];
            if (!g) return;
            const target = part.rise * S * e + (i === active ? 0.18 : 0);
            g.position.y += (target - g.position.y) * k;
        });
        const r = root.current;
        if (!r) return;
        r.position.y = -e * 0.75; // keep the exploded stack centred
        const sway = still ? 0 : Math.sin(clock.elapsedTime * 0.35) * 0.06;
        r.rotation.y += (pointer.current.x * 0.35 + sway - r.rotation.y) * k * 0.4;
        r.rotation.x += (pointer.current.y * 0.08 - r.rotation.x) * k * 0.4;
    });

    return (
        <group ref={root}>
            {parts.map((part, i) => (
                <group key={part.label} ref={(g) => { groups.current[i] = g; }}>
                    {part.boxes.map((b, j) => <Solid key={j} b={b} on={i === active} />)}
                    {part.fans?.map((f, j) => <FanDisc key={j} f={f} />)}
                </group>
            ))}
        </group>
    );
}

export default function PcScene({ progress, active, still, frameloop }: Props & { frameloop: "always" | "demand" | "never" }) {
    return (
        <Canvas
            camera={{ position: [6.6, 5.6, 7.8], fov: 32 }}
            dpr={[1, 1.75]}
            frameloop={frameloop}
            gl={{ antialias: true, alpha: true }}
            onCreated={({ camera }) => camera.lookAt(0, 0.45, 0)}
            fallback={<p className="p-6 text-white/60">Your browser can&apos;t show the 3D PC.</p>}
            aria-hidden="true"
        >
            <ambientLight intensity={0.6} />
            <directionalLight position={[4, 8, 5]} intensity={1.6} />
            <pointLight position={[-4, 2, -3]} intensity={18} color={ORANGE} />
            <Pc progress={progress} active={active} still={still} />
        </Canvas>
    );
}
