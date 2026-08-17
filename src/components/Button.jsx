import React from 'react';

const Button = ({ children, variant = 'primary', href, onClick, className = '', type = 'button' }) => {
  const baseClasses = "inline-flex items-center justify-center border-3 border-dark shadow-brutal-sm rounded-xl px-7 py-3.5 font-inter font-bold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-brand focus-visible:ring-offset-2 hover:-translate-y-0.5 hover:shadow-brutal active:translate-x-0.5 active:translate-y-0.5 active:shadow-brutal-active";
  
  const variantClasses = variant === 'primary' 
    ? "bg-pink-brand text-white" 
    : "bg-white text-dark hover:bg-light-bg";

  const combinedClasses = `${baseClasses} ${variantClasses} ${className}`;

  if (href) {
    const handleSmoothScroll = (e) => {
      if (href.startsWith('#')) {
        e.preventDefault();
        const element = document.getElementById(href.slice(1));
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }
      if (onClick) onClick(e);
    };

    return (
      <a href={href} className={combinedClasses} onClick={handleSmoothScroll}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={combinedClasses} onClick={onClick}>
      {children}
    </button>
  );
};

export default Button;
