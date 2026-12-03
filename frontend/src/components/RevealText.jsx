import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from '../hooks/useReducedMotion';

export default function RevealText({
  children,
  delay = 0,
  duration = 0.9,
  className = '',
  yOffset = 40,
}) {
  const containerRef = useRef(null);
  const textRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion || !textRef.current) return;

    gsap.fromTo(
      textRef.current,
      {
        y: yOffset,
        opacity: 0,
      },
      {
        y: 0,
        opacity: 1,
        duration: duration,
        delay: delay,
        ease: 'power3.out',
      }
    );
  }, [delay, duration, yOffset, prefersReducedMotion]);

  return (
    <span ref={containerRef} className={`inline-block overflow-hidden ${className}`}>
      <span ref={textRef} className="inline-block transform will-change-transform">
        {children}
      </span>
    </span>
  );
}
