import React from 'react';
import Navbar from '../sections/Navbar';
import Hero from '../sections/Hero';
import About from '../sections/About';
import WhatWeDo from '../sections/WhatWeDo';
import Events from '../sections/Events';
import Team from '../sections/Team';
import Join from '../sections/Join';
import FAQ from '../sections/FAQ';
import Footer from '../sections/Footer';

export const PublicHome: React.FC = () => {
  return (
    <div className="font-inter">
      <Navbar />
      <main>
        <Hero />
        <About />
        <WhatWeDo />
        <Events />
        <Team />
        <Join />
        <FAQ />
      </main>
      <Footer />
    </div>
  );
};
