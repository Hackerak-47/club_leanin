import React from 'react';
import SectionHeading from '../components/SectionHeading';
import Carousel from '../components/Carousel';
import Card from '../components/Card';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { whatWeDoCards } from '../data/content';
import { Lightbulb, Users, Heart, Trophy } from 'lucide-react';

const iconMap = { Lightbulb, Users, Heart, Trophy };

const WhatWeDo = () => {
  const { ref, isRevealed } = useScrollReveal();

  const renderItem = (item) => {
    const IconComponent = iconMap[item.icon];
    
    return (
      <Card className="p-8 h-full flex flex-col" hover={true}>
        <div 
          className={`w-14 h-14 rounded-full border-3 border-dark flex items-center justify-center mb-5 shadow-brutal-sm ${item.color || 'bg-yellow-accent'}`}
        >
          {IconComponent && <IconComponent size={24} className="text-dark" />}
        </div>
        <h3 className="font-poppins text-xl font-bold text-navy mb-3">{item.title}</h3>
        <p className="text-body-gray leading-relaxed flex-grow">{item.description}</p>
      </Card>
    );
  };

  return (
    <section id="what-we-do" className="site-wave-white-section py-24 md:py-32" ref={ref}>
      <div className={`max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 transition-all duration-700 ${isRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        
        <SectionHeading 
          title="What We Do" 
          subtitle="We create small but meaningful opportunities to learn, connect, and grow together."
        />
        
        <div className="mt-12">
          <Carousel 
            items={whatWeDoCards} 
            renderItem={renderItem} 
            autoAdvanceMs={1500} 
            className="w-full"
          />
        </div>
        
      </div>
    </section>
  );
};

export default WhatWeDo;
