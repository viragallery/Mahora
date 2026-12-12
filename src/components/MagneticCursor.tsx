import React, { useEffect, useRef, useState } from 'react';

export const MagneticCursor: React.FC = () => {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const haloRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    if (!mq.matches) return;

    setEnabled(true);
    document.body.classList.add('has-custom-cursor');

    let mouseX = -200;
    let mouseY = -200;
    let ringX = -200;
    let ringY = -200;
    let haloX = -200;
    let haloY = -200;
    let visible = false;
    let suppressed = false;
    let pressed = false;
    let ringScale = 1;
    let activeMagneticEl: HTMLElement | null = null;
    let lastHovered = false;
    let lastLabel: string | null = null;
    let raf = 0;

    const resetMagneticEl = () => {
      if (activeMagneticEl) {
        activeMagneticEl.style.transform = '';
        activeMagneticEl = null;
      }
    };

    const setCursorOpacity = (val: string) => {
      if (dotRef.current) dotRef.current.style.opacity = val;
      if (ringRef.current) ringRef.current.style.opacity = val;
      if (haloRef.current) haloRef.current.style.opacity = val;
    };

    const onMove = (e: PointerEvent) => {
      const rawX = e.clientX;
      const rawY = e.clientY;

      if (!visible) {
        visible = true;
        ringX = rawX;
        ringY = rawY;
        haloX = rawX;
        haloY = rawY;
      }

      const target = e.target as HTMLElement | null;
      const hideZone = Boolean(target?.closest('[data-hide-cursor]'));
      suppressed = hideZone;
      setCursorOpacity(visible && !suppressed ? '1' : '0');

      const interactive = target?.closest(
        'a, button, [role="button"], [data-magnetic]'
      ) as HTMLElement | null;
      const labelEl = target?.closest('[data-cursor-label]') as HTMLElement | null;
      const nextHovered = Boolean(interactive || labelEl);
      const nextLabel = labelEl?.dataset.cursorLabel || null;

      if (nextHovered !== lastHovered) {
        lastHovered = nextHovered;
        setHovered(nextHovered);
      }
      if (nextLabel !== lastLabel) {
        lastLabel = nextLabel;
        setLabel(nextLabel);
      }

      const magEl = target?.closest('[data-magnetic]') as HTMLElement | null;
      if (magEl !== activeMagneticEl) {
        resetMagneticEl();
        activeMagneticEl = magEl;
      }

      if (magEl) {
        const rect = magEl.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = Math.max(-6, Math.min(6, (rawX - cx) * 0.18));
        const dy = Math.max(-5, Math.min(5, (rawY - cy) * 0.22));
        magEl.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
        mouseX = rawX + (cx - rawX) * 0.16;
        mouseY = rawY + (cy - rawY) * 0.16;
      } else {
        mouseX = rawX;
        mouseY = rawY;
      }
    };

    const onDown = () => {
      pressed = true;
    };
    const onUp = () => {
      pressed = false;
    };
    const onLeave = () => {
      visible = false;
      resetMagneticEl();
      setCursorOpacity('0');
    };

    const tick = () => {
      ringX += (mouseX - ringX) * 0.2;
      ringY += (mouseY - ringY) * 0.2;
      haloX += (mouseX - haloX) * 0.085;
      haloY += (mouseY - haloY) * 0.085;
      const targetScale = pressed ? 0.84 : 1;
      ringScale += (targetScale - ringScale) * 0.25;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX.toFixed(1)}px, ${mouseY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${ringScale.toFixed(3)})`;
      }
      if (haloRef.current) {
        haloRef.current.style.transform = `translate3d(${haloX.toFixed(1)}px, ${haloY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      resetMagneticEl();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      document.body.classList.remove('has-custom-cursor');
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      {/* Ambient glowing champagne halo */}
      <div
        ref={haloRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[120] rounded-full"
        style={{
          opacity: 0,
          width: hovered ? 190 : 136,
          height: hovered ? 190 : 136,
          background:
            'radial-gradient(circle, rgba(229,184,135,0.13) 0%, rgba(201,147,122,0.04) 45%, transparent 72%)',
          transition: 'width 0.35s ease, height 0.35s ease, opacity 0.25s ease',
          willChange: 'transform',
        }}
      />

      {/* Outer silky ring (no transform in React style so rAF never flickers!) */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[121] flex items-center justify-center rounded-full border backdrop-blur-[2px]"
        style={{
          opacity: 0,
          width: label ? 78 : hovered ? 46 : 30,
          height: label ? 78 : hovered ? 46 : 30,
          borderColor: hovered ? 'rgba(246,223,193,0.88)' : 'rgba(229,184,135,0.48)',
          backgroundColor: label
            ? 'rgba(18,13,15,0.86)'
            : hovered
              ? 'rgba(229,184,135,0.08)'
              : 'transparent',
          transition:
            'width 0.28s cubic-bezier(0.22,1,0.36,1), height 0.28s cubic-bezier(0.22,1,0.36,1), border-color 0.25s ease, background-color 0.25s ease, opacity 0.25s ease',
          willChange: 'transform',
        }}
      >
        {label && (
          <span className="text-[10px] font-semibold text-[#F6DFC1] whitespace-nowrap px-1.5">
            {label}
          </span>
        )}
      </div>

      {/* Crisp champagne core dot */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[122] rounded-full bg-[#F6DFC1]"
        style={{
          opacity: 0,
          width: label ? 0 : hovered ? 5 : 6,
          height: label ? 0 : hovered ? 5 : 6,
          boxShadow: '0 0 12px rgba(229,184,135,0.9)',
          transition: 'width 0.2s ease, height 0.2s ease, opacity 0.25s ease',
          willChange: 'transform',
        }}
      />
    </>
  );
};
