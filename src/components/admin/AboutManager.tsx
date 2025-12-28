// components/admin/AboutManager.tsx
import React, { useState, useEffect } from 'react';
import {
  Plus,
  Edit,
  Trash2,
  Search,
  GraduationCap,
  Briefcase,
  Award,
  Brain,
  Code,
  Target,
  Linkedin,
  Github,
  BookOpen,
  Mail,
  X,
  Loader,
  Save,
  User,
  FileText,
  Users,
  Settings,
  Globe,
  Twitter,
  Facebook,
  Instagram,
  GitBranch
} from 'lucide-react';
import {
  collection,
  getDocs,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';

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
  createdAt?: any;
  createdBy?: string;
  updatedAt?: any;
  updatedBy?: string;
}

interface Education {
  id: string;
  degree: string;
  institution: string;
  period: string;
  description: string[];
  status: 'active' | 'completed' | 'current';
  startDate?: string;
  endDate?: string;
  createdAt?: any;
  createdBy?: string;
  updatedAt?: any;
  updatedBy?: string;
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
  createdAt?: any;
  createdBy?: string;
  updatedAt?: any;
  updatedBy?: string;
}

interface Certification {
  id: string;
  title: string;
  issuer: string;
  logo: string;
  date: string;
  url: string;
  status: 'active' | 'archived';
  createdAt?: any;
  createdBy?: string;
  updatedAt?: any;
  updatedBy?: string;
}

interface SkillCategory {
  id: string;
  category: string;
  icon: string;
  items: string[];
  status: 'active' | 'archived';
  createdAt?: any;
  createdBy?: string;
  updatedAt?: any;
  updatedBy?: string;
}

interface SocialLink {
  id: string;
  platform: string;
  url: string;
  icon: string;
  color: string;
  status: 'active' | 'archived';
  createdAt?: any;
  createdBy?: string;
  updatedAt?: any;
  updatedBy?: string;
}

type TabType = 'profile' | 'education' | 'experience' | 'certifications' | 'skills' | 'social';

