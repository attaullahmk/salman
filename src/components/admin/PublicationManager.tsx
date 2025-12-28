
// components/admin/PublicationManager.tsx
import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search, X } from 'lucide-react';
import { Publication } from '../../types/publication';
import PublicationForm from './PublicationForm';
import { 
  collection, 
  getDocs, 
  addDoc, 
  doc, 
  updateDoc, 
  deleteDoc,
  query,
  orderBy,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';

const PublicationManager = () => {
  const [publications, setPublications] = useState<Publication[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedPublication, setSelectedPublication] = useState<Publication | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const { user: currentUser } = useAuth();

  // Fetch publications from Firestore
  useEffect(() => {
    fetchPublications();
  }, []);

  const fetchPublications = async () => {
    try {
      setLoading(true);
      const publicationsCollection = collection(db, 'publications');
      const publicationsQuery = query(publicationsCollection, orderBy('createdAt', 'desc'));
      const publicationsSnapshot = await getDocs(publicationsQuery);
      
      const publicationsList: Publication[] = [];
      publicationsSnapshot.forEach((doc) => {
        const data = doc.data();
        publicationsList.push({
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
          authors: data.authors || [],
          keywords: data.keywords || [],
          volume: data.volume || '',
          issue: data.issue || '',
          pages: data.pages || '',
          status: data.status || 'published',
          createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
          updatedAt: data.updatedAt?.toDate?.()?.toISOString() || data.updatedAt,
          createdBy: data.createdBy,
          updatedBy: data.updatedBy
        });
      });
      
      setPublications(publicationsList);
    } catch (error) {
      console.error('Error fetching publications:', error);
      alert('Failed to load publications');
    } finally {
      setLoading(false);
    }
  };

  const handleAddPublication = async (formData: any) => {
    try {
      setSaving(true);
      
      const publicationData = {
        ...formData,
        updatedAt: serverTimestamp(),
        updatedBy: currentUser?.id
      };
      
      if (selectedPublication) {
        // Update existing publication
        const publicationRef = doc(db, 'publications', selectedPublication.id);
        await updateDoc(publicationRef, publicationData);
        alert('Publication updated successfully!');
      } else {
        // Add new publication
        const publicationsCollection = collection(db, 'publications');
        await addDoc(publicationsCollection, {
          ...publicationData,
          createdAt: serverTimestamp(),
          createdBy: currentUser?.id
        });
        alert('Publication added successfully!');
      }
      
      setIsFormOpen(false);
      setSelectedPublication(null);
      fetchPublications();
      
    } catch (error) {
      console.error('Error saving publication:', error);
      alert('Failed to save publication');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this publication?')) {
      return;
    }

    try {
      const publicationRef = doc(db, 'publications', id);
      await deleteDoc(publicationRef);
      
      fetchPublications();
      alert('Publication deleted successfully');
    } catch (error) {
      console.error('Error deleting publication:', error);
      alert('Failed to delete publication');
    }
  };

  const handleEdit = (publication: Publication) => {
    setSelectedPublication(publication);
    setIsFormOpen(true);
  };

  const handleAdd = () => {
    setSelectedPublication(null);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    if (!saving) {
      setIsFormOpen(false);
      setSelectedPublication(null);
    }
  };

  const filteredPublications = publications.filter(pub =>
    pub.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pub.journal.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pub.authors?.some(author => author.toLowerCase().includes(searchTerm.toLowerCase())) ||
    pub.keywords?.some(keyword => keyword.toLowerCase().includes(searchTerm.toLowerCase())) ||
    pub.doi?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pub.type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    pub.year?.toString().includes(searchTerm.toLowerCase())
  );

  // Get unique years from publications for filter dropdown
  const uniqueYears = Array.from(new Set(publications.map(p => p.year)))
    .filter(year => year)
    .sort((a, b) => b.localeCompare(a));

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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Publication Management</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage research publications</p>
        </div>
        <div className="flex space-x-3">
          <button onClick={handleAdd} className="btn-primary flex items-center">
            <Plus size={20} className="mr-2" />
            Add Publication
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-4 mb-6">
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search publications by title, journal, author, keyword, DOI, or type..."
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
          <select 
            className="border border-gray-300 dark:border-slate-600 rounded-lg px-4 py-2 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            onChange={(e) => {
              if (e.target.value === 'all') {
                setSearchTerm('');
              } else {
                setSearchTerm(e.target.value);
              }
            }}
          >
            <option value="all">All Years</option>
            {uniqueYears.map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
          <select 
            className="border border-gray-300 dark:border-slate-600 rounded-lg px-4 py-2 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            onChange={(e) => {
              if (e.target.value === 'all') {
                setSearchTerm('');
              } else {
                setSearchTerm(e.target.value);
              }
            }}
          >
            <option value="all">All Types</option>
            <option value="q1">Q1 Journal</option>
            <option value="nature">Nature</option>
            <option value="conference">Conference</option>
            <option value="book">Book Chapter</option>
            <option value="journal article">Journal Article</option>
          </select>
        </div>
        {searchTerm && filteredPublications.length > 0 && (
          <div className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Found {filteredPublications.length} publication{filteredPublications.length !== 1 ? 's' : ''} matching your search
          </div>
        )}
      </div>

      {/* Publications Table */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-slate-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Year</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Journal</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
              {filteredPublications.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="text-gray-500 dark:text-gray-400">
                      {searchTerm ? 'No publications found matching your search' : 'No publications added yet'}
                    </div>
                    {!searchTerm && (
                      <button
                        onClick={handleAdd}
                        className="mt-4 btn-primary inline-flex items-center"
                      >
                        <Plus size={20} className="mr-2" />
                        Add Your First Publication
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredPublications.map((pub) => (
                  <tr key={pub.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                        {pub.year}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="max-w-md">
                        <p className="font-medium text-gray-900 dark:text-white truncate">{pub.title}</p>
                        {pub.doi && (
                          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">DOI: {pub.doi}</p>
                        )}
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                          {pub.authors?.slice(0, 2).join(', ')}
                          {pub.authors && pub.authors.length > 2 ? ' et al.' : ''}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-900 dark:text-white">{pub.journal}</p>
                      {(pub.volume || pub.issue || pub.pages) && (
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {pub.volume && `Vol. ${pub.volume}`}
                          {pub.issue && `, Issue ${pub.issue}`}
                          {pub.pages && `, pp. ${pub.pages}`}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`journal-badge ${pub.badge}`}>
                        {pub.badge === 'nature' ? 'Nature' : 
                         pub.badge === 'q1' ? 'Q1 Journal' : 
                         pub.badge === 'conference' ? 'Conference' : 
                         pub.badge === 'book' ? 'Book Chapter' : 
                         pub.badge === 'preprint' ? 'Preprint' : 
                         pub.badge === 'report' ? 'Report' : pub.type}
                      </span>
                      {pub.citations > 0 && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          {pub.citations} citation{pub.citations !== 1 ? 's' : ''}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(pub)}
                          className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                          title="Edit publication"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(pub.id)}
                          className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                          title="Delete publication"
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

      {/* Publication Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/20 mr-4">
              <div className="text-blue-500 font-bold">{publications.length}</div>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Publications</p>
              <p className="text-2xl font-bold">{publications.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/20 mr-4">
              <div className="text-green-500 font-bold">
                {publications.filter(p => p.status === 'published').length}
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Published</p>
              <p className="text-2xl font-bold">
                {publications.filter(p => p.status === 'published').length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-purple-100 dark:bg-purple-900/20 mr-4">
              <div className="text-purple-500 font-bold">
                {publications.filter(p => p.badge === 'q1').length}
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Q1 Journals</p>
              <p className="text-2xl font-bold">
                {publications.filter(p => p.badge === 'q1').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-orange-100 dark:bg-orange-900/20 mr-4">
              <div className="text-orange-500 font-bold">
                {publications.reduce((sum, pub) => sum + (pub.citations || 0), 0)}
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Citations</p>
              <p className="text-2xl font-bold">
                {publications.reduce((sum, pub) => sum + (pub.citations || 0), 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Publication Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  {selectedPublication ? 'Edit Publication' : 'Add Publication'}
                </h2>
                <button
                  onClick={handleCloseForm}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={saving}
                >
                  <X size={24} />
                </button>
              </div>
              <PublicationForm
                publication={selectedPublication as any}
                onClose={handleCloseForm}
                onSubmit={handleAddPublication}
                isSubmitting={saving}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PublicationManager;