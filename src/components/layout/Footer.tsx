
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Linkedin,
  Github,
  GraduationCap,
  Mail,
  ExternalLink,
  Heart
} from 'lucide-react';

const Footer = () => {
  const [email, setEmail] = useState('');

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Newsletter subscription:', email);
    setEmail('');
    // Show success message
  };

  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { path: '/', label: 'Home' },
    { path: '/about', label: 'About' },
    { path: '/research', label: 'Research' },
    { path: '/publications', label: 'Publications' },
    { path: '/collaborators', label: 'Collaborators' },
    { path: '/contact', label: 'Contact' },
  ];

  const researchAreas = [
    'Explainable AI',
    'Medical Imaging',
    'Deep Learning',
    'Trustworthy AI'
  ];

  const affiliations = [
    { name: 'University of Galway', url: 'https://www.universityofgalway.ie' },
    { name: 'CRT-AI Centre', url: 'https://www.universityofgalway.ie/crt-ai' },
    { name: 'ADAPT Centre', url: 'https://www.adaptcentre.ie' },
    { name: 'Research Ireland', url: 'https://research.ie' },
  ];

  return (
    <footer className="bg-[#350018] dark:bg-slate-950 text-slate-300 pt-12 sm:pt-16 pb-6 sm:pb-8">
      <div className="container mx-auto px-4 sm:px-6">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-12 mb-8 sm:mb-12">

          {/* Brand & Description */}
          <div>
            <div className="flex items-center mb-6">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center mr-3">
                <img
                  src="https://raw.githubusercontent.com/Salman7292/Dost_Muhmmad_portfolio/refs/heads/main/12.png"
                  alt="Dost Muhammad"
                  className="w-8 h-8 rounded-full object-cover"
                />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Dost Muhammad</h3>
                <p className="text-sm text-slate-400">AI Researcher | XAI Evaluation</p>
              </div>
            </div>
            <p className="text-slate-400 mb-6 text-sm">
              Designing AI systems whose decisions are not only accurate, but also transparent, traceable, and easy to trust.
            </p>
            <div className="flex space-x-4">
              <a
                href="https://linkedin.com/in/dost-muhammad"
                target="_blank"
                rel="noopener noreferrer"
                className="social-btn w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-slate-700 hover:bg-primary-500 text-slate-300 hover:text-white flex items-center justify-center transition-all duration-300 transform hover:-translate-y-1"
                aria-label="LinkedIn"
              >
                <Linkedin size={16} />
              </a>
              <a
                href="https://github.com/dost-muhammad"
                target="_blank"
                rel="noopener noreferrer"
                className="social-btn w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-slate-700 hover:bg-primary-500 text-slate-300 hover:text-white flex items-center justify-center transition-all duration-300 transform hover:-translate-y-1"
                aria-label="GitHub"
              >
                <Github size={16} />
              </a>
              <a
                href="https://scholar.google.com/citations?user=dost-muhammad"
                target="_blank"
                rel="noopener noreferrer"
                className="social-btn w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-slate-700 hover:bg-primary-500 text-slate-300 hover:text-white flex items-center justify-center transition-all duration-300 transform hover:-translate-y-1"
                aria-label="Google Scholar"
              >
                <GraduationCap size={16} />
              </a>
              <a
                href="mailto:dost.muhammad@universityofgalway.ie"
                className="social-btn w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-slate-700 hover:bg-primary-500 text-slate-300 hover:text-white flex items-center justify-center transition-all duration-300 transform hover:-translate-y-1"
                aria-label="Email"
              >
                <Mail size={16} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold text-white mb-4 sm:mb-6 pb-2 border-b border-slate-700">
              Quick Links
            </h4>
            <ul className="space-y-2 sm:space-y-3">
              {quickLinks.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="footer-link-hover text-slate-400 hover:text-primary-400 transition-colors flex items-center group text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Research Areas */}
          <div>
            <h4 className="text-lg font-semibold text-white mb-4 sm:mb-6 pb-2 border-b border-slate-700">
              Research Areas
            </h4>
            <ul className="space-y-2 sm:space-y-3">
              {researchAreas.map((area) => (
                <li key={area}>
                  <Link
                    to="/research"
                    className="footer-link-hover text-slate-400 hover:text-primary-400 transition-colors flex items-center group text-sm"
                  >
                    {area}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Affiliations & Links */}
          <div>
            <h4 className="text-lg font-semibold text-white mb-4 sm:mb-6 pb-2 border-b border-slate-700">
              Affiliations
            </h4>
            <ul className="space-y-2 sm:space-y-3">
              {affiliations.map((affiliation) => (
                <li key={affiliation.name}>
                  <a
                    href={affiliation.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-link-hover text-slate-400 hover:text-primary-400 transition-colors flex items-center group text-sm"
                  >
                    <ExternalLink size={12} className="mr-2 opacity-50 group-hover:opacity-100" />
                    {affiliation.name}
                  </a>
                </li>
              ))}
            </ul>


          </div>
        </div>

        {/* Divider */}
        <div className=" pt-6 sm:pt-8">


          {/* Bottom Bar */}
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="mb-2 md:mb-0">
              <p className="text-xs sm:text-sm text-slate-500">
                &copy; {currentYear} Dost Muhammad. All rights reserved.
              </p>
            </div>

            <div className="flex items-center text-xs sm:text-sm text-slate-500">
              <span className="flex items-center">
                Made with
                <Heart size={12} className="mx-1 text-red-500 animate-pulse" />
                by Dost Muhammad
              </span>
            </div>

            <div className="mt-2 md:mt-0">
              <div className="flex items-center space-x-4 sm:space-x-6">
                <a
                  href="#"
                  className="footer-link-hover text-xs text-slate-500 hover:text-slate-400 transition-colors"
                >
                  Privacy Policy
                </a>
                <span className="text-slate-600">•</span>
                <a
                  href="#"
                  className="footer-link-hover text-xs text-slate-500 hover:text-slate-400 transition-colors"
                >
                  Terms of Use
                </a>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Back to Top Button */}
      <button
        id="back-to-top"
        className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary-500 hover:bg-primary-600 text-white shadow-lg flex items-center justify-center transition-all duration-300 hover:scale-110 z-40"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
      >
        ↑
      </button>
    </footer>
  );
};

export default Footer;