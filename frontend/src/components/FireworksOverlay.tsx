import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
  twinkle: boolean;
}

interface Rocket {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  style: 'chrysanthemum' | 'double-ring' | 'glitter';
}

const PALETTES = [
  ['#f43f5e', '#fb7185', '#fde047'],
  ['#06b6d4', '#38bdf8', '#e0f2fe'],
  ['#a855f7', '#ec4899', '#fef08a'],
  ['#10b981', '#34d399', '#fef9c3'],
  ['#f59e0b', '#fbbf24', '#ffffff'],
];

export const FireworksOverlay: React.FC<{ active: boolean }> = ({ active }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    let rockets: Rocket[] = [];
    let particles: Particle[] = [];
    let animId = 0;

    const spawnRocket = () => {
      const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
      const styles: Rocket['style'][] = ['chrysanthemum', 'double-ring', 'glitter'];
      rockets.push({
        x: canvas.width * (0.15 + Math.random() * 0.72),
        y: canvas.height,
        prevX: canvas.width * 0.5,
        prevY: canvas.height,
        vx: (Math.random() - 0.5) * 2.4,
        vy: -(8.5 + Math.random() * 4.5),
        targetY: canvas.height * (0.15 + Math.random() * 0.38),
        color: palette[0],
        style: styles[Math.floor(Math.random() * styles.length)],
      });
    };

    const explode = (rocket: Rocket) => {
      const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
      const count = rocket.style === 'double-ring' ? 64 : 52;

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
        let speed = 2.2 + Math.random() * 4.8;
        let color = palette[i % palette.length];

        if (rocket.style === 'double-ring') {
          const isInner = i % 2 === 0;
          speed = isInner ? 2.4 + Math.random() * 0.6 : 4.8 + Math.random() * 0.8;
          color = isInner ? palette[2] : palette[0];
        }

        particles.push({
          x: rocket.x,
          y: rocket.y,
          prevX: rocket.x,
          prevY: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.01,
          color,
          size: rocket.style === 'glitter' ? 2.4 : 2.0,
          twinkle: rocket.style === 'glitter' || Math.random() > 0.65,
        });
      }
    };

    // Initial celebratory salvo
    spawnRocket();
    setTimeout(spawnRocket, 250);
    setTimeout(spawnRocket, 520);

    const interval = setInterval(() => {
      if (rockets.length < 4) {
        spawnRocket();
        if (Math.random() > 0.55) {
          setTimeout(spawnRocket, 180);
        }
      }
    }, 950);

    const tick = () => {
      // Clear cleanly with transparent background so dashboard stays crisp
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      rockets = rockets.filter((r) => {
        r.prevX = r.x;
        r.prevY = r.y;
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.08;

        ctx.save();
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2.5;
        ctx.shadowBlur = 12;
        ctx.shadowColor = r.color;
        ctx.beginPath();
        ctx.moveTo(r.prevX, r.prevY);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();
        ctx.restore();

        if (r.y <= r.targetY || r.vy >= -1) {
          explode(r);
          return false;
        }
        return true;
      });

      particles = particles.filter((p) => {
        p.prevX = p.x;
        p.prevY = p.y;
        p.vx *= 0.982;
        p.vy *= 0.982;
        p.vy += 0.055;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha <= 0) return false;

        const flicker = p.twinkle && Math.random() > 0.7 ? 0.35 : 1;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha * flicker);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size;
        ctx.lineCap = 'round';
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.moveTo(p.prevX, p.prevY);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.7, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.restore();

        return true;
      });

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);

    return () => {
      clearInterval(interval);
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 50,
      }}
    />
  );
};
