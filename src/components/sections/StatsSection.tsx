// components/StatsSection.tsx
import React, { useState, useEffect } from 'react';
import { Target, Calendar, FileText, TrendingUp, Loader, Briefcase } from 'lucide-react';
import { 
  collection, 
  getDocs, 
  query,
  where 
} from 'firebase/firestore';
import { db } from '../../firebase';

interface StatItem {
  value: string;
  label: string;
  description: string;
  icon: string;
}

const StatsSection = () => {
  const [stats, setStats] = useState<StatItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStatsData();
  }, []);

  const fetchStatsData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch research areas count
      const researchAreasCollection = collection(db, 'research_areas');
      let researchAreasCount = 0;
      try {
        const researchQuery = query(researchAreasCollection, where('status', '==', 'active'));
        const researchSnapshot = await getDocs(researchQuery);
        researchAreasCount = researchSnapshot.size;
      } catch (err) {
        const allResearch = await getDocs(researchAreasCollection);
        researchAreasCount = allResearch.size;
      }

      // Fetch publications count
      const publicationsCollection = collection(db, 'publications');
      let publicationsCount = 0;
      try {
        const publicationsQuery = query(publicationsCollection, where('status', '==', 'published'));
        const publicationsSnapshot = await getDocs(publicationsQuery);
        publicationsCount = publicationsSnapshot.size;
      } catch (err) {
        const allPublications = await getDocs(publicationsCollection);
        publicationsCount = allPublications.size;
      }

      // Calculate total citations
      let totalCitations = 0;
      try {
        const allPublications = await getDocs(publicationsCollection);
        allPublications.forEach(doc => {
          const data = doc.data();
          totalCitations += data.citations || 0;
        });
      } catch (err) {
        // If we can't calculate, use a fallback
        totalCitations = publicationsCount * 30; // Estimate
      }

      // Calculate years of experience (based on experience data)
      const currentYear = new Date().getFullYear();
      const currentMonth = new Date().getMonth(); // 0-indexed month
      let yearsExperience = 0;
      
      try {
        const experienceCollection = collection(db, 'experience');
        const experienceSnapshot = await getDocs(experienceCollection);
        
        if (experienceSnapshot.empty) {
          // If no experience data, fall back to education data
          const educationCollection = collection(db, 'education');
          const educationSnapshot = await getDocs(educationCollection);
          
          let earliestYear = currentYear;
          educationSnapshot.forEach(doc => {
            const data = doc.data();
            if (data.startDate) {
              const year = parseInt(data.startDate.split('-')[0]);
              if (year && year < earliestYear) {
                earliestYear = year;
              }
            } else if (data.year) {
              const year = parseInt(data.year);
              if (year && year < earliestYear) {
                earliestYear = year;
              }
            }
          });
          
          yearsExperience = currentYear - earliestYear;
        } else {
          // Calculate from experience data
          let totalMonthsExperience = 0;
          
          experienceSnapshot.forEach(doc => {
            const data = doc.data();
            const startDate = data.startDate;
            const endDate = data.endDate || null; // null means current
            
            if (startDate) {
              const startYear = parseInt(startDate.split('-')[0]);
              const startMonth = parseInt(startDate.split('-')[1]) - 1; // Convert to 0-indexed
              
              let endYear, endMonth;
              
              if (endDate) {
                endYear = parseInt(endDate.split('-')[0]);
                endMonth = parseInt(endDate.split('-')[1]) - 1;
              } else {
                endYear = currentYear;
                endMonth = currentMonth;
              }
              
              // Calculate months of experience for this entry
              const monthsExperience = (endYear - startYear) * 12 + (endMonth - startMonth);
              totalMonthsExperience += Math.max(0, monthsExperience);
            }
          });
          
          // Convert months to years (round to nearest year)
          yearsExperience = Math.floor(totalMonthsExperience / 12);
        }
        
        // Ensure minimum 1 year if we have any experience
        if (yearsExperience === 0 && experienceSnapshot.size > 0) {
          yearsExperience = 1;
        }
        
      } catch (err) {
        console.error('Error calculating experience:', err);
        // Use fallback value based on current year
        const startYear = 2020; // Default start year
        yearsExperience = Math.max(1, currentYear - startYear);
      }

      // Prepare stats array
      const statsData: StatItem[] = [
        { 
          value: `${researchAreasCount}+`, 
          label: 'Research Areas', 
          description: 'Explainable Artificial Intelligence',
          icon: 'Target'
        },
        { 
          value: `${yearsExperience}+`, 
          label: 'Years Experience', 
          description: 'Hands-on applied Deep Learning',
          icon: 'Briefcase' // Changed from Calendar to Briefcase
        },
        { 
          value: `${publicationsCount}+`, 
          label: 'Publications', 
          description: 'Journal & Conferences',
          icon: 'FileText'
        },
        { 
          value: `${Math.floor(totalCitations / 10) * 10}+`, 
          label: 'Citations', 
          description: 'Research Impact',
          icon: 'TrendingUp'
        },
      ];

      setStats(statsData);

    } catch (error) {
      console.error('Error fetching stats data:', error);
      
      // Fallback to default stats if fetch fails
      setStats([
        { 
          value: '6+', 
          label: 'Research Areas', 
          description: 'Explainable Artificial Intelligence',
          icon: 'Target'
        },
        { 
          value: '4+', 
          label: 'Years Experience', 
          description: 'Hands-on applied Deep Learning',
          icon: 'Briefcase'
        },
        { 
          value: '16+', 
          label: 'Publications', 
          description: 'Journal & Conferences',
          icon: 'FileText'
        },
        { 
          value: '500+', 
          label: 'Citations', 
          description: 'Research Impact',
          icon: 'TrendingUp'
        },
      ]);
      
      setError('Using default statistics data');
    } finally {
      setLoading(false);
    }
  };

  const getIconComponent = (iconName: string) => {
    const iconMap: { [key: string]: any } = {
      'Target': Target,
      'Calendar': Calendar,
      'FileText': FileText,
      'TrendingUp': TrendingUp,
      'Briefcase': Briefcase
    };
    return iconMap[iconName] || Target;
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 sm:px-6 py-12 sm:py-16 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white dark:bg-slate-800 rounded-xl sm:rounded-2xl shadow-lg p-6 sm:p-8 md:p-12 flex justify-center items-center h-48">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 py-12 sm:py-16 relative z-10">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white dark:bg-slate-800 rounded-xl sm:rounded-2xl shadow-lg p-6 sm:p-8 md:p-12 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-8">
          {stats.map((stat, index) => {
            const Icon = getIconComponent(stat.icon);
            return (
              <div key={index} className="text-center group">
                <div className="inline-flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-primary-100 dark:bg-primary-900/20 mb-3 sm:mb-4 group-hover:scale-110 transition-transform duration-300">
                  <Icon size={24} className="text-primary-500 dark:text-primary-400" />
                </div>
                <div className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary-500 mb-2">
                  {stat.value}
                </div>
                <h3 className="text-base sm:text-lg font-semibold mb-1 sm:mb-2 text-gray-900 dark:text-slate-200">
                  {stat.label}
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400">
                  {stat.description}
                </p>
              </div>
            );
          })}
        </div>
        
        {error && (
          <div className="mt-4 text-center">
            <p className="text-sm text-amber-600 dark:text-amber-400">{error}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default StatsSection;