// components/Publications.tsx
import { useState, useEffect } from 'react';
import { Calendar, ExternalLink, Search } from 'lucide-react';
import { Publication } from '../types';
import { 
  collection, 
  getDocs, 
  query, 
  orderBy,
  where,
  Timestamp
} from 'firebase/firestore';
import { db } from '../firebase';

const Publications = () => {
  const [filteredPublications, setFilteredPublications] = useState<Publication[]>([]);
  const [publications, setPublications] = useState<Publication[]>([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const itemsPerPage = 10;

  // Fetch publications from Firebase
  useEffect(() => {
    fetchPublicationsFromFirebase();
  }, []);

  const fetchPublicationsFromFirebase = async () => {
    try {
      setLoading(true);
      const publicationsCollection = collection(db, 'publications');
      
      // Query to get all publications, ordered by createdAt descending
      const publicationsQuery = query(
        publicationsCollection, 
        orderBy('createdAt', 'desc')
      );
      
      const publicationsSnapshot = await getDocs(publicationsQuery);
      
      const publicationsList: Publication[] = [];
      publicationsSnapshot.forEach((doc) => {
        const data = doc.data();
        
        // Convert Firestore Timestamp to Date string if it exists
        let createdAt = '';
        if (data.createdAt instanceof Timestamp) {
          createdAt = data.createdAt.toDate().toISOString();
        } else if (data.createdAt && typeof data.createdAt === 'string') {
          createdAt = data.createdAt;
        } else {
          // If no createdAt, use current date
          createdAt = new Date().toISOString();
        }
        
        // Convert year to string if it's a number
        const year = data.year ? data.year.toString() : '';
        
        publicationsList.push({
          id: doc.id,
          year: year,
          title: data.title || '',
          journal: data.journal || '',
          type: data.type || 'Journal Article',
          link: data.link || '',
          badge: data.badge || 'q1',
          doi: data.doi || '',
          citations: data.citations || 0,
          abstract: data.abstract || '',
          authors: data.authors || [],
          keywords: data.keywords || [],
          volume: data.volume || '',
          issue: data.issue || '',
          pages: data.pages || '',
          status: data.status || 'published',
          createdAt: createdAt,
          updatedAt: data.updatedAt?.toDate?.()?.toISOString() || data.updatedAt,
          createdBy: data.createdBy,
          updatedBy: data.updatedBy
        });
      });
      
      setPublications(publicationsList);
      setFilteredPublications(publicationsList);
    } catch (error) {
      console.error('Error fetching publications from Firebase:', error);
      // You could show an error message to the user here
    } finally {
      setLoading(false);
    }
  };

  // Apply filters and search
  useEffect(() => {
    if (loading) return;
    
    let filtered = [...publications];

    if (activeFilter !== 'all') {
      filtered = filtered.filter(p => p.badge === activeFilter);
    }

    if (searchTerm) {
      filtered = filtered.filter(p =>
        p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.journal.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.keywords && p.keywords.some(keyword =>
          keyword.toLowerCase().includes(searchTerm.toLowerCase())
        )) ||
        (p.authors && p.authors.some(author =>
          author.toLowerCase().includes(searchTerm.toLowerCase())
        )) ||
        (p.abstract && p.abstract.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    setFilteredPublications(filtered);
    setCurrentPage(1);
  }, [activeFilter, searchTerm, publications, loading]);

  const totalPages = Math.ceil(filteredPublications.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentPublications = filteredPublications.slice(startIndex, endIndex);

  // Format citations display
  const formatCitations = (citations?: number) => {
    return citations !== undefined ? `${citations}` : '0';
  };

  // Format date for display - Updated to handle Firebase data
  const formatDate = (pub: Publication) => {
    // First try to use the created at date
    if (pub.createdAt) {
      try {
        const date = new Date(pub.createdAt);
        if (!isNaN(date.getTime())) {
          return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short'
          });
        }
      } catch (error) {
        console.warn('Invalid createdAt date:', pub.createdAt);
      }
    }
    
    // If createdAt is invalid, try the year field
    if (pub.year) {
      try {
        const year = parseInt(pub.year);
        if (!isNaN(year) && year > 1900 && year < 2100) {
          const date = new Date(year, 0); // January of that year
          return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short'
          });
        }
      } catch (error) {
        console.warn('Invalid year:', pub.year);
      }
    }
    
    // Fallback to current year
    const date = new Date();
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short'
    });
  };

  // Simplified filters
  const filters = [
    { key: 'all', label: 'All Publications' },
    { key: 'q1', label: 'Journals' },
    { key: 'conference', label: 'Conferences' },
    { key: 'book', label: 'Book Chapters' },
    { key: 'nature', label: 'Nature' },
    { key: 'preprint', label: 'Preprints' },
    { key: 'report', label: 'Reports' },
  ];

  if (loading) {
    return (
      <div className="pt-20 sm:pt-24 pb-12 sm:pb-16 bg-white dark:bg-slate-900">
        <div className="container mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-3 sm:mb-4 text-gray-900 dark:text-slate-200">
            Publications
          </h2>
          <p className="text-base sm:text-lg text-center mb-8 sm:mb-12 text-gray-600 dark:text-slate-400 max-w-2xl mx-auto">
            Loading publications...
          </p>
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
        <h2 className="text-2xl sm:text-3xl font-bold text-center mb-3 sm:mb-4 text-gray-900 dark:text-slate-200">
          Publications
        </h2>
        <p className="text-base sm:text-lg text-center mb-8 sm:mb-12 text-gray-600 dark:text-slate-400 max-w-2xl mx-auto">
          {publications.length}+ research contributions in top-tier journal and conferences
        </p>

        {/* Filters and Search Bar Row */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 sm:mb-8">
          {/* Filters */}
          <div className="flex flex-wrap gap-2 sm:gap-3">
            {filters.map((filter) => (
              <button
                key={filter.key}
                onClick={() => setActiveFilter(filter.key)}
                className={`
                px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors
                ${activeFilter === filter.key
                    ? 'bg-primary-500 text-white'
                    : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-300 dark:hover:bg-slate-600'
                  }
              `}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {/* Search Bar */}
          <div className="w-full sm:w-auto">
            <div className="relative max-w-xs">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-slate-400" size={20} />
              <input
                type="text"
                placeholder="Search publications..."
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-slate-700 rounded-lg 
                focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500
                bg-white dark:bg-slate-800 
                text-gray-900 dark:text-slate-100 
                placeholder-gray-500 dark:placeholder-slate-400
                transition-colors duration-200
                min-w-[250px]"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Publications Table */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-gray-200 dark:border-slate-700 overflow-hidden">
          <div className="p-4 border-b border-gray-200 dark:border-slate-700">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-200">
                Research Publications
              </h3>
              <div className="text-sm text-gray-600 dark:text-slate-400 flex items-center gap-2">
                <span>Total: <span className="font-medium">{filteredPublications.length}</span></span>
                <span className="text-gray-400 dark:text-slate-500">|</span>
                <span>Showing: <span className="font-medium">{Math.min(itemsPerPage, currentPublications.length)}</span></span>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-slate-700">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider whitespace-nowrap">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider min-w-[300px]">Title</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider">Journal/conference</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider whitespace-nowrap">Cited by</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                {currentPublications.map((pub) => (
                  <tr key={pub.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50">
                    {/* Date Column */}
                    <td className="px-4 py-4">
                      <div className="flex items-center text-sm font-medium text-gray-900 dark:text-slate-200 whitespace-nowrap">
                        {formatDate(pub)}
                      </div>
                    </td>

                    {/* Title Column with Link */}
                    <td className="px-4 py-4">
                      <div className="flex items-start">
                        {pub.link && pub.link !== '#' ? (
                          <a
                            href={pub.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300 font-medium hover:underline flex items-start group"
                          >
                            {pub.title}
                            <ExternalLink size={14} className="ml-2 mt-1 flex-shrink-0 group-hover:text-primary-600" />
                          </a>
                        ) : (
                          <span className="text-gray-900 dark:text-slate-200 font-medium">{pub.title}</span>
                        )}
                      </div>
                      {/* Show authors if available */}
                      {pub.authors && pub.authors.length > 0 && (
                        <div className="text-xs text-gray-500 dark:text-slate-400 mt-1">
                          {pub.authors.slice(0, 2).join(', ')}
                          {pub.authors.length > 2 ? ' et al.' : ''}
                        </div>
                      )}
                    </td>

                    {/* Journal Column */}
                    <td className="px-4 py-4 text-sm text-gray-700 dark:text-slate-400">
                      {pub.journal}
                      {pub.volume || pub.issue ? (
                        <div className="text-xs text-gray-500 dark:text-slate-500 mt-1">
                          {pub.volume && `Vol. ${pub.volume}`}
                          {pub.issue && `, Issue ${pub.issue}`}
                          {pub.pages && `, pp. ${pub.pages}`}
                        </div>
                      ) : null}
                    </td>

                    {/* Cited By Column */}
                    <td className="px-4 py-4">
                      <div className="flex items-center text-sm">
                        <a
                          href={pub.link && pub.link !== '#' ? pub.link : '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300 font-medium flex items-center"
                        >
                          {formatCitations(pub.citations)}
                        </a>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500 mx-auto"></div>
              <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">Loading publications...</p>
            </div>
          )}

          {/* Pagination */}
          {!loading && filteredPublications.length > 0 && (
            <div className="p-4 border-t border-gray-200 dark:border-slate-700 flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="text-sm text-gray-600 dark:text-slate-400">
                Showing {currentPublications.length} of {filteredPublications.length} publications
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 rounded-lg bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-300 dark:hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ←
                </button>
                <span className="text-sm text-gray-700 dark:text-slate-300">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 rounded-lg bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-300 dark:hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  →
                </button>
              </div>
            </div>
          )}

          {/* No Results State */}
          {!loading && filteredPublications.length === 0 && (
            <div className="p-8 text-center border-t border-gray-200 dark:border-slate-700">
              <Calendar size={48} className="mx-auto text-gray-400 dark:text-slate-500 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-slate-200 mb-2">
                No publications found
              </h3>
              <p className="text-gray-600 dark:text-slate-400">
                {searchTerm ? 'Try adjusting your search' : 'No publications available yet'}
              </p>
            </div>
          )}
        </div>

        {/* Statistics Section - Optional */}
        {!loading && publications.length > 0 && (
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-4">
              <div className="text-2xl font-bold text-primary-500 dark:text-primary-400">{publications.length}</div>
              <div className="text-sm text-gray-600 dark:text-slate-400">Total Publications</div>
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-4">
              <div className="text-2xl font-bold text-green-500">
                {publications.filter(p => p.badge === 'q1').length}
              </div>
              <div className="text-sm text-gray-600 dark:text-slate-400">Q1 Journals</div>
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-4">
              <div className="text-2xl font-bold text-purple-500">
                {publications.filter(p => p.badge === 'nature').length}
              </div>
              <div className="text-sm text-gray-600 dark:text-slate-400">Nature</div>
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-4">
              <div className="text-2xl font-bold text-orange-500">
                {publications.reduce((sum, pub) => sum + (pub.citations || 0), 0)}
              </div>
              <div className="text-sm text-gray-600 dark:text-slate-400">Total Citations</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Publications;



