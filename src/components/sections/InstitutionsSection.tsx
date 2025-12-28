// components/InstitutionsSection.tsx
import React, { useState, useEffect } from 'react';
import { Building, Loader } from 'lucide-react';
import { 
  collection, 
  getDocs, 
  query, 
  where, 
  orderBy 
} from 'firebase/firestore';
import { db } from '../../firebase';

interface Institution {
  id: string;
  name: string;
  logo: string;
  description: string;
  website: string;
  type: string;
  status: string;
}

const InstitutionsSection = () => {
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchInstitutions();
  }, []);

  const fetchInstitutions = async () => {
    try {
      setLoading(true);
      setError(null);

      const institutionsCollection = collection(db, 'institutions');
      
      // First try to get institutions with status filter
      let institutionsQuery;
      try {
        institutionsQuery = query(
          institutionsCollection,
          // where('status', '==', 'active'),
          orderBy('name')
        );
      } catch (firebaseError) {
        console.log('Status filter failed, trying simple query...');
        // If status field doesn't exist, just get all institutions
        institutionsQuery = query(
          institutionsCollection,
          orderBy('name')
        );
      }

      const institutionsSnapshot = await getDocs(institutionsQuery);
      const institutionsList: Institution[] = [];

      institutionsSnapshot.forEach((doc) => {
        const data = doc.data();
        
        // Only add institution if it has active status or no status field
        if (!data.status || data.status === 'active') {
          institutionsList.push({
            id: doc.id,
            name: data.name || '',
            logo: data.logo || '',
            description: data.description || '',
            website: data.website || '',
            type: data.type || 'university',
            status: data.status || 'active'
          });
        }
      });

      // Limit to 6-8 institutions for display
      const displayedInstitutions = institutionsList.slice(0, 8);
      setInstitutions(displayedInstitutions);

    } catch (error) {
      console.error('Error fetching institutions:', error);
      setError('Failed to load institutions. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const getLogoDisplay = (logo: string, name: string) => {
    if (logo) {
      return logo;
    }
    
    // Fallback logos based on institution type or name
    const fallbackLogos: Record<string, string> = {
      'University of Galway': 'https://raw.githubusercontent.com/Salman7292/Dost_Muhmmad_portfolio/refs/heads/main/Galway%20Round.png',
      'ADAPT Centre': 'https://raw.githubusercontent.com/Salman7292/Dost_Muhmmad_portfolio/refs/heads/main/adapt-logo-4.png',
      'CRT-AI': 'https://raw.githubusercontent.com/Salman7292/Dost_Muhmmad_portfolio/refs/heads/main/crtai_logo.jpeg',
      'UET, Peshawar': 'https://raw.githubusercontent.com/Salman7292/Dost_Muhmmad_portfolio/refs/heads/main/UET.png',
    };
    
    return fallbackLogos[name] || '';
  };

  if (loading) {
    return (
      <div className="py-8 sm:py-12 bg-gray-50 dark:bg-slate-900">
        <div className="container mx-auto px-4 sm:px-6">
          <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-center mb-6 sm:mb-8 text-gray-900 dark:text-slate-200">
            My Academic and Research Family
          </h2>
          <div className="flex justify-center items-center h-48">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-8 sm:py-12 bg-gray-50 dark:bg-slate-900">
        <div className="container mx-auto px-4 sm:px-6">
          <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-center mb-6 sm:mb-8 text-gray-900 dark:text-slate-200">
            My Academic and Research Family
          </h2>
          <div className="text-center text-red-600 dark:text-red-400">
            <p>{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-8 sm:py-12 bg-gray-50 dark:bg-slate-900">
      <div className="container mx-auto px-4 sm:px-6">
        <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-center mb-6 sm:mb-8 text-gray-900 dark:text-slate-200">
          My Academic and Research Family
        </h2>

        {institutions.length === 0 ? (
          <div className="text-center text-gray-600 dark:text-slate-400">
            <p>No institutions available. Check back soon!</p>
          </div>
        ) : (
          <div className="flex flex-wrap justify-center items-center gap-6 sm:gap-8 md:gap-12 max-w-6xl mx-auto">
            {institutions.map((institution) => {
              const logoUrl = getLogoDisplay(institution.logo, institution.name);
              
              return (
                <div 
                  key={institution.id} 
                  className="flex flex-col items-center group"
                >
                  <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 bg-white dark:bg-slate-800 rounded-xl p-2 flex items-center justify-center shadow-sm hover:shadow-md transition-shadow duration-300 group-hover:scale-105">
                    {logoUrl ? (
                      <img
                        src={logoUrl}
                        alt={`${institution.name} Logo`}
                        className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 object-contain institution-logo"
                        width={56}
                        height={56}
                        onError={(e) => {
                          const img = e.target as HTMLImageElement;
                          img.style.display = 'none';
                          const parent = img.parentElement;
                          if (parent) {
                            const fallbackDiv = document.createElement('div');
                            fallbackDiv.className = "flex items-center justify-center";
                            fallbackDiv.innerHTML = `
                              <div class="p-2 rounded-lg bg-primary-100 dark:bg-primary-900/20">
                                <Building class="text-primary-500 dark:text-primary-400" size={24} />
                              </div>
                            `;
                            parent.appendChild(fallbackDiv);
                          }
                        }}
                      />
                    ) : (
                      <div className="p-2 rounded-lg bg-primary-100 dark:bg-primary-900/20">
                        <Building className="text-primary-500 dark:text-primary-400" size={24} />
                      </div>
                    )}
                  </div>
                  <p className="mt-2 text-xs sm:text-sm text-center text-gray-600 dark:text-slate-400 group-hover:text-primary-500 transition-colors">
                    {institution.name}
                  </p>
                  {institution.website && (
                    <a
                      href={institution.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 text-xs text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      title={`Visit ${institution.name}`}
                    >
                      Visit →
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Additional info if there are more institutions */}
        {institutions.length > 0 && (
          <div className="text-center mt-8">
            <p className="text-sm text-gray-500 dark:text-slate-400">
              {institutions.length} affiliated institutions and partners
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default InstitutionsSection;