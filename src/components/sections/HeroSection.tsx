// components/HeroSection.tsx
import  { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Loader, Mail } from 'lucide-react';
import { 
  collection, 
  getDocs, 
  query, 
  where 
} from 'firebase/firestore';
import { db } from '../../firebase';

interface ProfileInfo {
  id: string;
  name: string;
  title: string;
  imageUrl: string;
  quickInfo: {
    currentRole: string;
  };
  status: string;
}

const HeroSection = () => {
  const [profileInfo, setProfileInfo] = useState<ProfileInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProfileInfo();
  }, []);

  const fetchProfileInfo = async () => {
    try {
      setLoading(true);
      setError(null);

      const profileCollection = collection(db, 'profile_info');
      
      // First try to get active profile
      let profileQuery;
      try {
        profileQuery = query(profileCollection, where('status', '==', 'active'));
      } catch (firebaseError) {
        console.log('Status filter failed, getting first profile...');
        profileQuery = query(profileCollection);
      }

      const profileSnapshot = await getDocs(profileQuery);
      
      if (!profileSnapshot.empty) {
        const doc = profileSnapshot.docs[0];
        const data = doc.data();
        
        setProfileInfo({
          id: doc.id,
          name: data.name || 'Dost Muhammad',
          title: data.title || 'AI Researcher',
          imageUrl: data.imageUrl || 'https://raw.githubusercontent.com/Salman7292/Dost_Muhmmad_portfolio/refs/heads/main/12.png',
          quickInfo: {
            currentRole: data.quickInfo?.currentRole || 'Researcher @ ADAPT Centre, CRT-AI, University of Galway'
          },
          status: data.status || 'active'
        });
      } else {
        // Use default profile if none exists
        setProfileInfo({
          id: 'default',
          name: 'Dost Muhammad',
          title: 'AI Researcher | PhD Scholar | Explainable AI (XAI) Specialist',
          imageUrl: 'https://raw.githubusercontent.com/Salman7292/Dost_Muhmmad_portfolio/refs/heads/main/12.png',
          quickInfo: {
            currentRole: 'Researcher @ ADAPT Centre, CRT-AI, University of Galway'
          },
          status: 'active'
        });
      }

    } catch (error) {
      console.error('Error fetching profile info:', error);
      setError('Failed to load profile information');
      
      // Fallback to default profile
      setProfileInfo({
        id: 'default',
        name: 'Dost Muhammad',
        title: 'AI Researcher | PhD Scholar | Explainable AI (XAI) Specialist',
        imageUrl: 'https://raw.githubusercontent.com/Salman7292/Dost_Muhmmad_portfolio/refs/heads/main/12.png',
        quickInfo: {
          currentRole: 'Researcher @ ADAPT Centre, CRT-AI, University of Galway'
        },
        status: 'active'
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div
        className="hero-section relative min-h-screen flex items-center justify-center overflow-hidden pt-20"
        style={{ background: '#350018' }}
      >
        <div className="container mx-auto px-4 sm:px-6 z-10">
          <div className="max-w-4xl mx-auto text-center text-white">
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="hero-section relative min-h-screen flex items-center justify-center overflow-hidden pt-20"
      style={{ background: '#350018' }}
    >
      <div className="container mx-auto px-4 sm:px-6 z-10">
        <div className="max-w-4xl mx-auto text-center text-white animate-fade-in">
          {/* Profile Image */}
          <div className="w-32 h-32 sm:w-40 sm:h-40 mx-auto mb-6 sm:mb-8 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center border-2 border-white shadow-lg group hover:scale-105 transition-transform duration-300">
            <img
              src={profileInfo?.imageUrl || 'https://raw.githubusercontent.com/Salman7292/Dost_Muhmmad_portfolio/refs/heads/main/12.png'}
              alt={profileInfo?.name || 'Profile'}
              className="w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover group-hover:scale-110 transition-transform duration-300"
              loading="eager"
              width={128}
              height={128}
              onError={(e) => {
                const img = e.target as HTMLImageElement;
                img.src = 'https://raw.githubusercontent.com/Salman7292/Dost_Muhmmad_portfolio/refs/heads/main/12.png';
              }}
            />
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 sm:mb-6">
            {profileInfo?.name || 'Dost Muhammad'}
          </h1>

          <p className="text-lg sm:text-xl md:text-2xl mb-4 sm:mb-6 text-slate-100">
            {profileInfo?.title || 'AI Researcher | PhD Scholar | Explainable AI (XAI) Specialist'}
          </p>

          <p className="text-base sm:text-lg mb-6 sm:mb-8 text-slate-200 max-w-2xl mx-auto">
            {profileInfo?.quickInfo?.currentRole || 'Researcher @ ADAPT Centre, CRT-AI, University of Galway'}
          </p>

          {error && (
            <div className="mb-4">
              <p className="text-sm text-amber-300 bg-amber-900/30 inline-block px-4 py-2 rounded-lg">
                {error} - Using default information
              </p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
            <Link
              to="/publications"
              className="bg-white/20 hover:bg-white/30 text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg font-medium transition-colors backdrop-blur-sm border border-white/20 inline-block text-center hover:scale-105 transition-transform duration-200"
            >
              View Publications
            </Link>
            <Link
              to="/research"
              className="bg-white/20 hover:bg-white/30 text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg font-medium transition-colors backdrop-blur-sm border border-white/20 inline-block text-center hover:scale-105 transition-transform duration-200"
            >
              Research Focus
            </Link>
            <Link
              to="/contact"
              className="bg-white text-primary-500 hover:bg-gray-50 px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg font-medium transition-colors inline-block text-center hover:scale-105 transition-transform duration-200 flex items-center justify-center gap-2"
            >
              <Mail size={18} />
              Contact Me
            </Link>
          </div>

        </div>
      </div>

    </div>
  );
};

export default HeroSection;










