import React from 'react';

const SectionHeading = ({ title, subtitle, className = '', id, light = false }) => {
  return (
    <div className={`text-center ${className}`} id={id}>
      <h2 className={`font-poppins text-4xl md:text-5xl font-bold ${light ? 'text-white' : 'text-navy'}`}>
        {title}
      </h2>
      <div className="w-20 h-1.5 bg-pink-brand rounded-full mx-auto mt-4"></div>
      {subtitle && (
        <p className={`text-lg mt-4 max-w-2xl mx-auto ${light ? 'text-white/80' : 'text-body-gray'}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
};

export default SectionHeading;
