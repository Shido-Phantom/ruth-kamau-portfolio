import { useEffect, useRef } from 'react';

const BACK_TO_TOP_AFTER = 600;

// Scroll work is done with direct DOM writes inside one rAF per frame, so scrolling
// never triggers a React render; page height is measured only when the layout resizes.
export default function ScrollIndicators() {
  const barRef = useRef(null);
  const topRef = useRef(null);

  useEffect(() => {
    const bar = barRef.current;
    const top = topRef.current;
    const root = document.documentElement;
    let maxScroll = 1;
    let frame = 0;
    let topVisible = false;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      bar.style.transform = `scaleX(${Math.min(y / maxScroll, 1)})`;
      const show = y > BACK_TO_TOP_AFTER;
      if (show !== topVisible) {
        topVisible = show;
        top.classList.toggle('is-visible', show);
        top.tabIndex = show ? 0 : -1;
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const measure = () => {
      maxScroll = Math.max(root.scrollHeight - window.innerHeight, 1);
      schedule();
    };

    const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    resizeObserver?.observe(document.body);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', measure, { passive: true });
    measure();

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', measure);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <div className="scroll-progress" aria-hidden="true">
        <div ref={barRef} className="scroll-progress__bar" data-testid="scroll-bar" />
      </div>
      <a ref={topRef} href="#home" className="back-to-top btn btn-primary rounded-circle shadow" tabIndex={-1} aria-label="Back to top">
        <i className="bi bi-arrow-up" aria-hidden="true" />
      </a>
    </>
  );
}
