// ============================================================
// LEAN IN MIT MANIPAL — CONTENT CONFIGURATION
// ============================================================
// Edit this file to update all club-specific content.
// No need to modify component files.
// ============================================================

// ---------- Contact & Social ----------
export const CONTACT_EMAIL = "leanin.manipal@manipal.edu";

export const socialLinks = {
  instagram: "", // e.g. "https://instagram.com/leaninmitmanipal"
  linkedin: "",  // e.g. "https://linkedin.com/company/leaninmitmanipal"
};

// ---------- What We Do Cards ----------
export const whatWeDoCards = [
  {
    title: "Workshops",
    description:
      "Interactive sessions that help members explore technical, creative, and professional skills.",
    icon: "Lightbulb",
    color: "bg-yellow-accent",
  },
  {
    title: "Mentorship",
    description:
      "Opportunities to learn from peers, seniors, alumni, and professionals.",
    icon: "Users",
    color: "bg-coral",
  },
  {
    title: "Community",
    description:
      "A space to meet people, exchange ideas, and support one another.",
    icon: "Heart",
    color: "bg-blue-accent",
  },
  {
    title: "Leadership",
    description:
      "Opportunities to take initiative, organize, collaborate, and build confidence.",
    icon: "Trophy",
    color: "bg-pink-brand",
  },
];

// ---------- Events ----------
export const events = [
  {
    title: "Cyber Survivor",
    date: "Tech Tatva 2024",
    description:
      "A high-stakes cybersecurity challenge hosted during MIT Manipal's Tech Tatva fest. Spanning two thrilling days, the game drew 170+ registrations and tested participants' skills in real-world cyber scenarios.",
    image: "/images/events/TechTatva.jpg",
    category: "Cybersecurity",
    status: "past",
  },
  {
    title: "GitHub Workshop",
    date: "2024",
    description:
      "A hands-on workshop introducing students to version control, Git fundamentals, and collaborative development using GitHub — equipping them with essential tools for modern software development.",
    image: "/images/events/Github.jpeg",
    category: "Workshop",
    status: "past",
  },
  {
    title: "Python Voice Craft",
    date: "2024",
    description:
      "An interactive workshop exploring the intersection of Python programming and voice-based applications, helping participants build creative projects using speech and automation tools.",
    image: "/images/events/Pythonvoicecraft.jpeg",
    category: "Workshop",
    status: "past",
  },
];

// ---------- Team Members ----------
// Photos: place photos in /public/images/board members/ and update image paths below.
// Leave image as "" to show the initials placeholder automatically.
export const teamMembers = [
  {
    name: "[President Name]",
    role: "President",
    image: "/images/board members/President.jpeg",
    linkedin: "",
  },
  {
    name: "[Vice President Name]",
    role: "Vice President",
    image: "/images/board members/Vicepresident.jpeg",
    linkedin: "",
  },
  {
    name: "[General Secretary Name]",
    role: "General Secretary",
    image: "/images/board members/tarunshree.jpeg",
    linkedin: "",
  },
  {
    name: "[Web Dev Head Name]",
    role: "Web Dev Head",
    image: "/images/board members/webdev.jpeg",
    linkedin: "",
  },
  {
    name: "[AIML Head Name]",
    role: "AIML Head",
    image: "/images/board members/ai_ml.jpeg",
    linkedin: "",
  },
  {
    name: "[PR & Outreach Name]",
    role: "PR & Social Media Outreach",
    image: "/images/board members/pr head.jpeg",
    linkedin: "",
  },
  {
    name: "[SMGD Head Name]",
    role: "SMGD Head",
    image: "/images/board members/smgd.jpeg",
    linkedin: "",
  },
];

// ---------- FAQ ----------
export const faqItems = [
  {
    question: "Who can join Lean In?",
    answer:
      "Any MIT Manipal student interested in learning, connecting, contributing, or being part of the community is welcome to explore the club. We're open to all backgrounds and interests.",
  },
  {
    question: "Do I need prior experience?",
    answer:
      "Not at all! Lean In is a place to learn and grow together. You can participate regardless of your existing technical or leadership experience.",
  },
  {
    question: "Do I need to be from a technical background?",
    answer:
      "No. Our community is inclusive of students from all disciplines and interests — whether you're into engineering, design, business, the humanities, or anything else.",
  },
  {
    question: "How can I get involved?",
    answer:
      "You can reach out through the contact form on this page, email us directly, or connect with us on our social media channels. We'd love to hear from you!",
  },
];

// ---------- Navigation Links ----------
export const navLinks = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "What We Do", href: "#what-we-do" },
  { label: "Events", href: "#events" },
  { label: "Team", href: "#team" },
  { label: "FAQ", href: "#faq" },
];
