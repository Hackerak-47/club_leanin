import React from 'react';
import Card from '../components/Card';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { BookOpen, Users, Rocket } from 'lucide-react';

const About = () => {
  const { ref, isRevealed } = useScrollReveal();

  return (
    <section id="about" className="site-wave-pink-section py-24 md:py-32" ref={ref}>
      <div className={`max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 transition-all duration-700 ${isRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        
        <div className="max-w-6xl mx-auto grid md:grid-cols-[0.9fr_1.1fr] gap-8 md:gap-14 items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border-2 border-dark bg-yellow-accent px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-dark shadow-brutal-sm">
              Learn together
            </span>
            <h2 className="font-poppins text-3xl sm:text-4xl md:text-5xl font-black text-navy leading-tight mt-6">
              A Community Built to Help You <span className="text-pink-brand">Lean In</span>
            </h2>
          </div>
          <div className="relative rounded-2xl border-3 border-dark bg-white p-7 md:p-9 shadow-brutal-sm overflow-hidden">
            <span aria-hidden="true" className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-pink-brand/10" />
            <p className="relative text-lg text-body-gray leading-relaxed">
              Lean In MIT Manipal is a student community focused on creating a supportive space where women can build confidence, develop skills, explore leadership, and connect with one another.
            </p>
            <p className="relative text-lg text-body-gray leading-relaxed mt-4">
              Through conversations, workshops, events, collaborations, and shared experiences, we aim to make growth feel more accessible and less intimidating.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 mt-16 max-w-6xl mx-auto">
          <Card className="p-8 text-center" hover={true}>
            <div className="w-16 h-16 rounded-full border-3 border-dark flex items-center justify-center mx-auto mb-5 bg-yellow-accent shadow-brutal-sm">
              <BookOpen size={32} className="text-dark" />
            </div>
            <h3 className="font-poppins text-xl font-bold text-navy mb-3">Learn</h3>
            <p className="text-body-gray">
              Equip yourself with the skills and knowledge you need to thrive personally and professionally.
            </p>
          </Card>

          <Card className="p-8 text-center" hover={true}>
            <div className="w-16 h-16 rounded-full border-3 border-dark flex items-center justify-center mx-auto mb-5 bg-blue-accent shadow-brutal-sm">
              <Users size={32} className="text-dark" />
            </div>
            <h3 className="font-poppins text-xl font-bold text-navy mb-3">Connect</h3>
            <p className="text-body-gray">
              Build a meaningful network of peers, mentors, and friends who support your journey.
            </p>
          </Card>

          <Card className="p-8 text-center" hover={true}>
            <div className="w-16 h-16 rounded-full border-3 border-dark flex items-center justify-center mx-auto mb-5 bg-coral shadow-brutal-sm">
              <Rocket size={32} className="text-dark" />
            </div>
            <h3 className="font-poppins text-xl font-bold text-navy mb-3">Lead</h3>
            <p className="text-body-gray">
              Take initiative, embrace challenges, and grow into the leader you are meant to be.
            </p>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default About;
