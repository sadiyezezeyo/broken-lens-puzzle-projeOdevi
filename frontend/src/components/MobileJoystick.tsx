import { useRef, useState } from 'react';

interface MobileJoystickProps {
  onChange: (vec: { x: number; y: number }) => void;
  scale?: number;
}

export function MobileJoystick({ onChange, scale = 1 }: MobileJoystickProps) {
  const baseRef = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const activePointer = useRef<number | null>(null);
  const maxRadius = 36 * scale;

  const updateStick = (clientX: number, clientY: number) => {
    if (!baseRef.current) return;
    const rect = baseRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    setKnob({ x: dx, y: dy });
    onChange({ x: dx / maxRadius, y: dy / maxRadius });
  };

  const resetStick = () => {
    activePointer.current = null;
    setKnob({ x: 0, y: 0 });
    onChange({ x: 0, y: 0 });
  };

  return (
    <div
      ref={baseRef}
      onPointerDown={(e) => {
        e.stopPropagation();
        activePointer.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateStick(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (activePointer.current !== e.pointerId) return;
        e.stopPropagation();
        updateStick(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (activePointer.current !== e.pointerId) return;
        e.stopPropagation();
        resetStick();
      }}
      onPointerCancel={resetStick}
      style={{
        width: `${96 * scale}px`,
        height: `${96 * scale}px`,
      }}
      className="relative flex touch-none items-center justify-center rounded-full border-2 border-white/30 bg-slate-900/55 backdrop-blur-md shadow-lg"
    >
      <div
        style={{
          width: `${40 * scale}px`,
          height: `${40 * scale}px`,
          transform: `translate(${knob.x}px, ${knob.y}px)`,
        }}
        className="rounded-full border-2 border-amber-300/80 bg-amber-400/75 shadow-md transition-transform duration-75"
      />
    </div>
  );
}
