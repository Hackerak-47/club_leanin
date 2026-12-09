import React, { useState } from 'react';
import SectionHeading from '../components/SectionHeading';
import Card from '../components/Card';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { teamMembers } from '../data/content';
import { LinkedinIcon as Linkedin } from '../components/SocialIcons';
import { UserRound } from 'lucide-react';

const bgColors = [
  'bg-pink-brand text-white',
  'bg-coral text-white',
  'bg-yellow-accent text-dark',
  'bg-blue-accent text-dark',
  'bg-navy text-white',
];

const TeamMember = ({ member, index }) => {
  const [imgError, setImgError] = useState(false);
  const isPlaceholder = member.name.startsWith('[');
  const initials = member.name.charAt(0);
  const colorClass = bgColors[index % bgColors.length];

  return (
    <Card
      className="p-6 text-center w-full sm:w-56 transition-all duration-200 hover:-translate-y-1 hover:rotate-1 hover:shadow-brutal-hover bg-white"
      hover={false}
    >
      <div className="w-28 h-28 mx-auto rounded-full border-3 border-dark overflow-hidden mb-4 bg-light-bg flex items-center justify-center shadow-brutal-sm">
        {!imgError && member.image ? (
          <img
            src={member.image}
            alt={isPlaceholder ? `${member.role} portrait` : member.name}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className={`w-full h-full flex items-center justify-center font-bold text-2xl ${colorClass}`} aria-hidden="true">
            {isPlaceholder ? <UserRound size={34} strokeWidth={1.7} /> : initials}
          </div>
        )}
      </div>
      {!isPlaceholder && <h3 className="font-poppins text-lg font-bold text-navy">{member.name}</h3>}
      <p className="text-sm text-pink-brand font-medium mt-1">{member.role}</p>
      {member.linkedin && (
        <a
          href={member.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center mt-3 text-body-gray hover:text-pink-brand transition-colors"
          aria-label={`${member.name}'s LinkedIn`}
        >
          <Linkedin size={18} />
        </a>
      )}
    </Card>
  );
};

const Team = () => {
  const { ref, isRevealed } = useScrollReveal();

  return (
    <section id="team" className="site-wave-white-section py-24 md:py-32" ref={ref}>
      <div className={`max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 transition-all duration-700 ${isRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        <SectionHeading
          title="Meet the Team"
          subtitle="A small team working together to build a meaningful community at MIT Manipal."
        />
        <div className="mt-16 flex flex-wrap justify-center gap-8">
          {teamMembers.map((member, idx) => (
            <TeamMember key={`${member.role}-${idx}`} member={member} index={idx} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Team;
