import { useRef, useState, type PointerEvent, type ReactNode } from 'react';
import {
  NEUTRAL_TILT_STATE,
  computeTilt3D,
  type Tilt3DState,
} from '../utils/motion3d';

interface Tilt3DCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  perspective?: number;
  liftPx?: number;
  glare?: boolean;
  disabled?: boolean;
}

export function Tilt3DCard({
  children,
  className = '',
  maxTilt = 7,
  perspective = 1000,
  liftPx = 4,
  glare = true,
  disabled = false,
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState<Tilt3DState>(NEUTRAL_TILT_STATE);

  function shouldSkipMotion(): boolean {
    if (disabled) return true;
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === 'touch' || shouldSkipMotion()) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setTilt(computeTilt3D(e.clientX, e.clientY, rect, maxTilt));
  }

  function handlePointerLeave() {
    if (tilt.isActive) {
      setTilt(NEUTRAL_TILT_STATE);
    }
  }

  const transformStyle = tilt.isActive
    ? `perspective(${perspective}px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) translateY(-${liftPx}px)`
    : `perspective(${perspective}px) rotateX(0deg) rotateY(0deg) translateY(0px)`;

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`tilt-3d-surface relative ${className}`}
      style={{
        transform: transformStyle,
        transition: tilt.isActive
          ? 'transform 90ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 180ms ease'
          : 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 260ms ease',
        boxShadow: tilt.isActive
          ? '0 18px 34px -14px rgba(37, 99, 235, 0.16), 0 6px 14px -6px rgba(15, 23, 42, 0.08)'
          : undefined,
      }}
    >
      {glare && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden"
          style={{
            opacity: tilt.isActive ? 1 : 0,
            transition: 'opacity 220ms ease',
            background: `radial-gradient(280px circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(37, 99, 235, 0.085), rgba(255, 255, 255, 0.0) 70%)`,
          }}
        />
      )}
      {children}
    </div>
  );
}
