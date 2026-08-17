import React, { useState } from 'react';
import SectionHeading from '../components/SectionHeading';
import FAQItem from '../components/FAQItem';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { faqItems } from '../data/content';

const FAQ = () => {
  const revealRef = useScrollReveal();
  const [openIndex, setOpenIndex] = useState(null);

  const handleToggle = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="bg-light-bg py-24 md:py-32" ref={revealRef}>
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        <SectionHeading 
          title="Frequently Asked Questions" 
        />
        <div className="max-w-2xl mx-auto mt-12 space-y-4">
          {faqItems.map((item, index) => (
            <FAQItem 
              key={index}
              question={item.question}
              answer={item.answer}
              isOpen={openIndex === index}
              onToggle={() => handleToggle(index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FAQ;
