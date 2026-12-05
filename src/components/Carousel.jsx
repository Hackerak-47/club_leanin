import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const Carousel = ({ items, renderItem, autoAdvanceMs = 1500, className = '' }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [slidesPerView, setSlidesPerView] = useState(1);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  
  const timerRef = useRef(null);

  // Responsive slidesPerView
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setSlidesPerView(3);
      } else if (window.innerWidth >= 768) {
        setSlidesPerView(2);
      } else {
        setSlidesPerView(1);
      }
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const totalItems = items ? items.length : 0;
  
  // Set initial index to totalItems to be in the middle clone block
  useEffect(() => {
    if (totalItems > 0) {
      setCurrentIndex(totalItems);
    }
  }, [totalItems]);

  const getClonedItems = () => {
    if (totalItems === 0) return [];
    return [...items, ...items, ...items];
  };
  
  const displayItems = getClonedItems();
  
  // Guard against divide by zero when items aren't loaded yet
  const actualIndex = totalItems > 0 ? currentIndex % totalItems : 0;
  const slideWidth = 100 / (slidesPerView || 1);

  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (autoAdvanceMs > 0 && !isPaused && !prefersReducedMotion && totalItems > 0) {
      timerRef.current = setInterval(() => {
        handleNext();
      }, autoAdvanceMs);
    }
  }, [autoAdvanceMs, isPaused, totalItems]);

  useEffect(() => {
    startTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [startTimer]);

  const handleNext = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentIndex(prev => prev + 1);
  };

  const handlePrev = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentIndex(prev => prev - 1);
  };

  const handleTransitionEnd = () => {
    setIsTransitioning(false);
    
    if (currentIndex >= totalItems * 2) {
      setCurrentIndex(currentIndex - totalItems);
    } 
    else if (currentIndex < totalItems) {
      setCurrentIndex(currentIndex + totalItems);
    }
  };

  const handlePointerDown = (e) => {
    setDragStartX(e.clientX || (e.touches && e.touches[0].clientX) || 0);
    setIsDragging(true);
    setIsPaused(true);
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    const currentX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
    const diff = currentX - dragStartX;
    setDragOffset(diff);
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    setIsPaused(false);
    
    if (dragOffset > 50) {
      handlePrev();
    } else if (dragOffset < -50) {
      handleNext();
    }
    
    setDragOffset(0);
  };

  if (!items || items.length === 0) return null;

  return (
    <div 
      className={`relative ${className}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      style={{ userSelect: isDragging ? 'none' : 'auto' }}
    >
      <div 
        className="overflow-hidden" 
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        <div 
          className="flex flex-row"
          style={{ 
            transform: `translateX(calc(-${currentIndex * slideWidth}% + ${dragOffset}px))`,
            transition: isTransitioning && !isDragging ? 'transform 0.5s ease-in-out' : 'none',
            gap: '24px' // gap-6
          }}
          onTransitionEnd={handleTransitionEnd}
        >
          {displayItems.map((item, idx) => (
            <div 
              key={`${idx}`} 
              className="flex-shrink-0 min-w-0"
              style={{ width: `calc((100% - ${(slidesPerView - 1) * 24}px) / ${slidesPerView})` }}
            >
              {renderItem(item, idx)}
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-center mt-8 gap-4">
        <button 
          onClick={handlePrev}
          className="w-10 h-10 rounded-full border-3 border-dark bg-white shadow-brutal-sm flex items-center justify-center hover:bg-pink-brand hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-brand"
          aria-label="Previous slide"
        >
          <ChevronLeft size={24} />
        </button>
        
        <div className="flex gap-2 mx-4">
          {items.map((_, idx) => (
            <button
              key={idx}
              onClick={() => {
                if (!isTransitioning) {
                  setIsTransitioning(true);
                  setCurrentIndex(totalItems + idx);
                }
              }}
              className={`w-3 h-3 rounded-full border-2 border-dark transition-colors ${
                actualIndex === idx ? 'bg-pink-brand' : 'bg-white'
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>

        <button 
          onClick={handleNext}
          className="w-10 h-10 rounded-full border-3 border-dark bg-white shadow-brutal-sm flex items-center justify-center hover:bg-pink-brand hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-brand"
          aria-label="Next slide"
        >
          <ChevronRight size={24} />
        </button>
      </div>
    </div>
  );
};

export default Carousel;
