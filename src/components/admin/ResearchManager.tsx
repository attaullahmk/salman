// components/admin/ResearchManager.tsx
import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search, Target, X, Loader, BookOpen, Cpu, Brain, Heart, Network, ChartLine, Shield, Save } from 'lucide-react';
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

const ResearchManager = () => {
  const [researchAreas, setResearchAreas] = useState<any[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedArea, setSelectedArea] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    icon: 'brain',
    projects: '',
    status: 'active'
  });

  const { user: currentUser } = useAuth();

  const iconOptions = [
    { value: 'brain', label: 'Brain', component: Brain },
    { value: 'network', label: 'Network', component: Network },
    { value: 'chart-line', label: 'Chart', component: ChartLine },
    { value: 'cpu', label: 'CPU', component: Cpu },
    { value: 'heart', label: 'Heart', component: Heart },
    { value: 'shield', label: 'Shield', component: Shield },
    { value: 'book-open', label: 'Book', component: BookOpen },
    { value: 'target', label: 'Target', component: Target }
  ];

  const statusOptions = [
    { value: 'active', label: 'Active', color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100' },
    { value: 'planned', label: 'Planned', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100' },
    { value: 'completed', label: 'Completed', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100' },
    { value: 'archived', label: 'Archived', color: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100' }
  ];

  // Fetch research areas from Firebase
  useEffect(() => {
    fetchResearchAreas();
  }, []);

  const fetchResearchAreas = async () => {
    try {
      setLoading(true);
      const researchCollection = collection(db, 'research_areas');
      const researchQuery = query(researchCollection, orderBy('createdAt', 'desc'));
      const researchSnapshot = await getDocs(researchQuery);
      
      const researchList: any[] = [];
      researchSnapshot.forEach((doc) => {
        const data = doc.data();
        researchList.push({
          id: doc.id,
          title: data.title || '',
          description: data.description || '',
          icon: data.icon || 'brain',
          projects: data.projects || [],
          status: data.status || 'active',
          createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
          updatedAt: data.updatedAt?.toDate?.()?.toISOString() || data.updatedAt,
          createdBy: data.createdBy,
          updatedBy: data.updatedBy
        });
      });
      
      setResearchAreas(researchList);
    } catch (error) {
      console.error('Error fetching research areas:', error);
      alert('Failed to load research areas');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.description.trim()) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      setSaving(true);
      
      const projectsArray = formData.projects
        .split(',')
        .map(project => project.trim())
        .filter(project => project.length > 0);

      const researchData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        icon: formData.icon,
        projects: projectsArray,
        status: formData.status,
        updatedAt: serverTimestamp(),
        updatedBy: currentUser?.id
      };

      if (selectedArea) {
        // Update existing research area
        const researchRef = doc(db, 'research_areas', selectedArea.id);
        await updateDoc(researchRef, researchData);
        alert('Research area updated successfully!');
      } else {
        // Add new research area
        const researchCollection = collection(db, 'research_areas');
        await addDoc(researchCollection, {
          ...researchData,
          createdAt: serverTimestamp(),
          createdBy: currentUser?.id
        });
        alert('Research area added successfully!');
      }
      
      setIsFormOpen(false);
      setSelectedArea(null);
      resetForm();
      fetchResearchAreas();
      
    } catch (error) {
      console.error('Error saving research area:', error);
      alert('Failed to save research area');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this research area?')) {
      return;
    }

    try {
      const researchRef = doc(db, 'research_areas', id);
      await deleteDoc(researchRef);
      
      fetchResearchAreas();
      alert('Research area deleted successfully');
    } catch (error) {
      console.error('Error deleting research area:', error);
      alert('Failed to delete research area');
    }
  };

  const handleEdit = (area: any) => {
    setSelectedArea(area);
    setFormData({
      title: area.title || '',
      description: area.description || '',
      icon: area.icon || 'brain',
      projects: Array.isArray(area.projects) ? area.projects.join(', ') : '',
      status: area.status || 'active'
    });
    setIsFormOpen(true);
  };

  const handleAdd = () => {
    setSelectedArea(null);
    resetForm();
    setIsFormOpen(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      icon: 'brain',
      projects: '',
      status: 'active'
    });
  };

  const handleFormChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const filteredAreas = researchAreas.filter(area =>
    area.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    area.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    area.projects.some((project: string) => 
      project.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const getIconComponent = (iconName: string) => {
    const iconOption = iconOptions.find(icon => icon.value === iconName);
    return iconOption ? iconOption.component : Brain;
  };

  const getStatusColor = (status: string) => {
    const statusOption = statusOptions.find(s => s.value === status);
    return statusOption ? statusOption.color : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100';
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Research Management</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage research focus areas and projects</p>
        </div>
        <button 
          onClick={handleAdd} 
          className="btn-primary flex items-center px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors"
        >
          <Plus size={20} className="mr-2" />
          Add Research Area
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
                placeholder="Search research areas by title, description, or projects..."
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
              <Target size={16} className="mr-2" />
              <span>Total: <span className="font-medium">{researchAreas.length}</span></span>
            </div>
            <div className="hidden md:block">|</div>
            <div className="hidden md:block">
              Active: <span className="font-medium">{researchAreas.filter(a => a.status === 'active').length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Research Areas Table */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-slate-700">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Title</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Description</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Projects</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
              {filteredAreas.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="text-gray-500 dark:text-gray-400">
                      {searchTerm ? 'No research areas found matching your search' : 'No research areas added yet'}
                    </div>
                    {!searchTerm && (
                      <button
                        onClick={handleAdd}
                        className="mt-4 btn-primary inline-flex items-center px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors"
                      >
                        <Plus size={20} className="mr-2" />
                        Add Your First Research Area
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredAreas.map((area) => {
                  const IconComponent = getIconComponent(area.icon);
                  return (
                    <tr key={area.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50">
                      <td className="px-4 py-4">
                        <div className="flex items-center">
                          <div className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900 text-primary-500 flex items-center justify-center mr-3">
                            <IconComponent size={16} />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">{area.title}</p>
                            {area.createdAt && (
                              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                Added: {new Date(area.createdAt).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-sm text-gray-600 dark:text-gray-400 max-w-xs">
                          {area.description}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {area.projects && area.projects.length > 0 ? (
                            area.projects.slice(0, 3).map((project: string, idx: number) => (
                              <span
                                key={idx}
                                className="px-2 py-1 bg-gray-100 dark:bg-slate-700 text-xs text-gray-700 dark:text-gray-300 rounded"
                              >
                                {project}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-gray-500 dark:text-gray-400">No projects</span>
                          )}
                          {area.projects && area.projects.length > 3 && (
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              +{area.projects.length - 3} more
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(area.status)}`}>
                          {statusOptions.find(s => s.value === area.status)?.label || area.status}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(area)}
                            className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                            title="Edit research area"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(area.id)}
                            className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                            title="Delete research area"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Statistics Section */}
      {researchAreas.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/20 mr-4">
                <Target className="text-blue-500" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Areas</p>
                <p className="text-2xl font-bold">{researchAreas.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/20 mr-4">
                <Target className="text-green-500" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Active Areas</p>
                <p className="text-2xl font-bold">
                  {researchAreas.filter(a => a.status === 'active').length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-purple-100 dark:bg-purple-900/20 mr-4">
                <BookOpen className="text-purple-500" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Projects</p>
                <p className="text-2xl font-bold">
                  {researchAreas.reduce((total, area) => total + (area.projects?.length || 0), 0)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-orange-100 dark:bg-orange-900/20 mr-4">
                <Brain className="text-orange-500" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">XAI Focus</p>
                <p className="text-2xl font-bold">
                  {researchAreas.filter(a => 
                    a.title.toLowerCase().includes('xai') || 
                    a.description.toLowerCase().includes('xai')
                  ).length}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Research Area Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  {selectedArea ? 'Edit Research Area' : 'Add Research Area'}
                </h2>
                <button
                  onClick={() => {
                    setIsFormOpen(false);
                    setSelectedArea(null);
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
                    Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => handleFormChange('title', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                    required
                    disabled={saving}
                    placeholder="Explainable AI (XAI)"
                  />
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
                    rows={4}
                    placeholder="Developing transparent and interpretable AI systems..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Icon
                    </label>
                    <select
                      value={formData.icon}
                      onChange={(e) => handleFormChange('icon', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                      disabled={saving}
                    >
                      {iconOptions.map(icon => {
                        const IconComponent = icon.component;
                        return (
                          <option key={icon.value} value={icon.value}>
                            {icon.label}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Status
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => handleFormChange('status', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                      disabled={saving}
                    >
                      {statusOptions.map(status => (
                        <option key={status.value} value={status.value}>
                          {status.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Projects (Optional)
                  </label>
                  <textarea
                    value={formData.projects}
                    onChange={(e) => handleFormChange('projects', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                    disabled={saving}
                    rows={3}
                    placeholder="Enter project names separated by commas. Example: Project A, Project B, Project C"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Separate multiple projects with commas
                  </p>
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setIsFormOpen(false);
                      setSelectedArea(null);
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
                        {selectedArea ? 'Saving...' : 'Adding...'}
                      </>
                    ) : (
                      <>
                        {selectedArea ? <Save size={16} className="mr-2" /> : <Plus size={16} className="mr-2" />}
                        {selectedArea ? 'Save Changes' : 'Add Research Area'}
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

export default ResearchManager;





