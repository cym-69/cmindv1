'use client';

import { useEffect, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';

interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
    color: string;
    alpha: number;
}

interface ParticleNetworkProps {
    className?: string;
    particleCount?: number;
    connectionDistance?: number;
    mouseRepelRadius?: number;
    colors?: string[];
}

export function ParticleNetwork({
    className,
    particleCount = 80,
    connectionDistance = 150,
    mouseRepelRadius = 100,
    colors = ['#ffffff', '#8b5cf6', '#06b6d4', '#ec4899'],
}: ParticleNetworkProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const particlesRef = useRef<Particle[]>([]);
    const mouseRef = useRef({ x: -1000, y: -1000 });
    const animationRef = useRef<number | null>(null);

    const initParticles = useCallback((width: number, height: number) => {
        const particles: Particle[] = [];
        for (let i = 0; i < particleCount; i++) {
            const colorIndex = Math.floor(Math.random() * colors.length);
            particles.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.8,
                vy: (Math.random() - 0.5) * 0.8,
                radius: 1.5 + Math.random() * 2.5,
                color: colors[colorIndex],
                alpha: 0.3 + Math.random() * 0.4,
            });
        }
        particlesRef.current = particles;
    }, [particleCount, colors]);

    const animate = useCallback(function animateFrame() {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const width = canvas.width;
        const height = canvas.height;

        ctx.clearRect(0, 0, width, height);

        const particles = particlesRef.current;
        const mouse = mouseRef.current;

        // Update and draw particles
        particles.forEach((particle, i) => {
            // Mouse repulsion
            const dx = particle.x - mouse.x;
            const dy = particle.y - mouse.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < mouseRepelRadius && distance > 0) {
                const force = (mouseRepelRadius - distance) / mouseRepelRadius;
                particle.vx += (dx / distance) * force * 0.8;
                particle.vy += (dy / distance) * force * 0.8;
            }

            // Apply velocity with damping
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vx *= 0.98;
            particle.vy *= 0.98;

            // Add slight random movement
            particle.vx += (Math.random() - 0.5) * 0.03;
            particle.vy += (Math.random() - 0.5) * 0.03;

            // Bounce off edges
            if (particle.x < 0 || particle.x > width) {
                particle.vx *= -1;
                particle.x = Math.max(0, Math.min(width, particle.x));
            }
            if (particle.y < 0 || particle.y > height) {
                particle.vy *= -1;
                particle.y = Math.max(0, Math.min(height, particle.y));
            }

            // Draw particle
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            ctx.fillStyle = particle.color;
            ctx.globalAlpha = particle.alpha;
            ctx.fill();

            // Draw connections
            for (let j = i + 1; j < particles.length; j++) {
                const other = particles[j];
                const connDx = particle.x - other.x;
                const connDy = particle.y - other.y;
                const connDistance = Math.sqrt(connDx * connDx + connDy * connDy);

                if (connDistance < connectionDistance) {
                    ctx.beginPath();
                    ctx.moveTo(particle.x, particle.y);
                    ctx.lineTo(other.x, other.y);
                    ctx.strokeStyle = particle.color;
                    ctx.globalAlpha = (1 - connDistance / connectionDistance) * 0.15;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        });

        ctx.globalAlpha = 1;
        animationRef.current = requestAnimationFrame(animateFrame);
    }, [connectionDistance, mouseRepelRadius]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const handleResize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            initParticles(canvas.width, canvas.height);
        };

        const handleMouseMove = (e: MouseEvent) => {
            mouseRef.current = { x: e.clientX, y: e.clientY };
        };

        const handleMouseLeave = () => {
            mouseRef.current = { x: -1000, y: -1000 };
        };

        handleResize();
        window.addEventListener('resize', handleResize);
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseleave', handleMouseLeave);

        animate();

        return () => {
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseleave', handleMouseLeave);
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [initParticles, animate]);

    return (
        <canvas
            ref={canvasRef}
            className={cn(
                'fixed inset-0 pointer-events-none',
                'z-0',
                className
            )}
            style={{ willChange: 'transform' }}
        />
    );
}

export default ParticleNetwork;
