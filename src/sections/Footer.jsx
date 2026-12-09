import React from 'react';
import { CONTACT_EMAIL, socialLinks, navLinks } from '../data/content';
import { Mail } from 'lucide-react';
import { InstagramIcon as Instagram, LinkedinIcon as Linkedin } from '../components/SocialIcons';

const Footer = () => {
  return (
    <footer className="relative z-10 bg-dark text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Column 1 (Brand) */}
          <div>
            <h2 className="text-2xl font-poppins font-bold">
              <span className="text-pink-brand">Lean In</span> <span className="text-white/90">MIT Manipal</span>
            </h2>
            <p className="text-white/60 mt-2 text-sm font-medium">Learn. Connect. Lead.</p>
            <p className="text-white/40 text-sm mt-4 max-w-xs leading-relaxed">
              Empowering students to achieve their ambitions through community, education, and inspiration.
            </p>
          </div>

          {/* Column 2 (Navigation) */}
          <div>
            <h3 className="text-sm font-bold text-white/60 uppercase tracking-wider mb-4">Quick Links</h3>
            <ul className="space-y-2">
              {navLinks.map((link) => (
                <li key={link.label}>
                  <a 
                    href={link.href} 
                    className="text-white/70 hover:text-pink-brand text-sm block transition-colors w-fit font-medium"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3 (Connect) */}
          <div>
            <h3 className="text-sm font-bold text-white/60 uppercase tracking-wider mb-4">Connect</h3>
            <ul className="space-y-3">
              <li>
                <a href={`mailto:${CONTACT_EMAIL}`} className="text-white/70 hover:text-pink-brand text-sm inline-flex items-center gap-2 transition-colors font-medium">
                  <Mail size={16} /> {CONTACT_EMAIL}
                </a>
              </li>
              {socialLinks?.instagram && (
                <li>
                  <a href={socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="text-white/70 hover:text-pink-brand text-sm inline-flex items-center gap-2 transition-colors font-medium">
                    <Instagram size={16} /> Instagram
                  </a>
                </li>
              )}
              {socialLinks?.linkedin && (
                <li>
                  <a href={socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-white/70 hover:text-pink-brand text-sm inline-flex items-center gap-2 transition-colors font-medium">
                    <Linkedin size={16} /> LinkedIn
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10 mt-12 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-white/40 text-sm font-medium">
            &copy; {new Date().getFullYear()} Lean In MIT Manipal
          </div>
          <div className="text-white/40 text-sm font-medium text-center md:text-right">
            Manipal Institute of Technology
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
