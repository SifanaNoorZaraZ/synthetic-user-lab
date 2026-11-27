/**
 * useScrollAnimation — hook to trigger entrance animations when elements scroll into view.
 * Returns { ref, controls } compatible with Framer Motion's useInView / useAnimation.
 */
import { useEffect } from 'react';
import { useInView } from 'framer-motion';
import { useAnimation } from 'framer-motion';
import { useRef } from 'react';

export function useScrollAnimation(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const controls = useAnimation();
  const isInView = useInView(ref, { once: true, amount: threshold });

  useEffect(() => {
    if (isInView) {
      controls.start('visible');
    }
  }, [isInView, controls]);

  return { ref, controls };
}

/**
 * useCountUp — animates a number from 0 → target when inView.
 */
import { useState, useCallback } from 'react';

export function useCountUp(target: number, duration = 1500) {
  const [value, setValue] = useState(0);
  const hasRun = useRef(false);

  const start = useCallback(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }, [target, duration]);

  return { value, start };
}
