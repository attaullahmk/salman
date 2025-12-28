import { ReactNode } from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { 
  BarChart3, 
  BookOpen, 
  Users, 
  Settings, 
  FileText,
  Building,
  UserCircle,
  LogOut,
  Home
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface AdminLayoutProps {
  children?: ReactNode;
}

const AdminLayout = ({ children }: AdminLayoutProps) => {
  const location = useLocation();
  const { user, logout } = useAuth();

  const navItems = [
    { path: '/admin', icon: BarChart3, label: 'Dashboard' },
    { path: '/admin/publications', icon: BookOpen, label: 'Publications' },
    { path: '/admin/collaborators', icon: Users, label: 'Collaborators' },
    { path: '/admin/institutions', icon: Building, label: 'Institutions' },
    { path: '/admin/research', icon: FileText, label: 'Research' },
    { path: '/admin/users', icon: UserCircle, label: 'Users' },
    { path: '/admin/settings', icon: Settings, label: 'Settings' },
  ];

  // console.log(user)
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white dark:bg-slate-800 shadow-lg h-screen sticky top-0">
          <div className="p-6">
            <div className="flex items-center mb-6">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center mr-3">
                <BookOpen className="text-white" size={20} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-primary-500">Admin Panel</h1>
                <p className="text-sm text-gray-500 dark:text-slate-400">Portfolio Management</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3 mb-6 p-3 bg-gray-50 dark:bg-slate-700 rounded-lg">
              <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
                <UserCircle className="text-primary-500" size={16} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">{user?.name || 'Admin User' }</p>
                
                <p className="text-xs text-gray-500 dark:text-slate-400">{user?.role || 'Admin'}</p>
              </div>
            </div>
          </div>

          <nav className="mt-6">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center px-6 py-3 transition-colors ${
                  location.pathname === item.path
                    ? 'bg-primary-50 dark:bg-slate-700 text-primary-500 border-r-4 border-primary-500'
                    : 'text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700'
                }`}
              >
                <item.icon size={20} className="mr-3" />
                {item.label}
              </Link>
            ))}
            
            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-slate-700">
              <Link
                to="/"
                className="flex items-center px-6 py-3 text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
              >
                <Home size={20} className="mr-3" />
                View Site
              </Link>
              
              <button
                onClick={logout}
                className="flex items-center w-full px-6 py-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              >
                <LogOut size={20} className="mr-3" />
                Logout
              </button>
            </div>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8">
          <Outlet />
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout; 
