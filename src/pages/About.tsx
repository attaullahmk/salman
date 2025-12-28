// components/About.tsx
import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Briefcase,
  Brain,
  Code,
  Target,
  Linkedin,
  Github,
  BookOpen,
  Award,
  Mail,
  ExternalLink,
  // Loader,
  Users,
  Settings,
  GitBranch
} from 'lucide-react';
import { Card, CardBody } from '../components/ui/Card';
import {
  collection,
  getDocs,
  query,
  // orderBy,
  where,
  // Timestamp
} from 'firebase/firestore';
import { db } from '../firebase';

interface Education {
  id: string;
  degree: string;
  institution: string;
  period: string;
  description: string[];
  status: 'active' | 'completed' | 'current';
  startDate?: string;
  endDate?: string;
}

interface Experience {
  id: string;
  role: string;
  organization: string;
  period: string;
  description: string[];
  type: 'work' | 'research' | 'volunteer';
  startDate?: string;
  endDate?: string;
}

interface Certification {
  id: string;
  title: string;
  issuer: string;
  logo: string;
  date: string;
  url: string;
  status: 'active' | 'archived';
}

interface SkillCategory {
  id: string;
  category: string;
  icon: string;
  items: string[];
  status: 'active' | 'archived';
}

interface SocialLink {
  id: string;
  platform: string;
  url: string;
  icon: string;
  color: string;
  status: 'active' | 'archived';
}

interface ProfileInfo {
  id: string;
  name: string;
  title: string;
  description: string[];
  imageUrl: string;
  quickInfo: {
    education: string;
    currentRole: string;
  };
  status: 'active' | 'draft';
}

