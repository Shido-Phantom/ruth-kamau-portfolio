import { useEffect, useRef } from 'react';

export function useTilt(maxDegrees = 7) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    const canHover = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!el || !canHover || reduceMotion) return undefined;

    let frame = 0;
    let rect = null;
    let x = 0;
    let y = 0;

    const apply = () => {
      frame = 0;
      const px = (x - rect.left) / rect.width - 0.5;
      const py = (y - rect.top) / rect.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${(-py * maxDegrees).toFixed(2)}deg) rotateY(${(px * maxDegrees).toFixed(2)}deg)`;
    };
    const onEnter = () => {
      rect = el.getBoundingClientRect();
      el.classList.add('is-tilting');
    };
    const onMove = (event) => {
      if (!rect) rect = el.getBoundingClientRect();
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const onLeave = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      rect = null;
      el.classList.remove('is-tilting');
      el.style.transform = '';
    };

    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave);
    return () => {
      onLeave();
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [maxDegrees]);

  return ref;
}
