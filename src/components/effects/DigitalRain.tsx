import { useEffect, useState, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface DigitalRainProps {
    count?: number;
    color?: string;
}

function seededValue(index: number, offset: number) {
    const seed = Math.sin((index + 1) * 12.9898 + offset * 78.233) * 43758.5453123;
    return seed - Math.floor(seed);
}

export function DigitalRain({ count = 2000, color = '#00f3ff' }: DigitalRainProps) {
    const mesh = useRef<THREE.Points>(null);

    // Use ref for mutable particles data (simulation only)
    const particlesRef = useRef<{ x: number; y: number; z: number; speed: number }[]>([]);

    const [{ particles, positions }] = useState(() => {
        const tempParticles = [];
        const tempPositions = new Float32Array(count * 3);

        for (let i = 0; i < count; i++) {
            const x = (seededValue(i, 1) - 0.5) * 50;
            const y = (seededValue(i, 2) - 0.5) * 50;
            const z = (seededValue(i, 3) - 0.5) * 50;
            const speed = 0.05 + seededValue(i, 4) * 0.1;

            tempParticles.push({ x, y, z, speed });

            tempPositions[i * 3] = x;
            tempPositions[i * 3 + 1] = y;
            tempPositions[i * 3 + 2] = z;
        }

        return { particles: tempParticles, positions: tempPositions };
    });

    useEffect(() => {
        particlesRef.current = particles;
    }, [particles]);

    useFrame(() => {
        if (!mesh.current || !positions) return;

        const currentPositions = mesh.current.geometry.attributes.position.array as Float32Array;
        const particles = particlesRef.current;

        for (let i = 0; i < count; i++) {
            const p = particles[i];
            if (!p) continue;

            // Move y down
            p.y -= p.speed;

            // Reset
            if (p.y < -25) {
                p.y = 25;
            }

            currentPositions[i * 3 + 1] = p.y;
        }

        mesh.current.geometry.attributes.position.needsUpdate = true;
    });

    return (
        <points ref={mesh}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    args={[positions, 3]}
                />
            </bufferGeometry>
            <pointsMaterial
                size={0.1}
                color={color}
                transparent
                opacity={0.6}
                sizeAttenuation
                blending={THREE.AdditiveBlending}
            />
        </points>
    );
}