const About = () => {
  const [education, setEducation] = useState<Education[]>([]);
  const [experience, setExperience] = useState<Experience[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [skills, setSkills] = useState<SkillCategory[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [profileInfo, setProfileInfo] = useState<ProfileInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch all data from Firebase
  useEffect(() => {
    fetchAboutData();
  }, []);

  const fetchAboutData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch profile info - get the first active profile
      const profileCollection = collection(db, 'profile_info');
      const profileQuery = query(
        profileCollection,
        where('status', '==', 'active')
      );
      const profileSnapshot = await getDocs(profileQuery);
      
      if (!profileSnapshot.empty) {
        const doc = profileSnapshot.docs[0];
        const data = doc.data();
        
        // Ensure arrays are properly formatted
        const descriptionArray = Array.isArray(data.description) 
          ? data.description 
          : typeof data.description === 'string' 
            ? [data.description] 
            : [];
            
        setProfileInfo({
          id: doc.id,
          name: data.name || '',
          title: data.title || '',
          description: descriptionArray,
          imageUrl: data.imageUrl || '',
          quickInfo: {
            education: data.quickInfo?.education || '',
            currentRole: data.quickInfo?.currentRole || ''
          },
          status: data.status || 'active'
        });
      } else {
        console.log('No active profile found in database');
      }

      // Fetch education - only active status
      const educationCollection = collection(db, 'education');
      const educationQuery = query(
        educationCollection,
        // where('status', '==', 'active')
      );
      const educationSnapshot = await getDocs(educationQuery);
      const educationList: Education[] = [];
      
      educationSnapshot.forEach((doc) => {
        const data = doc.data();
        const descriptionArray = Array.isArray(data.description) 
          ? data.description 
          : typeof data.description === 'string' 
            ? [data.description] 
            : [];
            
        educationList.push({
          id: doc.id,
          degree: data.degree || '',
          institution: data.institution || '',
          period: data.period || '',
          description: descriptionArray,
          status: data.status || 'active',
          startDate: data.startDate || '',
          endDate: data.endDate || ''
        });
      });
      
      // Sort education by startDate descending locally
      educationList.sort((a, b) => {
        if (!a.startDate || !b.startDate) return 0;
        return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
      });
      
      setEducation(educationList);

      // Fetch experience - only active status
      const experienceCollection = collection(db, 'experience');
      const experienceQuery = query(
        experienceCollection,
        // where('status', '==', 'active')
      );
      const experienceSnapshot = await getDocs(experienceQuery);
      const experienceList: Experience[] = [];
      
      experienceSnapshot.forEach((doc) => {
        const data = doc.data();
        const descriptionArray = Array.isArray(data.description) 
          ? data.description 
          : typeof data.description === 'string' 
            ? [data.description] 
            : [];
            
        experienceList.push({
          id: doc.id,
          role: data.role || '',
          organization: data.organization || '',
          period: data.period || '',
          description: descriptionArray,
          type: data.type || 'work',
          startDate: data.startDate || '',
          endDate: data.endDate || ''
        });
      });
      
      // Sort experience by startDate descending locally
      experienceList.sort((a, b) => {
        if (!a.startDate || !b.startDate) return 0;
        return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
      });
      
      setExperience(experienceList);

      // Fetch certifications - only active status
      const certificationsCollection = collection(db, 'certifications');
      const certificationsQuery = query(
        certificationsCollection,
        where('status', '==', 'active')
      );
      const certificationsSnapshot = await getDocs(certificationsQuery);
      const certificationsList: Certification[] = [];
      
      certificationsSnapshot.forEach((doc) => {
        const data = doc.data();
        certificationsList.push({
          id: doc.id,
          title: data.title || '',
          issuer: data.issuer || '',
          logo: data.logo || '',
          date: data.date || '',
          url: data.url || '',
          status: data.status || 'active'
        });
      });
      
      // Sort certifications by date descending locally
      certificationsList.sort((a, b) => {
        if (!a.date || !b.date) return 0;
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      });
      
      setCertifications(certificationsList);

      // Fetch skills - only active status
      const skillsCollection = collection(db, 'skill_categories');
      const skillsQuery = query(
        skillsCollection,
        where('status', '==', 'active')
      );
      const skillsSnapshot = await getDocs(skillsQuery);
      const skillsList: SkillCategory[] = [];
      
      skillsSnapshot.forEach((doc) => {
        const data = doc.data();
        const itemsArray = Array.isArray(data.items) 
          ? data.items 
          : typeof data.items === 'string' 
            ? data.items.split('\n').filter((item: string) => item.trim()) 
            : [];
            
        skillsList.push({
          id: doc.id,
          category: data.category || '',
          icon: data.icon || 'Brain',
          items: itemsArray,
          status: data.status || 'active'
        });
      });
      
      // Sort skills by category alphabetically
      skillsList.sort((a, b) => a.category.localeCompare(b.category));
      
      setSkills(skillsList);

      // Fetch social links - only active status
      const socialCollection = collection(db, 'social_links');
      const socialQuery = query(
        socialCollection,
        where('status', '==', 'active')
      );
      const socialSnapshot = await getDocs(socialQuery);
      const socialList: SocialLink[] = [];
      
      socialSnapshot.forEach((doc) => {
        const data = doc.data();
        socialList.push({
          id: doc.id,
          platform: data.platform || '',
          url: data.url || '',
          icon: data.icon || 'Linkedin',
          color: data.color || 'text-[#0077B5]',
          status: data.status || 'active'
        });
      });
      
      setSocialLinks(socialList);

    } catch (error) {
      console.error('Error fetching about data:', error);
      setError('Failed to load data from database. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  // Icon mapping function
  const getIconComponent = (iconName: string) => {
    const iconMap: { [key: string]: any } = {
      'GraduationCap': GraduationCap,
      'Briefcase': Briefcase,
      'Brain': Brain,
      'Code': Code,
      'Target': Target,
      'Linkedin': Linkedin,
      'Github': Github,
      'BookOpen': BookOpen,
      'Award': Award,
      'Mail': Mail,
      'ExternalLink': ExternalLink,
      'Users': Users,
      'Settings': Settings,
      'GitBranch': GitBranch
    };
    return iconMap[iconName] || Brain;
  };

  const getSocialIconComponent = (iconName: string) => {
    const iconMap: { [key: string]: any } = {
      'Linkedin': Linkedin,
      'Github': Github,
      'BookOpen': BookOpen,
      'Mail': Mail
    };
    return iconMap[iconName] || Linkedin;
  };

  if (loading) {
    return (
      <div className="pt-20 sm:pt-24 pb-12 sm:pb-16 bg-white dark:bg-slate-900">
        <div className="container mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8 sm:mb-12 text-gray-900 dark:text-slate-200 border-b border-gray-200 dark:border-slate-700 pb-2">
            About Me
          </h2>
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 sm:pt-24 pb-12 sm:pb-16 bg-white dark:bg-slate-900">
      <div className="container mx-auto px-4 sm:px-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8 sm:mb-12 text-gray-900 dark:text-slate-200 border-b border-gray-200 dark:border-slate-700 pb-2">
          About Me
        </h2>

        {/* Profile Section */}
        {profileInfo ? (
          <div className="flex flex-col md:flex-row items-center gap-8 sm:gap-12 max-w-6xl mx-auto mb-12">
            <div className="w-full md:w-1/3 flex flex-col items-center">
              <div className="relative mb-6">
                <div className="w-48 h-48 sm:w-56 sm:h-56 md:w-64 md:h-64 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-xl">
                  <img
                    src={profileInfo.imageUrl}
                    alt={profileInfo.name}
                    className="w-44 h-44 sm:w-52 sm:h-52 md:w-60 md:h-60 rounded-full object-cover"
                    width={240}
                    height={240}
                  />
                </div>
              </div>

              {/* Social Media Buttons */}
              <div className="mt-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-200 mb-4 text-center">
                  Connect With Me
                </h3>
                <div className="flex justify-center space-x-4">
                  {socialLinks.length > 0 ? (
                    socialLinks.map((link) => {
                      const Icon = getSocialIconComponent(link.icon);
                      return (
                        <a
                          key={link.id}
                          href={link.url}
                          target={link.platform === 'Email' ? '_self' : '_blank'}
                          rel={link.platform === 'Email' ? undefined : "noopener noreferrer"}
                          className={`social-btn w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center transition-all duration-300 transform hover:-translate-y-1 hover:scale-110 ${link.color} bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700`}
                          aria-label={link.platform}
                          title={link.platform}
                        >
                          <Icon size={24} />
                        </a>
                      );
                    })
                  ) : (
                    <p className="text-gray-600 dark:text-slate-400 text-sm">No social links available</p>
                  )}
                </div>
              </div>
            </div>

            <div className="w-full md:w-2/3">
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-slate-200 mb-2">
                {profileInfo.name}
              </h1>
              <h2 className="text-xl sm:text-2xl text-primary-500 dark:text-primary-400 mb-6">
                {profileInfo.title}
              </h2>

              {profileInfo.description && profileInfo.description.length > 0 ? (
                profileInfo.description.map((paragraph, index) => (
                  <p
                    key={index}
                    className="text-base sm:text-lg text-gray-700 dark:text-slate-300 mb-4 sm:mb-6 text-justify"
                  >
                    {paragraph}
                  </p>
                ))
              ) : (
                <p className="text-base sm:text-lg text-gray-700 dark:text-slate-300 mb-4 sm:mb-6 text-justify">
                  No description available.
                </p>
              )}

              {/* Quick Info Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
                <div className="bg-primary-50 dark:bg-slate-800 rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <GraduationCap className="text-primary-500 dark:text-primary-400 mr-3" size={20} />
                    <h4 className="font-semibold text-gray-900 dark:text-slate-200">Education</h4>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-slate-400">
                    {profileInfo.quickInfo.education || 'Education information not available'}
                  </p>
                </div>

                <div className="bg-primary-50 dark:bg-slate-800 rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <Briefcase className="text-primary-500 dark:text-primary-400 mr-3" size={20} />
                    <h4 className="font-semibold text-gray-900 dark:text-slate-200">Current Role</h4>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-slate-400">
                    {profileInfo.quickInfo.currentRole || 'Current role information not available'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-600 dark:text-slate-400">No profile information available.</p>
          </div>
        )}

        {/* Education & Experience */}
        <div className="max-w-6xl mx-auto mt-12 sm:mt-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12">
            {/* Education */}
            <div>
              <h3 className="text-xl sm:text-2xl font-semibold mb-6 sm:mb-8 text-gray-900 dark:text-slate-200 border-b border-gray-200 dark:border-slate-700 pb-2">
                <GraduationCap className="inline mr-2" />
                Education
              </h3>
              <div className="space-y-6 sm:space-y-8">
                {education.length > 0 ? (
                  education.map((edu) => (
                    <div key={edu.id} className="relative pl-6 sm:pl-8 border-l-2 border-primary-500">
                      <div className="absolute -left-1.5 sm:-left-2 top-0 w-3 h-3 sm:w-4 sm:h-4 rounded-full bg-primary-500" />
                      <h4 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-slate-200">
                        {edu.degree}
                      </h4>
                      <p className="text-sm sm:text-base text-gray-600 dark:text-slate-400">
                        {edu.institution}
                      </p>
                      <p className="text-xs sm:text-sm text-gray-500 dark:text-slate-500">
                        {edu.period}
                      </p>
                      {edu.description && edu.description.length > 0 && (
                        <ul className="mt-3 space-y-2">
                          {edu.description.map((item, idx) => (
                            <li key={idx} className="flex items-start">
                              <div className="flex-shrink-0 mt-1.5 mr-3">
                                <div className="w-1.5 h-1.5 rounded-full bg-primary-500"></div>
                              </div>
                              <span className="text-xs sm:text-sm text-gray-600 dark:text-slate-400 leading-relaxed">
                                {item}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-gray-600 dark:text-slate-400">No education information available.</p>
                )}
              </div>
            </div>

            {/* Experience */}
            <div>
              <h3 className="text-xl sm:text-2xl font-semibold mb-6 sm:mb-8 text-gray-900 dark:text-slate-200 border-b border-gray-200 dark:border-slate-700 pb-2">
                <Briefcase className="inline mr-2" />
                Experience
              </h3>
              <div className="space-y-6 sm:space-y-8">
                {experience.length > 0 ? (
                  experience.map((exp) => (
                    <div key={exp.id} className="relative pl-6 sm:pl-8 border-l-2 border-primary-500">
                      <div className="absolute -left-1.5 sm:-left-2 top-0 w-3 h-3 sm:w-4 sm:h-4 rounded-full bg-primary-500" />
                      <h4 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-slate-200">
                        {exp.role}
                      </h4>
                      <p className="text-sm sm:text-base text-gray-600 dark:text-slate-400">
                        {exp.organization}
                      </p>
                      <p className="text-xs sm:text-sm text-gray-500 dark:text-slate-500">
                        {exp.period}
                      </p>
                      {exp.description && exp.description.length > 0 && (
                        <ul className="mt-3 space-y-2">
                          {exp.description.map((item, idx) => (
                            <li key={idx} className="flex items-start">
                              <div className="flex-shrink-0 mt-1.5 mr-3">
                                <div className="w-1.5 h-1.5 rounded-full bg-primary-500"></div>
                              </div>
                              <span className="text-xs sm:text-sm text-gray-600 dark:text-slate-400 leading-relaxed">
                                {item}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-gray-600 dark:text-slate-400">No experience information available.</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Certifications Section */}
        <div className="max-w-6xl mx-auto mt-12 sm:mt-16">
          <h3 className="text-xl sm:text-2xl font-semibold mb-6 sm:mb-8 text-gray-900 dark:text-slate-200 border-b border-gray-200 dark:border-slate-700 pb-2">
            <Award className="inline mr-2" />
            Certifications
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {certifications.length > 0 ? (
              certifications.map((cert) => (
                <a
                  key={cert.id}
                  href={cert.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block group"
                >
                  <Card hover className="h-full transition-all duration-300 group-hover:shadow-lg group-hover:-translate-y-1">
                    <CardBody className="p-4 sm:p-5">
                      <div className="flex items-center">
                        <div className="w-12 h-12 rounded-full overflow-hidden bg-white dark:bg-slate-800 ring-2 ring-gray-100 dark:ring-slate-700 flex-shrink-0">
                          <img 
                            src={cert.logo} 
                            alt={`${cert.issuer} logo`}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const img = e.target as HTMLImageElement;
                              if (!img) return;
                              img.style.display = 'none';
                              const parent = img.parentElement as HTMLElement | null;
                              if (parent) {
                                parent.className = "w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 dark:from-primary-600 dark:to-primary-700 flex items-center justify-center flex-shrink-0";
                                parent.innerHTML = `<span class="text-xs font-bold text-white">${cert.issuer.split(' ').map(word => word[0]).join('').slice(0, 2)}</span>`;
                              }
                            }}
                          />
                        </div>
                        
                        <div className="ml-4 flex-1 min-w-0">
                          <div className="flex justify-between items-start">
                            <div className="pr-2">
                              <h4 className="text-sm font-semibold text-gray-900 dark:text-slate-200 group-hover:text-primary-500 line-clamp-2 leading-snug">
                                {cert.title}
                              </h4>
                              <p className="text-xs text-gray-600 dark:text-slate-400 mt-1 truncate">
                                {cert.issuer}
                              </p>
                            </div>
                            <Award size={16} className="text-primary-500 dark:text-primary-400 ml-1 flex-shrink-0" />
                          </div>
                          
                          <div className="flex items-center justify-between mt-3">
                            <span className="text-xs text-gray-500 dark:text-slate-500">
                              {cert.date}
                            </span>
                            <div className="flex items-center text-xs text-primary-500 dark:text-primary-400 font-medium">
                              <span>View</span>
                              <ExternalLink size={12} className="ml-1" />
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardBody>
                  </Card>
                </a>
              ))
            ) : (
              <p className="text-gray-600 dark:text-slate-400">No certifications available.</p>
            )}
          </div>
        </div>

        {/* Skills Section */}
        <div className="max-w-6xl mx-auto mt-12 sm:mt-16">
          <h3 className="text-xl sm:text-2xl font-semibold mb-6 sm:mb-8 text-center text-gray-900 dark:text-slate-200">
            Core Skills
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {skills.length > 0 ? (
              skills.map((skillCategory) => {
                const Icon = getIconComponent(skillCategory.icon);
                return (
                  <Card key={skillCategory.id} hover>
                    <CardBody>
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-primary-100 dark:bg-primary-900 text-primary-500 flex items-center justify-center mb-3 sm:mb-4">
                        <Icon size={24} />
                      </div>
                      <h4 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 text-gray-900 dark:text-slate-200">
                        {skillCategory.category}
                      </h4>
                      <ul className="space-y-2">
                        {skillCategory.items.map((item, idx) => (
                          <li key={idx} className="flex items-center text-sm sm:text-base text-gray-600 dark:text-slate-400">
                            <div className="w-2 h-2 rounded-full bg-primary-500 mr-2" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </CardBody>
                  </Card>
                );
              })
            ) : (
              <p className="text-gray-600 dark:text-slate-400">No skills available.</p>
            )}
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="max-w-6xl mx-auto mt-8">
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default About;




























// // components/About.tsx
// import React, { useState, useEffect } from 'react';
// import {
//   GraduationCap,
//   Briefcase,
//   Brain,
//   Code,
//   Target,
//   Linkedin,
//   Github,
//   BookOpen,
//   Award,
//   Mail,
//   ExternalLink,
//   Loader
// } from 'lucide-react';
// import { Card, CardBody } from '../components/ui/Card';
// import {
//   collection,
//   getDocs,
//   query,
//   orderBy,
//   where,
//   Timestamp
// } from 'firebase/firestore';
// import { db } from '../firebase';

// interface Education {
//   id: string;
//   degree: string;
//   institution: string;
//   period: string;
//   description: string[];
//   status: 'active' | 'completed' | 'current';
//   startDate?: string;
//   endDate?: string;
// }

// interface Experience {
//   id: string;
//   role: string;
//   organization: string;
//   period: string;
//   description: string[];
//   type: 'work' | 'research' | 'volunteer';
//   startDate?: string;
//   endDate?: string;
// }

// interface Certification {
//   id: string;
//   title: string;
//   issuer: string;
//   logo: string;
//   date: string;
//   url: string;
//   status: 'active' | 'archived';
// }

// interface SkillCategory {
//   id: string;
//   category: string;
//   icon: string;
//   items: string[];
//   status: 'active' | 'archived';
// }

// interface SocialLink {
//   id: string;
//   platform: string;
//   url: string;
//   icon: string;
//   color: string;
//   status: 'active' | 'archived';
// }

// interface ProfileInfo {
//   id: string;
//   name: string;
//   title: string;
//   description: string[];
//   imageUrl: string;
//   quickInfo: {
//     education: string;
//     currentRole: string;
//   };
//   status: 'active' | 'draft';
// }

// const About = () => {
//   const [education, setEducation] = useState<Education[]>([]);
//   const [experience, setExperience] = useState<Experience[]>([]);
//   const [certifications, setCertifications] = useState<Certification[]>([]);
//   const [skills, setSkills] = useState<SkillCategory[]>([]);
//   const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
//   const [profileInfo, setProfileInfo] = useState<ProfileInfo | null>(null);
//   const [loading, setLoading] = useState(true);

//   // Fetch all data from Firebase
//   useEffect(() => {
//     fetchAboutData();
//   }, []);

//   const fetchAboutData = async () => {
//     try {
//       setLoading(true);

//       // Fetch profile info
//       const profileCollection = collection(db, 'profile_info');
//       const profileQuery = query(
//         profileCollection,
//         where('status', '==', 'active')
//       );
//       const profileSnapshot = await getDocs(profileQuery);
//       if (!profileSnapshot.empty) {
//         const doc = profileSnapshot.docs[0];
//         const data = doc.data();
//         setProfileInfo({
//           id: doc.id,
//           name: data.name || 'Dost Muhammad',
//           title: data.title || 'AI Researcher',
//           description: Array.isArray(data.description) ? data.description : [],
//           imageUrl: data.imageUrl || 'https://raw.githubusercontent.com/Salman7292/Dost_Muhmmad_portfolio/refs/heads/main/12.png',
//           quickInfo: {
//             education: data.quickInfo?.education || 'PhD in Computer Science (In Progress) at University of Galway',
//             currentRole: data.quickInfo?.currentRole || 'Research Scholar at ADAPT Centre & CRT-AI'
//           },
//           status: data.status || 'active'
//         });
//       }

//       // Fetch education
//       const educationCollection = collection(db, 'education');
//       const educationQuery = query(
//         educationCollection,
//         where('status', 'in', ['active', 'current']),
//         orderBy('startDate', 'desc')
//       );
//       const educationSnapshot = await getDocs(educationQuery);
//       const educationList: Education[] = [];
//       educationSnapshot.forEach((doc) => {
//         const data = doc.data();
//         educationList.push({
//           id: doc.id,
//           degree: data.degree || '',
//           institution: data.institution || '',
//           period: data.period || '',
//           description: Array.isArray(data.description) ? data.description : [],
//           status: data.status || 'active',
//           startDate: data.startDate,
//           endDate: data.endDate
//         });
//       });
//       setEducation(educationList);

//       // Fetch experience
//       const experienceCollection = collection(db, 'experience');
//       const experienceQuery = query(
//         experienceCollection,
//         where('status', '==', 'active'),
//         orderBy('startDate', 'desc')
//       );
//       const experienceSnapshot = await getDocs(experienceQuery);
//       const experienceList: Experience[] = [];
//       experienceSnapshot.forEach((doc) => {
//         const data = doc.data();
//         experienceList.push({
//           id: doc.id,
//           role: data.role || '',
//           organization: data.organization || '',
//           period: data.period || '',
//           description: Array.isArray(data.description) ? data.description : [],
//           type: data.type || 'work',
//           startDate: data.startDate,
//           endDate: data.endDate
//         });
//       });
//       setExperience(experienceList);

//       // Fetch certifications
//       const certificationsCollection = collection(db, 'certifications');
//       const certificationsQuery = query(
//         certificationsCollection,
//         where('status', '==', 'active'),
//         orderBy('date', 'desc')
//       );
//       const certificationsSnapshot = await getDocs(certificationsQuery);
//       const certificationsList: Certification[] = [];
//       certificationsSnapshot.forEach((doc) => {
//         const data = doc.data();
//         certificationsList.push({
//           id: doc.id,
//           title: data.title || '',
//           issuer: data.issuer || '',
//           logo: data.logo || '',
//           date: data.date || '',
//           url: data.url || '',
//           status: data.status || 'active'
//         });
//       });
//       setCertifications(certificationsList);

//       // Fetch skills
//       const skillsCollection = collection(db, 'skill_categories');
//       const skillsQuery = query(
//         skillsCollection,
//         where('status', '==', 'active'),
//         orderBy('category')
//       );
//       const skillsSnapshot = await getDocs(skillsQuery);
//       const skillsList: SkillCategory[] = [];
//       skillsSnapshot.forEach((doc) => {
//         const data = doc.data();
//         skillsList.push({
//           id: doc.id,
//           category: data.category || '',
//           icon: data.icon || 'Brain',
//           items: Array.isArray(data.items) ? data.items : [],
//           status: data.status || 'active'
//         });
//       });
//       setSkills(skillsList);

//       // Fetch social links
//       const socialCollection = collection(db, 'social_links');
//       const socialQuery = query(
//         socialCollection,
//         where('status', '==', 'active')
//       );
//       const socialSnapshot = await getDocs(socialQuery);
//       const socialList: SocialLink[] = [];
//       socialSnapshot.forEach((doc) => {
//         const data = doc.data();
//         socialList.push({
//           id: doc.id,
//           platform: data.platform || '',
//           url: data.url || '',
//           icon: data.icon || 'Linkedin',
//           color: data.color || 'text-[#0077B5]',
//           status: data.status || 'active'
//         });
//       });
//       setSocialLinks(socialList);

//     } catch (error) {
//       console.error('Error fetching about data:', error);
//       // Fallback to default data
//       setDefaultData();
//     } finally {
//       setLoading(false);
//     }
//   };

//   const setDefaultData = () => {
//     // Set default profile info
//     setProfileInfo({
//       id: 'default',
//       name: 'Dost Muhammad',
//       title: 'AI Researcher',
//       description: [
//         'I am Dost Muhammad, an AI researcher specializing in Explainable Artificial Intelligence (XAI), deep learning, and medical image analysis. My work focuses on designing transparent and trustworthy AI models that support clinical decision-making, particularly in areas such as cancer detection and automated diagnostics.',
//         'My research integrates interpretable neural networks, responsible AI principles, and advanced deep learning architectures to create models that are not only accurate but also explainable and safe for real-world use. I aim to bridge the gap between cutting-edge AI technology and clinical reliability by making machine learning systems more understandable to healthcare professionals.'
//       ],
//       imageUrl: 'https://raw.githubusercontent.com/Salman7292/Dost_Muhmmad_portfolio/refs/heads/main/12.png',
//       quickInfo: {
//         education: 'PhD in Computer Science (In Progress) at University of Galway',
//         currentRole: 'Research Scholar at ADAPT Centre & CRT-AI'
//       },
//       status: 'active'
//     });

//     // Set default education (from your original data)
//     setEducation([
//       {
//         id: '1',
//         degree: 'Doctor of Philosophy (PhD), Computer Science',
//         institution: 'University of Galway, Ireland',
//         period: '2023–2027',
//         description: [
//           'Affiliated with CRT-AI & ADAPT Research Centres',
//           'Focus on Explainable AI for Medical Imaging',
//           'Irish Research Council funded research',
//           'Interdisciplinary collaboration with medical professionals'
//         ],
//         status: 'current'
//       },
//       // Add more default education items...
//     ]);

//     // Set default experience (from your original data)
//     setExperience([
//       {
//         id: '1',
//         role: 'Research Scholar',
//         organization: 'ADAPT Centre, Ireland',
//         period: '2024–Present',
//         description: [
//           'Working on Explainable AI for Medical Imaging funded by the Irish Research Council',
//           'Developing novel XAI metrics for evaluating model interpretability',
//           'Collaborating with medical professionals for clinical validation',
//           'Publishing findings in top-tier journals and conferences'
//         ],
//         type: 'research'
//       },
//       // Add more default experience items...
//     ]);

//     // Set default certifications (from your original data)
//     setCertifications([
//       {
//         id: '1',
//         title: 'Explainable Deep Learning Models for Healthcare - CDSS 3',
//         issuer: 'University of Glasgow',
//         logo: 'data:image/png;base64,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',
//         date: 'Jan 2023',
//         url: 'https://coursera.org/verify/KZD464EKR5XL',
//         status: 'active'
//       },
//       // Add more default certifications...
//     ]);

//     // Set default skills (from your original data)
//     setSkills([
//       {
//         id: '1',
//         category: 'Machine Learning & AI',
//         icon: 'Brain',
//         items: [
//           'Deep Learning (CNN, RNN, DNN)',
//           'Explainable AI & XAI Metrics',
//           'Knowledge Graphs',
//           'Time-Series Forecasting'
//         ],
//         status: 'active'
//       },
//       // Add more default skills...
//     ]);

//     // Set default social links (from your original data)
//     setSocialLinks([
//       {
//         id: '1',
//         platform: 'Email',
//         url: 'mailto:dost.muhammad@example.com',
//         icon: 'Mail',
//         color: 'text-red-500 dark:text-red-400',
//         status: 'active'
//       },
//       // Add more default social links...
//     ]);
//   };

//   // Icon mapping function
//   const getIconComponent = (iconName: string) => {
//     const iconMap: { [key: string]: any } = {
//       'GraduationCap': GraduationCap,
//       'Briefcase': Briefcase,
//       'Brain': Brain,
//       'Code': Code,
//       'Target': Target,
//       'Linkedin': Linkedin,
//       'Github': Github,
//       'BookOpen': BookOpen,
//       'Award': Award,
//       'Mail': Mail,
//       'ExternalLink': ExternalLink
//     };
//     return iconMap[iconName] || Brain;
//   };

//   const getSocialIconComponent = (iconName: string) => {
//     const iconMap: { [key: string]: any } = {
//       'Linkedin': Linkedin,
//       'Github': Github,
//       'BookOpen': BookOpen,
//       'Mail': Mail
//     };
//     return iconMap[iconName] || Linkedin;
//   };

//   if (loading) {
//     return (
//       <div className="pt-20 sm:pt-24 pb-12 sm:pb-16 bg-white dark:bg-slate-900">
//         <div className="container mx-auto px-4 sm:px-6">
//           <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8 sm:mb-12 text-gray-900 dark:text-slate-200 border-b border-gray-200 dark:border-slate-700 pb-2">
//             About Me
//           </h2>
//           <div className="flex justify-center items-center h-64">
//             <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="pt-20 sm:pt-24 pb-12 sm:pb-16 bg-white dark:bg-slate-900">
//       <div className="container mx-auto px-4 sm:px-6">
//         <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8 sm:mb-12 text-gray-900 dark:text-slate-200 border-b border-gray-200 dark:border-slate-700 pb-2">
//           About Me
//         </h2>

//         {/* Profile Section */}
//         {profileInfo && (
//           <div className="flex flex-col md:flex-row items-center gap-8 sm:gap-12 max-w-6xl mx-auto mb-12">
//             <div className="w-full md:w-1/3 flex flex-col items-center">
//               <div className="relative mb-6">
//                 <div className="w-48 h-48 sm:w-56 sm:h-56 md:w-64 md:h-64 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-xl">
//                   <img
//                     src={profileInfo.imageUrl}
//                     alt={profileInfo.name}
//                     className="w-44 h-44 sm:w-52 sm:h-52 md:w-60 md:h-60 rounded-full object-cover"
//                     width={240}
//                     height={240}
//                   />
//                 </div>
//               </div>

//               {/* Social Media Buttons */}
//               <div className="mt-6">
//                 <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-200 mb-4 text-center">
//                   Connect With Me
//                 </h3>
//                 <div className="flex justify-center space-x-4">
//                   {socialLinks.map((link) => {
//                     const Icon = getSocialIconComponent(link.icon);
//                     return (
//                       <a
//                         key={link.id}
//                         href={link.url}
//                         target={link.platform === 'Email' ? '_self' : '_blank'}
//                         rel={link.platform === 'Email' ? undefined : "noopener noreferrer"}
//                         className={`social-btn w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center transition-all duration-300 transform hover:-translate-y-1 hover:scale-110 ${link.color} bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700`}
//                         aria-label={link.platform}
//                         title={link.platform}
//                       >
//                         <Icon size={24} />
//                       </a>
//                     );
//                   })}
//                 </div>
//               </div>
//             </div>

//             <div className="w-full md:w-2/3">
//               <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-slate-200 mb-2">
//                 {profileInfo.name}
//               </h1>
//               <h2 className="text-xl sm:text-2xl text-primary-500 dark:text-primary-400 mb-6">
//                 {profileInfo.title}
//               </h2>

//               {profileInfo.description.map((paragraph, index) => (
//                 <p
//                   key={index}
//                   className="text-base sm:text-lg text-gray-700 dark:text-slate-300 mb-4 sm:mb-6 text-justify"
//                 >
//                   {paragraph}
//                 </p>
//               ))}

//               {/* Quick Info Cards */}
//               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
//                 <div className="bg-primary-50 dark:bg-slate-800 rounded-lg p-4">
//                   <div className="flex items-center mb-2">
//                     <GraduationCap className="text-primary-500 dark:text-primary-400 mr-3" size={20} />
//                     <h4 className="font-semibold text-gray-900 dark:text-slate-200">Education</h4>
//                   </div>
//                   <p className="text-sm text-gray-600 dark:text-slate-400">
//                     {profileInfo.quickInfo.education}
//                   </p>
//                 </div>

//                 <div className="bg-primary-50 dark:bg-slate-800 rounded-lg p-4">
//                   <div className="flex items-center mb-2">
//                     <Briefcase className="text-primary-500 dark:text-primary-400 mr-3" size={20} />
//                     <h4 className="font-semibold text-gray-900 dark:text-slate-200">Current Role</h4>
//                   </div>
//                   <p className="text-sm text-gray-600 dark:text-slate-400">
//                     {profileInfo.quickInfo.currentRole}
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Education & Experience */}
//         <div className="max-w-6xl mx-auto mt-12 sm:mt-16">
//           <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12">
//             {/* Education */}
//             <div>
//               <h3 className="text-xl sm:text-2xl font-semibold mb-6 sm:mb-8 text-gray-900 dark:text-slate-200 border-b border-gray-200 dark:border-slate-700 pb-2">
//                 <GraduationCap className="inline mr-2" />
//                 Education
//               </h3>
//               <div className="space-y-6 sm:space-y-8">
//                 {education.map((edu) => (
//                   <div key={edu.id} className="relative pl-6 sm:pl-8 border-l-2 border-primary-500">
//                     <div className="absolute -left-1.5 sm:-left-2 top-0 w-3 h-3 sm:w-4 sm:h-4 rounded-full bg-primary-500" />
//                     <h4 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-slate-200">
//                       {edu.degree}
//                     </h4>
//                     <p className="text-sm sm:text-base text-gray-600 dark:text-slate-400">
//                       {edu.institution}
//                     </p>
//                     <p className="text-xs sm:text-sm text-gray-500 dark:text-slate-500">
//                       {edu.period}
//                     </p>
//                     {edu.description && edu.description.length > 0 && (
//                       <ul className="mt-3 space-y-2">
//                         {edu.description.map((item, idx) => (
//                           <li key={idx} className="flex items-start">
//                             <div className="flex-shrink-0 mt-1.5 mr-3">
//                               <div className="w-1.5 h-1.5 rounded-full bg-primary-500"></div>
//                             </div>
//                             <span className="text-xs sm:text-sm text-gray-600 dark:text-slate-400 leading-relaxed">
//                               {item}
//                             </span>
//                           </li>
//                         ))}
//                       </ul>
//                     )}
//                   </div>
//                 ))}
//               </div>
//             </div>

//             {/* Experience */}
//             <div>
//               <h3 className="text-xl sm:text-2xl font-semibold mb-6 sm:mb-8 text-gray-900 dark:text-slate-200 border-b border-gray-200 dark:border-slate-700 pb-2">
//                 <Briefcase className="inline mr-2" />
//                 Experience
//               </h3>
//               <div className="space-y-6 sm:space-y-8">
//                 {experience.map((exp) => (
//                   <div key={exp.id} className="relative pl-6 sm:pl-8 border-l-2 border-primary-500">
//                     <div className="absolute -left-1.5 sm:-left-2 top-0 w-3 h-3 sm:w-4 sm:h-4 rounded-full bg-primary-500" />
//                     <h4 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-slate-200">
//                       {exp.role}
//                     </h4>
//                     <p className="text-sm sm:text-base text-gray-600 dark:text-slate-400">
//                       {exp.organization}
//                     </p>
//                     <p className="text-xs sm:text-sm text-gray-500 dark:text-slate-500">
//                       {exp.period}
//                     </p>
//                     {exp.description && exp.description.length > 0 && (
//                       <ul className="mt-3 space-y-2">
//                         {exp.description.map((item, idx) => (
//                           <li key={idx} className="flex items-start">
//                             <div className="flex-shrink-0 mt-1.5 mr-3">
//                               <div className="w-1.5 h-1.5 rounded-full bg-primary-500"></div>
//                             </div>
//                             <span className="text-xs sm:text-sm text-gray-600 dark:text-slate-400 leading-relaxed">
//                               {item}
//                             </span>
//                           </li>
//                         ))}
//                       </ul>
//                     )}
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Certifications Section */}
//         <div className="max-w-6xl mx-auto mt-12 sm:mt-16">
//           <h3 className="text-xl sm:text-2xl font-semibold mb-6 sm:mb-8 text-gray-900 dark:text-slate-200 border-b border-gray-200 dark:border-slate-700 pb-2">
//             <Award className="inline mr-2" />
//             Certifications
//           </h3>
          
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
//             {certifications.map((cert) => (
//               <a
//                 key={cert.id}
//                 href={cert.url}
//                 target="_blank"
//                 rel="noopener noreferrer"
//                 className="block group"
//               >
//                 <Card hover className="h-full transition-all duration-300 group-hover:shadow-lg group-hover:-translate-y-1">
//                   <CardBody className="p-4 sm:p-5">
//                     <div className="flex items-center">
//                       <div className="w-12 h-12 rounded-full overflow-hidden bg-white dark:bg-slate-800 ring-2 ring-gray-100 dark:ring-slate-700 flex-shrink-0">
//                         <img 
//                           src={cert.logo} 
//                           alt={`${cert.issuer} logo`}
//                           className="w-full h-full object-cover"
//                           onError={(e) => {
//                             const img = e.target as HTMLImageElement;
//                             if (!img) return;
//                             img.style.display = 'none';
//                             const parent = img.parentElement as HTMLElement | null;
//                             if (parent) {
//                               parent.className = "w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 dark:from-primary-600 dark:to-primary-700 flex items-center justify-center flex-shrink-0";
//                               parent.innerHTML = `<span class="text-xs font-bold text-white">${cert.issuer.split(' ').map(word => word[0]).join('').slice(0, 2)}</span>`;
//                             }
//                           }}
//                         />
//                       </div>
                      
//                       <div className="ml-4 flex-1 min-w-0">
//                         <div className="flex justify-between items-start">
//                           <div className="pr-2">
//                             <h4 className="text-sm font-semibold text-gray-900 dark:text-slate-200 group-hover:text-primary-500 line-clamp-2 leading-snug">
//                               {cert.title}
//                             </h4>
//                             <p className="text-xs text-gray-600 dark:text-slate-400 mt-1 truncate">
//                               {cert.issuer}
//                             </p>
//                           </div>
//                           <Award size={16} className="text-primary-500 dark:text-primary-400 ml-1 flex-shrink-0" />
//                         </div>
                        
//                         <div className="flex items-center justify-between mt-3">
//                           <span className="text-xs text-gray-500 dark:text-slate-500">
//                             {cert.date}
//                           </span>
//                           <div className="flex items-center text-xs text-primary-500 dark:text-primary-400 font-medium">
//                             <span>View</span>
//                             <ExternalLink size={12} className="ml-1" />
//                           </div>
//                         </div>
//                       </div>
//                     </div>
//                   </CardBody>
//                 </Card>
//               </a>
//             ))}
//           </div>
//         </div>

//         {/* Skills Section */}
//         <div className="max-w-6xl mx-auto mt-12 sm:mt-16">
//           <h3 className="text-xl sm:text-2xl font-semibold mb-6 sm:mb-8 text-center text-gray-900 dark:text-slate-200">
//             Core Skills
//           </h3>

//           <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
//             {skills.map((skillCategory) => {
//               const Icon = getIconComponent(skillCategory.icon);
//               return (
//                 <Card key={skillCategory.id} hover>
//                   <CardBody>
//                     <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-primary-100 dark:bg-primary-900 text-primary-500 flex items-center justify-center mb-3 sm:mb-4">
//                       <Icon size={24} />
//                     </div>
//                     <h4 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 text-gray-900 dark:text-slate-200">
//                       {skillCategory.category}
//                     </h4>
//                     <ul className="space-y-2">
//                       {skillCategory.items.map((item, idx) => (
//                         <li key={idx} className="flex items-center text-sm sm:text-base text-gray-600 dark:text-slate-400">
//                           <div className="w-2 h-2 rounded-full bg-primary-500 mr-2" />
//                           {item}
//                         </li>
//                       ))}
//                     </ul>
//                   </CardBody>
//                 </Card>
//               );
//             })}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default About;



































// import {
//   GraduationCap,
//   Briefcase,
//   Brain,
//   Code,
//   Target,
//   Linkedin,
//   Github,
//   BookOpen,
//   Award,
//   ChevronRight,
//   Mail,
//   ExternalLink
// } from 'lucide-react';
// import { Card, CardBody } from '../components/ui/Card';

// const About = () => {
//   const education = [
//     {
//       degree: 'Doctor of Philosophy (PhD), Computer Science',
//       institution: 'University of Galway, Ireland',
//       period: '2023–2027',
//       description: [
//         'Affiliated with CRT-AI & ADAPT Research Centres',
//         'Focus on Explainable AI for Medical Imaging',
//         'Irish Research Council funded research',
//         'Interdisciplinary collaboration with medical professionals'
//       ],
//     },
//     {
//       degree: 'MS (Computer Science)',
//       institution: 'UET Peshawar',
//       period: '2017–2019 | Grade: A',
//       description: [
//         'Thesis: Prediction of Stock Market Trends Using Machine Learning',
//         'Specialized in Data Mining and Pattern Recognition',
//         'Published 2 research papers from thesis work',
//         'Awarded Best Thesis in Computer Science Department'
//       ],
//     },
//     {
//       degree: 'BS (Computer Science)',
//       institution: 'University of Peshawar',
//       period: '2012–2017 | Grade: A',
//       description: [
//         'Thesis: SMART CARE — Smartphone Theft Detection System',
//         'Dean\'s List for Academic Excellence (2015-2017)',
//         'President of Computer Science Society',
//         'Led multiple software development projects'
//       ],
//     },
//   ];

//   const experience = [
//     {
//       role: 'Research Scholar',
//       organization: 'ADAPT Centre, Ireland',
//       period: '2024–Present',
//       description: [
//         'Working on Explainable AI for Medical Imaging funded by the Irish Research Council',
//         'Developing novel XAI metrics for evaluating model interpretability',
//         'Collaborating with medical professionals for clinical validation',
//         'Publishing findings in top-tier journals and conferences'
//       ],
//     },
//     {
//       role: 'PhD Scholar',
//       organization: 'SFI Centre for Research Training in AI',
//       period: '2023–Present',
//       description: [
//         'Conducting research on transparent AI systems for healthcare',
//         'Participating in interdisciplinary AI training programs',
//         'Mentoring Master\'s students in AI research methodologies',
//         'Contributing to open-source AI interpretability tools'
//       ],
//     },
//     {
//       role: 'Lecturer (Computer Science)',
//       organization: 'Riphah International University',
//       period: '2021–2023',
//       description: [
//         'Taught Algorithms, Machine Learning, Neural Networks, HCI, Security, SPM',
//         'Supervised BS & MS research projects on AI applications',
//         'Developed curriculum for AI and Data Science courses',
//         'Led workshops on research methodology and scientific writing'
//       ],
//     },
//   ];

//  const certifications = [
//     {
//       title: 'Explainable Deep Learning Models for Healthcare - CDSS 3',
//       issuer: 'University of Glasgow',
//       logo: 'data:image/png;base64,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',
//       date: 'Jan 2023',
//       url: 'https://coursera.org/verify/KZD464EKR5XL'
//     },
//     {
//       title: 'Trustworthy AI for Healthcare Management',
//       issuer: 'Politecnico di Milano',
//       logo: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAOEAAADhCAMAAAAJbSJIAAAAkFBMVEX///8AAAArKin7+/soJyb4+Pj29vYlJCPz8/MiISDv7+/s7OwUEhDn5+cRDw3u7u4aGRfh4eEyMTA6OTjZ2dnHx8ceHRs1NDPQ0NAYFhUvLi2Xl5bV1dWDg4I9PDu7u7tIR0agoJ/BwcFQT06vr6+NjYxzcnJwcG9+fX1FRENfX16pqahWVVRoaGeTk5KIiIfCLhCOAAAgAElEQVR4nO196bqiOtNowiCgEEEggojMiAx6/3d3UgkgTqt7dffe+/2e0/Wj24UIqaRSc1UQ+gt/4S/8hb/wF/7CX/gLf+H/E9A38K/c4GaNUIMLj/3lBev/eFR/BLaJw/7tTFz4DLV97BYoo22B1yjD2CwZnpn3X4/xt8CiGCcIhXWZ4s2mR2hD1N2R4ZqtQt/qsXPEGA/qfz3MX4FjfYO16U+3FjubE/tYJ37E/mutgv2bXb0aIRVfh8grcYZQ2ffdfzvib8LGCA+4ROsd+9xmsgG7z3d2HvJsVEdqToKNpCIf+yedfROjCJ97zFB0/i/QrJOVKirTDSrxdguLF2cocv1bIaMa08MRWTaGVSvwiRFwmyPkZki6IhQd0Ip9Vf/XCPwIEkzwXs3Y5kOnI9rXfoUthG5pBl96Pvyr5pyzBiX7IseFvbdQynjOBqM42iR2htSySv5DFD5DGTEe0peyb2Q+W8NMYyhd9oX/5Y+ul2bFZsA96lWLFIZ6ctNPjP00/9KgvwM3Nq4OpWy88cBo0MDvt5S8eiMGA/bbs6pSthWrri4s74w3//BwfwHwFQXaqmH0VTBC68rt/I2/RtsuuzZDf1IIwyWXDaOom2sZOPJ4i1PCUp/x4OL1KQCULavutm9f9B9AkvbZCsGs33zLSN12IeDifXHZr1DM5HtxMYzTuU3NM4pMjUlKzIXlAvSmrQLUsk2ZhB5VTBL8y5h8ABmHLT2hIkfbi4/W+cOwjo1JSrQiUrJBDpGAQjubSUd68fykwrc3z+twdVOqeJDX54P85vt/Hxzgln3pMS56mUZ0vM67rWa7U86Y3EPrUOKry4hvMCv4FJ3Gm/wyy7pg/DXb0QMCWkV4K+flf7qQmy6R0frCPkUl8rpkxa862QW78+yXpJ0+nsIJ74JwFUa/8L+CFGPYoG4i6HvNpqxmvypd77B32Qb/zwCE98FHlxId9/p81cfYcO9/Hk08/dHCanM4EbED+TcZwTdna+UNwfQ8/WxDLw32+wyodvUP4/EZmoMf1NhyKH7gCXpC9vdB6RLbiALaWYLsCeOdN4d/jjAeb9AZjrP41Ks4QAd2y8YGWrlP2b8JBWgqaYLU4GmW0xkpBr05kVmKp4nY25HuixUNML1rahmG/alGE41XJxndGiuk2PiXNVanaSIHnWP28XIUl/SyaeNcfO5Icb/3RiYMWjx+j/YK23ac2aDCUBY6wGFg/5TzSsqDvcPbMlG9y+KJ/wa0xrDD+RGfyyblF3Qm8UhoEyOD6Wcb1JrvTfA0uHoiR7SnXS62YoDDxXqjG2xEw7xf8hh9AoWULlvbfwqdV5ApW4y+Qckp7AWpHXDa3OrUpiZn86mZzTczMTgOrcLT1T0b75nTXWSb1vLROrgEbHFfkwlqBRUia5zU6HP0L4FsM8JKQDsWG/CIT2KHObWpgaEXh/397hMRLGXcZQC7CxeLDM708LQ0sqsYgq4LnPJfdm7WUGc3lAP+V4RjkFhouHnBYVa5dMWdWU1GFNNBPpmwQuB6Gqc+ma0/ad5VLX3eYB2ZMNSphvkyZqdGDUB2ns/onwfG3HHkHDCO50vZUr/sDRojdb8g02SS2T6ehD8dl9hBddiiB1BdpaeD+HyyjfnRCdxX/hsGMq6tnBxRsuDeKV4QmoMVyhXP+coGT/jgVHxQxw+ey1SeBT0DlDgrSTp+vG31US1g01OuA7cr++YfFo0b0FDyYXlpbZyWf1Y2dtjAieD4cCdVxKByovF5cVqDerrlZUzzXttP+/BwkB2Twid9fK47cIqvGfFI5NCSf1RusJGCXhKJeZePeaCCbLg83CMBckrIyVQFlUuiFexTjxITc+OPhMS2mSYqgcWFH7wAPiNpec8N4Gqk0Ni0B/77xMsKGfn2P7eIQUH2fkObQbCOaM/05V3OVEjz4bYaRtYJR0TJBOMGUwxzEHRJ17Ghy57jBEl2a87AGVfmZbmIAyMA9o8P2ppYQl1T7GkDD0xQBg8U80fBw1rc4qAp+MjUAtNdaGtsVfbkQU51MD5dIQyZLsRbpno1ufXhmQhWbXfnuxbHhQvOZlzclkpZPt7RMNF4dmt6+GekRhCyccajj8i6kEqXrUwzimeOX8IyoItxqU8Y928e9AQlptfA80t4dMfVnpIRgDX+tCPkzqn11DiYSnW9HP4UUg+w5YagwPAoUUEsQYhXpUmWHusbRuAUpswivvo/Y6XnF+7SwCmTNRh+kLOVPAvp7tj2g4RwAlDsVvif8eFUseNTjouPQ8UWAnHAR91Q6J3QPO6bcMM6/3mOsPajJk5AdILrn+lIaYKFcD8ZipgkdZqrkhGMbH5B9r8ISdqW8hljzhbkosk0RZhIGWOut1C7TO4/56DB/Ja/4A5c74jB18YyDxIndXQ1TdiN+fmyc4uKy5qN2VkNTvI6++JR3wcf365M53LuUxdghRu0BZMH6okaEuc2akbx1z7gL2BVKUJzXTH2yXfDkcD/6x5TCm4O3Fp8LJgqZhpi58unfRMKRpyr/YMzNzc1mjAlDlQytSUauVyrlmD6W2yuK7joGITRqLqGq6LNzjBonQRHP8Ymx0rlVHp656n7ZTgDRaaPg0+IEu4na77cE5Mw/Jo/4qwehJ0V20AQhUH7kXaYrcm34xYkcB1//P13Icjy5iIztfKJ/kos2dH0hwzMovwFBmAFr3yx5b66ABsDWCu0nzlyji985dIMbT/EDX4BEmzsiRGmr+GSjmjF7zltywKc31cIyT28kms7rkYtpp1qp6UTPTSBfo8Gxonf9n8mSHVuZWa2WMmbKYuI/TtRIvmKT3F1vjAusn/evsHlpFG2XkzYLkknGRU41dO9U57QPxI6PrOJ2n7QTSpi/gqK8sopAz9yR7KwgsHEx8dbGkwltoRooOnycjL7CVDNA5C/8PYX8CsItH/4MjbD/rubzzoIHcY2ZiIzNg15onfnzJfrFD74vL3d/La9Aw6Ob777FZL6ZlVpg8tPNzS2oT2Timo5foDUpHsrGgMXF6Wz9dK7S03Ha9RXzzeWbHusduTTXot3vm9+HNfPQofrAQdd/YUUbw3y7FsoIA5Ru2yZXoSy6td4HFZPZq3EYnrmEb/T8uQ9eXq35/seX+41e00WXLPfc/q3HegQX94SPcTILE9ne6XpqVYkgVeYbdveJeSmSRlTOQvFwSEHEBNWFsBEspu0t+vR46VpdjwTzMQuEQ9doaqvjd+zF2NYBPqlCt0sR5Db5mFgto3XmyCPraIoyHnaYKrLRneabr8Cz7DOISmsJAQPcvPWPZEtY083Yhi2yYBofGWdYYzu/To4zVqNvt7NS3ntYI1pNmBYraSJ6BK8r3n8EAxb7zjLNqY9M9sIKyEj5ixknLSj7+hN14yZCGqmG/ZZkud5gznxBsCLjV/3aljX+ArvP/741hEKY5ckXQpT0k0vltl2wRpQZk8Ws+HZbIzcjvcSB9mMneTGW7f9pKlBKFK7TEI5B38XUvelc/t1H6pMtbonefBZObLg1erG83PfkddsfDsNNoXOuZ8Y7qqzkGWVfDOVS7WvoYrSncawnKywxcg+0EqEe7G4e0276/5C9HsXOkRF+4vmzBE8LfFnK8yrsVsUl0NIAHa2MgzGMqyG4HMrHGYa7OfV0qehKZJiK8pB/CBm7yrSDy8q8b7Ltsy0NpeCox8ZdYJPu19UUR1IS0va919aN4MpHYqmKYpC2c4npiYZBA95B/O9AoNYZ6xkRbhqrnInv4/puR1XYY0lBuzXuOCeQpzo+PCJ728bwgRy9ug8LsXcyVI5RjK/DyvcoU0xvP0uV4hUXhQ+SjNKEt/brFR1k6zPWAtAmepVJLuUCbpcjMYHE74PKRspn28Ls0XU+v0usX3G9Y8460K7/hg/048yih/VDkt4PDZAaemvGKVBO2j2Cb+P9lwxKTbMTpUkA6cPjGhzAEKtbHrSwe1ZsWHc2IVLxqPF/j4cHM65HHy+KKFnSZmMuvB0UPbuvsDa+QvOf34UC5tRQ01rxll/AUGEycGUou6dQav3hMDTy1AhL5s8AQVAPiiMU16paRt2y1MRIxRxzac1D9rJAgyPmbmXgSGtjP2BbUpGyE6Pzc8W9PmR13ZiDZFTD9SQvtK63oOnOMg33npCLNfmW36d2qfX525x2KLMlkJv5Sq229z68JKAk7gV3KClklHAxjtuNKGNZGa6Zzuab7IGf9j38N0Dhtt7BoRO06r4tnvIAylzfmd9WQdbATpTC7N/J2sZ8TWpIhneOWRqYwIY8Jj9ToxPdxWJkf6VjagEEZ/fNImtYJGKDX/GH43a6IFKBzqHKPOdjOTdt5nNxWKa45t5UU9mygV3Qelb+75ii8SGbGDiemiHlQCR1kJ+i+MN4hyVSBKlQAYOw/R4sIFd0euNiJ8X5ifOHyydDHWozUreFWhh921mE4U9frFnGMTAJhk0IX2frMQo1DDJ4Xyt2UQkNj1bF+QdyC7o6Ql0TCEnJJIzDGsmxce/kpHM9IsZfVDDLmTyCunnULovNrOKnbPyPfQ2/SGUonezoo/JazlmO+3tb2OKz/6cYXMiZWlWjDSVwVKUBpz2BUfKdlBg0rNAUHHZxhwnTO/xewkFWmzNCTVxqWQvhGNwHfqwLr/jP730ZUPe/iAZhdJFU/YTkW6Wd66JvdhJQXjYsEVpD0yuXHYST60cOFaMyCK22hxBiTaM+c88JvpkbzspxsWtUYimPRcx1P1Z+4Zm4zOTe+TuT7BqhYD0TEmbJnEtLSNB2WjP+SuOoJb2bY4xYKJIZnIMsyvVwpBxlz1KNU0zKAhVppc4sG1HaMJPHryOSWhimrR4yjsJ2KZcH36e2QRATLdXc23TnWjI+WtiSuFESw+JCqrE2cGmFU4WjWlyAcr9IYSlYpKR2NQuguBCpUNim317rs6U1jKEGhUy8coN/jhW2b9G3Ws4MoO39t9wabg3K8HPoiIxMTEkwcJ8cojHNZTt5VSA4mHlMTEU0m2b0Gx9MZozY5k0QjXVCMghuTek0BRv4FmmHlPizHnjN9+NZDOtz8nIT/sz/JtrUyN6uppj41RcbIWPoyStPGbknZey9kouyA8Js4wONhMJM/NjuripaUURhqOSrFNlCgxakMrBMGb8phh3dPB5ET9At5POPx1QCHAxvDiXUE7ADkcB4TmgbdgwtQkcFf5S48+wNgSKAsslZ2z3LXBfX1uJ4MNMSNfwMq0T5Bv1Gujws1+YSt/2LzH99tz9nAe+Z2vjPIuXBI/CIQttmHYag8VwKTNzoZt3GFRxsDhMxglWL6xNXvA//3EX3Gyq3cMTqPqFzOCYFGT3UyhCEYj85N7J8WEc7+qAN4zPA4ZI00Kq3VNNEgIMc2BqmfSOccuqunh/8qhINrvr0lvihOS75YkOs7Kdn0t8s2rA6GEycnx3NYP3MLZDtsOulK3WPXlSDxlqJGEasiS9+D6DmKnX0v6SjiGx1f6BDre48yLkZG2Tixffvl0BVXKv1E/p3x52C/ogb3K8yONGrSZbsEiRoMdZVNxsLrojUzMUbflzuTz77SU4MOGnaYSjKBfkkQwrGXaxzaSLGXO1966CW76fdFlW5s6XezOAXLSfymDw09s+fVQYFOk5BxQxGvKKC2Mq5jwXJ4ZwuMkxs2XsB39DT2xmiAfYPde2Jgi4DiFi72gPxNwKDcfW+CN7CqN1shSypwgIVmy03RcW8o0x+59JQD324KR7IDJ/4XYOOO5xLfaMY9yFmA40q8SUybsKL0VkiW1OyhsZYhaG0UICgs2XsN/dH3x1Mip0OMXsLMerSXutC8w0ILPxN+pq7fhZi/EXfjXHC/KfWMMEXt08GGnD3SoV+rGDKSGXKDieDR4BE18RvgAgyYJhuYva8LogiQuz/kusmJzinLs65JpkRJChCGkJRnsJcZ+cSbQgTjXpsftRdYna4Sd4sNw7yxfDU0PIdBHiNOKi2MFhyF1shqTMUYMOFDNztPrXxrzsujkyl+TKpL11UJSdQekY6xjS6bYzV10NGrKnukOZeypKTX+d9s8GQFDgDyV/VgrC/Mfqt4Wlx3j2FljwqPkXQopsnPzEHW2SMS8Wl9kJ54Ryl6WuN6oYPn+n40PurSGDRNFOt0kyjDqtD5qDFuJDW3X5cSPYaYV9hzxrVgDdh/LorgHr7oeBb6ur/Ef1Rz4wLC5ibgqJIwiDMoXpOj3QYUs4mhv6AZ8kjVEaHRjGbQrXhg71hZ8AJ2YCxppCFEdsrGAOY7XGxSMbKXHpLYarH53y1qaXvukcf2+7bzZcgJNVZP5Ijm6MNr48MSxwkAQi6zk1822Zhq2DcoGhPb2J2QaKRPjctMWmqzUz8v2IpFdwhch6e0XcKpYvjP16x/T+7FaGSi/lWRP1cGRNXhQYjxdqxuGUFn26C9NCM96lSJQmufyQSCEzL5CeLho3cM8zwgpsZhHwCPVttGNnsdAa7snmHDLAjspYUeMd+i41uDUbZNGI05FNDN36d4sywoUjN4byRFzyqZaVMahx5ntdXU0q0REz1eltioRuyT9kpg0M6Dl0Cy7rLiRtxWyGUIqDjROFgvHd82k0LUUxvnhJAo4hC1fILw6hoSmwYzpGcIIuLaYWhLm3CMKUISGG1jrRw0uvBxQLxdU5LDVYWd/k7gVtiITfyb4E4/0PwonXdoPK9OmiY1I/CSWDKlTLVsiCMMmBc5q5pEsmigsLYpNbbQBOUFp/toeUS8arj0bFXT0x/rvTlxkyhmTYJsjzOgk8z+GLICvluhhnd7G80Wl/oJjgtYMNY/dqQzIh4NTPo3+CGwkN95lBdyRkxi/oFg28P8F7sAS51T4zJVsB2q4wvQ3AAJmFt62ZBnsdmFmD4iOaxuPsFclI7/NcEQMPWZKXA8/NIwTvKh05RC85eWR4mZtvOWt9bR0TXW+G4Y3mCikjz0bDE/RMVLwyaMbSjnEd+d6cXtYhrmAbd5/RYNh8MszTBfIyM5sSukOylKlsbRtrI9yha6SC4NPm32U4HMZZkp38WpBTXl0qFKSo5re8eBrukL9+l+/ABfIVN2XyUg7cl9Xvn5EeDhvkMO2qqWd1JzFFQoxDGPna/R7sDJ/NxWoVsvtXusBwcA+GxniUOap1gRk+coxE5D34NU+SQMlDGcATZC+20krqq907EXr/DbwufpmagZwF4cpeEjVtkSqalFKNaUjqTBLBVCtagsmhAYI3nssR7EGir8aqk9agLROJ0Sjy9+FSg+3YE4YQ+g50V8R7gXyduJa8lO1b5/PXEj+D4Mfp5Z6DYWNtv98fQmzabA3Y8BUtvMAM9pMe6IUTdeQHk7FQDbaJh4MV5YJuOxq8BW1REtrecID5yPBSrDnAw7nG2DcZT2m18MeIIofgNY7T4M/ZTQxWxT5KT89mWID7lpqUjZqpopP+T8CiY1rs5DdgGE7UvSqH1IUBoraZ4imBYO46Zpp6TJXdgcLgLuGSqdU850D3dXS6Vtw3mOzQ15A8c5s2U7svw1Ar2jovykKfyshK6p2tNX7CZCKE4HfwlFXnGpMFHJgPdSUi0dVwIiqSRW5CHlpY8ToqaVSTzIr99ZAEy25c9UWtNGiXnHnS7vVzrG3C6DGNli96+0UJhHUi5DWL9IE56eapYPaB2/lBTEJFmvw0JXnJTfJsCdj/EfnqhghjwscaCRkjigtikPPtJStM9avCduU9U+uuHW+x8RlUnoT6OEkW7O/+i3kplGD1nJ+yMR81xqvFNACF2kCwTAeQRp5RvjZIKGhYOZ4bMXFojUaNVRZML4U3eK1p2Pvl7e01aw9FE7Al2FsXJ6nYu74qSPH4/OSPxkStREwt/vgb7qqSn7xI9WvSl8pUN0UjNKz1dCqHTF6cuD52Afmcoi5xzOkhvTYZqR2mD/RimG6TdRem38p7p75uWiHfPoIl5OETIXj+VyGoDezR7ROG73rFBCoa+gD8+oMhieqOrf2cm9QKJrTBqE5mmzoK76wueCi1QSdumVhUCR2mJGK1sBgSX4xWHxOEU/eBc3T9+Qscu7C5PoWLvUfOpE40cTX47ozppH2fn3ofeKNytMKWm1tmyBR2fV2RKSMURiU9EFh38yDmwTSlM3aYydie2Wx/Jd32YqTOA/UMOHbpFzLGa5onVps/OuisKZV3jDln9k5xx5jpozIxTMqA5EkBpJxC0imdjPYr7NpL8vSLgZE2+EIYgTama8Y+OX3hxC7GZ8WL7XxkUun4lbgom2eFptw//j0rMQZnogk5G8JQ1Q1luYi6PXG0MQ3DSq7x1Z6YY8p7mz3MiaphJ7fAywF6o7qjEg2l8F2kfYRh3NDLuoQjU3Osz55vtT9n6dO2i55Y77yva77/jrijhrilfUhi9BaqxdxAcFbyZAqz8mToJDGzWiDJgb9i03LlIvy8HrdJUAwLLebmdulndzmU2Mva4z5tHkWqOmOYcRS2JKkNcS160BIX7udFtdQ02QFXx5rnxE4HAgP2REYV98AaH3l/N2FSLhfa8j8LC2a2Iu4zWkL7yHhyZdoYkcmX7nR1hMMXmjstboxGTWCVXPDUkOAOBWe8AxVpD36AkChoApNknsONyO7bfxpxPpFXsFi04ITrz95/xqWRZT6O5pEbyJdZy7hoPDiRnqFcFHBbY3eh/JzFzGQSaZLjDbddE9+JIxA7JaU8IFzh0hlzmlKwSeZdpXA/gnH6wP29uUXRXfXZKskmuXxmT1e8e0r1kDVOSOrIf/1Jc9n2dsjdSaceuYroIOD3gZZNE87zDuSGWYtsDpB3gS5C2fTmnt/P2HyEB38wD2ebcs+vLoHl1XdJ4DnHUji72AX6PhyxnYKc5V0U82zR9otKGv05I1gXmysdKX3OK3dwGwFt6krhmJIx0ctNwy2fcQe6WDk220lUuCzyK0QdqvEpfMGaCzd2wOaXRLOPmDMXzYYyOBIas5cf1+9caPKE4e3OHX3TYXrmR15a9i8Wp4cFnuOsRHNcoBAOQStsY6bW8IVmhkHWUypFSaA3Z/AIsm0VposC2ha406oSTQOELuFktnAtZ8hpQukDUM1D25fY/mnUvs73YIWcmq32UcJ0+JpcnvRn4UaYJcy9NiAWBl9uHrTJtd9jYxj6C1Sjcd2sY0beNDU6iL6ygOKIGxYZK1MDqIj7tJR9vwjNMAPNMCSFatMV25ZRv3+a/3acvGJBlerti5aEkLCEDo9kWnOMjhObLGcMcxFBA3+UpA21d0b1lAe3yW8a5Mb0cjGXxaiFkshyw7vMBeLqcRpXa2shZFTPC0YOrYubhh6ydrxIO2AEV2zEyzq+eJSVS6+EsztpH4tLeRbq5UHCyhJfvGDyJuSzDqiGYFWtxfwzXmAny7nz2H1+Ozdk266hUtLwUUUg76/m3MybMFy1aXmb10+yK09FusPo5YhOB4lScJqEnCC9FC85YTZK+sNizKcr2tJPuSpH11nfHp1bvjbqnOPfi0SXOGS27dmQmBW1Vw7Xw/mejKlGV0WLigpV490ZxHM3BeM+J9h8GUdcZ6R/Z+vgGCaGLZlT856YfT24Gaki8CmEo4KXheGdceaCoFTtrjhsbDaD54+Gc0lw8ehOdUepls4Yzox7VRhKEyqk9xkRK1RZeNn15gIlCiWCwmTeIWAHD7Cg6Qns6NsYqjMXv2mMsGa2Nc4rTmPW5bRBzUmGSIujKPuZW+emXUzmnSeQXS1zmYtIdr5wsspPZoc/RsGGiTv5C82sDBXDFp2G6p1BHvXXTd7g2KGoRB5hM7pxW51ND/sLdvS4b2a2tdocz5SHWhwN3WC1clAFIlfNuc6Y4CCeMiFXRDKmxKK1IDjdWCyL3qSnL5xt3rleMhp/MkN209WSP3MdBN4arUPDvI1ajOpkL770wUgL8JhZwFhKrJ1sZeeXbHNNUZoxPBgcmPAzFG7OJz268bsrcG2ueBUl0LPVaRNB7xUN45v4S6iQDxiiY/lFFZOFz8OiZnGuqwxmHtKyMekDj69pu6+qR8vIQX1o1LSCsIe+SjWmQ0uKCalGU5GaLrKM5TJhOrYwwa4NSkxhamY7HY0xOR37/ozh2e7VxBB0KLJ8llS6dftG+2xbRNBXYHb+3FPyztMSetCYrDBN6SQpivmVIyyhON4MoQGumIZcmaxTpNsOJHuJDiPX0MNJ97jRsWNifGXs+eYySun2a7a/xQ0rttizmcrrHUd0e/69atxXLW5BY//oxuAOjmpcmDWWxkay1hztA6vaw6dEZ3YOfvLLyN7DJtYjfLJiRpsgUSjTrQ/KcGBs/6Ja08wF4WgEqDvjIMgdLJmzyZg0KnVB3gLDEqXz3C2kksgZkRfxt6aB2z8GgvN2Ix/nAHBNQiEGi0nKcz4TiRhL+RQAyUJM2s5baPXrGjsJDfuLwqP9V6agKKDrTCWRTKUd747M08jAwNFdji7QbhZ9gOHMyJxFVC0SI7tnPCKLluv6cycpdY+V0x3/0ubINPOUFC3Md1y+qkVej00KtYr7OrkryUw0bApmXXBWz7RqRUry1HHGypB+N7Ipj5gTewe9WChQ6/a+VjrDcN4SK+1OPKW46j5keQ63LxxRq+OSDyUmzZ2gNactkONT5jc46cMnD+otNcPOsZwguUKr6jsD6tgGuhHIy2ebRZEYF1u3h6Mg+myaOP2kzWlH0MKch1tyY9laiGF4ns3a9C6XfCEuloVdfvdl8Cm44P19PgJsAB+3JxpgNi/GppkHT54eubLD49RlfHVMsvtG75nIu/FAQc2WkKrotEsSzsusSTtSCzqLczQEfLPLDW4Xs7hmGDYzbS2I0DM43v08HvkgNcUXkfytefaSBSMqe1eyQ6MXjahK09biHMp33TsX9SrAv6GX8BIlSfcsirLQkHnvJ5+tJLkxCtxC4JvBbTLQe+1wX67BR1tcBadHB/qGvTOa1Z9Fraklkt+HeVWO4FsfPtfNBmBSPjhmZHxbefQAABarSURBVN0BPwsoHytKb1tIXE/UvdmIaUoKEa2rKFSEmuaL4dIx5bUKi2vD5DQsLbQ87TmnmH292XF/r1UeHGZ5GM9Nbix2852z+eH8hSq6N93T8LaQF9t8jnZkHMNnnUcuBxO2umg8F+OyYtYOvsRHv8epyGOqIGBmEtN+tj27UEl7RbOposCvuQbPc8jzuxtWXySV9zrjubR4isRDTCAY7n/dv6k5htVdD+3rzVH6rNQERh+16Rs3jn8iKYUkvfyCh4DYw9nQbDM0pn7BmR2m1+Tou3R4dDeUIVMNqOHuqWJeqhqIz+JCoLlTin/3rOpGkkh2+8wLPaahO7PRs3qJbWd3G18f0utXlQy6n7zHX40OmIR5jVum8TOdwMM4lQxtCjxMBawb4yn7MWf2I2ksWfVxXu64oEvYcGV0uHOD88xUUUKwaaQvbwc3vS7NA5+Ew3xh0RIz/2EadNZ+zOh3LuQemmBqZ96nhuCq21m/CZ5MDIdIIoS2mSPyt8HBzl1NGtth+91thw27r5TDa7JIAFrQfp77YSwenScpnzde0Ubul3nC1j7zi/dtg/x2f6BPnZnkk8H7/wx33/XwqBPKO0XUEyZkutQe0w4ld0dDqhm33sWYyQzoovsumSuHibzX/NzGbnzz98GUJgeOU/3LDFOwXNS3dzBrrypeshwGAwpfkkWdffJUcG1LwqVwTym4QHPl24xHZGqYXM7XTEyf9xQIGh/KMGzmSSn5RgwWsYJp+nyulX6VJnyDfaW80czP3BEd2E9fNdRg4vy0UD+OkzvK41hDsY9ZHMEiGIlP3vF0kml4OTZ6zpxUoY9n7xxlHWCYLYwemJ+FWL8HUi+50xw+C3zQaSzdf9O8QfR7cFD2mLSPbjguzEEh0x7Lm9tkU2UmWjWD8PCaGbpOonKlEQepk9/d0RR7jPALDAeYrNUTrfDkp2QSg/5LBeZmxnBVDd3XKTgRxu+iBNwLb+FdQXcPnPq8R4OmGfMba5MZEGMOs+n1s9ca5wEZWx3qlDK7aFK8RLcrgICTt8w1VO9JrFaA4XHkVfLhxeGrjxg65/aTl+0Ob7PeZNEcZ3NTCF2uosoMs71yLypZgR0/TlBMyewAVcJenrxlG2qscndc0Nqe6jX0mkeHHZH+96Q88xYom9HoGjt16AtusbLFf7gu2zc5mU/gtWPf3gXMNquat/gwXKd19LEO6d2zZZAQs58kfsvoTxkRdJla1YqeXWpdhJYyxrpBWvJxqxeq8fJ6YQ7VTwPgG08VoQNv2tALYlSpeD1Q2g/LLB3c5Gf76WK+LClpMVZGlLIUahCUWdvozVle5rZxyVyBIp+BG2X/OdUBFyQb4+Lyia2yeFfTU54NUHMRUNwDgHJ7nBqkiEKH4k060IQhSOX0RxjeYBKf28OltN3ddYVtPbVjjpi2GipzQUJOZlw7bCgbSDJlOIhtynTwnEnLNtpc2NryBSiJAeXAYrJCPmvc0ls2hxvABBEWIXjBxsjzM4Yhf56Ky+1rmtUz1DDc3ZPqU5qUqwET6Z/vIpNUlzln6qSNB8Osa2KCa7nBXWNAcSwC84mZ9Nd2rauBPXKXNuydSUcTAkfmMdbjLDGcAvKbZIPPOIgy66WFO0eNiM3nnYv0h1pbSbrj7aW27sI3STUx5eMsVC1cKlPMtiSSdsm8zfFqhKLnp3RCrWEIEodIBqizBJeN4BkrvFtZow9/TC23uNFYjlPmwBk114TdyMdjeQsH5yOGImcgH76IjN7hhrH2Mg8+vqpOe3eWu1Mako9nf7u6MyjjLgQTap84U4hCJbJPzahFckXEj864G6U6OPjHU2hkTXDPhBP0VcTtCpxuuJfpLu422Hy3RiKMW0nXRvuZ6jzrndLWhhI1tL7r4h7cC9eJ9ejMNhrXMyN9lIomF60o2zIUic6H50yWeWkfx2rNAlypIs5SjgzyzGdj4PV7mPMMMCucudzzaj9rVRzWHEOICzY/V5eZSS+NQjzMFofZhCHFgNx2Pvgos8fDKFY8bx/6W00tOXrIJh55j15OIaPLbjSTfRDjJ1EY4o68RRj+0FmkHufwyra8P2Eo79/nnmRAxjIoI5+jTkuIjKR7aVZYxpZVQ6lEnvMSkSlIVYYjhg5npKp0KciYjkmMttWg9gJtFIwn87+lGt9VW8WEKg2eFOePDNUXNspevTviJLqVT5P0yokiLVmEbnl+WWY94dLifPGjH9d1AYB49991sGUG+9wypXRhaEmeKlQM3RIPv1QBnoSdovsmD2irbX+jo6gM8LSEF9icXB+qR/bRcJqWT3OHJHCwszvNcQ1rQzlMGG7K4URxSMzQtm2RYV23558r44fpS97dWoba4cG0Whvg7hWkfxTfDK0q1t8jTCY44dzpe2rH5YwCKwD9OSE2kMJBkJ4q2Mg6RcMkWK9kQHI+NghTd8qEoRrbJt7f/M1BmbI/ynb42X649d7x3/IkH6eoF9spiLI8i6GX2SjQ4Xwg4C91j1LOcmuDqdpHczcKsDnBdnJBbaDQYrRERmXdF7vRaZOJkcluuAgeHE1pxNA52BpPTpX3dHQHR1J2feMeeAv62S3emskbZgtu+TSXEF5j5BFCXbKQFrFpgyoU71AM8jwwAXM/PI6+69skQqc8OXkXg5yFjbcZka4EsXrufkqMCMiyzRFoiPyojPVe07RAPGU6WQFMouZjisIr3BT39rrm/cyL105wpqcqWMnlWP5Stj0OoW27WKUUDk1gq24lhIc+ZXf87WUSqvuKIcC3YTbSZC/m9YiVibU0dNn7C/QjzksTQhVxr6xMSPVsKoaf73/d0GtDXj3HyRhTiQ+Tl/mY9dqch+YUmBjkuGI0FpkhvA0i6qOiUI8CYSragcze1uDC9Dpi6IqVC8ikrK4VDTJop3bYhWZc+eqyPTy1nZybnnqkjH++35cM81+S1y/GBmKdhnEaJUnUm7Z2T/lCam9ATnRk1DYdkxGu7NU72KCxImanxNByP7eYveIQkUEtku6ZpLFG3LVUPK8L+SbPxqXZ02bD+Zk826jyVFHtlF1W/XxDsxW8MntTVJWJSAhaOck+BN8mpKQpZCYOVeF911yqjB3qNyCF+SJeJ6X/whavxkmFrdUB6lGibCyrUCcHUTMqq7KhcPdUNjIphSSyzbGAE5nELVRg1eFFz96fgZ503TsNUL/Xpvq4HdrUNlrjVOBhbJzrOzb0zsvN5VFjHj+DxZ+E8RVvfKz4kJ2qX7AD2RClkPRTG6Xj6IiJQpHQN3W5BcekSPyCQxpKXpUkvDw6m75N+J1etJs43WtD9ioy4tkzKux+pi8pOWOUEseowlFihhkw+dmjB829oKnWdgrdMkscgqXclxzg0k+D1haJblMSvSPqdiCdls/UZTRX96GDxtOtoQG4y3CUBVo6sKaXyv0fQEkKfHjxeXj3jlwigbTkyb2BxNV/K8TBFUismZtIrcxTLxw56VgDdtxBZ8Gx8YdxKAzTpsJ1fgTbidHfUcjOnFlj8Etrou/CdFA9yUenCrGE0JiINcRy9r6F7UeQSXBP919cdt/XoDKNt0IXNTN3jc0YekLmU5yqk2Hwk5GmhjQO1t2a11XKsoVNWzoM46mCnG0wfXesnGQ6Gk+OL6dITMxQ7Rb+1KBEfgof/CiP3eLnmwFzyGE+o1fvcW+/041KzOy+rVtvD4PUMiHtkFmEMAt5cEHL1DWxrhvcalee45pdEzPR1fvUQwMOZnme+LCZwh0jQL1157d4yHqQYSWnjuoSn77fTBiaHHn2S65tYkh8+p+SAQqogi5L7J/YvjM6tNLCSbCDX0F0l2+EYNSxxqgPJly7PPV/ZYunFrwoBIHDQvgm5LlkzIMVnY0HObi6nCWpwMiK7/dobaCtwMvVk8YsxGgTPSXTBP3N68zKBELk6YsnunCJjTFZnwi2QCWjpwl07FGe2vB4eJ+lqB4zLUfWFNwdF2OOgbw9lvEFY8q7qKINjGX4hS60Vne4dU+nGVmU+pGGTSqZry6RM24iH612sATM+p0YsdqMNt0mFLqBZKSovTGaM4n7VDdw0OjBGXX1CbPyHhDtuIi+7pkZfoqTaqrKOWRW+XMtsJ5RJHWkPIbE+WlFetljA3pXovIhEnbkPSnOfOqHubY0cYG2mj5HOrWBKhh3yVFbRLhOumde3RFJccezAaeUr3tEhm1NC1wWuBVNIE98lmWmquMv8i2/gGsBSXEPXoNmFNtWSxgD6chr90hHRGBqQ3TM2LTYDj3dAor3cVbZu6o3CuS45PTWfBlsSTEEu/SmbtbkaR7KSRWB5Bs5hZMY1V9ry14N0OThgaXsZhaZHUJqS9rp2W2yElPQYIUNUC2NwrqFZp2RGlkumzE9K2zFbQz7k8eo16TRtVWPiiyiLzJrBFD/u8Kxil9aQMQzCIL6gdlY+K6rrrIddFFU3j89LU/0nGkK20rqgRBiHAY6zk6rKYby1mUGUNnSyIZnAVApD7N87etxcwD/hGOTg/SbmM0wGP1lhxflGeXE1kT/f/9MTcOk1ShqrWweyVGBbOXxpNJ1ksVtUcSjqsDbJdFcXTt51rTnp8xbnSqjoyScNOnjY+A7OWGsRY6KdGgmAo7w7NfPf5DRcClvd4/Geex2fMa7mA9jW/Z2GJrcdM0WR6vvSrC+320OPRFNUYydYpu2wfQd2nbLBS3JKOCNuS/AU0U6CloztA96BKWiPh6+OEDlx7ACHW0+4Gw1iojYVDRKWrFCTrZnbL+tLnSsapJLptCydz+dwuzwfhPnE5lCbsoUXTRCkl5nJNWp4DCa2xg/h4TZw06KUTC5m2RW0La/cyQSNxTnnKqxJiHD4eWiwQFd47i8m4RDg6v28vFmmjxSsZ7C3XpQRk1qin4TxozXA2gU0/bKPbEoGCP0jjlmWHiBX4o0n67lduEm4UUQpYcV+nvHdyDw3zYD6QKx07gbJEptSFZcHSM26rDI+JZclSkx7OLc7k2qiXLEbBRRsYEJw015jxpbSsWwoa5SoQRLR3T0UMcxK33b6EHhUFNihiaugOaDC3a7W4iZWrQ7QpxsNfzu+bmb2uxbOLSOowv/psbc5foY23C+a82bOYpjGolJ0wim1aFjACvsuzYk9JAqdLGAisa2IKVUc4v0HJUuJlJRx62CbldGKlbeHg0Kuu5+SMduyrZx5ucE9hifHdeGwxcgghK8y075LqSRbPFEI+7M7bVwQfd+DAdukZr3RZblWXVaT4FsFO7KFQrinVFfb6lNATXbltK2bqooiqpanGoKsyGrEV532M9sjRiGZl+DvEqh7QRASA2KXWC86rHci4jVcJsKjH4PPCgVjTg7i0+OdVCeJLDDhDjGh3MXOJZjbXTAUk/tibEmUKoEcYLBSKOkStum6RImJlJ3tx+qkieGM8kRlCl7SsGP/Q2h9HB0ellBcPRz3++YwNkbbFHTEyP7G3j5gk0q7X97HyLwAydIv4whWqbQ289J+qCk93gCemqbrKf3Ule0KVusVQ5Td3oSdTeg5lPT+Q5fN6+8Dbyeb8+INYBLx7LMvY3+JsakbtlERG0BksrHezYOv/sj5+fdMGF2mANtJfW4rbNg9eYm1Y/ORV3FrcsbWj3FgPSOSZDIQ7KfGhnvDr0Nkq7MUkCtjbvg2ysBmtpvc5kZoiFCV4zfGExvQLbY2JNXpcy5KXjfJO2FIZcNe+BK+7ZKjt9tpjsCuJCy5855vwMlzjbZN45FegdqPrA9RqFn336IEu8XcRPA1s85/AEuM0MNKvflF+zoR1DzuMny1y5G3wOr2N0ckGG/fKbrG8hcGa0+l6L8u9D3SVwwLvtHz5LVcVG5lfp9jvAPAM+1VP74ydxBM2Q5xp+Onvg3IYATiMlv2BOf4RTpx6+zqNH1NLVUQcmQRihwC+iTk5/P6V2Krqb5F3Uw66gUhx14WXNLfuCP8OrM6fex+w8cWw0+e/2tk/jhnj0dw9m6TckR6bsQjjv0sb1wSd8mg27PmwF5mNcDb1tRuPllCMkibWz7WfjdGMXPwRYi532JvgwPdPZ4OksU8uy1WKhVp4WOox4MwbPUnegtxXPDPTusjlZwI19uBPCqdH9SDD49Hu+k1msN9wuTswwN3sFNl8RZHyOG9UKW+sQQh0+vdooI+mEPrXfjHYHylWcQWgZc6e8i8hHkMvNVXGUa+bwJEnwNIcs0vtywwJAvXrUod4uNRljHsmsLl9TlyO6L5yfsP1NJeQq8j763PwMQ+/G+UOhzjCKTQAWc8FmPGF4XGBpnREXvWjeinGBTD9E50RgV7xdRjoiZofZdrOGPQrPT+eEXn3CEY1kLY2/XYznT6xrC8d43UcyV6okJbH/v6YuSjdtrY0OACGeZVr5PLPyTkOEiOmV6gc/v2XqAYY3BHZwsMVykSZShjHzRzrWV0c1U1gg71sIkq14PSAGAmrrg8O6bPwy3A47WdjoQ7W03Jl4zwIsrxAmMI4bNHcPzKThmIqwBuzG12xV2NjidHzG8NmLfMlUWWq/m2m+qtD8F6hbddvx4v3ffejxSFK+mhvIva6gewLigkEayKfgPaMtWnM6nSGzpy5NLjA9BjqNE+p1zzr8DgytaLpf5y5TOQfcxyzYWf4/nXF2PEJ85JtmNhhZyuBfpakIVTWxOjuuMpE/P9HHu3PA6tnfxrx+M+z3ocOs3rgPdSZ+dDXemWXNZNy6eQDdhC3oWx5dcaD21EekNJn30/ZgP4ygv1Wu8qvWPmko/hjPGu6BvNsHlSQGuiD22OmpM29BRRik0j+lC6tZ1j1vU2DyncEs1+7wP+b0OBfkaEDParJyMPtYSH+vhWMawKf5pHvoE0BIMUpj8CK0WgkM+93VVc1KK2lunoqiphwxtzN3ZNSkU4/Qhb3lzNIq+b88xn42ch7V9G9pLLU6EAvDwocVBX1+1H/bb/QcgjVV5yCKMD787vWPAI7k12dOjzgyxW8347+djZv9B8LEiaZmdJG6KZO/P8wArP/IuEv5/Z5N27U2HyBeT8i22/7S2mEEbgGurb0//sJr2AwDD1k+TXXZj4u+PimNyhcLOHcPzH7EFfxoifI6MI1OdURQlu686NH0D5MCXVYjsnDq1zP5bBJl82J1yBJm61UCK/jddqgKCg40LJAVThcP/AjT4WpmHmHeZ83tS/LITZbURXaxXh8zHBXH/Cw76FqwCm0kEEaEuwLdyz7jf+leYqyUxecgrpCKKjm39v+C8nMDaMrMiLsMjNGryDhAk+/nEeYB13GxQ1fod5cp6/UuHif/TMEBXCTjpWi8SHEWHDDntz0QCNjr36+wlBA11u+yK0/2vpXH946DrvDgmOUXQs9HqkWaLI302nNw2x7s42fAM4yRZIXUgxrBK9jrqGtDirjdkJcn/En0+wwD9erIEyi+Cy0aNTgwHjPs1HCYGFRUV7K4K42KNekwUq3OtbdNCoZXuWjiu3p5y9L8FoMB1pCpJBl2oV3sUX45Ok25wZ9UnNOxTXCZSmaStd5JRWcSQGbb3Yl2OYhSc+/9Wg/lpUAsMQWjNc4YLcgNeZw3elx7yOUqcMRVve/DByth3/QoOznGJ9v6c7P9Z4C2XDaZzRWgYQPeBzmNbowU1WgkYVkeqp74TFTqRoPvLJrr+30JQgBXDKWfMyDNwhlylsRsdR5vMZJs1xRV04WCS4ZiG/5uM8xvg1eCI8Npdq6MYQ3swOeO5ZL5opPU/o7n8EZCz8n9ZEvyFv/AX/sJf+At/4S/8hb/wz8D/AxsnZjOSyeTPAAAAAElFTkSuQmCC',
//       date: 'Jan 2023',
//       url: 'https://coursera.org/verify/86RKA4535T5E'
//     },
//     {
//       title: 'Explainable AI: Scene Classification and GradCam Visualization',
//       issuer: 'Coursera',
//       logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/97/Coursera-Logo_600x600.svg/200px-Coursera-Logo_600x600.svg.png',
//       date: 'Jun 2022',
//       url: 'https://coursera.org/verify/CWR4LMAFEJFK'
//     },
//     {
//       title: 'Fundamentals of Deep Learning',
//       issuer: 'NVIDIA',
//       logo: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQVy5uOcdbHPXlO23S0FfhYrA7pv3NtsHxV1w&s',
//       date: 'Jun 2022',
//       url: 'https://courses.nvidia.com/certificates/6d315aaa86bb486ca9999cd529a9f3bf'
//     },
//     {
//       title: 'Google Data Analytics Professional Certificate',
//       issuer: 'Google',
//       logo: 'data:image/png;base64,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',
//       date: 'Sep 2021',
//       url: 'https://coursera.org/verify/professional-cert/94BE3B99RVH4'
//     },
//     {
//       title: 'Neural Networks and Deep Learning',
//       issuer: 'Stanford University',
//       logo: 'data:image/png;base64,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',
//       date: 'Aug 2021',
//       url: 'https://coursera.org/verify/NSG3N7PSEWXD'
//     },
//     {
//       title: 'Dimensionality Reduction using Autoencoders',
//       issuer: 'Coursera',
//       logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/97/Coursera-Logo_600x600.svg/200px-Coursera-Logo_600x600.svg.png',
//       date: 'Sep 2022',
//       url: 'https://coursera.org/verify/autoencoder-cert'
//     },
//     {
//       title: 'Exploratory Data Analysis for Machine Learning',
//       issuer: 'IBM',
//       logo: 'data:image/png;base64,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',
//       date: 'May 2022',
//       url: 'https://coursera.org/verify/ibm-eda-ml'
//     }
//   ];

//   const skills = [
//     {
//       category: 'Machine Learning & AI',
//       icon: Brain,
//       items: [
//         'Deep Learning (CNN, RNN, DNN)',
//         'Explainable AI & XAI Metrics',
//         'Knowledge Graphs',
//         'Time-Series Forecasting',
//       ],
//     },
//     {
//       category: 'Programming & Frameworks',
//       icon: Code,
//       items: [
//         'Python, NumPy, TensorFlow',
//         'Keras, PyTorch, C++',
//         'Data Analysis & Modeling',
//         'Feature Engineering',
//       ],
//     },
//     {
//       category: 'Other Competencies',
//       icon: Target,
//       items: [
//         'Research Writing (Journals)',
//         'Academic Supervision',
//         'Project Management',
//         'Technical Communication',
//       ],
//     },
//   ];

//   const socialLinks = [
//     {
//       platform: 'Email',
//       url: 'mailto:dost.muhammad@example.com',
//       icon: Mail,
//       color: 'text-red-500 dark:text-red-400'
//     },
//     {
//       platform: 'LinkedIn',
//       url: 'https://linkedin.com/in/dost-muhammad',
//       icon: Linkedin,
//       color: 'text-[#0077B5]'
//     },
//     {
//       platform: 'GitHub',
//       url: 'https://github.com/dost-muhammad',
//       icon: Github,
//       color: 'text-gray-800 dark:text-white'
//     },
//     {
//       platform: 'ORCID',
//       url: 'https://orcid.org/0000-0001-9186-6392',
//       icon: BookOpen,
//       color: 'text-[#A6CE39]'
//     },
//   ];

//   return (
//     <div className="pt-20 sm:pt-24 pb-12 sm:pb-16 bg-white dark:bg-slate-900">
//       <div className="container mx-auto px-4 sm:px-6">
//         <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8 sm:mb-12 text-gray-900 dark:text-slate-200 border-b border-gray-200 dark:border-slate-700 pb-2">
//           About Me
//         </h2>

//         <div className="flex flex-col md:flex-row items-center gap-8 sm:gap-12 max-w-6xl mx-auto">
//           <div className="w-full md:w-1/3 flex flex-col items-center">
//             <div className="relative mb-6">
//               <div className="w-48 h-48 sm:w-56 sm:h-56 md:w-64 md:h-64 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-xl">
//                 <img
//                   src="https://raw.githubusercontent.com/Salman7292/Dost_Muhmmad_portfolio/refs/heads/main/12.png"
//                   alt="Dost Muhammad"
//                   className="w-44 h-44 sm:w-52 sm:h-52 md:w-60 md:h-60 rounded-full object-cover"
//                   width={240}
//                   height={240}
//                 />
//               </div>
//             </div>

//             {/* Social Media Buttons */}
//             <div className="mt-6">
//               <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-200 mb-4 text-center">
//                 Connect With Me
//               </h3>
//               <div className="flex justify-center space-x-4">
//                 {socialLinks.map((link, index) => (
//                   <a
//                     key={index}
//                     href={link.url}
//                     target={link.platform === 'Email' ? '_self' : '_blank'}
//                     rel={link.platform === 'Email' ? undefined : "noopener noreferrer"}
//                     className={`social-btn w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center transition-all duration-300 transform hover:-translate-y-1 hover:scale-110 ${link.color} bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700`}
//                     aria-label={link.platform}
//                     title={link.platform}
//                   >
//                     <link.icon size={24} />
//                   </a>
//                 ))}
//               </div>
//             </div>
//           </div>

//           <div className="w-full md:w-2/3">
//             <p className="text-base sm:text-lg text-gray-700 dark:text-slate-300 mb-4 sm:mb-6 text-justify">
//               I am Dost Muhammad, an AI researcher specializing in{' '}
//               <span className="font-semibold text-primary-500">
//                 Explainable Artificial Intelligence (XAI)
//               </span>
//               , deep learning, and medical image analysis. My work focuses on
//               designing transparent and trustworthy AI models that support clinical decision-making,
//               particularly in areas such as cancer detection and automated diagnostics.
//             </p>

//             <p className="text-base sm:text-lg text-gray-700 dark:text-slate-300 mb-4 sm:mb-6 text-justify">
//               My research integrates interpretable neural networks, responsible AI principles, and
//               advanced deep learning architectures to create models that are not only accurate but also
//               explainable and safe for real-world use. I aim to bridge the gap between cutting-edge AI
//               technology and clinical reliability by making machine learning systems more understandable
//               to healthcare professionals.
//             </p>

//             {/* Quick Info Cards */}
//             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
//               <div className="bg-primary-50 dark:bg-slate-800 rounded-lg p-4">
//                 <div className="flex items-center mb-2">
//                   <GraduationCap className="text-primary-500 dark:text-primary-400 mr-3" size={20} />
//                   <h4 className="font-semibold text-gray-900 dark:text-slate-200">Education</h4>
//                 </div>
//                 <p className="text-sm text-gray-600 dark:text-slate-400">
//                   PhD in Computer Science (In Progress) at University of Galway
//                 </p>
//               </div>

//               <div className="bg-primary-50 dark:bg-slate-800 rounded-lg p-4">
//                 <div className="flex items-center mb-2">
//                   <Briefcase className="text-primary-500 dark:text-primary-400 mr-3" size={20} />
//                   <h4 className="font-semibold text-gray-900 dark:text-slate-200">Current Role</h4>
//                 </div>
//                 <p className="text-sm text-gray-600 dark:text-slate-400">
//                   Research Scholar at ADAPT Centre & CRT-AI
//                 </p>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Education & Experience */}
//         <div className="max-w-6xl mx-auto mt-12 sm:mt-16">
//           <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12">
//             {/* Education */}
//             <div>
//               <h3 className="text-xl sm:text-2xl font-semibold mb-6 sm:mb-8 text-gray-900 dark:text-slate-200 border-b border-gray-200 dark:border-slate-700 pb-2">
//                 <GraduationCap className="inline mr-2" />
//                 Education
//               </h3>
//               <div className="space-y-6 sm:space-y-8">
//                 {education.map((edu, index) => (
//                   <div key={index} className="relative pl-6 sm:pl-8 border-l-2 border-primary-500">
//                     <div className="absolute -left-1.5 sm:-left-2 top-0 w-3 h-3 sm:w-4 sm:h-4 rounded-full bg-primary-500" />
//                     <h4 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-slate-200">
//                       {edu.degree}
//                     </h4>
//                     <p className="text-sm sm:text-base text-gray-600 dark:text-slate-400">
//                       {edu.institution}
//                     </p>
//                     <p className="text-xs sm:text-sm text-gray-500 dark:text-slate-500">
//                       {edu.period}
//                     </p>
//                     {edu.description && (
//                       <ul className="mt-3 space-y-2">
//                         {edu.description.map((item, idx) => (
//                           <li key={idx} className="flex items-start">
//                             <div className="flex-shrink-0 mt-1.5 mr-3">
//                               <div className="w-1.5 h-1.5 rounded-full bg-primary-500"></div>
//                             </div>
//                             <span className="text-xs sm:text-sm text-gray-600 dark:text-slate-400 leading-relaxed">
//                               {item}
//                             </span>
//                           </li>
//                         ))}
//                       </ul>
//                     )}
//                   </div>
//                 ))}
//               </div>
//             </div>

//             {/* Experience */}
//             <div>
//               <h3 className="text-xl sm:text-2xl font-semibold mb-6 sm:mb-8 text-gray-900 dark:text-slate-200 border-b border-gray-200 dark:border-slate-700 pb-2">
//                 <Briefcase className="inline mr-2" />
//                 Experience
//               </h3>
//               <div className="space-y-6 sm:space-y-8">
//                 {experience.map((exp, index) => (
//                   <div key={index} className="relative pl-6 sm:pl-8 border-l-2 border-primary-500">
//                     <div className="absolute -left-1.5 sm:-left-2 top-0 w-3 h-3 sm:w-4 sm:h-4 rounded-full bg-primary-500" />
//                     <h4 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-slate-200">
//                       {exp.role}
//                     </h4>
//                     <p className="text-sm sm:text-base text-gray-600 dark:text-slate-400">
//                       {exp.organization}
//                     </p>
//                     <p className="text-xs sm:text-sm text-gray-500 dark:text-slate-500">
//                       {exp.period}
//                     </p>
//                     {exp.description && (
//                       <ul className="mt-3 space-y-2">
//                         {exp.description.map((item, idx) => (
//                           <li key={idx} className="flex items-start">
//                             <div className="flex-shrink-0 mt-1.5 mr-3">
//                               <div className="w-1.5 h-1.5 rounded-full bg-primary-500"></div>
//                             </div>
//                             <span className="text-xs sm:text-sm text-gray-600 dark:text-slate-400 leading-relaxed">
//                               {item}
//                             </span>
//                           </li>
//                         ))}
//                       </ul>
//                     )}
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </div>
//         </div>

// {/* ... (other parts remain the same) ... */}

// {/* Certifications Section - MINIMAL CIRCULAR DESIGN */}
// <div className="max-w-6xl mx-auto mt-12 sm:mt-16">
//   <h3 className="text-xl sm:text-2xl font-semibold mb-6 sm:mb-8 text-gray-900 dark:text-slate-200 border-b border-gray-200 dark:border-slate-700 pb-2">
//     <Award className="inline mr-2" />
//     Certifications
//   </h3>
  
//   <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
//     {certifications.map((cert, index) => (
//       <a
//         key={index}
//         href={cert.url}
//         target="_blank"
//         rel="noopener noreferrer"
//         className="block group"
//       >
//         <Card hover className="h-full transition-all duration-300 group-hover:shadow-lg group-hover:-translate-y-1">
//           <CardBody className="p-4 sm:p-5">
//             <div className="flex items-center">
//               {/* PURE CIRCULAR Logo - Simple Design */}
//               <div className="w-12 h-12 rounded-full overflow-hidden bg-white dark:bg-slate-800 ring-2 ring-gray-100 dark:ring-slate-700 flex-shrink-0">
//                 <img 
//                   src={cert.logo} 
//                   alt={`${cert.issuer} logo`}
//                   className="w-full h-full object-cover"
//                   onError={(e) => {
//                     const img = e.target as HTMLImageElement;
//                     if (!img) return;
//                     img.style.display = 'none';
//                     const parent = img.parentElement as HTMLElement | null;
//                     if (parent) {
//                       parent.className = "w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 dark:from-primary-600 dark:to-primary-700 flex items-center justify-center flex-shrink-0";
//                       parent.innerHTML = `<span class="text-xs font-bold text-white">${cert.issuer.split(' ').map(word => word[0]).join('').slice(0, 2)}</span>`;
//                     }
//                   }}
//                 />
//               </div>
              
//               <div className="ml-4 flex-1 min-w-0">
//                 <div className="flex justify-between items-start">
//                   <div className="pr-2">
//                     <h4 className="text-sm font-semibold text-gray-900 dark:text-slate-200 group-hover:text-primary-500 line-clamp-2 leading-snug">
//                       {cert.title}
//                     </h4>
//                     <p className="text-xs text-gray-600 dark:text-slate-400 mt-1 truncate">
//                       {cert.issuer}
//                     </p>
//                   </div>
//                   <Award size={16} className="text-primary-500 dark:text-primary-400 ml-1 flex-shrink-0" />
//                 </div>
                
//                 <div className="flex items-center justify-between mt-3">
//                   <span className="text-xs text-gray-500 dark:text-slate-500">
//                     {cert.date}
//                   </span>
//                   <div className="flex items-center text-xs text-primary-500 dark:text-primary-400 font-medium">
//                     <span>View</span>
//                     <ExternalLink size={12} className="ml-1" />
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </CardBody>
//         </Card>
//       </a>
//     ))}
//   </div>
// </div>

// {/* ... (rest of the code unchanged) ... */}

//         {/* Skills Section */}
//         <div className="max-w-6xl mx-auto mt-12 sm:mt-16">
//           <h3 className="text-xl sm:text-2xl font-semibold mb-6 sm:mb-8 text-center text-gray-900 dark:text-slate-200">
//             Core Skills
//           </h3>

//           <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
//             {skills.map((skillCategory, index) => (
//               <Card key={index} hover>
//                 <CardBody>
//                   <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-primary-100 dark:bg-primary-900 text-primary-500 flex items-center justify-center mb-3 sm:mb-4">
//                     <skillCategory.icon size={24} />
//                   </div>
//                   <h4 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 text-gray-900 dark:text-slate-200">
//                     {skillCategory.category}
//                   </h4>
//                   <ul className="space-y-2">
//                     {skillCategory.items.map((item, idx) => (
//                       <li key={idx} className="flex items-center text-sm sm:text-base text-gray-600 dark:text-slate-400">
//                         <div className="w-2 h-2 rounded-full bg-primary-500 mr-2" />
//                         {item}
//                       </li>
//                     ))}
//                   </ul>
//                 </CardBody>
//               </Card>
//             ))}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default About;