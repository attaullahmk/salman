import { useState } from 'react';
import { Mail, MapPin, Building, User, Send, Linkedin, Github, GraduationCap, BookOpen, ExternalLink } from 'lucide-react';
import { Card, CardBody } from '../components/ui/Card';
import emailjs from '@emailjs/browser';


const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  // const handleSubmit = (e: React.FormEvent) => {
  //   e.preventDefault();
  //   console.log('Form submitted:', formData);
  //   // Reset form
  //   setFormData({ name: '', email: '', subject: '', message: '' });
  //   // Show success message
  // };

  const handleSubmit = (e: React.FormEvent) => {
  e.preventDefault();

  emailjs.send(
    import.meta.env.VITE_EMAILJS_SERVICE_ID,
    import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
    {
      name: formData.name,
      email: formData.email,
      subject: formData.subject,
      message: formData.message,
    },
    import.meta.env.VITE_EMAILJS_PUBLIC_KEY
  )
  .then(() => {
    alert('Message sent successfully!');
    setFormData({ name: '', email: '', subject: '', message: '' });
  })
  .catch((error) => {
    console.error('EmailJS Error:', error);
    alert('Failed to send message. Try again.');
  });
};





  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const contactInfo = [
    {
      icon: Mail,
      title: 'Email',
      value: 'dost.muhammad@universityofgalway.ie',
      link: 'mailto:dost.muhammad@universityofgalway.ie'
    },
    {
      icon: MapPin,
      title: 'Location',
      value: 'University of Galway, Ireland',
      link: 'https://maps.google.com/?q=University+of+Galway'
    }
  ];

  const socialLinks = [
    {
      platform: 'LinkedIn',
      url: 'https://www.linkedin.com/in/dost-muhammad',
      icon: Linkedin,
      color: 'hover:bg-[#0077B5] hover:text-white',
      description: 'Professional profile'
    },
    {
      platform: 'GitHub',
      url: 'https://github.com/dost-muhammad',
      icon: Github,
      color: 'hover:bg-gray-800 hover:text-white dark:hover:bg-gray-700',
      description: 'Code repositories'
    },
    {
      platform: 'Google Scholar',
      url: 'https://scholar.google.com/citations?user=dost-muhammad',
      icon: GraduationCap,
      color: 'hover:bg-blue-500 hover:text-white',
      description: 'Research publications'
    },
    {
      platform: 'ORCID',
      url: 'https://orcid.org/0000-0001-9186-6392',
      icon: BookOpen,
      color: 'hover:bg-[#A6CE39] hover:text-white',
      description: 'Research profile'
    },
    {
      platform: 'Email',
      url: 'mailto:dost.muhammad@universityofgalway.ie',
      icon: Mail,
      color: 'hover:bg-red-500 hover:text-white',
      description: 'Direct contact'
    },
  ];



  return (
    <div className="pt-20 sm:pt-24 pb-12 sm:pb-16 bg-white dark:bg-slate-900">
      <div className="container mx-auto px-4 sm:px-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-center mb-3 sm:mb-4 text-gray-900 dark:text-slate-200">
          Get In Touch
        </h2>
        <p className="text-base sm:text-lg text-center mb-8 sm:mb-12 text-gray-600 dark:text-slate-400 max-w-2xl mx-auto">
          Let's collaborate on cutting-edge AI research
        </p>

        <div className="max-w-6xl mx-auto">
          <Card className="mb-8 sm:mb-12">
            <CardBody className="p-6 sm:p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12">
                {/* Left Column - Contact Info */}
                <div>
                  <h3 className="text-xl sm:text-2xl font-semibold mb-4 sm:mb-6 text-primary-500">
                    Contact Information
                  </h3>
                  
                  {/* Contact Info Cards */}
                  <div className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">
                    {contactInfo.map((info, index) => (
                      <a
                        key={index}
                        href={info.link}
                        target={info.title === 'Email' ? '_self' : '_blank'}
                        rel={info.title === 'Email' ? undefined : "noopener noreferrer"}
                        className="block group"
                      >
                        <div className="flex items-start p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-primary-100 dark:bg-primary-900 text-primary-500 flex items-center justify-center mr-3 sm:mr-4 flex-shrink-0 group-hover:scale-110 transition-transform">
                            <info.icon size={20} />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium text-sm sm:text-base text-gray-900 dark:text-slate-200 group-hover:text-primary-500">
                              {info.title}
                            </h4>
                            <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400">
                              {info.value}
                            </p>
                          </div>
                          {info.title !== 'Email' && (
                            <ExternalLink size={16} className="text-gray-400 group-hover:text-primary-500 ml-2" />
                          )}
                        </div>
                      </a>
                    ))}
                  </div>

                  {/* Social Links */}
                  <div className="mb-6 sm:mb-8">
                    <h4 className="font-medium text-gray-900 dark:text-slate-200 mb-3 text-sm sm:text-base">
                      Connect with me
                    </h4>
                    <div className="flex flex-wrap gap-2 sm:gap-3">
                      {socialLinks.map((link, index) => (
                        <a
                          key={index}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`social-link w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-300 flex items-center justify-center transition-all transform hover:-translate-y-1 hover:scale-110 ${link.color}`}
                          aria-label={link.platform}
                          title={link.description}
                        >
                          <link.icon size={20} />
                        </a>
                      ))}
                    </div>
                  </div>


                </div>

                {/* Right Column - Contact Form */}
                <div>
                  <h3 className="text-xl sm:text-2xl font-semibold mb-4 sm:mb-6 text-primary-500">
                    Send a Message
                  </h3>
                  <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="name" className="block text-xs sm:text-sm font-medium text-gray-900 dark:text-slate-300 mb-2">
                          Name
                        </label>
                        <input
                          type="text"
                          id="name"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          className="w-full px-4 py-3 text-sm sm:text-base border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-800 placeholder-gray-500 dark:placeholder-slate-400"
                          placeholder="Your name"
                          required
                        />
                      </div>

                      <div>
                        <label htmlFor="email" className="block text-xs sm:text-sm font-medium text-gray-900 dark:text-slate-300 mb-2">
                          Email
                        </label>
                        <input
                          type="email"
                          id="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          className="w-full px-4 py-3 text-sm sm:text-base border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-800 placeholder-gray-500 dark:placeholder-slate-400"
                          placeholder="your.email@example.com"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="subject" className="block text-xs sm:text-sm font-medium text-gray-900 dark:text-slate-300 mb-2">
                        Subject
                      </label>
                      <input
                        type="text"
                        id="subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        className="w-full px-4 py-3 text-sm sm:text-base border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-800 placeholder-gray-500 dark:placeholder-slate-400"
                        placeholder="Research collaboration inquiry"
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="message" className="block text-xs sm:text-sm font-medium text-gray-900 dark:text-slate-300 mb-2">
                        Message
                      </label>
                      <textarea
                        id="message"
                        name="message"
                        rows={4}
                        value={formData.message}
                        onChange={handleChange}
                        className="w-full px-4 py-3 text-sm sm:text-base border border-gray-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-800 placeholder-gray-500 dark:placeholder-slate-400 resize-none"
                        placeholder="Tell me about your research/project idea..."
                        required
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-primary-500 hover:bg-primary-600 text-white py-3 sm:py-4 rounded-lg font-medium transition-colors text-sm sm:text-base flex items-center justify-center group"
                    >
                      <Send size={20} className="mr-2 group-hover:translate-x-1 transition-transform" />
                      Send Message
                    </button>
                    
         
                  </form>
                </div>
              </div>
            </CardBody>
          </Card>


        </div>
      </div>
    </div>
  );
};

export default Contact;