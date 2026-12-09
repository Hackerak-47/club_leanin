import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, LogIn, LayoutDashboard } from 'lucide-react';
import Button from '../components/Button';
import { navLinks } from '../data/content';
import { useActiveSection } from '../hooks/useScrollReveal';
import { useAuth } from '../context/AuthContext';

const SECTION_IDS = ['home', 'about', 'what-we-do', 'events', 'team', 'join', 'faq'];

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const { user } = useAuth();

  const activeSection = useActiveSection(SECTION_IDS);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
      const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(scrollableHeight > 0 ? Math.min(100, (window.scrollY / scrollableHeight) * 100) : 0);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('resize', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  const portalTarget = user?.role === 'ADMIN' ? '/admin' : '/portal';

  return (
    <nav className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-white/95 backdrop-blur-sm border-b-3 border-dark shadow-brutal-sm' : 'bg-transparent'}`}>
      <div
        className="scroll-water-vessel"
        role="progressbar"
        aria-label="Water rises as you scroll through the page"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(scrollProgress)}
        title={`${Math.round(scrollProgress)}% through the page`}
      >
        <span className="scroll-water-level" style={{ height: `${scrollProgress}%` }} />
      </div>
      <div className="scroll-water-mobile-track" aria-hidden="true">
        <span className="scroll-water-mobile-level" style={{ width: `${scrollProgress}%` }} />
      </div>
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 h-16 md:h-20 flex items-center justify-between">
        <a href="#home" className="flex items-center gap-1.5 z-50">
          <img
            src="/images/logo.jpg"
            alt=""
            aria-hidden="true"
            className="w-9 h-9 md:w-10 md:h-10 object-cover rounded-md border-2 border-dark shadow-brutal-sm mr-1"
          />
          <span className="font-poppins font-bold text-xl text-pink-brand">Lean In</span>
          <span className="font-poppins font-semibold text-sm text-navy">MIT Manipal</span>
        </a>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-5">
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
          <Link
            to={user ? portalTarget : '/login'}
            className="inline-flex items-center gap-1.5 border-3 border-dark shadow-brutal-sm rounded-xl px-4 py-2 font-inter font-bold text-sm bg-yellow-accent text-dark hover:-translate-y-0.5 hover:shadow-brutal transition-all duration-150"
          >
            {user ? <LayoutDashboard size={16} /> : <LogIn size={16} />}
            {user ? 'Portal' : 'Login'}
          </Link>
          <Button variant="primary" href="#join" className="text-sm px-4 py-2">Join Us</Button>
        </div>

        {/* Mobile Nav Toggle */}
        <button
          className="md:hidden z-50 p-2 text-dark focus:outline-none"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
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
        <ul className="flex flex-col items-center gap-6">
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
          <li className="flex items-center gap-4 pt-2">
            <Link
              to={user ? portalTarget : '/login'}
              onClick={() => setMenuOpen(false)}
              className="inline-flex items-center gap-2 border-3 border-dark shadow-brutal-sm rounded-xl px-6 py-3 font-inter font-bold bg-yellow-accent text-dark"
            >
              {user ? <LayoutDashboard size={18} /> : <LogIn size={18} />}
              {user ? 'Portal' : 'Login'}
            </Link>
            <Button variant="primary" href="#join" className="px-6 py-3" onClick={() => setMenuOpen(false)}>Join Us</Button>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
