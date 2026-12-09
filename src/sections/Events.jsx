import React from 'react';
import SectionHeading from '../components/SectionHeading';
import Card from '../components/Card';
import Carousel from '../components/Carousel';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { events } from '../data/content';
import { ArrowRight } from 'lucide-react';

const Events = () => {
  const { ref, isRevealed } = useScrollReveal();

  const renderEvent = (event) => {
    const isPast = event.status === 'past';

    return (
      <Card key={event.title} className="overflow-hidden h-full flex flex-col group" hover={true}>
        <div className="relative aspect-video overflow-hidden border-b-3 border-dark bg-dark/5">
          <img
            src={event.image || `https://ui-avatars.com/api/?name=${event.title}&background=random`}
            alt={event.title}
            className={`object-cover w-full h-full transition-transform duration-300 group-hover:scale-105 ${isPast ? 'grayscale-[30%] opacity-90' : ''}`}
          />
          <div className="absolute top-4 right-4 bg-pink-brand text-white text-xs font-bold px-3 py-1.5 rounded-lg border-2 border-dark shadow-brutal-sm">
            {event.date}
          </div>
          <div className="absolute top-4 left-4 bg-yellow-accent text-dark text-xs font-bold px-3 py-1.5 rounded-lg border-2 border-dark">
            {event.category || 'Event'}
          </div>
          {isPast && (
            <div className="absolute bottom-4 left-4 bg-dark text-white text-xs font-bold px-3 py-1.5 rounded-lg border-2 border-dark">
              Past Event
            </div>
          )}
        </div>
        <div className="p-6 flex flex-col flex-grow bg-white">
          <h3 className="font-poppins text-xl font-bold text-navy mb-2">{event.title}</h3>
          <p className="text-body-gray text-sm leading-relaxed mb-4 flex-grow">{event.description}</p>
          <a href="#join" className="text-pink-brand font-bold text-sm hover:underline inline-flex items-center gap-1 mt-auto w-max">
            Get Involved <ArrowRight size={14} />
          </a>
        </div>
      </Card>
    );
  };

  return (
    <section id="events" className="site-wave-pink-section py-24 md:py-32" ref={ref}>
      <div className={`max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 transition-all duration-700 ${isRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        <SectionHeading
          title="Our Events"
          subtitle="A few of the ways we bring the community together."
        />
        <div className="mt-16">
          <Carousel
            items={events}
            renderItem={renderEvent}
            autoAdvanceMs={3000}
          />
        </div>
      </div>
    </section>
  );
};

export default Events;
