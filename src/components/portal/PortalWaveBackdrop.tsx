import React, { useEffect, useRef } from 'react';

const waveOffsets = Array.from({ length: 23 }, (_, index) => index * 14 - 154);

const wavePath = (offset: number) =>
  `M -100 ${380 + offset} C 120 ${280 + offset} 310 ${290 + offset} 500 ${410 + offset} C 660 ${510 + offset} 790 ${520 + offset} 930 ${420 + offset} C 1080 ${310 + offset} 1210 ${300 + offset} 1350 ${390 + offset} C 1435 ${445 + offset} 1510 ${445 + offset} 1600 ${390 + offset}`;

export const PortalWaveLines = React.forwardRef<SVGSVGElement, { className?: string }>(
  ({ className = '' }, ref) => (
    <svg ref={ref} className={`portal-wave-lines ${className}`} viewBox="0 0 1500 900" preserveAspectRatio="none" aria-hidden="true">
      {waveOffsets.map((offset, index) => (
        <path
          key={offset}
          d={wavePath(offset)}
          className={`portal-wave-line portal-wave-line-${index % 3}`}
          style={{ opacity: 0.3 + (index % 5) * 0.08 }}
        />
      ))}
    </svg>
  )
);
PortalWaveLines.displayName = 'PortalWaveLines';

const PortalWaveBackdrop: React.FC = () => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    let frame = 0;
    let pointerX = window.innerWidth / 2;
    let pointerY = window.innerHeight / 2;

    const paint = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollProgress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
        const x = ((pointerX / window.innerWidth) - 0.5) * 18;
        const y = ((pointerY / window.innerHeight) - 0.5) * 12 - scrollProgress * 18;
        if (svgRef.current) {
          svgRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        }
      });
    };

    const onPointerMove = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      paint();
    };
    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch) return;
      pointerX = touch.clientX;
      pointerY = touch.clientY;
      paint();
    };

    paint();
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('scroll', paint, { passive: true });
    window.addEventListener('resize', paint);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('scroll', paint);
      window.removeEventListener('resize', paint);
    };
  }, []);

  return (
    <div className="portal-wave-backdrop" aria-hidden="true">
      <PortalWaveLines className="portal-wave-background-lines" ref={svgRef} />
    </div>
  );
};

export default PortalWaveBackdrop;
