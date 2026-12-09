import React from 'react';
import SectionHeading from '../components/SectionHeading';
import Card from '../components/Card';
import Button from '../components/Button';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { CONTACT_EMAIL, socialLinks } from '../data/content';
import { Send, Mail } from 'lucide-react';
import { InstagramIcon as Instagram, LinkedinIcon as Linkedin } from '../components/SocialIcons';

const Join = () => {
  const { ref, isRevealed } = useScrollReveal();

  const handleSubmit = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get('name') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const message = String(formData.get('message') || '').trim();
    const subject = `Lean In website enquiry from ${name}`;
    const body = `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <section id="join" className="site-wave-pink-section py-24 md:py-32 text-navy" ref={ref}>
      <div className={`max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 transition-all duration-700 ${isRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        <SectionHeading
          title="Want to Be Part of Lean In?"
        />
        <p className="text-lg text-body-gray max-w-2xl mx-auto text-center mb-12 mt-4">
          Whether you want to learn something new, meet people, contribute to the community, or simply see what Lean In is about, we'd love to hear from you.
        </p>

        <div className="grid md:grid-cols-2 gap-12 max-w-4xl mx-auto mt-12">
          <div>
            <Card className="p-8 bg-white" hover={false}>
              <form onSubmit={handleSubmit}>
                <div className="mb-5">
                  <label htmlFor="name" className="text-sm font-bold text-navy mb-2 block">Name</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    className="w-full px-4 py-3 border-3 border-dark rounded-xl font-inter text-dark placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-brand focus:border-pink-brand transition-colors bg-white"
                    placeholder="Jane Doe"
                  />
                </div>
                <div className="mb-5">
                  <label htmlFor="email" className="text-sm font-bold text-navy mb-2 block">Email</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    className="w-full px-4 py-3 border-3 border-dark rounded-xl font-inter text-dark placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-brand focus:border-pink-brand transition-colors bg-white"
                    placeholder="jane@example.com"
                  />
                </div>
                <div className="mb-5">
                  <label htmlFor="message" className="text-sm font-bold text-navy mb-2 block">Message</label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows="4"
                    className="w-full px-4 py-3 border-3 border-dark rounded-xl font-inter text-dark placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-brand focus:border-pink-brand transition-colors bg-white resize-none"
                    placeholder="Hi, I'd like to join..."
                  ></textarea>
                </div>
                <Button variant="primary" type="submit" className="w-full flex justify-center items-center gap-2">
                  <Send size={18} /> Send Message
                </Button>
                <p className="mt-3 text-xs leading-5 text-body-gray" role="note">
                  Your email app will open with the message ready. Press Send there to contact us.
                </p>
              </form>
            </Card>
          </div>

          <div className="flex flex-col justify-center">
            <h3 className="font-poppins text-xl font-bold text-navy mb-6">Or reach out directly</h3>

            <div className="flex items-center gap-4 bg-white rounded-xl p-4 border-2 border-pink-brand/20 mb-4 transition-colors hover:border-pink-brand/50">
              <div className="text-pink-brand bg-white p-2 rounded-lg border-2 border-dark shadow-brutal-sm">
                <Mail size={24} />
              </div>
              <div>
                <div className="text-sm text-body-gray">Email us</div>
                <a href={`mailto:${CONTACT_EMAIL}`} className="text-pink-brand font-bold hover:underline transition-colors">
                  {CONTACT_EMAIL}
                </a>
              </div>
            </div>

            {socialLinks?.instagram && (
              <div className="flex items-center gap-4 bg-white rounded-xl p-4 border-2 border-pink-brand/20 mb-4 transition-colors hover:border-pink-brand/50">
                <div className="text-pink-brand bg-white p-2 rounded-lg border-2 border-dark shadow-brutal-sm">
                  <Instagram size={24} />
                </div>
                <div>
                  <div className="text-sm text-body-gray">Follow us</div>
                  <a href={socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="text-navy font-bold hover:text-pink-brand transition-colors">
                    Instagram
                  </a>
                </div>
              </div>
            )}

            {socialLinks?.linkedin && (
              <div className="flex items-center gap-4 bg-white rounded-xl p-4 border-2 border-pink-brand/20 mb-4 transition-colors hover:border-pink-brand/50">
                <div className="text-pink-brand bg-white p-2 rounded-lg border-2 border-dark shadow-brutal-sm">
                  <Linkedin size={24} />
                </div>
                <div>
                  <div className="text-sm text-body-gray">Connect with us</div>
                  <a href={socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-navy font-bold hover:text-pink-brand transition-colors">
                    LinkedIn
                  </a>
                </div>
              </div>
            )}

            <p className="text-sm text-body-gray mt-6 font-medium">
              We typically respond within a couple of days.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Join;
