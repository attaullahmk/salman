// components/Collaborators.tsx
import { useState, useEffect } from 'react';
import { Card, CardBody } from '../components/ui/Card';
import { Globe, Mail, UserPlus, Search, X, Calendar, ExternalLink } from 'lucide-react';
import { Collaborator } from '../types';
import { 
  collection, 
  getDocs, 
  query, 
  orderBy 
} from 'firebase/firestore';
import { db } from '../firebase';

const Collaborators = () => {
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [institutions, setInstitutions] = useState<any[]>([]);
  const [filteredCollaborators, setFilteredCollaborators] = useState<Collaborator[]>([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const itemsPerPage = 10;

  // Fetch collaborators and institutions from Firebase
  useEffect(() => {
    fetchCollaborators();
    fetchInstitutions();
  }, []);

  const fetchCollaborators = async () => {
    try {
      setLoading(true);
      const collaboratorsCollection = collection(db, 'collaborators');
      const collaboratorsQuery = query(collaboratorsCollection, orderBy('name', 'asc'));
      const collaboratorsSnapshot = await getDocs(collaboratorsQuery);
      
      const collaboratorsList: Collaborator[] = [];
      collaboratorsSnapshot.forEach((doc) => {
        const data = doc.data();
        collaboratorsList.push({
          id: doc.id,
          name: data.name || '',
          institution: data.institution || '',
          profile: data.profile || '',
          role: data.role || '',
          title: data.title || '',
          affiliation: data.affiliation || '',
          email: data.email || '',
          image: data.image || '',
          createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
          updatedAt: data.updatedAt?.toDate?.()?.toISOString() || data.updatedAt,
          createdBy: data.createdBy,
          updatedBy: data.updatedBy
        });
      });
      
      setCollaborators(collaboratorsList);
      setFilteredCollaborators(collaboratorsList);
    } catch (error) {
      console.error('Error fetching collaborators:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchInstitutions = async () => {
    try {
      const institutionsCollection = collection(db, 'institutions');
      const institutionsSnapshot = await getDocs(institutionsCollection);
      
      const institutionsList: any[] = [];
      institutionsSnapshot.forEach((doc) => {
        const data = doc.data();
        institutionsList.push({
          id: doc.id,
          name: data.name || '',
          logo: data.logo || '',
          description: data.description || '',
          url: data.url || ''
        });
      });
      
      setInstitutions(institutionsList);
    } catch (error) {
      console.error('Error fetching institutions:', error);
      // If institutions collection doesn't exist, use default data
      setInstitutions(getDefaultInstitutions());
    }
  };

  const getDefaultInstitutions = () => {
    return [
      {
        id: '1',
        name: 'University of Galway',
        logo: 'https://raw.githubusercontent.com/Salman7292/Dost_Muhmmad_portfolio/refs/heads/main/Galway%20Round.png',
        description: 'Primary Affiliation',
        url: 'https://www.universityofgalway.ie'
      },
      {
        id: '2',
        name: 'ADAPT Centre',
        logo: 'https://raw.githubusercontent.com/Salman7292/Dost_Muhmmad_portfolio/refs/heads/main/adapt-logo-4.png',
        description: 'Research Partner',
        url: 'https://www.adaptcentre.ie'
      },
      // Add more default institutions as needed
    ];
  };

  // Apply filters and search
  useEffect(() => {
    if (loading) return;
    
    let filtered = [...collaborators];

    if (activeFilter !== 'all') {
      filtered = filtered.filter(collab => 
        collab.institution?.toLowerCase().includes(activeFilter.toLowerCase())
      );
    }

    if (searchTerm) {
      filtered = filtered.filter(collab =>
        collab.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        collab.institution?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        collab.role?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        collab.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        collab.affiliation?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredCollaborators(filtered);
    setCurrentPage(1);
  }, [activeFilter, searchTerm, collaborators, loading]);

  const filters = [
    { key: 'all', label: 'All Collaborators' },
    { key: 'University of Galway', label: 'Galway' },
    { key: 'University of Gothenburg', label: 'Gothenburg' },
    { key: 'University of Europe', label: 'UE Germany' },
    // Add more filters based on your data
  ];

  const totalPages = Math.ceil(filteredCollaborators.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentCollaborators = filteredCollaborators.slice(startIndex, endIndex);

  // Get unique institutions from collaborators for filters
  const uniqueInstitutions = Array.from(new Set(collaborators
    .map(c => c.institution)
    .filter(Boolean))) as string[];

  if (loading) {
    return (
      <div className="pt-20 sm:pt-24 pb-12 sm:pb-16 bg-gray-50 dark:bg-slate-900">
        <div className="container mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-3 sm:mb-4 text-gray-900 dark:text-slate-200">
            Research Collaborators
          </h2>
          <p className="text-base sm:text-lg text-center mb-8 sm:mb-12 text-gray-600 dark:text-slate-400 max-w-2xl mx-auto">
            Loading collaborators...
          </p>
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 sm:pt-24 pb-12 sm:pb-16 bg-gray-50 dark:bg-slate-900">
      <div className="container mx-auto px-4 sm:px-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-center mb-3 sm:mb-4 text-gray-900 dark:text-slate-200">
          Research Collaborators
        </h2>
        <p className="text-base sm:text-lg text-center mb-8 sm:mb-12 text-gray-600 dark:text-slate-400 max-w-2xl mx-auto">
          Academic and industry partners in cutting-edge AI research
        </p>

        {/* Key Collaborators */}
        <div className="max-w-6xl mx-auto mb-8 sm:mb-12">
          <h3 className="text-xl sm:text-2xl font-semibold mb-6 text-gray-900 dark:text-slate-200">
            Key Collaborators
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {collaborators.slice(0, 3).map((collab, index) => (
              <Card key={collab.id} hover>
                <CardBody>
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900 dark:to-blue-800 flex items-center justify-center mr-3 sm:mr-4 overflow-hidden">
                      {collab.image ? (
                        <img
                          src={collab.image}
                          alt={collab.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                            e.currentTarget.parentElement?.classList.remove('bg-gradient-to-br');
                            e.currentTarget.parentElement?.classList.add('bg-blue-100', 'dark:bg-blue-900');
                          }}
                        />
                      ) : (
                        <UserPlus size={24} className="text-blue-600 dark:text-blue-300" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-bold text-base sm:text-lg text-gray-900 dark:text-slate-200">
                        {collab.name}
                      </h4>
                      <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400">
                        {collab.institution}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-slate-400 mb-4">
                    {collab.title || collab.role}
                  </p>
                  <div className="flex items-center justify-between">
                    <a
                      href={collab.profile}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs sm:text-sm text-blue-600 dark:text-blue-400 hover:underline flex items-center"
                    >
                      <Globe size={14} className="mr-1" />
                      View Profile
                    </a>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
        </div>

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
                placeholder="Search collaborators..."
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
        </div>

        {/* All Collaborators Table */}
        <div className="max-w-6xl mx-auto mb-8 sm:mb-12">
          <h3 className="text-xl sm:text-2xl font-semibold mb-6 text-gray-900 dark:text-slate-200">
            All Collaborators
          </h3>
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-gray-200 dark:border-slate-700 overflow-hidden">
            <div className="p-4 border-b border-gray-200 dark:border-slate-700">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-slate-200">
                  Collaborator Details
                </h3>
                <div className="text-sm text-gray-600 dark:text-slate-400 flex items-center gap-2">
                  <span>Total: <span className="font-medium">{filteredCollaborators.length}</span></span>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-slate-700">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider whitespace-nowrap">#</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider min-w-[200px]">Name & Role</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider">Institution</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider">Contact</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider whitespace-nowrap">Profile</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                  {currentCollaborators.map((collab, index) => (
                    <tr key={collab.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50">
                      <td className="px-4 py-3 text-gray-700 dark:text-slate-400">
                        {startIndex + index + 1}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-start">
                          <div className="flex-shrink-0 mr-3">
                            {collab.image ? (
                              <img
                                src={collab.image}
                                alt={collab.name}
                                className="w-8 h-8 rounded-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).style.display = 'none';
                                }}
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900 dark:to-blue-800 flex items-center justify-center">
                                <UserPlus size={16} className="text-blue-600 dark:text-blue-300" />
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-slate-200">{collab.name}</p>
                            <p className="text-sm text-gray-500 dark:text-slate-400">{collab.title || collab.role}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700 dark:text-slate-400">
                        {collab.institution}
                        {collab.affiliation && collab.affiliation !== collab.institution && (
                          <p className="text-xs text-gray-500 dark:text-slate-500 mt-1">
                            {collab.affiliation}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {collab.email && (
                          <div className="flex items-center text-sm">
                            <Mail size={14} className="mr-2 text-gray-400" />
                            <span className="text-gray-600 dark:text-slate-400">{collab.email}</span>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center">
                          <a
                            href={collab.profile}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 dark:text-blue-400 hover:underline flex items-center"
                          >
                            <ExternalLink size={14} className="mr-1" />
                            Profile
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Empty State */}
            {filteredCollaborators.length === 0 && (
              <div className="p-8 text-center">
                <Calendar size={48} className="mx-auto text-gray-400 dark:text-slate-500 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-slate-200 mb-2">
                  No collaborators found
                </h3>
                <p className="text-gray-600 dark:text-slate-400">
                  {searchTerm ? 'Try adjusting your search' : 'No collaborators available yet'}
                </p>
              </div>
            )}

            {/* Pagination */}
            {filteredCollaborators.length > 0 && (
              <div className="p-4 border-t border-gray-200 dark:border-slate-700 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="text-sm text-gray-600 dark:text-slate-400">
                  Showing {currentCollaborators.length} of {filteredCollaborators.length} collaborators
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
          </div>
        </div>










        {/* Institutions Section */}
        <div className="max-w-6xl mx-auto">
          <h3 className="text-xl sm:text-2xl font-semibold mb-6 text-gray-900 dark:text-slate-200">
            Collaborating Institutions
          </h3>
          {institutions.length > 0 ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3 sm:gap-4">
              {institutions.map((inst) => (
                <a
                  key={inst.id}
                  href={inst.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block"
                >
                  <Card hover className="h-full">
                    <CardBody className="p-3 sm:p-4 text-center h-full flex flex-col items-center justify-center">
                      <div className="w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-2 sm:mb-3">
                        <img
                          src={inst.logo}
                          alt={`${inst.name} Logo`}
                          className="w-auto h-auto max-w-full max-h-full object-contain rounded-md"
                          loading="lazy"
                          // onError={(e) => {
                          //   (e.target as HTMLImageElement).style.display = 'none';
                          //   e.currentTarget.parentElement?.innerHTML = `<div class="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 flex items-center justify-center">
                          //     <Globe class="text-gray-400" size={20} />
                          //   </div>`;
                          // }}
                        />
                      </div>
                      
                      <div className="relative group/institution w-full">
                        <h4 className="text-xs sm:text-sm font-medium text-gray-900 dark:text-slate-200 truncate group-hover:text-primary-500 transition-colors">
                          {inst.name}
                        </h4>
                        
                        {inst.name.length > 20 && (
                          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 dark:bg-slate-800 text-white text-xs rounded opacity-0 group-hover/institution:opacity-100 transition-opacity duration-200 whitespace-nowrap z-10 pointer-events-none">
                            {inst.name}
                            <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900 dark:border-t-slate-800"></div>
                          </div>
                        )}
                      </div>
                      
                      <p className="hidden sm:block text-xs text-gray-600 dark:text-slate-400 mt-1 sm:mt-2 truncate w-full">
                        {inst.description}
                      </p>
                    </CardBody>
                  </Card>
                </a>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Calendar size={48} className="mx-auto text-gray-400 dark:text-slate-500 mb-4" />
              <p className="text-gray-600 dark:text-slate-400">No institutions available yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Collaborators;




