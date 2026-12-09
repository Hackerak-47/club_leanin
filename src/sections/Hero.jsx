import React, { useState, useEffect } from 'react';
import Button from '../components/Button';
import { useScrollReveal } from '../hooks/useScrollReveal';

// ➕ Drop new photos into /public/images/ and add the path here
const heroImages = [
  '/images/Leanin.jpeg',
  '/images/Leanin1.jpeg',
  '/images/Leanin2.jpeg',
  '/images/Leainin3.jpeg',
  '/images/Leain4.jpeg',
];

const SLIDE_INTERVAL_MS = 3500;

const Hero = () => {
  const { ref, isRevealed } = useScrollReveal();
  const [current, setCurrent] = useState(0);
  const [next, setNext]       = useState(null); // index of the incoming image
  const [transitioning, setTransitioning] = useState(false);

  const handlePhotoMove = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    event.currentTarget.style.setProperty('--pointer-x', `${x * 100}%`);
    event.currentTarget.style.setProperty('--pointer-y', `${y * 100}%`);
    event.currentTarget.style.setProperty('--tilt-x', `${(0.5 - y) * 3}deg`);
    event.currentTarget.style.setProperty('--tilt-y', `${(x - 0.5) * 4}deg`);
  };

  const resetPhotoMove = (event) => {
    event.currentTarget.style.setProperty('--pointer-x', '50%');
    event.currentTarget.style.setProperty('--pointer-y', '50%');
    event.currentTarget.style.setProperty('--tilt-x', '0deg');
    event.currentTarget.style.setProperty('--tilt-y', '0deg');
  };

  const goTo = (index) => {
    if (transitioning || index === current) return;
    setNext(index);
    setTransitioning(true);
    setTimeout(() => {
      setCurrent(index);
      setNext(null);
      setTransitioning(false);
    }, 500);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      const nextIdx = (current + 1) % heroImages.length;
      goTo(nextIdx);
    }, SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [current, transitioning]);

  return (
    <section id="home" className="pt-24 pb-12 md:pt-32 md:pb-24" ref={ref}>
      {/* Use CSS grid so columns NEVER overlap */}
      <div
        className={`max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 min-h-[88vh]
          grid grid-cols-1 md:grid-cols-[44%_56%] items-center gap-6 lg:gap-10
          transition-all duration-700
          ${isRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
      >

        {/* ── Left: Text ── */}
        <div className="flex flex-col items-start">
          <span className="text-sm font-inter font-bold tracking-[0.2em] text-pink-brand uppercase mb-6">
            EMPOWER • CONNECT • LEAD
          </span>
          <h1 className="font-poppins text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-black text-navy leading-[1.05]">
            Empowering <br />
            <span className="bg-yellow-accent/30 px-2 text-pink-brand rounded-sm inline-block mt-2 mb-2">
              Women
            </span>{' '}
            <br />
            to Lead.
          </h1>
          <p className="text-lg md:text-xl text-body-gray mt-6 max-w-lg leading-relaxed">
            Lean In MIT Manipal is a student-led community that creates
            opportunities for women to connect, learn, grow, and step into
            leadership.
          </p>
          <div className="flex gap-4 mt-8 flex-wrap">
            <Button variant="primary" href="#join">Join the Movement</Button>
            <Button variant="secondary" href="#what-we-do">Explore What We Do</Button>
          </div>
        </div>

        {/* ── Right: Slideshow ── */}
        <div className="relative flex items-center justify-end w-full px-4 py-5 sm:px-5 sm:py-6 md:px-6 md:py-7">

          {/* Small palette accents sit in the frame's clear margins so they stay visible. */}
          <div className="hero-buoy w-16 h-16 md:w-20 md:h-20 rounded-full bg-yellow-accent border-3 border-dark absolute top-0 left-[8%] z-0 shadow-brutal-sm pointer-events-none" />
          <div className="hero-buoy hero-buoy-late w-12 h-12 md:w-14 md:h-14 bg-coral border-3 border-dark rounded-lg absolute bottom-0 left-0 rotate-12 z-20 shadow-brutal-sm pointer-events-none" />
          <div className="hero-buoy hero-buoy-slower w-14 h-14 md:w-16 md:h-16 rounded-full bg-blue-accent border-3 border-dark absolute bottom-0 right-0 z-0 shadow-brutal-sm pointer-events-none" />
          <div className="w-3 h-3 bg-dark rounded-full absolute top-8 right-8 z-0 pointer-events-none" />
          <div className="w-3 h-3 bg-dark rounded-full absolute bottom-16 right-2 z-20 pointer-events-none" />

          {/* Image frame — 16:9 wide, fills the right column */}
          <div
            className="hero-image-frame relative z-10 w-full border-3 border-dark rounded-2xl shadow-brutal overflow-hidden bg-dark"
            onMouseMove={handlePhotoMove}
            onMouseLeave={resetPhotoMove}
            style={{ aspectRatio: '16 / 9' }}
          >
            {/* Current photo (always visible) */}
            <img
              src={heroImages[current]}
              alt="Lean In MIT Manipal"
              className="hero-photo-drift absolute inset-0 w-full h-full object-cover"
            />

            {/* Next photo fades in on top */}
            {next !== null && (
              <img
                src={heroImages[next]}
                alt="Lean In MIT Manipal"
                className="hero-photo-drift absolute inset-0 w-full h-full object-cover"
                style={{
                  animation: 'fadeIn 0.5s ease-in-out forwards',
                }}
              />
            )}

            {/* Dot indicators */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2 z-20">
              {heroImages.map((_, i) => (
                <button
                  key={i}
                  onClick={() => goTo(i)}
                  className={`w-2 h-2 rounded-full border border-white transition-all duration-300
                    ${i === current ? 'bg-white scale-125' : 'bg-white/40 hover:bg-white/70'}`}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Fade-in keyframe for crossfade */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
      `}</style>
    </section>
  );
};

export default Hero;
