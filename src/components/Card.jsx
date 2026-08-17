import React from 'react';

const Card = ({ children, className = '', hover = true }) => {
  const hoverClasses = hover ? "transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-brutal-hover" : "";
  
  return (
    <div className={`bg-white border-3 border-dark rounded-2xl shadow-brutal overflow-hidden ${hoverClasses} ${className}`}>
      {children}
    </div>
  );
};

export default Card;
