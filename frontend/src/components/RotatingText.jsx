import { useEffect, useRef } from 'react';

const SWAP_MS = 280;

// Swaps the word with direct DOM writes and CSS classes, so the hero never re-renders.
export default function RotatingText({ items, interval = 2600 }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!el || items.length < 2 || reduceMotion) return undefined;

    let index = 0;
    let swap = 0;
    const timer = setInterval(() => {
      el.classList.add('is-leaving');
      swap = setTimeout(() => {
        index = (index + 1) % items.length;
        el.textContent = items[index];
        el.classList.replace('is-leaving', 'is-entering');
        void el.offsetWidth; // commit the entering position before transitioning back
        el.classList.remove('is-entering');
      }, SWAP_MS);
    }, interval);

    return () => {
      clearInterval(timer);
      clearTimeout(swap);
    };
  }, [items, interval]);

  return (
    <>
      <span className="visually-hidden">{items.join(', ')}</span>
      <span className="rotator" aria-hidden="true">
        <span ref={ref} className="rotator__item" data-testid="rotator">
          {items[0]}
        </span>
      </span>
    </>
  );
}
