// components/admin/UserManager.tsx
import { useState, useEffect } from 'react';
import { 
  UserPlus, Edit, Trash2, Shield, Mail, Search, 
  X, Save, Crown 
} from 'lucide-react';
import { 
  collection, 
  getDocs, 
  doc, 
  updateDoc, 
  deleteDoc,
  Timestamp,
  setDoc
} from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { createUserWithEmailAndPassword } from 'firebase/auth';

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'super-admin' | 'admin';
  status: 'active' | 'inactive';
  lastLogin?: Timestamp;
  createdAt?: Timestamp;
  createdBy?: string;
}

const UserManager = () => {
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  
  // Add Admin Modal State (only for super-admin)
  const [showAddModal, setShowAddModal] = useState(false);
  const [newAdmin, setNewAdmin] = useState({
    name: '',
    email: '',
    password: '',
    role: 'admin' as 'super-admin' | 'admin',
    status: 'active' as 'active' | 'inactive'
  });
  const [addingAdmin, setAddingAdmin] = useState(false);
  
  // Edit Admin State
  const [editingAdmin, setEditingAdmin] = useState<AdminUser | null>(null);
  
  const { user: currentUser, createSuperAdmin } = useAuth();

  // Fetch admins from Firestore
  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    try {
      setLoading(true);
      const adminsCollection = collection(db, 'admins');
      const adminsSnapshot = await getDocs(adminsCollection);
      
      const adminsList: AdminUser[] = [];
      adminsSnapshot.forEach((doc) => {
        const data = doc.data();
        adminsList.push({
          id: doc.id,
          name: data.name || '',
          email: data.email || '',
          role: data.role || 'admin',
          status: data.status || 'active',
          lastLogin: data.lastLogin,
          createdAt: data.createdAt,
          createdBy: data.createdBy
        });
      });
      
      setAdmins(adminsList);
    } catch (error) {
      console.error('Error fetching admins:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAdmin = async () => {
    if (!newAdmin.name || !newAdmin.email || !newAdmin.password) {
      alert('Please fill all required fields');
      return;
    }

    // Only super-admin can add new admins
    if (currentUser?.role !== 'super-admin') {
      alert('Only super-admin can add new admins');
      return;
    }

    try {
      setAddingAdmin(true);
      
      if (newAdmin.role === 'super-admin') {
        // Use createSuperAdmin for super-admins
        await createSuperAdmin(newAdmin.email, newAdmin.password, newAdmin.name);
      } else {
        // Create regular admin user using Firebase Auth
        const { auth } = await import('../../firebase');
        const userCredential = await createUserWithEmailAndPassword(auth, newAdmin.email, newAdmin.password);
        
        // Store admin info in Firestore
        const adminDocRef = doc(db, 'admins', userCredential.user.uid);
        await setDoc(adminDocRef, {
          email: newAdmin.email,
          name: newAdmin.name,
          createdAt: Timestamp.now(),
          role: newAdmin.role,
          status: newAdmin.status,
          uid: userCredential.user.uid,
          permissions: newAdmin.role === 'super-admin' ? ['all'] : ['manage_content', 'view_dashboard'],
          createdBy: currentUser?.id
        });
      }

      // Reset form and refresh
      setNewAdmin({
        name: '',
        email: '',
        password: '',
        role: 'admin',
        status: 'active'
      });
      setShowAddModal(false);
      fetchAdmins();
      
      alert('Admin added successfully!');
    } catch (error: any) {
      console.error('Error adding admin:', error);
      alert(`Failed to add admin: ${error.message}`);
    } finally {
      setAddingAdmin(false);
    }
  };

  const handleUpdateAdmin = async (adminId: string, updates: Partial<AdminUser>) => {
    // Only super-admin can update other admins
    if (currentUser?.role !== 'super-admin') {
      alert('Only super-admin can update admin users');
      return;
    }

    try {
      const adminRef = doc(db, 'admins', adminId);
      await updateDoc(adminRef, {
        ...updates,
        updatedAt: Timestamp.now(),
        updatedBy: currentUser?.id
      });
      
      fetchAdmins();
    } catch (error) {
      console.error('Error updating admin:', error);
      alert('Failed to update admin');
    }
  };

  const handleDeleteAdmin = async (adminId: string, adminName: string) => {
    // Only super-admin can delete admins
    if (currentUser?.role !== 'super-admin') {
      alert('Only super-admin can delete admin users');
      return;
    }

    // Cannot delete yourself
    if (adminId === currentUser?.id) {
      alert('You cannot delete your own account');
      return;
    }

    if (!window.confirm(`Are you sure you want to delete ${adminName}? This action cannot be undone.`)) {
      return;
    }

    try {
      const adminRef = doc(db, 'admins', adminId);
      await deleteDoc(adminRef);
      
      // Also delete the user from Firebase Authentication
      // Note: This requires Cloud Functions or Admin SDK - for now just remove from Firestore
      fetchAdmins();
      alert('Admin deleted successfully');
    } catch (error) {
      console.error('Error deleting admin:', error);
      alert('Failed to delete admin');
    }
  };

  // Filter admins based on search and filters
  const filteredAdmins = admins.filter(admin => {
    const matchesSearch = 
      admin.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      admin.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = filterRole === 'all' || admin.role === filterRole;
    const matchesStatus = filterStatus === 'all' || admin.status === filterStatus;
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Management</h1>
          <p className="text-gray-600 dark:text-gray-400">
            {currentUser?.role === 'super-admin' 
              ? 'Manage super-admins and admins' 
              : 'View admin users (super-admin only for modifications)'}
          </p>
        </div>
        
        {/* Only show Add Admin button for super-admin */}
        {currentUser?.role === 'super-admin' && (
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors"
          >
            <UserPlus size={20} className="mr-2" />
            Add Admin
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-4 mb-6">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search admins by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 dark:text-white"
              />
            </div>
          </div>
          
          <div className="flex gap-4">
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="text-sm border border-gray-300 dark:border-slate-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 dark:text-white"
            >
              <option value="all">All Roles</option>
              <option value="super-admin">Super Admin</option>
              <option value="admin">Admin</option>
            </select>
            
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="text-sm border border-gray-300 dark:border-slate-600 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 dark:text-white"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            
            {(searchTerm || filterRole !== 'all' || filterStatus !== 'all') && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setFilterRole('all');
                  setFilterStatus('all');
                }}
                className="flex items-center gap-2 px-3 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white text-sm"
              >
                <X size={16} />
                Clear Filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Admins Table */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow overflow-hidden mb-8">
        {filteredAdmins.length === 0 ? (
          <div className="text-center py-12">
            <Shield size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No admins found</h3>
            <p className="text-gray-600 dark:text-gray-400">
              {searchTerm || filterRole !== 'all' || filterStatus !== 'all'
                ? 'Try changing your search or filters'
                : 'No admin users have been added yet'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-slate-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Admin</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Role</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Last Login</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Created</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                {filteredAdmins.map((admin) => {
                  const isCurrentUser = admin.id === currentUser?.id;
                  const canEdit = currentUser?.role === 'super-admin' && !isCurrentUser;
                  const canDelete = currentUser?.role === 'super-admin' && !isCurrentUser && admin.role !== 'super-admin';
                  
                  return (
                    <tr key={admin.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/50">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${
                            admin.role === 'super-admin' 
                              ? 'bg-purple-100 dark:bg-purple-900/20' 
                              : 'bg-primary-100 dark:bg-primary-900/20'
                          }`}>
                            {admin.role === 'super-admin' ? (
                              <Crown size={16} className="text-purple-500" />
                            ) : (
                              <Shield size={16} className="text-primary-500" />
                            )}
                          </div>
                          <div>
                            <div className="flex items-center">
                              <p className="font-medium text-gray-900 dark:text-white">{admin.name}</p>
                              {isCurrentUser && (
                                <span className="ml-2 text-xs bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 px-2 py-0.5 rounded">
                                  You
                                </span>
                              )}
                            </div>
                            <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                              <Mail size={12} className="mr-1" />
                              {admin.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          {admin.role === 'super-admin' ? (
                            <span className="flex items-center px-2 py-1 rounded text-xs bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                              <Crown size={12} className="mr-1" />
                              Super Admin
                            </span>
                          ) : (
                            <span className="px-2 py-1 rounded text-xs bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200">
                              Admin
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => {
                            if (canEdit) {
                              handleUpdateAdmin(admin.id, { 
                                status: admin.status === 'active' ? 'inactive' : 'active' 
                              });
                            }
                          }}
                          disabled={!canEdit}
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            admin.status === 'active'
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                              : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                          } ${!canEdit ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-90'}`}
                        >
                          {admin.status}
                        </button>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                        {admin.lastLogin 
                          ? new Date(admin.lastLogin.toDate()).toLocaleString() 
                          : 'Never'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                        {admin.createdAt 
                          ? new Date(admin.createdAt.toDate()).toLocaleDateString() 
                          : 'Unknown'}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex space-x-2">
                          <button 
                            onClick={() => setEditingAdmin(admin)}
                            disabled={!canEdit}
                            className={`p-2 rounded transition-colors ${
                              canEdit 
                                ? 'text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20' 
                                : 'text-gray-400 cursor-not-allowed'
                            }`}
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteAdmin(admin.id, admin.name)}
                            disabled={!canDelete}
                            className={`p-2 rounded transition-colors ${
                              canDelete 
                                ? 'text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20' 
                                : 'text-gray-400 cursor-not-allowed'
                            }`}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Admin Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/20 mr-4">
              <Shield size={24} className="text-blue-500" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Admins</p>
              <p className="text-2xl font-bold">{admins.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/20 mr-4">
              <Shield size={24} className="text-green-500" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Active Admins</p>
              <p className="text-2xl font-bold">
                {admins.filter(u => u.status === 'active').length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-purple-100 dark:bg-purple-900/20 mr-4">
              <Crown size={24} className="text-purple-500" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Super Admins</p>
              <p className="text-2xl font-bold">
                {admins.filter(u => u.role === 'super-admin').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Add Admin Modal (Only for super-admin) */}
      {showAddModal && currentUser?.role === 'super-admin' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Add New Admin</h2>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={newAdmin.name}
                    onChange={(e) => setNewAdmin({...newAdmin, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 dark:text-white"
                    placeholder="John Doe"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={newAdmin.email}
                    onChange={(e) => setNewAdmin({...newAdmin, email: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 dark:text-white"
                    placeholder="admin@example.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Password *
                  </label>
                  <input
                    type="password"
                    value={newAdmin.password}
                    onChange={(e) => setNewAdmin({...newAdmin, password: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 dark:text-white"
                    placeholder="••••••••"
                  />
                  <p className="text-xs text-gray-500 mt-1">At least 6 characters</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Role *
                  </label>
                  <select
                    value={newAdmin.role}
                    onChange={(e) => setNewAdmin({...newAdmin, role: e.target.value as 'super-admin' | 'admin'})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 dark:text-white"
                  >
                    <option value="admin">Admin</option>
                    <option value="super-admin">Super Admin</option>
                  </select>
                  {newAdmin.role === 'super-admin' && (
                    <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-1">
                      ⚠️ Super admins have full access and can create other admins
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Status *
                  </label>
                  <select
                    value={newAdmin.status}
                    onChange={(e) => setNewAdmin({...newAdmin, status: e.target.value as 'active' | 'inactive'})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 dark:text-white"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="mt-8 flex justify-end space-x-3">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddAdmin}
                  disabled={addingAdmin}
                  className="flex items-center px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {addingAdmin ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Adding...
                    </>
                  ) : (
                    <>
                      <UserPlus size={20} className="mr-2" />
                      Add Admin
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Admin Modal */}
      {editingAdmin && currentUser?.role === 'super-admin' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Edit Admin</h2>
                <button
                  onClick={() => setEditingAdmin(null)}
                  className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={editingAdmin.name}
                    onChange={(e) => setEditingAdmin({...editingAdmin, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={editingAdmin.email}
                    disabled
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-gray-50 dark:bg-slate-600 text-gray-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Role
                  </label>
                  <select
                    value={editingAdmin.role}
                    onChange={(e) => setEditingAdmin({...editingAdmin, role: e.target.value as 'super-admin' | 'admin'})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 dark:text-white"
                  >
                    <option value="super-admin">Super Admin</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Status
                  </label>
                  <select
                    value={editingAdmin.status}
                    onChange={(e) => setEditingAdmin({...editingAdmin, status: e.target.value as 'active' | 'inactive'})}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 dark:text-white"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="mt-8 flex justify-end space-x-3">
                <button
                  onClick={() => setEditingAdmin(null)}
                  className="px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    handleUpdateAdmin(editingAdmin.id, {
                      name: editingAdmin.name,
                      role: editingAdmin.role,
                      status: editingAdmin.status
                    });
                    setEditingAdmin(null);
                  }}
                  className="flex items-center px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors"
                >
                  <Save size={20} className="mr-2" />
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManager;




