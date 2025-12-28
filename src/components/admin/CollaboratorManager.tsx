// components/admin/CollaboratorManager.tsx
import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search, UserPlus, X, Loader, Globe, Mail } from 'lucide-react';
import { Collaborator } from '../../types';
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

const CollaboratorManager = () => {
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedCollaborator, setSelectedCollaborator] = useState<Collaborator | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const { user: currentUser } = useAuth();

  // Fetch collaborators from Firestore
  useEffect(() => {
    fetchCollaborators();
  }, []);

  const fetchCollaborators = async () => {
    try {
      setLoading(true);
      const collaboratorsCollection = collection(db, 'collaborators');
      const collaboratorsQuery = query(collaboratorsCollection, orderBy('createdAt', 'desc'));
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
    } catch (error) {
      console.error('Error fetching collaborators:', error);
      alert('Failed to load collaborators');
    } finally {
      setLoading(false);
    }
  };

  const handleAddCollaborator = async (formData: any) => {
    try {
      setSaving(true);
      
      const collaboratorData = {
        ...formData,
        updatedAt: serverTimestamp(),
        updatedBy: currentUser?.id
      };
      
      if (selectedCollaborator) {
        // Update existing collaborator
        const collaboratorRef = doc(db, 'collaborators', selectedCollaborator.id);
        await updateDoc(collaboratorRef, collaboratorData);
        alert('Collaborator updated successfully!');
      } else {
        // Add new collaborator
        const collaboratorsCollection = collection(db, 'collaborators');
        await addDoc(collaboratorsCollection, {
          ...collaboratorData,
          createdAt: serverTimestamp(),
          createdBy: currentUser?.id
        });
        alert('Collaborator added successfully!');
      }
      
      setIsFormOpen(false);
      setSelectedCollaborator(null);
      fetchCollaborators();
      
    } catch (error) {
      console.error('Error saving collaborator:', error);
      alert('Failed to save collaborator');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this collaborator?')) {
      return;
    }

    try {
      const collaboratorRef = doc(db, 'collaborators', id);
      await deleteDoc(collaboratorRef);
      
      fetchCollaborators();
      alert('Collaborator deleted successfully');
    } catch (error) {
      console.error('Error deleting collaborator:', error);
      alert('Failed to delete collaborator');
    }
  };

  const handleEdit = (collaborator: Collaborator) => {
    setSelectedCollaborator(collaborator);
    setIsFormOpen(true);
  };

  const handleAdd = () => {
    setSelectedCollaborator(null);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    if (!saving) {
      setIsFormOpen(false);
      setSelectedCollaborator(null);
    }
  };

  const filteredCollaborators = collaborators.filter(collab =>
    collab.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    collab.institution?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    collab.role?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    collab.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    collab.affiliation?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Get unique institutions for filter dropdown
  const uniqueInstitutions = Array.from(new Set(collaborators
    .map(c => c.institution)
    .filter(Boolean))) as string[];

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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Collaborator Management</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage research collaborators and partners</p>
        </div>
        <button onClick={handleAdd} className="btn-primary flex items-center">
          <UserPlus size={20} className="mr-2" />
          Add Collaborator
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-4 mb-6">
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search collaborators by name, institution, or role..."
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
            <option value="all">All Institutions</option>
            {uniqueInstitutions.map(institution => (
              <option key={institution} value={institution}>{institution}</option>
            ))}
          </select>
        </div>
        {searchTerm && filteredCollaborators.length > 0 && (
          <div className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Found {filteredCollaborators.length} collaborator{filteredCollaborators.length !== 1 ? 's' : ''}
          </div>
        )}
      </div>

      {/* Collaborators Table */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-slate-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Collaborator</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Institution</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Role/Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Profile</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
              {filteredCollaborators.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="text-gray-500 dark:text-gray-400">
                      {searchTerm ? 'No collaborators found matching your search' : 'No collaborators added yet'}
                    </div>
                    {!searchTerm && (
                      <button
                        onClick={handleAdd}
                        className="mt-4 btn-primary inline-flex items-center"
                      >
                        <Plus size={20} className="mr-2" />
                        Add Your First Collaborator
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredCollaborators.map((collab) => (
                  <tr key={collab.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        {collab.image ? (
                          <img
                            src={collab.image}
                            alt={collab.name}
                            className="w-10 h-10 rounded-full mr-3 object-cover"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900 dark:to-blue-800 flex items-center justify-center mr-3">
                            <UserPlus size={18} className="text-blue-600 dark:text-blue-300" />
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">{collab.name}</p>
                          {collab.email && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center mt-1">
                              <Mail size={12} className="mr-1" />
                              {collab.email}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-900 dark:text-white">{collab.institution || '—'}</p>
                      {collab.affiliation && collab.affiliation !== collab.institution && (
                        <p className="text-xs text-gray-500 dark:text-gray-400">{collab.affiliation}</p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        {collab.title || collab.role || 'Research Collaborator'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {collab.profile ? (
                        <a
                          href={collab.profile}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 dark:text-blue-400 hover:underline flex items-center"
                        >
                          <Globe size={14} className="mr-1" />
                          View Profile
                        </a>
                      ) : (
                        <span className="text-sm text-gray-500 dark:text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(collab)}
                          className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                          title="Edit collaborator"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(collab.id)}
                          className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                          title="Delete collaborator"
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
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/20 mr-4">
              <UserPlus className="text-blue-500" size={20} />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Collaborators</p>
              <p className="text-2xl font-bold">{collaborators.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/20 mr-4">
              <Globe className="text-green-500" size={20} />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Universities</p>
              <p className="text-2xl font-bold">{uniqueInstitutions.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-purple-100 dark:bg-purple-900/20 mr-4">
              <Mail className="text-purple-500" size={20} />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">With Email</p>
              <p className="text-2xl font-bold">
                {collaborators.filter(c => c.email).length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-orange-100 dark:bg-orange-900/20 mr-4">
              <UserPlus className="text-orange-500" size={20} />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">With Profile</p>
              <p className="text-2xl font-bold">
                {collaborators.filter(c => c.profile).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Collaborator Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  {selectedCollaborator ? 'Edit Collaborator' : 'Add Collaborator'}
                </h2>
                <button
                  onClick={handleCloseForm}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={saving}
                >
                  <X size={24} />
                </button>
              </div>
              <CollaboratorForm
                collaborator={selectedCollaborator}
                onClose={handleCloseForm}
                onSubmit={handleAddCollaborator}
                isSubmitting={saving}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface CollaboratorFormProps {
  collaborator?: Collaborator | null;
  onClose: () => void;
  onSubmit: (data: any) => void;
  isSubmitting?: boolean;
}

const CollaboratorForm = ({ collaborator, onClose, onSubmit, isSubmitting = false }: CollaboratorFormProps) => {
  const [formData, setFormData] = useState({
    name: collaborator?.name || '',
    institution: collaborator?.institution || '',
    profile: collaborator?.profile || '',
    role: collaborator?.role || '',
    title: collaborator?.title || '',
    affiliation: collaborator?.affiliation || '',
    email: collaborator?.email || '',
    image: collaborator?.image || '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Full Name *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
            required
            disabled={isSubmitting}
            placeholder="Dr. John Doe"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Title
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => handleChange('title', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
            disabled={isSubmitting}
            placeholder="Assistant Professor, Senior Researcher, etc."
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Institution/Organization *
        </label>
        <input
          type="text"
          value={formData.institution}
          onChange={(e) => handleChange('institution', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
          required
          disabled={isSubmitting}
          placeholder="University of Galway, Ireland"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Affiliation (if different from institution)
        </label>
        <input
          type="text"
          value={formData.affiliation}
          onChange={(e) => handleChange('affiliation', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
          disabled={isSubmitting}
          placeholder="Department of Computer Science, ADAPT Centre"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Email Address
          </label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => handleChange('email', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
            disabled={isSubmitting}
            placeholder="john.doe@university.edu"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Role
          </label>
          <input
            type="text"
            value={formData.role}
            onChange={(e) => handleChange('role', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
            disabled={isSubmitting}
            placeholder="Research Lead, AI Specialist, etc."
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Profile URL *
          </label>
          <input
            type="url"
            value={formData.profile}
            onChange={(e) => handleChange('profile', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
            required
            disabled={isSubmitting}
            placeholder="https://example.com/profile"
          />
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Link to personal or university profile page
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Profile Image URL
          </label>
          <input
            type="url"
            value={formData.image}
            onChange={(e) => handleChange('image', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
            disabled={isSubmitting}
            placeholder="https://example.com/image.jpg"
          />
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Optional: Link to profile photo
          </p>
        </div>
      </div>

      <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-slate-700">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader size={16} className="animate-spin mr-2" />
              {collaborator ? 'Updating...' : 'Saving...'}
            </>
          ) : (
            <>
              <UserPlus size={16} className="mr-2" />
              {collaborator ? 'Update Collaborator' : 'Add Collaborator'}
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default CollaboratorManager;
