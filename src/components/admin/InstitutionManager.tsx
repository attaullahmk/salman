// components/admin/InstitutionManager.tsx
import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search, Building, ExternalLink, X, Loader, Globe, Save } from 'lucide-react';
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

const InstitutionManager = () => {
  const [institutions, setInstitutions] = useState<any[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedInstitution, setSelectedInstitution] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    logo: '',
    description: '',
    website: '',
    type: 'university'
  });

  const { user: currentUser } = useAuth();

  const institutionTypes = [
    { value: 'university', label: 'University', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100' },
    { value: 'research-center', label: 'Research Center', color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100' },
    { value: 'industry', label: 'Industry Partner', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100' },
    { value: 'government', label: 'Government Agency', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100' },
    { value: 'non-profit', label: 'Non-Profit Organization', color: 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-100' },
    { value: 'hospital', label: 'Hospital/Medical', color: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100' },
    { value: 'other', label: 'Other', color: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100' }
  ];

  // Fetch institutions from Firebase
  useEffect(() => {
    fetchInstitutions();
  }, []);

  const fetchInstitutions = async () => {
    try {
      setLoading(true);
      const institutionsCollection = collection(db, 'institutions');
      const institutionsQuery = query(institutionsCollection, orderBy('createdAt', 'desc'));
      const institutionsSnapshot = await getDocs(institutionsQuery);
      
      const institutionsList: any[] = [];
      institutionsSnapshot.forEach((doc) => {
        const data = doc.data();
        institutionsList.push({
          id: doc.id,
          name: data.name || '',
          logo: data.logo || '',
          description: data.description || '',
          website: data.website || data.url || '',
          type: data.type || 'university',
          createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
          updatedAt: data.updatedAt?.toDate?.()?.toISOString() || data.updatedAt,
          createdBy: data.createdBy,
          updatedBy: data.updatedBy
        });
      });
      
      setInstitutions(institutionsList);
    } catch (error) {
      console.error('Error fetching institutions:', error);
      alert('Failed to load institutions');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.description.trim() || !formData.website.trim()) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      setSaving(true);
      
      const institutionData = {
        name: formData.name.trim(),
        logo: formData.logo.trim(),
        description: formData.description.trim(),
        website: formData.website.trim(),
        type: formData.type,
        updatedAt: serverTimestamp(),
        updatedBy: currentUser?.id
      };

      if (selectedInstitution) {
        // Update existing institution
        const institutionRef = doc(db, 'institutions', selectedInstitution.id);
        await updateDoc(institutionRef, institutionData);
        alert('Institution updated successfully!');
      } else {
        // Add new institution
        const institutionsCollection = collection(db, 'institutions');
        await addDoc(institutionsCollection, {
          ...institutionData,
          createdAt: serverTimestamp(),
          createdBy: currentUser?.id
        });
        alert('Institution added successfully!');
      }
      
      setIsFormOpen(false);
      setSelectedInstitution(null);
      resetForm();
      fetchInstitutions();
      
    } catch (error) {
      console.error('Error saving institution:', error);
      alert('Failed to save institution');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this institution?')) {
      return;
    }

    try {
      const institutionRef = doc(db, 'institutions', id);
      await deleteDoc(institutionRef);
      
      fetchInstitutions();
      alert('Institution deleted successfully');
    } catch (error) {
      console.error('Error deleting institution:', error);
      alert('Failed to delete institution');
    }
  };

  const handleEdit = (institution: any) => {
    setSelectedInstitution(institution);
    setFormData({
      name: institution.name || '',
      logo: institution.logo || '',
      description: institution.description || '',
      website: institution.website || '',
      type: institution.type || 'university'
    });
    setIsFormOpen(true);
  };

  const handleAdd = () => {
    setSelectedInstitution(null);
    resetForm();
    setIsFormOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      logo: '',
      description: '',
      website: '',
      type: 'university'
    });
  };

  const handleFormChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const filteredInstitutions = institutions.filter(inst =>
    inst.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inst.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inst.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getTypeColor = (type: string) => {
    const typeObj = institutionTypes.find(t => t.value === type);
    return typeObj ? typeObj.color : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100';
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Institution Management</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage affiliated institutions and organizations</p>
        </div>
        <button 
          onClick={handleAdd} 
          className="btn-primary flex items-center px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors"
        >
          <Plus size={20} className="mr-2" />
          Add Institution
        </button>
      </div>

      {/* Search and Stats */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-4 mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search institutions by name, description, or type..."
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
          <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex items-center">
              <Building size={16} className="mr-2" />
              <span>Total: <span className="font-medium">{institutions.length}</span></span>
            </div>
            <div className="hidden md:block">|</div>
            <div className="hidden md:block">
              Showing: <span className="font-medium">{filteredInstitutions.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Institutions Table */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-slate-700">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Institution</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Description</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Type</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Website</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
              {filteredInstitutions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="text-gray-500 dark:text-gray-400">
                      {searchTerm ? 'No institutions found matching your search' : 'No institutions added yet'}
                    </div>
                    {!searchTerm && (
                      <button
                        onClick={handleAdd}
                        className="mt-4 btn-primary inline-flex items-center px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors"
                      >
                        <Plus size={20} className="mr-2" />
                        Add Your First Institution
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredInstitutions.map((inst) => (
                  <tr key={inst.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50">
                    <td className="px-4 py-4">
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-slate-700 flex items-center justify-center mr-3 overflow-hidden">
                          {inst.logo ? (
                            <img
                              src={inst.logo}
                              alt={inst.name}
                              className="w-8 h-8 object-contain"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                                e.currentTarget.parentElement?.querySelector('.logo-fallback')?.classList.remove('hidden');
                              }}
                            />
                          ) : null}
                          <div className={`logo-fallback ${inst.logo ? 'hidden' : ''}`}>
                            <Building size={20} className="text-gray-500 dark:text-gray-400" />
                          </div>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">{inst.name}</p>
                          {inst.createdAt && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              Added: {new Date(inst.createdAt).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-sm text-gray-600 dark:text-gray-400 max-w-xs">
                        {inst.description}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getTypeColor(inst.type)}`}>
                        {institutionTypes.find(t => t.value === inst.type)?.label || inst.type}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      {inst.website ? (
                        <a
                          href={inst.website.startsWith('http') ? inst.website : `https://${inst.website}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 dark:text-blue-400 hover:underline flex items-center"
                        >
                          <Globe size={14} className="mr-1" />
                          Visit
                        </a>
                      ) : (
                        <span className="text-sm text-gray-500 dark:text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(inst)}
                          className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                          title="Edit institution"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(inst.id)}
                          className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                          title="Delete institution"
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

      {/* Statistics Section */}
      {institutions.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/20 mr-4">
                <Building className="text-blue-500" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Institutions</p>
                <p className="text-2xl font-bold">{institutions.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/20 mr-4">
                <Building className="text-green-500" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Universities</p>
                <p className="text-2xl font-bold">
                  {institutions.filter(inst => inst.type === 'university').length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-purple-100 dark:bg-purple-900/20 mr-4">
                <Building className="text-purple-500" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Research Centers</p>
                <p className="text-2xl font-bold">
                  {institutions.filter(inst => inst.type === 'research-center').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-orange-100 dark:bg-orange-900/20 mr-4">
                <Globe className="text-orange-500" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">With Website</p>
                <p className="text-2xl font-bold">
                  {institutions.filter(inst => inst.website).length}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Institution Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  {selectedInstitution ? 'Edit Institution' : 'Add Institution'}
                </h2>
                <button
                  onClick={() => {
                    setIsFormOpen(false);
                    setSelectedInstitution(null);
                    resetForm();
                  }}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={saving}
                >
                  <X size={24} />
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Institution Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => handleFormChange('name', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                    required
                    disabled={saving}
                    placeholder="University of Galway"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Logo URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={formData.logo}
                    onChange={(e) => handleFormChange('logo', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                    disabled={saving}
                    placeholder="https://example.com/logo.png"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    URL to institution logo (PNG, JPG, or SVG)
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Description *
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => handleFormChange('description', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                    required
                    disabled={saving}
                    rows={3}
                    placeholder="Brief description of the institution and partnership..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Website URL *
                  </label>
                  <input
                    type="url"
                    value={formData.website}
                    onChange={(e) => handleFormChange('website', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                    required
                    disabled={saving}
                    placeholder="https://www.university.edu"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Institution Type *
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => handleFormChange('type', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                    required
                    disabled={saving}
                  >
                    {institutionTypes.map(type => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setIsFormOpen(false);
                      setSelectedInstitution(null);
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
                        {selectedInstitution ? 'Saving...' : 'Adding...'}
                      </>
                    ) : (
                      <>
                        {selectedInstitution ? <Save size={16} className="mr-2" /> : <Plus size={16} className="mr-2" />}
                        {selectedInstitution ? 'Save Changes' : 'Add Institution'}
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

export default InstitutionManager;

