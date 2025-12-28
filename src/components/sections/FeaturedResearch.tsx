// components/FeaturedResearch.tsx
import  { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, FileText, ArrowRight, Loader, ExternalLink } from 'lucide-react';
import { Card, CardBody } from '../ui/Card';
import { 
  collection, 
  getDocs,
  query,

} from 'firebase/firestore';
import { db } from '../../firebase';

interface Publication {
  id: string;
  year: string;
  title: string;
  journal: string;
  type: string;
  link: string;
  badge: string;
  doi: string;
  citations: number;
  abstract: string;
  authors: string[];
  keywords: string[];
  volume: string;
  issue: string;
  pages: string;
  status: string;
  featured?: boolean;
}

const FeaturedResearch = () => {
  const [featuredPublications, setFeaturedPublications] = useState<Publication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalPublications, setTotalPublications] = useState<number>(0);

  useEffect(() => {
    fetchFeaturedPublications();
  }, []);

  const fetchFeaturedPublications = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch all publications first
      const publicationsCollection = collection(db, 'publications');
      const allQuery = query(publicationsCollection);
      const allSnapshot = await getDocs(allQuery);
      
      const allPublications: Publication[] = [];
      allSnapshot.forEach((doc) => {
        const data = doc.data();
        allPublications.push({
          id: doc.id,
          year: data.year || '',
          title: data.title || '',
          journal: data.journal || '',
          type: data.type || 'Journal Article',
          link: data.link || '',
          badge: data.badge || 'q1',
          doi: data.doi || '',
          citations: data.citations || 0,
          abstract: data.abstract || '',
          authors: Array.isArray(data.authors) ? data.authors : [],
          keywords: Array.isArray(data.keywords) ? data.keywords : [],
          volume: data.volume || '',
          issue: data.issue || '',
          pages: data.pages || '',
          status: data.status || '',
          featured: data.featured || false
        });
      });

      // Filter published publications locally
      const publishedPublications = allPublications.filter(pub => 
        pub.status === 'published' || pub.status === ''
      );
      setTotalPublications(publishedPublications.length);

      // Sort by year descending and get featured ones first
      const sortedPublications = publishedPublications.sort((a, b) => {
        // Try to get featured first
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        // Then sort by year (newest first)
        return parseInt(b.year) - parseInt(a.year);
      });

      // Take 2-4 publications
      const featured = sortedPublications.slice(0, 4);
      setFeaturedPublications(featured);

    } catch (error) {
      console.error('Error fetching featured publications:', error);
      setError('Failed to load featured publications. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const getBadgeColor = (badge: string, journal: string) => {
    // Check for Nature publications
    if (badge === 'nature' || journal.toLowerCase().includes('nature')) {
      return {
        bg: 'bg-red-100 dark:bg-red-900/30',
        text: 'text-red-800 dark:text-red-300',
        border: 'border-red-200 dark:border-red-800'
      };
    }
    
    // Check for Q1 journals
    if (badge === 'q1' || journal.toLowerCase().includes('q1')) {
      return {
        bg: 'bg-blue-100 dark:bg-blue-900/30',
        text: 'text-blue-800 dark:text-blue-300',
        border: 'border-blue-200 dark:border-blue-800'
      };
    }
    
    // Check for conferences
    if (badge === 'conference' || journal.includes('Conference')) {
      return {
        bg: 'bg-green-100 dark:bg-green-900/30',
        text: 'text-green-800 dark:text-green-300',
        border: 'border-green-200 dark:border-green-800'
      };
    }
    
    // Default
    return {
      bg: 'bg-gray-100 dark:bg-gray-800',
      text: 'text-gray-800 dark:text-gray-300',
      border: 'border-gray-200 dark:border-gray-700'
    };
  };

  const getBadgeText = (badge: string, journal: string, type: string) => {
    if (badge === 'nature' || journal.toLowerCase().includes('nature')) {
      return 'Nature';
    }
    if (badge === 'q1' || journal.toLowerCase().includes('q1')) {
      return 'Q1 Journal';
    }
    if (badge === 'conference' || type === 'Conference Paper') {
      return 'Conference';
    }
    return type || 'Journal Article';
  };

  const formatCitations = (count: number) => {
    if (count === 0) return 'New';
    if (count < 10) return `${count}+`;
    if (count < 50) return `${count}+`;
    if (count < 100) return `${count}+`;
    return `${Math.floor(count / 10) * 10}+`;
  };

  const getVenueInfo = (pub: Publication) => {
    if (pub.badge === 'nature' || pub.journal.includes('Nature')) {
      return `${pub.journal} (Nature)`;
    }
    return pub.journal;
  };

  if (loading) {
    return (
      <div className="py-12 sm:py-16 bg-gray-50 dark:bg-slate-900">
        <div className="container mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-3 sm:mb-4 text-gray-900 dark:text-slate-200">
            Featured Research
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
      <div className="py-12 sm:py-16 bg-gray-50 dark:bg-slate-900">
        <div className="container mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-3 sm:mb-4 text-gray-900 dark:text-slate-200">
            Featured Research
          </h2>
          <div className="text-center text-red-600 dark:text-red-400">
            <p>{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 sm:py-16 bg-gray-50 dark:bg-slate-900">
      <div className="container mx-auto px-4 sm:px-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-center mb-3 sm:mb-4 text-gray-900 dark:text-slate-200">
          Featured Research
        </h2>
        <p className="text-base sm:text-lg text-center mb-8 sm:mb-12 text-gray-600 dark:text-slate-400 max-w-2xl mx-auto">
          Highlighted publications in top-tier journals and conferences
        </p>

        {featuredPublications.length === 0 ? (
          <div className="text-center text-gray-600 dark:text-slate-400">
            <p>No publications available. Check back soon!</p>
          </div>
        ) : (
          <>
            <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
              {featuredPublications.map((pub) => {
                const badgeColors = getBadgeColor(pub.badge, pub.journal);
                const badgeText = getBadgeText(pub.badge, pub.journal, pub.type);
                const venueInfo = getVenueInfo(pub);
                
                return (
                  <Card key={pub.id} hover className="h-full group">
                    <CardBody>
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-3">
                        <h3 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-slate-200 mb-2 sm:mb-0 group-hover:text-primary-500 transition-colors">
                          {pub.title}
                        </h3>
                        <span className={`
                          text-xs font-medium px-2 py-0.5 rounded self-start mt-2 sm:mt-0 border ${badgeColors.bg} ${badgeColors.text} ${badgeColors.border}
                        `}>
                          {badgeText}
                        </span>
                      </div>
                      
                      <p className="text-sm text-gray-600 dark:text-slate-500 mb-2">
                        {venueInfo}
                      </p>
                      
                      {pub.authors && pub.authors.length > 0 && (
                        <p className="text-xs text-gray-500 dark:text-slate-400 mb-3">
                          {pub.authors.slice(0, 3).join(', ')}
                          {pub.authors.length > 3 ? ' et al.' : ''}
                        </p>
                      )}
                      
                      {pub.abstract && (
                        <p className="text-sm sm:text-base text-gray-600 dark:text-slate-400 mb-3 sm:mb-4 line-clamp-3">
                          {pub.abstract}
                        </p>
                      )}
                      
                      <div className="flex flex-wrap items-center justify-between text-gray-500 dark:text-slate-500 text-xs sm:text-sm">
                        <div className="flex items-center mb-2 sm:mb-0">
                          <Calendar size={14} className="mr-2 flex-shrink-0" />
                          <span>{pub.year}</span>
                          {(pub.volume || pub.issue) && (
                            <span className="ml-4 text-xs text-gray-500 dark:text-slate-400">
                              {pub.volume && `Vol. ${pub.volume}`}
                              {pub.issue && `, Issue ${pub.issue}`}
                            </span>
                          )}
                        </div>
                        
                        <div className="flex items-center">
                          <FileText size={14} className="mr-2 flex-shrink-0" />
                          <span>Citations: {formatCitations(pub.citations)}</span>
                        </div>
                      </div>

                      {pub.link && (
                        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100 dark:border-slate-700">
                          <a
                            href={pub.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300 font-medium flex items-center"
                          >
                            View Publication
                            <ExternalLink size={12} className="ml-1" />
                          </a>
                          {pub.doi && (
                            <span className="text-xs text-gray-400 dark:text-slate-500 truncate ml-2">
                              DOI: {pub.doi}
                            </span>
                          )}
                        </div>
                      )}
                    </CardBody>
                  </Card>
                );
              })}
            </div>

            {totalPublications > featuredPublications.length && (
              <div className="text-center mt-8 sm:mt-12">
                <Link
                  to="/publications"
                  className="inline-flex items-center text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300 font-medium text-sm sm:text-base group"
                >
                  View All {totalPublications}+ Publications
                  <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default FeaturedResearch;
