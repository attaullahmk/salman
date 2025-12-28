// components/admin/AwardManager.tsx
import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search, Award, X, Loader, Save, DollarSign, Building, Calendar, ExternalLink, TrendingUp } from 'lucide-react';
import { 
  collection, 
  getDocs, 
  addDoc, 
  doc, 
  updateDoc, 
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';

interface Grant {
  id: string;
  title: string;
  fundingAgency: string;
  amount: string;
  duration: string;
  status: 'active' | 'completed' | 'pending';
  description: string;
  link?: string;
  startDate: string;
  endDate?: string;
  createdAt?: any;
  createdBy?: string;
  updatedAt?: any;
  updatedBy?: string;
}

const AwardManager = () => {
  const [grants, setGrants] = useState<Grant[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedGrant, setSelectedGrant] = useState<Grant | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    fundingAgency: '',
    amount: '',
    duration: '',
    status: 'active',
    description: '',
    link: '',
    startDate: '',
    endDate: ''
  });

  const { user: currentUser } = useAuth();

  const statusOptions = [
    { value: 'active', label: 'Active', color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100' },
    { value: 'completed', label: 'Completed', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100' },
    { value: 'pending', label: 'Pending', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100' }
  ];

  // Fetch grants from Firebase
  useEffect(() => {
    fetchGrants();
  }, []);

  const fetchGrants = async () => {
    try {
      setLoading(true);
      const grantsCollection = collection(db, 'grants');
      const grantsQuery = query(grantsCollection, orderBy('startDate', 'desc'));
      const grantsSnapshot = await getDocs(grantsQuery);
      
      const grantsList: Grant[] = [];
      grantsSnapshot.forEach((doc) => {
        const data = doc.data();
        
        // Convert Firestore Timestamps to string dates
        let startDate = '';
        if (data.startDate instanceof Timestamp) {
          startDate = data.startDate.toDate().toISOString().split('T')[0];
        } else if (typeof data.startDate === 'string') {
          startDate = data.startDate;
        }

        let endDate = '';
        if (data.endDate instanceof Timestamp) {
          endDate = data.endDate.toDate().toISOString().split('T')[0];
        } else if (typeof data.endDate === 'string') {
          endDate = data.endDate;
        }
        
        grantsList.push({
          id: doc.id,
          title: data.title || '',
          fundingAgency: data.fundingAgency || '',
          amount: data.amount || '',
          duration: data.duration || '',
          status: data.status || 'active',
          description: data.description || '',
          link: data.link || '',
          startDate: startDate,
          endDate: endDate || '',
          createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
          updatedAt: data.updatedAt?.toDate?.()?.toISOString() || data.updatedAt,
          createdBy: data.createdBy,
          updatedBy: data.updatedBy
        });
      });
      
      setGrants(grantsList);
    } catch (error) {
      console.error('Error fetching grants:', error);
      alert('Failed to load grants');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.description.trim() || !formData.fundingAgency.trim() || 
        !formData.amount.trim() || !formData.startDate) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      setSaving(true);
      
      const grantData = {
        title: formData.title.trim(),
        fundingAgency: formData.fundingAgency.trim(),
        amount: formData.amount.trim(),
        duration: formData.duration.trim(),
        status: formData.status,
        description: formData.description.trim(),
        link: formData.link.trim(),
        startDate: Timestamp.fromDate(new Date(formData.startDate)),
        endDate: formData.endDate ? Timestamp.fromDate(new Date(formData.endDate)) : null,
        updatedAt: serverTimestamp(),
        updatedBy: currentUser?.id
      };

      if (selectedGrant) {
        // Update existing grant
        const grantRef = doc(db, 'grants', selectedGrant.id);
        await updateDoc(grantRef, grantData);
        alert('Grant updated successfully!');
      } else {
        // Add new grant
        const grantsCollection = collection(db, 'grants');
        await addDoc(grantsCollection, {
          ...grantData,
          createdAt: serverTimestamp(),
          createdBy: currentUser?.id
        });
        alert('Grant added successfully!');
      }
      
      setIsFormOpen(false);
      setSelectedGrant(null);
      resetForm();
      fetchGrants();
      
    } catch (error) {
      console.error('Error saving grant:', error);
      alert('Failed to save grant');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this grant?')) {
      return;
    }

    try {
      const grantRef = doc(db, 'grants', id);
      await deleteDoc(grantRef);
      
      fetchGrants();
      alert('Grant deleted successfully');
    } catch (error) {
      console.error('Error deleting grant:', error);
      alert('Failed to delete grant');
    }
  };

  const handleEdit = (grant: Grant) => {
    setSelectedGrant(grant);
    setFormData({
      title: grant.title || '',
      fundingAgency: grant.fundingAgency || '',
      amount: grant.amount || '',
      duration: grant.duration || '',
      status: grant.status || 'active',
      description: grant.description || '',
      link: grant.link || '',
      startDate: grant.startDate || '',
      endDate: grant.endDate || ''
    });
    setIsFormOpen(true);
  };

  const handleAdd = () => {
    setSelectedGrant(null);
    resetForm();
    setIsFormOpen(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      fundingAgency: '',
      amount: '',
      duration: '',
      status: 'active',
      description: '',
      link: '',
      startDate: '',
      endDate: ''
    });
  };

  const handleFormChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const filteredGrants = grants.filter(grant =>
    grant.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    grant.fundingAgency.toLowerCase().includes(searchTerm.toLowerCase()) ||
    grant.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    const statusOption = statusOptions.find(s => s.value === status);
    return statusOption ? statusOption.color : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100';
  };

  const getStatusLabel = (status: string) => {
    const statusOption = statusOptions.find(s => s.value === status);
    return statusOption ? statusOption.label : status;
  };

  const calculateTotalFunding = () => {
    return grants.reduce((sum, grant) => {
      const amount = parseFloat(grant.amount.replace(/[^0-9.-]+/g, '')) || 0;
      return sum + amount;
    }, 0);
  };

  const totalFunding = calculateTotalFunding();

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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Grants Management</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage research funding and grants</p>
        </div>
        <button 
          onClick={handleAdd} 
          className="btn-primary flex items-center px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors"
        >
          <Plus size={20} className="mr-2" />
          Add Grant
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
                placeholder="Search grants by title, funding agency, or description..."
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
              <Award size={16} className="mr-2" />
              <span>Total: <span className="font-medium">{grants.length}</span></span>
            </div>
            <div className="hidden md:block">|</div>
            <div className="hidden md:block">
              Active: <span className="font-medium">{grants.filter(g => g.status === 'active').length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grants Table */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-slate-700">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Grant Details</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Funding Agency</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Amount & Duration</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
              {filteredGrants.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="text-gray-500 dark:text-gray-400">
                      {searchTerm ? 'No grants found matching your search' : 'No grants added yet'}
                    </div>
                    {!searchTerm && (
                      <button
                        onClick={handleAdd}
                        className="mt-4 btn-primary inline-flex items-center px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors"
                      >
                        <Plus size={20} className="mr-2" />
                        Add Your First Grant
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredGrants.map((grant) => (
                  <tr key={grant.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50">
                    <td className="px-4 py-4">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white mb-1">{grant.title}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 max-w-md">
                          {grant.description}
                        </p>
                        {grant.link && (
                          <div className="flex items-center mt-2">
                            <a
                              href={grant.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-primary-500 hover:text-primary-600 flex items-center"
                            >
                              <ExternalLink size={12} className="mr-1" />
                              View details
                            </a>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center">
                        <Building size={16} className="text-gray-400 mr-2" />
                        <span className="text-gray-700 dark:text-gray-300">{grant.fundingAgency}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="mb-2">
                        <div className="text-xl font-bold text-primary-500">{grant.amount}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">{grant.duration}</div>
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(grant.startDate).toLocaleDateString()}
                        {grant.endDate && ` - ${new Date(grant.endDate).toLocaleDateString()}`}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(grant.status)}`}>
                        {getStatusLabel(grant.status)}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(grant)}
                          className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                          title="Edit grant"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(grant.id)}
                          className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                          title="Delete grant"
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
      {grants.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/20 mr-4">
                <Award className="text-blue-500" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Grants</p>
                <p className="text-2xl font-bold">{grants.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/20 mr-4">
                <Award className="text-green-500" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Active Grants</p>
                <p className="text-2xl font-bold">
                  {grants.filter(g => g.status === 'active').length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-purple-100 dark:bg-purple-900/20 mr-4">
                <DollarSign className="text-purple-500" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Funding</p>
                <p className="text-2xl font-bold">
                  €{totalFunding.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-orange-100 dark:bg-orange-900/20 mr-4">
                <Building className="text-orange-500" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Agencies</p>
                <p className="text-2xl font-bold">
                  {[...new Set(grants.map(g => g.fundingAgency))].length}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Grant Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  {selectedGrant ? 'Edit Grant' : 'Add Grant'}
                </h2>
                <button
                  onClick={() => {
                    setIsFormOpen(false);
                    setSelectedGrant(null);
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
                    Grant Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => handleFormChange('title', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                    required
                    disabled={saving}
                    placeholder="Explainable AI for Medical Imaging"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Funding Agency *
                    </label>
                    <input
                      type="text"
                      value={formData.fundingAgency}
                      onChange={(e) => handleFormChange('fundingAgency', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                      required
                      disabled={saving}
                      placeholder="Irish Research Council"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Amount *
                    </label>
                    <input
                      type="text"
                      value={formData.amount}
                      onChange={(e) => handleFormChange('amount', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                      required
                      disabled={saving}
                      placeholder="€120,000"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Duration
                    </label>
                    <input
                      type="text"
                      value={formData.duration}
                      onChange={(e) => handleFormChange('duration', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                      disabled={saving}
                      placeholder="2024-2027"
                    />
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Start Date *
                    </label>
                    <input
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => handleFormChange('startDate', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                      required
                      disabled={saving}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      End Date (Optional)
                    </label>
                    <input
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => handleFormChange('endDate', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                      disabled={saving}
                    />
                  </div>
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
                    placeholder="Research grant focusing on developing explainable AI techniques for medical image analysis..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Link (Optional)
                  </label>
                  <input
                    type="url"
                    value={formData.link}
                    onChange={(e) => handleFormChange('link', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                    disabled={saving}
                    placeholder="https://example.com/grant-details"
                  />
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setIsFormOpen(false);
                      setSelectedGrant(null);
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
                        {selectedGrant ? 'Saving...' : 'Adding...'}
                      </>
                    ) : (
                      <>
                        {selectedGrant ? <Save size={16} className="mr-2" /> : <Plus size={16} className="mr-2" />}
                        {selectedGrant ? 'Save Changes' : 'Add Grant'}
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

export default AwardManager;