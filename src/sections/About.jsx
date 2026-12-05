import React from 'react';
import SectionHeading from '../components/SectionHeading';
import Card from '../components/Card';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { BookOpen, Users, Rocket } from 'lucide-react';

const About = () => {
  const { ref, isRevealed } = useScrollReveal();

  return (
    <section id="about" className="bg-light-bg py-24 md:py-32" ref={ref}>
      <div className={`max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 transition-all duration-700 ${isRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        
        <SectionHeading title="A Community Built to Help You Lean In" />
        
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <p className="text-lg text-body-gray leading-relaxed">
            Lean In MIT Manipal is a student community focused on creating a supportive space where women can build confidence, develop skills, explore leadership, and connect with one another.
          </p>
          <p className="text-lg text-body-gray leading-relaxed">
            Through conversations, workshops, events, collaborations, and shared experiences, we aim to make growth feel more accessible and less intimidating.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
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
