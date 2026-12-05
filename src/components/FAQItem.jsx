import React from 'react';
import { ChevronDown } from 'lucide-react';

const FAQItem = ({ question, answer, isOpen, onToggle, index }) => {
  const contentId = `faq-content-${index}`;
  const buttonId = `faq-button-${index}`;
  
  return (
    <div className={`border-3 border-dark rounded-xl overflow-hidden transition-colors duration-200 ${isOpen ? 'bg-light-bg' : 'bg-white'}`}>
      <button
        id={buttonId}
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={onToggle}
        className="w-full px-6 py-5 flex justify-between items-center text-left font-poppins font-bold text-lg text-navy hover:bg-light-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-brand focus-visible:ring-inset"
      >
        <span>{question}</span>
        <ChevronDown 
          size={24} 
          className={`flex-shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} 
        />
      </button>
      
      <div 
        id={contentId}
        role="region"
        aria-labelledby={buttonId}
        className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
      >
        <div className="overflow-hidden">
          <div className="px-6 pb-5 text-body-gray leading-relaxed">
            {answer}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FAQItem;
