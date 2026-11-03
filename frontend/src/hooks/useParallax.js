import { useEffect, useRef } from 'react';

// Publishes the pointer position as --px / --py (-1…1) on the element, once per frame.
// Children read the variables in CSS, so moving the mouse never re-renders React.
export function useParallax() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    const canHover = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!el || !canHover || reduceMotion) return undefined;

    let frame = 0;
    let x = 0;
    let y = 0;
    const apply = () => {
      frame = 0;
      el.style.setProperty('--px', x.toFixed(3));
      el.style.setProperty('--py', y.toFixed(3));
    };
    const onMove = (event) => {
      x = (event.clientX / window.innerWidth) * 2 - 1;
      y = (event.clientY / window.innerHeight) * 2 - 1;
      if (!frame) frame = requestAnimationFrame(apply);
    };

    el.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      el.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return ref;
}
