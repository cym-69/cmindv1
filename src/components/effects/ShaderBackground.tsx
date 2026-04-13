'use client';

import { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { DigitalRain } from './DigitalRain';

function ShaderPlane() {
    const mesh = useRef<THREE.Mesh>(null);
    const { size, viewport } = useThree();

    const uniforms = useMemo(
        () => ({
            u_time: { value: 0 },
            u_resolution: { value: new THREE.Vector2() },
            u_mouse: { value: new THREE.Vector2(0.5, 0.5) },
        }),
        []
    );

    useFrame((state) => {
        if (mesh.current) {
            // Update time
            const material = mesh.current.material as THREE.ShaderMaterial;
            material.uniforms.u_time.value = state.clock.getElapsedTime();
            material.uniforms.u_resolution.value.set(size.width, size.height);

            // Update mouse position from state.pointer (-1 to 1) -> (0 to 1)
            // state.pointer is normalized device coordinates (-1 to +1)
            const mouseX = (state.pointer.x + 1) / 2;
            const mouseY = (state.pointer.y + 1) / 2;

            // Smooth lerp for mouse movement
            material.uniforms.u_mouse.value.lerp(new THREE.Vector2(mouseX, mouseY), 0.1);
        }
    });

    return (
        <mesh ref={mesh} scale={[viewport.width, viewport.height, 1]}>
            <planeGeometry args={[1, 1]} />
            <shaderMaterial
                uniforms={uniforms}
                vertexShader={`
            varying vec2 v_uv;
            void main() {
                v_uv = uv;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `}
                fragmentShader={`
            varying vec2 v_uv;
            uniform float u_time;
            uniform vec2 u_resolution;
            uniform vec2 u_mouse;

            void main() {
                vec2 uv = v_uv;
                vec2 center = vec2(0.5, 0.5);
                
                // Mouse influence
                vec2 mousePos = u_mouse;
                vec2 mouseInfluence = (mousePos - 0.5) * 0.25;
                center += mouseInfluence;
                
                float dist = distance(uv, center);
                float mouseDist = distance(uv, mousePos);
                
                // Multiple concentric waves
                float wave1 = sin(dist * 12.0 - u_time * 0.8) * 0.5 + 0.5;
                float wave2 = sin(dist * 8.0 - u_time * 0.5 + 1.5) * 0.5 + 0.5;
                float wave3 = sin(dist * 18.0 - u_time * 1.2 + 3.0) * 0.5 + 0.5;
                
                // Falloff
                float falloff = 1.0 - smoothstep(0.0, 0.7, dist);
                float intensity = (wave1 * 0.35 + wave2 * 0.4 + wave3 * 0.25) * falloff;
                
                // Mouse glow
                float mouseGlow = exp(-mouseDist * 5.0) * 0.12;
                
                // Center glow
                float centerGlow = exp(-dist * 3.5) * 0.08;
                
                // Combine
                float brightness = intensity * 0.12 + centerGlow + mouseGlow;
                brightness = clamp(brightness, 0.0, 0.25);
                
                vec3 color = vec3(brightness);
                gl_FragColor = vec4(color, 1.0);
            }
        `}
            />
        </mesh>
    );
}

export function ShaderBackground() {
    return (
        <div className="fixed inset-0 z-0 bg-black pointer-events-none">
            <Canvas camera={{ position: [0, 0, 1] }} gl={{ antialias: false, alpha: false }}>
                <ShaderPlane />
                <DigitalRain count={1500} color="#00f3ff" />
            </Canvas>
        </div>
    );
}

export function ShaderBackgroundFallback() {
    return (
        <div className="fixed inset-0 z-0 bg-black">
            <div
                className="absolute inset-0"
                style={{
                    background: `radial-gradient(circle at 50% 50%, rgba(255,255,255,0.03) 0%, transparent 50%)`,
                    animation: 'shaderPulse 8s ease-in-out infinite',
                }}
            />
        </div>
    );
}
