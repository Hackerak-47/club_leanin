import React, { useEffect, useState } from 'react';

const ScrollWaveScene = () => {
  const [waveLift, setWaveLift] = useState(0);

  useEffect(() => {
    let frame = 0;
    const updateWave = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const pageHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = pageHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / pageHeight)) : 0;
        setWaveLift(Math.pow(progress, 1.18) * 900 * 0.62);
      });
    };

    updateWave();
    window.addEventListener('scroll', updateWave, { passive: true });
    window.addEventListener('resize', updateWave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', updateWave);
      window.removeEventListener('resize', updateWave);
    };
  }, []);

  return (
    <div className="scroll-wave-scene" aria-hidden="true">
      <svg
        className="scroll-wave-canvas"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        focusable="false"
      >
        <defs>
          <linearGradient id="leanin-wave-soft" x1="0" y1="0" x2="0.85" y2="1">
            <stop offset="0%" stopColor="#FFF0F2" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#FFB5C6" stopOpacity="0.42" />
          </linearGradient>
          <linearGradient id="leanin-wave-coral" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FF6B9D" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#E61E4D" stopOpacity="0.14" />
          </linearGradient>
          <linearGradient id="leanin-wave-cream" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFD166" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#FFF0F2" stopOpacity="0.08" />
          </linearGradient>
        </defs>
        <rect
          x="0"
          y={900 - waveLift}
          width="1440"
          height={waveLift}
          fill="#FFB5C6"
          fillOpacity="0.42"
        />
        <g transform={`translate(0 ${-waveLift})`}>
          <g className="scroll-wave-layer scroll-wave-layer-back">
            <path d="M0 570 C155 500 290 520 430 590 C590 670 700 640 840 550 C1000 445 1110 480 1235 555 C1320 605 1385 580 1440 535 L1440 900 L0 900 Z" fill="url(#leanin-wave-soft)" />
          </g>
          <g className="scroll-wave-layer scroll-wave-layer-mid">
            <path d="M0 690 C145 630 275 650 415 705 C570 765 720 720 850 650 C1005 565 1135 565 1260 640 C1340 690 1395 680 1440 640 L1440 900 L0 900 Z" fill="url(#leanin-wave-coral)" />
          </g>
          <g className="scroll-wave-layer scroll-wave-layer-front">
            <path d="M0 790 C175 730 320 755 455 800 C610 850 760 815 900 765 C1040 715 1190 705 1310 760 C1370 790 1415 785 1440 765 L1440 900 L0 900 Z" fill="url(#leanin-wave-cream)" />
          </g>
        </g>
      </svg>
    </div>
  );
};

export default ScrollWaveScene;
