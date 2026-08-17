import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import Button from '../components/Button';
import { navLinks } from '../data/content';
import { useActiveSection } from '../hooks/useScrollReveal';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  
  const sectionIds = ['home', 'about', 'what-we-do', 'events', 'team', 'join', 'faq'];
  const activeSection = useActiveSection(sectionIds);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-white/95 backdrop-blur-sm border-b-3 border-dark shadow-brutal-sm' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between">
        <a href="#home" className="flex items-center gap-1.5 z-50">
          <span className="font-poppins font-bold text-xl text-pink-brand">Lean In</span>
          <span className="font-poppins font-semibold text-sm text-navy">MIT Manipal</span>
        </a>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-6">
          <ul className="flex items-center gap-6">
            {navLinks.map((link) => (
              <li key={link.label}>
                <a 
                  href={link.href}
                  className={`font-inter font-medium text-sm transition-colors hover:text-pink-brand ${
                    activeSection === link.href.substring(1) ? 'text-pink-brand' : 'text-body-gray'
                  }`}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <Button variant="primary" href="#join" className="text-sm px-4 py-2">Join Us</Button>
        </div>

        {/* Mobile Nav Toggle */}
        <button 
          className="md:hidden z-50 p-2 text-dark focus:outline-none"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile Overlay */}
      <div 
        className={`fixed inset-0 bg-white z-40 flex flex-col items-center justify-center transition-all duration-300 md:hidden ${
          menuOpen ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <ul className="flex flex-col items-center gap-8">
          {navLinks.map((link) => (
            <li key={link.label}>
              <a 
                href={link.href}
                className="text-2xl font-poppins font-bold text-navy hover:text-pink-brand transition-colors"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <Button variant="primary" href="#join" className="px-6 py-3" onClick={() => setMenuOpen(false)}>Join Us</Button>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
