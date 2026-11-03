import { useEffect, useRef } from 'react';
import { formatTime, msUntilNextMinute } from '../lib/time';

// Ticks once per minute, aligned to the minute boundary, writing straight to the DOM.
export default function LocalTime({ timeZone, city }) {
  const ref = useRef(null);

  useEffect(() => {
    let timer = 0;
    const tick = () => {
      const now = new Date();
      if (ref.current) ref.current.textContent = formatTime(now, timeZone);
      timer = setTimeout(tick, msUntilNextMinute(now) + 50);
    };
    tick();
    return () => clearTimeout(timer);
  }, [timeZone]);

  return (
    <span className="local-time">
      <span className="live-dot" aria-hidden="true" />
      <span>
        It&apos;s <strong ref={ref}>{formatTime(new Date(), timeZone)}</strong> in {city}
      </span>
    </span>
  );
}
