import React, { useEffect, useRef, useState } from 'react';

const INTERACTIVE = 'a, button, label, input, select, textarea, [role="button"]';

// A dot and a ring that glide after the pointer. Both are eased every frame, so the
// motion stays smooth whatever the mouse polling rate, and only transforms change.
// Only on devices with a precise pointer and when motion is allowed.
const Cursor = () => {
  const [enabled, setEnabled] = useState(false);
  const dot = useRef(null);
  const ring = useRef(null);

  useEffect(() => {
    const query = window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)');
    const update = () => setEnabled(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;
    document.documentElement.classList.add('has-cursor');

    const target = { x: -100, y: -100 };
    const dotPos = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    let hovering = false;
    let pressed = false;
    let scale = 1;
    let dotScale = 1;
    let opacity = 0;
    let targetOpacity = 0;
    let started = false;
    let last = performance.now();
    let frame;

    const move = event => {
      target.x = event.clientX;
      target.y = event.clientY;
      if (!started) {
        // First move: start in place instead of flying in from the corner
        Object.assign(dotPos, target);
        Object.assign(ringPos, target);
        started = true;
      }
      targetOpacity = 1;
      hovering = Boolean(event.target.closest?.(INTERACTIVE));
    };
    const leave = () => { targetOpacity = 0; };
    const press = () => { pressed = true; };
    const release = () => { pressed = false; };

    // Frame-rate independent easing: the same feel at 60 Hz and 120 Hz
    const ease = (rate, dt) => 1 - Math.exp(-rate * dt);

    const tick = now => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const kDot = ease(30, dt);
      const kRing = ease(10, dt);
      dotPos.x += (target.x - dotPos.x) * kDot;
      dotPos.y += (target.y - dotPos.y) * kDot;
      ringPos.x += (target.x - ringPos.x) * kRing;
      ringPos.y += (target.y - ringPos.y) * kRing;
      const targetScale = (hovering ? 2 : 1) * (pressed ? 0.8 : 1);
      scale += (targetScale - scale) * ease(12, dt);
      dotScale += ((hovering ? 0 : 1) - dotScale) * ease(16, dt);
      opacity += (targetOpacity - opacity) * ease(10, dt);
      if (dot.current) {
        dot.current.style.transform = `translate3d(${dotPos.x}px, ${dotPos.y}px, 0) translate(-50%, -50%) scale(${dotScale})`;
        dot.current.style.opacity = opacity;
      }
      if (ring.current) {
        ring.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%) scale(${scale})`;
        ring.current.style.opacity = opacity * Math.min(1, 0.45 + 0.55 * (scale - 1));
      }
      frame = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', press, { passive: true });
    window.addEventListener('pointerup', release, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', press);
      window.removeEventListener('pointerup', release);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70] mix-blend-difference">
      <div ref={dot} className="absolute left-0 top-0 h-1.5 w-1.5 rounded-full bg-charcoal-50 opacity-0 will-change-transform" />
      <div ref={ring} className="absolute left-0 top-0 h-8 w-8 rounded-full border border-charcoal-50 opacity-0 will-change-transform" />
    </div>
  );
};

export default Cursor;
