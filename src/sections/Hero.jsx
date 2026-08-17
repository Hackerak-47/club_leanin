import React from 'react';
import Button from '../components/Button';
import { useScrollReveal } from '../hooks/useScrollReveal';

const Hero = () => {
  const { ref, isRevealed } = useScrollReveal();

  return (
    <section id="home" className="pt-24 pb-12 md:pt-32 md:pb-24 overflow-hidden" ref={ref}>
      <div className={`max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 min-h-[90vh] flex flex-col md:flex-row items-center gap-12 lg:gap-16 transition-all duration-700 ${isRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        
        {/* Text Content */}
        <div className="w-full md:w-[55%] flex flex-col items-start mt-10 md:mt-0">
          <span className="text-sm font-inter font-bold tracking-[0.2em] text-pink-brand uppercase mb-6">
            EMPOWER • CONNECT • LEAD
          </span>
          <h1 className="font-poppins text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-black text-navy leading-[1.05]">
            Empowering <br />
            <span className="bg-yellow-accent/30 px-2 text-pink-brand rounded-sm inline-block mt-2 mb-2">Women</span> <br />
            to Lead.
          </h1>
          <p className="text-lg md:text-xl text-body-gray mt-6 max-w-lg leading-relaxed">
            Lean In MIT Manipal is a student-led community that creates opportunities for women to connect, learn, grow, and step into leadership.
          </p>
          <div className="flex gap-4 mt-8 flex-wrap">
            <Button variant="primary" href="#join">Join the Movement</Button>
            <Button variant="secondary" href="#what-we-do">Explore What We Do</Button>
          </div>
        </div>

        {/* Visual Content */}
        <div className="w-full md:w-[45%] relative mt-12 md:mt-0 p-8">
          {/* Decorative shapes */}
          <div className="w-24 h-24 rounded-full bg-yellow-accent border-3 border-dark absolute -top-6 -left-6 z-0 shadow-brutal-sm"></div>
          <div className="w-16 h-16 bg-coral border-3 border-dark rounded-lg absolute -bottom-4 -left-8 rotate-12 z-0 shadow-brutal-sm"></div>
          <div className="w-20 h-20 rounded-full bg-blue-accent border-3 border-dark absolute -bottom-6 -right-6 z-0 shadow-brutal-sm"></div>
          <div className="w-3 h-3 bg-dark rounded-full absolute top-10 right-4 z-0"></div>
          <div className="w-3 h-3 bg-dark rounded-full absolute bottom-20 -right-2 z-0"></div>
          <div className="w-3 h-3 bg-dark rounded-full absolute top-1/2 -left-4 z-0"></div>

          {/* Hero Image */}
          <div className="relative z-10 border-3 border-dark rounded-2xl shadow-brutal overflow-hidden bg-white aspect-[4/5]">
            <img src="/images/hero.jpg" alt="Lean In MIT Manipal" className="w-full h-full object-cover" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