const AboutManager = () => {
  const [activeTab, setActiveTab] = useState<TabType>('profile');
  const [profileInfo, setProfileInfo] = useState<ProfileInfo | null>(null);
  const [education, setEducation] = useState<Education[]>([]);
  const [experience, setExperience] = useState<Experience[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [skills, setSkills] = useState<SkillCategory[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [profileForm, setProfileForm] = useState({
    name: '',
    title: '',
    description: '',
    imageUrl: '',
    education: '',
    currentRole: '',
    status: 'active'
  });

  const [educationForm, setEducationForm] = useState({
    degree: '',
    institution: '',
    period: '',
    description: '',
    status: 'active',
    startDate: '',
    endDate: ''
  });

  const [experienceForm, setExperienceForm] = useState({
    role: '',
    organization: '',
    period: '',
    description: '',
    type: 'work',
    startDate: '',
    endDate: ''
  });

  const [certificationForm, setCertificationForm] = useState({
    title: '',
    issuer: '',
    logo: '',
    date: '',
    url: '',
    status: 'active'
  });

  const [skillForm, setSkillForm] = useState({
    category: '',
    icon: 'Brain',
    items: '',
    status: 'active'
  });

  const [socialForm, setSocialForm] = useState({
    platform: 'LinkedIn',
    url: '',
    icon: 'Linkedin',
    color: 'text-[#0077B5]',
    status: 'active'
  });

  const { user: currentUser } = useAuth();

  const iconOptions = [
    { value: 'Brain', label: 'Brain', component: Brain },
    { value: 'Code', label: 'Code', component: Code },
    { value: 'Target', label: 'Target', component: Target },
    { value: 'GraduationCap', label: 'Graduation', component: GraduationCap },
    { value: 'Briefcase', label: 'Briefcase', component: Briefcase },
    { value: 'Award', label: 'Award', component: Award },
    { value: 'Users', label: 'Users', component: Users },
    { value: 'Settings', label: 'Settings', component: Settings },
    { value: 'GitBranch', label: 'Git Branch', component: GitBranch }
  ];

  const socialIconOptions = [
    { value: 'Linkedin', label: 'LinkedIn', component: Linkedin },
    { value: 'Github', label: 'GitHub', component: Github },
    { value: 'BookOpen', label: 'Book/ORCID', component: BookOpen },
    { value: 'Mail', label: 'Email', component: Mail },
    { value: 'Twitter', label: 'Twitter', component: Twitter },
    { value: 'Facebook', label: 'Facebook', component: Facebook },
    { value: 'Instagram', label: 'Instagram', component: Instagram },
    { value: 'Globe', label: 'Website', component: Globe }
  ];

  const colorOptions = [
    { value: 'text-red-500 dark:text-red-400', label: 'Red' },
    { value: 'text-[#0077B5]', label: 'LinkedIn Blue' },
    { value: 'text-gray-800 dark:text-white', label: 'GitHub' },
    { value: 'text-[#A6CE39]', label: 'ORCID Green' },
    { value: 'text-[#1DA1F2]', label: 'Twitter Blue' },
    { value: 'text-[#4267B2]', label: 'Facebook Blue' },
    { value: 'text-[#E1306C]', label: 'Instagram Pink' },
    { value: 'text-blue-500', label: 'Blue' },
    { value: 'text-green-500', label: 'Green' },
    { value: 'text-purple-500', label: 'Purple' },
    { value: 'text-orange-500', label: 'Orange' }
  ];

  const platformOptions = [
    'LinkedIn', 'GitHub', 'ORCID', 'Email', 'Twitter', 'Facebook', 'Instagram', 'ResearchGate', 'Website'
  ];

  const typeOptions = [
    { value: 'work', label: 'Work' },
    { value: 'research', label: 'Research' },
    { value: 'volunteer', label: 'Volunteer' }
  ];

  const statusOptions = [
    { value: 'active', label: 'Active' },
    { value: 'draft', label: 'Draft' },
    { value: 'completed', label: 'Completed' },
    { value: 'current', label: 'Current' },
    { value: 'archived', label: 'Archived' }
  ];

  // Fetch all data
  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      
      // Fetch profile info
      const profileCollection = collection(db, 'profile_info');
      const profileSnapshot = await getDocs(profileCollection);
      if (!profileSnapshot.empty) {
        const doc = profileSnapshot.docs[0];
        const data = doc.data();
        setProfileInfo({
          id: doc.id,
          name: data.name || '',
          title: data.title || '',
          description: Array.isArray(data.description) ? data.description : [],
          imageUrl: data.imageUrl || '',
          quickInfo: {
            education: data.quickInfo?.education || '',
            currentRole: data.quickInfo?.currentRole || ''
          },
          status: data.status || 'active',
          createdAt: data.createdAt,
          createdBy: data.createdBy,
          updatedAt: data.updatedAt,
          updatedBy: data.updatedBy
        });
      }

      // Fetch education
      const educationCollection = collection(db, 'education');
      const educationQuery = query(educationCollection, orderBy('startDate', 'desc'));
      const educationSnapshot = await getDocs(educationQuery);
      const educationList: Education[] = [];
      educationSnapshot.forEach((doc) => {
        const data = doc.data();
        educationList.push({
          id: doc.id,
          degree: data.degree || '',
          institution: data.institution || '',
          period: data.period || '',
          description: Array.isArray(data.description) ? data.description : [],
          status: data.status || 'active',
          startDate: data.startDate,
          endDate: data.endDate,
          createdAt: data.createdAt,
          createdBy: data.createdBy,
          updatedAt: data.updatedAt,
          updatedBy: data.updatedBy
        });
      });
      setEducation(educationList);

      // Fetch experience
      const experienceCollection = collection(db, 'experience');
      const experienceQuery = query(experienceCollection, orderBy('startDate', 'desc'));
      const experienceSnapshot = await getDocs(experienceQuery);
      const experienceList: Experience[] = [];
      experienceSnapshot.forEach((doc) => {
        const data = doc.data();
        experienceList.push({
          id: doc.id,
          role: data.role || '',
          organization: data.organization || '',
          period: data.period || '',
          description: Array.isArray(data.description) ? data.description : [],
          type: data.type || 'work',
          startDate: data.startDate,
          endDate: data.endDate,
          createdAt: data.createdAt,
          createdBy: data.createdBy,
          updatedAt: data.updatedAt,
          updatedBy: data.updatedBy
        });
      });
      setExperience(experienceList);

      // Fetch certifications
      const certificationsCollection = collection(db, 'certifications');
      const certificationsQuery = query(certificationsCollection, orderBy('date', 'desc'));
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
          status: data.status || 'active',
          createdAt: data.createdAt,
          createdBy: data.createdBy,
          updatedAt: data.updatedAt,
          updatedBy: data.updatedBy
        });
      });
      setCertifications(certificationsList);

      // Fetch skills
      const skillsCollection = collection(db, 'skill_categories');
      const skillsSnapshot = await getDocs(skillsCollection);
      const skillsList: SkillCategory[] = [];
      skillsSnapshot.forEach((doc) => {
        const data = doc.data();
        skillsList.push({
          id: doc.id,
          category: data.category || '',
          icon: data.icon || 'Brain',
          items: Array.isArray(data.items) ? data.items : [],
          status: data.status || 'active',
          createdAt: data.createdAt,
          createdBy: data.createdBy,
          updatedAt: data.updatedAt,
          updatedBy: data.updatedBy
        });
      });
      setSkills(skillsList);

      // Fetch social links
      const socialCollection = collection(db, 'social_links');
      const socialSnapshot = await getDocs(socialCollection);
      const socialList: SocialLink[] = [];
      socialSnapshot.forEach((doc) => {
        const data = doc.data();
        socialList.push({
          id: doc.id,
          platform: data.platform || '',
          url: data.url || '',
          icon: data.icon || 'Linkedin',
          color: data.color || 'text-[#0077B5]',
          status: data.status || 'active',
          createdAt: data.createdAt,
          createdBy: data.createdBy,
          updatedAt: data.updatedAt,
          updatedBy: data.updatedBy
        });
      });
      setSocialLinks(socialList);

    } catch (error) {
      console.error('Error fetching about data:', error);
      alert('Failed to load about data');
    } finally {
      setLoading(false);
    }
  };

  const getCurrentData = () => {
    switch (activeTab) {
      case 'profile': return [];
      case 'education': return education;
      case 'experience': return experience;
      case 'certifications': return certifications;
      case 'skills': return skills;
      case 'social': return socialLinks;
      default: return [];
    }
  };

  const getFilteredData = () => {
    const data = getCurrentData();
    if (!searchTerm) return data;
    
    return data.filter((item: any) => {
      const searchLower = searchTerm.toLowerCase();
      return Object.values(item).some(value => 
        String(value).toLowerCase().includes(searchLower)
      );
    });
  };

  const handleAdd = () => {
    setSelectedItem(null);
    resetForm();
    setIsFormOpen(true);
  };

  const handleEdit = (item: any) => {
    setSelectedItem(item);
    
    switch (activeTab) {
      case 'profile':
        if (profileInfo) {
          setProfileForm({
            name: profileInfo.name,
            title: profileInfo.title,
            description: Array.isArray(profileInfo.description) ? profileInfo.description.join('\n') : '',
            imageUrl: profileInfo.imageUrl,
            education: profileInfo.quickInfo.education,
            currentRole: profileInfo.quickInfo.currentRole,
            status: profileInfo.status
          });
        }
        break;
        
      case 'education':
        setEducationForm({
          degree: item.degree || '',
          institution: item.institution || '',
          period: item.period || '',
          description: Array.isArray(item.description) ? item.description.join('\n') : '',
          status: item.status || 'active',
          startDate: item.startDate || '',
          endDate: item.endDate || ''
        });
        break;
        
      case 'experience':
        setExperienceForm({
          role: item.role || '',
          organization: item.organization || '',
          period: item.period || '',
          description: Array.isArray(item.description) ? item.description.join('\n') : '',
          type: item.type || 'work',
          startDate: item.startDate || '',
          endDate: item.endDate || ''
        });
        break;
        
      case 'certifications':
        setCertificationForm({
          title: item.title || '',
          issuer: item.issuer || '',
          logo: item.logo || '',
          date: item.date || '',
          url: item.url || '',
          status: item.status || 'active'
        });
        break;
        
      case 'skills':
        setSkillForm({
          category: item.category || '',
          icon: item.icon || 'Brain',
          items: Array.isArray(item.items) ? item.items.join('\n') : '',
          status: item.status || 'active'
        });
        break;
        
      case 'social':
        setSocialForm({
          platform: item.platform || 'LinkedIn',
          url: item.url || '',
          icon: item.icon || 'Linkedin',
          color: item.color || 'text-[#0077B5]',
          status: item.status || 'active'
        });
        break;
    }
    
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this item?')) {
      return;
    }

    try {
      let collectionName = '';
      switch (activeTab) {
        case 'education': collectionName = 'education'; break;
        case 'experience': collectionName = 'experience'; break;
        case 'certifications': collectionName = 'certifications'; break;
        case 'skills': collectionName = 'skill_categories'; break;
        case 'social': collectionName = 'social_links'; break;
        default: return;
      }

      const itemRef = doc(db, collectionName, id);
      await deleteDoc(itemRef);
      
      fetchAllData();
      alert('Item deleted successfully');
    } catch (error) {
      console.error('Error deleting item:', error);
      alert('Failed to delete item');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      
      switch (activeTab) {
        case 'profile':
          await handleProfileSubmit();
          break;
        case 'education':
          await handleEducationSubmit();
          break;
        case 'experience':
          await handleExperienceSubmit();
          break;
        case 'certifications':
          await handleCertificationSubmit();
          break;
        case 'skills':
          await handleSkillSubmit();
          break;
        case 'social':
          await handleSocialSubmit();
          break;
      }
      
      setIsFormOpen(false);
      setSelectedItem(null);
      resetForm();
      fetchAllData();
      
    } catch (error) {
      console.error('Error saving item:', error);
      alert('Failed to save item');
    } finally {
      setSaving(false);
    }
  };

  const handleProfileSubmit = async () => {
    if (!profileForm.name.trim() || !profileForm.title.trim()) {
      alert('Please fill in required fields');
      return;
    }

    const profileData = {
      name: profileForm.name.trim(),
      title: profileForm.title.trim(),
      description: profileForm.description.split('\n').filter(line => line.trim()),
      imageUrl: profileForm.imageUrl.trim(),
      quickInfo: {
        education: profileForm.education.trim(),
        currentRole: profileForm.currentRole.trim()
      },
      status: profileForm.status,
      updatedAt: serverTimestamp(),
      updatedBy: currentUser?.id
    };

    if (profileInfo) {
      const profileRef = doc(db, 'profile_info', profileInfo.id);
      await updateDoc(profileRef, profileData);
      alert('Profile updated successfully!');
    } else {
      const profileCollection = collection(db, 'profile_info');
      await addDoc(profileCollection, {
        ...profileData,
        createdAt: serverTimestamp(),
        createdBy: currentUser?.id
      });
      alert('Profile created successfully!');
    }
  };

  const handleEducationSubmit = async () => {
    if (!educationForm.degree.trim() || !educationForm.institution.trim()) {
      alert('Please fill in required fields');
      return;
    }

    const educationData = {
      degree: educationForm.degree.trim(),
      institution: educationForm.institution.trim(),
      period: educationForm.period.trim(),
      description: educationForm.description.split('\n').filter(line => line.trim()),
      status: educationForm.status,
      startDate: educationForm.startDate || null,
      endDate: educationForm.endDate || null,
      updatedAt: serverTimestamp(),
      updatedBy: currentUser?.id
    };

    if (selectedItem) {
      const educationRef = doc(db, 'education', selectedItem.id);
      await updateDoc(educationRef, educationData);
      alert('Education updated successfully!');
    } else {
      const educationCollection = collection(db, 'education');
      await addDoc(educationCollection, {
        ...educationData,
        createdAt: serverTimestamp(),
        createdBy: currentUser?.id
      });
      alert('Education added successfully!');
    }
  };

  const handleExperienceSubmit = async () => {
    if (!experienceForm.role.trim() || !experienceForm.organization.trim()) {
      alert('Please fill in required fields');
      return;
    }

    const experienceData = {
      role: experienceForm.role.trim(),
      organization: experienceForm.organization.trim(),
      period: experienceForm.period.trim(),
      description: experienceForm.description.split('\n').filter(line => line.trim()),
      type: experienceForm.type,
      startDate: experienceForm.startDate || null,
      endDate: experienceForm.endDate || null,
      updatedAt: serverTimestamp(),
      updatedBy: currentUser?.id
    };

    if (selectedItem) {
      const experienceRef = doc(db, 'experience', selectedItem.id);
      await updateDoc(experienceRef, experienceData);
      alert('Experience updated successfully!');
    } else {
      const experienceCollection = collection(db, 'experience');
      await addDoc(experienceCollection, {
        ...experienceData,
        createdAt: serverTimestamp(),
        createdBy: currentUser?.id
      });
      alert('Experience added successfully!');
    }
  };

  const handleCertificationSubmit = async () => {
    if (!certificationForm.title.trim() || !certificationForm.issuer.trim()) {
      alert('Please fill in required fields');
      return;
    }

    const certificationData = {
      title: certificationForm.title.trim(),
      issuer: certificationForm.issuer.trim(),
      logo: certificationForm.logo.trim(),
      date: certificationForm.date.trim(),
      url: certificationForm.url.trim(),
      status: certificationForm.status,
      updatedAt: serverTimestamp(),
      updatedBy: currentUser?.id
    };

    if (selectedItem) {
      const certificationRef = doc(db, 'certifications', selectedItem.id);
      await updateDoc(certificationRef, certificationData);
      alert('Certification updated successfully!');
    } else {
      const certificationsCollection = collection(db, 'certifications');
      await addDoc(certificationsCollection, {
        ...certificationData,
        createdAt: serverTimestamp(),
        createdBy: currentUser?.id
      });
      alert('Certification added successfully!');
    }
  };

  const handleSkillSubmit = async () => {
    if (!skillForm.category.trim()) {
      alert('Please fill in required fields');
      return;
    }

    const skillData = {
      category: skillForm.category.trim(),
      icon: skillForm.icon,
      items: skillForm.items.split('\n').filter(line => line.trim()),
      status: skillForm.status,
      updatedAt: serverTimestamp(),
      updatedBy: currentUser?.id
    };

    if (selectedItem) {
      const skillRef = doc(db, 'skill_categories', selectedItem.id);
      await updateDoc(skillRef, skillData);
      alert('Skill category updated successfully!');
    } else {
      const skillsCollection = collection(db, 'skill_categories');
      await addDoc(skillsCollection, {
        ...skillData,
        createdAt: serverTimestamp(),
        createdBy: currentUser?.id
      });
      alert('Skill category added successfully!');
    }
  };

  const handleSocialSubmit = async () => {
    if (!socialForm.platform.trim() || !socialForm.url.trim()) {
      alert('Please fill in required fields');
      return;
    }

    const socialData = {
      platform: socialForm.platform.trim(),
      url: socialForm.url.trim(),
      icon: socialForm.icon,
      color: socialForm.color,
      status: socialForm.status,
      updatedAt: serverTimestamp(),
      updatedBy: currentUser?.id
    };

    if (selectedItem) {
      const socialRef = doc(db, 'social_links', selectedItem.id);
      await updateDoc(socialRef, socialData);
      alert('Social link updated successfully!');
    } else {
      const socialCollection = collection(db, 'social_links');
      await addDoc(socialCollection, {
        ...socialData,
        createdAt: serverTimestamp(),
        createdBy: currentUser?.id
      });
      alert('Social link added successfully!');
    }
  };

  const resetForm = () => {
    setProfileForm({
      name: '',
      title: '',
      description: '',
      imageUrl: '',
      education: '',
      currentRole: '',
      status: 'active'
    });
    setEducationForm({
      degree: '',
      institution: '',
      period: '',
      description: '',
      status: 'active',
      startDate: '',
      endDate: ''
    });
    setExperienceForm({
      role: '',
      organization: '',
      period: '',
      description: '',
      type: 'work',
      startDate: '',
      endDate: ''
    });
    setCertificationForm({
      title: '',
      issuer: '',
      logo: '',
      date: '',
      url: '',
      status: 'active'
    });
    setSkillForm({
      category: '',
      icon: 'Brain',
      items: '',
      status: 'active'
    });
    setSocialForm({
      platform: 'LinkedIn',
      url: '',
      icon: 'Linkedin',
      color: 'text-[#0077B5]',
      status: 'active'
    });
  };

  const getIconComponent = (iconName: string) => {
    const iconMap: { [key: string]: any } = {
      'User': User,
      'FileText': FileText,
      'GraduationCap': GraduationCap,
      'Briefcase': Briefcase,
      'Award': Award,
      'Brain': Brain,
      'Code': Code,
      'Target': Target,
      'Linkedin': Linkedin,
      'Github': Github,
      'BookOpen': BookOpen,
      'Mail': Mail,
      'Twitter': Twitter,
      'Facebook': Facebook,
      'Instagram': Instagram,
      'Globe': Globe,
      'GitBranch': GitBranch,
      'Settings': Settings,
      'Users': Users
    };
    return iconMap[iconName] || User;
  };

  const renderTable = () => {
    const data = getFilteredData();
    
    switch (activeTab) {
      case 'profile':
        return profileInfo ? (
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Profile Information</h3>
                <p className="text-gray-600 dark:text-gray-400">Current profile settings</p>
              </div>
              <button 
                onClick={() => handleEdit(profileInfo)}
                className="btn-primary flex items-center px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors"
              >
                <Edit size={20} className="mr-2" />
                Edit Profile
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Name
                </label>
                <p className="text-gray-900 dark:text-white">{profileInfo.name}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Title
                </label>
                <p className="text-gray-900 dark:text-white">{profileInfo.title}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Image URL
                </label>
                <p className="text-gray-900 dark:text-white break-all">{profileInfo.imageUrl}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Education Info
                </label>
                <p className="text-gray-900 dark:text-white">{profileInfo.quickInfo.education}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Current Role
                </label>
                <p className="text-gray-900 dark:text-white">{profileInfo.quickInfo.currentRole}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description
                </label>
                <div className="space-y-2">
                  {Array.isArray(profileInfo.description) && profileInfo.description.map((para, idx) => (
                    <p key={idx} className="text-gray-900 dark:text-white">{para}</p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
            <div className="text-center py-8">
              <User size={48} className="mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No Profile Information
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Create your profile to start showcasing your information
              </p>
              <button 
                onClick={handleAdd}
                className="btn-primary flex items-center px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors mx-auto"
              >
                <Plus size={20} className="mr-2" />
                Create Profile
              </button>
            </div>
          </div>
        );

      case 'education':
        return renderGenericTable(data, ['degree', 'institution', 'period', 'status']);
        
      case 'experience':
        return renderGenericTable(data, ['role', 'organization', 'period', 'type']);
        
      case 'certifications':
        return renderGenericTable(data, ['title', 'issuer', 'date', 'status']);
        
      case 'skills':
        return renderGenericTable(data, ['category', 'icon', 'items']);
        
      case 'social':
        return renderGenericTable(data, ['platform', 'url', 'icon', 'status']);
        
      default:
        return null;
    }
  };

  const renderGenericTable = (data: any[], columns: string[]) => {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-slate-700">
              <tr>
                {columns.map((col) => (
                  <th key={col} className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    {col.charAt(0).toUpperCase() + col.slice(1)}
                  </th>
                ))}
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
              {data.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 1} className="px-6 py-12 text-center">
                    <div className="text-gray-500 dark:text-gray-400">
                      {searchTerm ? 'No items found matching your search' : `No ${activeTab} items added yet`}
                    </div>
                    {!searchTerm && (
                      <button
                        onClick={handleAdd}
                        className="mt-4 btn-primary inline-flex items-center px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors"
                      >
                        <Plus size={20} className="mr-2" />
                        Add {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Item
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                data.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50">
                    {columns.map((col) => (
                      <td key={col} className="px-4 py-4">
                        {col === 'items' ? (
                          <div className="text-sm text-gray-600 dark:text-gray-400 max-w-xs line-clamp-2">
                            {Array.isArray(item[col]) ? item[col].join(', ') : item[col]}
                          </div>
                        ) : col === 'icon' ? (
                          <div className="flex items-center">
                            {(() => {
                              const Icon = getIconComponent(item[col]);
                              return <Icon size={16} className="mr-2" />;
                            })()}
                            <span className="text-sm text-gray-900 dark:text-white">
                              {item[col]}
                            </span>
                          </div>
                        ) : (
                          <div className="text-sm text-gray-900 dark:text-white max-w-xs truncate">
                            {item[col]}
                          </div>
                        )}
                      </td>
                    ))}
                    <td className="px-4 py-4">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(item)}
                          className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderForm = () => {
    switch (activeTab) {
      case 'profile':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Name *
              </label>
              <input
                type="text"
                value={profileForm.name}
                onChange={(e) => setProfileForm({...profileForm, name: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                required
                disabled={saving}
                placeholder="Dost Muhammad"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Title *
              </label>
              <input
                type="text"
                value={profileForm.title}
                onChange={(e) => setProfileForm({...profileForm, title: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                required
                disabled={saving}
                placeholder="AI Researcher"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Image URL *
              </label>
              <input
                type="url"
                value={profileForm.imageUrl}
                onChange={(e) => setProfileForm({...profileForm, imageUrl: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                required
                disabled={saving}
                placeholder="https://example.com/profile.jpg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Description (One paragraph per line) *
              </label>
              <textarea
                value={profileForm.description}
                onChange={(e) => setProfileForm({...profileForm, description: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                required
                disabled={saving}
                rows={6}
                placeholder="I am Dost Muhammad, an AI researcher..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Education Info *
                </label>
                <input
                  type="text"
                  value={profileForm.education}
                  onChange={(e) => setProfileForm({...profileForm, education: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  required
                  disabled={saving}
                  placeholder="PhD in Computer Science..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Current Role *
                </label>
                <input
                  type="text"
                  value={profileForm.currentRole}
                  onChange={(e) => setProfileForm({...profileForm, currentRole: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  required
                  disabled={saving}
                  placeholder="Research Scholar at..."
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Status
              </label>
              <select
                value={profileForm.status}
                onChange={(e) => setProfileForm({...profileForm, status: e.target.value as any})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                disabled={saving}
              >
                {statusOptions.filter(opt => ['active', 'draft'].includes(opt.value)).map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </>
        );

      case 'education':
        return (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Degree *
                </label>
                <input
                  type="text"
                  value={educationForm.degree}
                  onChange={(e) => setEducationForm({...educationForm, degree: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  required
                  disabled={saving}
                  placeholder="Doctor of Philosophy (PhD), Computer Science"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Institution *
                </label>
                <input
                  type="text"
                  value={educationForm.institution}
                  onChange={(e) => setEducationForm({...educationForm, institution: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  required
                  disabled={saving}
                  placeholder="University of Galway, Ireland"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Period
                </label>
                <input
                  type="text"
                  value={educationForm.period}
                  onChange={(e) => setEducationForm({...educationForm, period: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  disabled={saving}
                  placeholder="2023–2027"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Status
                </label>
                <select
                  value={educationForm.status}
                  onChange={(e) => setEducationForm({...educationForm, status: e.target.value as any})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  disabled={saving}
                >
                  {statusOptions.filter(opt => ['active', 'completed', 'current'].includes(opt.value)).map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={educationForm.startDate}
                  onChange={(e) => setEducationForm({...educationForm, startDate: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  disabled={saving}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  value={educationForm.endDate}
                  onChange={(e) => setEducationForm({...educationForm, endDate: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  disabled={saving}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Description (One bullet point per line)
              </label>
              <textarea
                value={educationForm.description}
                onChange={(e) => setEducationForm({...educationForm, description: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                disabled={saving}
                rows={4}
                placeholder="Affiliated with CRT-AI & ADAPT Research Centres&#10;Focus on Explainable AI for Medical Imaging"
              />
            </div>
          </>
        );

      case 'experience':
        return (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Role *
                </label>
                <input
                  type="text"
                  value={experienceForm.role}
                  onChange={(e) => setExperienceForm({...experienceForm, role: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  required
                  disabled={saving}
                  placeholder="Research Scholar"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Organization *
                </label>
                <input
                  type="text"
                  value={experienceForm.organization}
                  onChange={(e) => setExperienceForm({...experienceForm, organization: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  required
                  disabled={saving}
                  placeholder="University of Galway"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Period
                </label>
                <input
                  type="text"
                  value={experienceForm.period}
                  onChange={(e) => setExperienceForm({...experienceForm, period: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  disabled={saving}
                  placeholder="2023–Present"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Type
                </label>
                <select
                  value={experienceForm.type}
                  onChange={(e) => setExperienceForm({...experienceForm, type: e.target.value as any})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  disabled={saving}
                >
                  {typeOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={experienceForm.startDate}
                  onChange={(e) => setExperienceForm({...experienceForm, startDate: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  disabled={saving}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  End Date
                </label>
                <input
                  type="date"
                  value={experienceForm.endDate}
                  onChange={(e) => setExperienceForm({...experienceForm, endDate: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  disabled={saving}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Description (One bullet point per line)
              </label>
              <textarea
                value={experienceForm.description}
                onChange={(e) => setExperienceForm({...experienceForm, description: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                disabled={saving}
                rows={4}
                placeholder="Developed AI models for medical image analysis&#10;Published research in top-tier conferences"
              />
            </div>
          </>
        );

      case 'certifications':
        return (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  value={certificationForm.title}
                  onChange={(e) => setCertificationForm({...certificationForm, title: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  required
                  disabled={saving}
                  placeholder="Deep Learning Specialization"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Issuer *
                </label>
                <input
                  type="text"
                  value={certificationForm.issuer}
                  onChange={(e) => setCertificationForm({...certificationForm, issuer: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  required
                  disabled={saving}
                  placeholder="Coursera"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Logo URL
                </label>
                <input
                  type="url"
                  value={certificationForm.logo}
                  onChange={(e) => setCertificationForm({...certificationForm, logo: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  disabled={saving}
                  placeholder="https://example.com/logo.png"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Date *
                </label>
                <input
                  type="text"
                  value={certificationForm.date}
                  onChange={(e) => setCertificationForm({...certificationForm, date: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  required
                  disabled={saving}
                  placeholder="December 2023"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Certificate URL *
              </label>
              <input
                type="url"
                value={certificationForm.url}
                onChange={(e) => setCertificationForm({...certificationForm, url: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                required
                disabled={saving}
                placeholder="https://coursera.org/certificate/..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Status
              </label>
              <select
                value={certificationForm.status}
                onChange={(e) => setCertificationForm({...certificationForm, status: e.target.value as any})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                disabled={saving}
              >
                {statusOptions.filter(opt => ['active', 'archived'].includes(opt.value)).map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </>
        );

      case 'skills':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Category *
              </label>
              <input
                type="text"
                value={skillForm.category}
                onChange={(e) => setSkillForm({...skillForm, category: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                required
                disabled={saving}
                placeholder="Machine Learning"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Icon
                </label>
                <select
                  value={skillForm.icon}
                  onChange={(e) => setSkillForm({...skillForm, icon: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  disabled={saving}
                >
                  {iconOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Status
                </label>
                <select
                  value={skillForm.status}
                  onChange={(e) => setSkillForm({...skillForm, status: e.target.value as any})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  disabled={saving}
                >
                  {statusOptions.filter(opt => ['active', 'archived'].includes(opt.value)).map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Skills (One per line) *
              </label>
              <textarea
                value={skillForm.items}
                onChange={(e) => setSkillForm({...skillForm, items: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                required
                disabled={saving}
                rows={4}
                placeholder="Python&#10;TensorFlow&#10;PyTorch&#10;Scikit-learn"
              />
            </div>
          </>
        );

      case 'social':
        return (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Platform *
                </label>
                <select
                  value={socialForm.platform}
                  onChange={(e) => setSocialForm({...socialForm, platform: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  required
                  disabled={saving}
                >
                  {platformOptions.map(platform => (
                    <option key={platform} value={platform}>
                      {platform}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Icon
                </label>
                <select
                  value={socialForm.icon}
                  onChange={(e) => setSocialForm({...socialForm, icon: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  disabled={saving}
                >
                  {socialIconOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                URL *
              </label>
              <input
                type="url"
                value={socialForm.url}
                onChange={(e) => setSocialForm({...socialForm, url: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                required
                disabled={saving}
                placeholder="https://linkedin.com/in/username"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Color
                </label>
                <select
                  value={socialForm.color}
                  onChange={(e) => setSocialForm({...socialForm, color: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  disabled={saving}
                >
                  {colorOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Status
                </label>
                <select
                  value={socialForm.status}
                  onChange={(e) => setSocialForm({...socialForm, status: e.target.value as any})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                  disabled={saving}
                >
                  {statusOptions.filter(opt => ['active', 'archived'].includes(opt.value)).map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </>
        );

      default:
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Form for {activeTab}
            </label>
            <p className="text-gray-600 dark:text-gray-400">Form implementation follows the same pattern as education form.</p>
          </div>
        );
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">About Page Management</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage your profile, education, experience, and more</p>
        </div>
        {activeTab !== 'profile' && (
          <button 
            onClick={handleAdd} 
            className="btn-primary flex items-center px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors"
          >
            <Plus size={20} className="mr-2" />
            Add {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow mb-6">
        <div className="border-b border-gray-200 dark:border-slate-700">
          <nav className="flex overflow-x-auto">
            {[
              { id: 'profile', label: 'Profile', icon: User },
              { id: 'education', label: 'Education', icon: GraduationCap },
              { id: 'experience', label: 'Experience', icon: Briefcase },
              { id: 'certifications', label: 'Certifications', icon: Award },
              { id: 'skills', label: 'Skills', icon: Brain },
              { id: 'social', label: 'Social Links', icon: Linkedin }
            ].map((tab) => {
              const Icon = getIconComponent(tab.icon);
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as TabType)}
                  className={`flex items-center px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                      : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                  }`}
                >
                  <Icon size={16} className="mr-2" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Search Bar */}
      {activeTab !== 'profile' && (
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-4 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder={`Search ${activeTab}...`}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <X size={18} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Content */}
      {renderTable()}

      {/* Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  {selectedItem ? `Edit ${activeTab}` : `Add ${activeTab}`}
                </h2>
                <button
                  onClick={() => {
                    setIsFormOpen(false);
                    setSelectedItem(null);
                    resetForm();
                  }}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={saving}
                >
                  <X size={24} />
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                {renderForm()}

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setIsFormOpen(false);
                      setSelectedItem(null);
                      resetForm();
                    }}
                    className="px-4 py-2 text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={saving}
                  >
                    {saving ? (
                      <>
                        <Loader size={16} className="animate-spin mr-2" />
                        {selectedItem ? 'Saving...' : 'Adding...'}
                      </>
                    ) : (
                      <>
                        {selectedItem ? <Save size={16} className="mr-2" /> : <Plus size={16} className="mr-2" />}
                        {selectedItem ? 'Save Changes' : `Add ${activeTab}`}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AboutManager;
