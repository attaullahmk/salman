import { useState } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { 
  // BarChart3, 
  BookOpen, 
  Users, 
  Settings, 
  // FileText,
  Building,
  UserCircle,
  // LogOut,
  Calendar,
  Trophy,
  Info,
  // ChevronLeft,
  // ChevronRight,
  // Menu,
  Home,
  Shield,
  Folder,
  Power
} from 'lucide-react';
import Dashboard from '../components/admin/Dashboard';
import PublicationManager from '../components/admin/PublicationManager';
import CollaboratorManager from '../components/admin/CollaboratorManager';
import UserManager from '../components/admin/UserManager';
import InstitutionManager from '../components/admin/InstitutionManager';
import ResearchManager from '../components/admin/ResearchManager';
import SettingsPage from '../components/admin/SettingsPage';
import EventManager from '../components/admin/EventManager';
import AwardManager from '../components/admin/AwardManager';
import About from '../components/admin/AboutManager';
import { useAuth } from '../context/AuthContext';

const Admin = () => {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { path: '/admin', icon: Home, label: 'Dashboard', section: 'main' },
    { path: '/admin/about', icon: Info, label: 'About', section: 'content' },
    { path: '/admin/publications', icon: BookOpen, label: 'Publications', section: 'content' },
    { path: '/admin/collaborators', icon: Users, label: 'Collaborators', section: 'people' },
    { path: '/admin/institutions', icon: Building, label: 'Institutions', section: 'people' },
    { path: '/admin/research', icon: Folder, label: 'Research', section: 'content' },
    { path: '/admin/events', icon: Calendar, label: 'Events', section: 'content' },
    { path: '/admin/awards', icon: Trophy, label: 'Awards', section: 'content' },
    { path: '/admin/users', icon: Shield, label: 'Users', section: 'management' },
    { path: '/admin/settings', icon: Settings, label: 'Settings', section: 'management' },
  ];

  // Logout is now part of the navigation but with a special action
  const logoutItem = {
    path: '#',
    icon: Power,
    label: 'Logout',
    section: 'logout',
    action: logout
  };

  const navSections = [
    { id: 'main', label: 'Main' },
    { id: 'content', label: 'Content' },
    { id: 'people', label: 'People' },
    { id: 'management', label: 'Management' },
    { id: 'logout', label: 'Account' }, // Changed to Account section for logout
  ];



  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <div className="flex">
        {/* Sidebar */}
        <aside className={`
          ${sidebarCollapsed ? 'lg:w-20' : 'lg:w-64'} 
          ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
          fixed lg:relative inset-y-0 left-0 z-40
          bg-white dark:bg-slate-800 shadow-lg
          w-64 lg:w-64 lg:translate-x-0
          transition-all duration-300 ease-in-out
          flex flex-col h-screen
        `} style={{ paddingTop: '70px' }}>
          {/* Sidebar Header */}
        

          {/* User Info (Desktop - Expanded) */}
          {!sidebarCollapsed && (
            <div className="p-6 border-b border-gray-200 dark:border-slate-700">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
                  <UserCircle className="text-primary-500" size={24} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{user?.name}</p>
                  <p className="text-sm text-gray-500 dark:text-slate-400 truncate">{user?.role}</p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-6">
            {/* Regular Navigation Items */}
            {navSections.slice(0, -1).map((section) => {
              const sectionItems = navItems.filter(item => item.section === section.id);
              if (sectionItems.length === 0) return null;
              
              return (
                <div key={section.id} className="mb-6">
                  {!sidebarCollapsed && (
                    <div className="px-6 mb-2">
                      <h3 className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                        {section.label}
                      </h3>
                    </div>
                  )}
                  <div className="space-y-1">
                    {sectionItems.map((item) => (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={closeMobileMenu}
                        className={`
                          flex items-center px-6 py-3 transition-colors
                          ${location.pathname === item.path
                            ? 'bg-primary-50 dark:bg-slate-700 text-primary-500 border-r-4 border-primary-500'
                            : 'text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700'
                          }
                          ${sidebarCollapsed ? 'justify-center' : ''}
                        `}
                        title={sidebarCollapsed ? item.label : ''}
                      >
                        <item.icon size={20} className={sidebarCollapsed ? '' : 'mr-3'} />
                        {!sidebarCollapsed && (
                          <span className="flex-1">{item.label}</span>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}

            {/* Account Section (with Logout) */}
            <div className="mt-auto">
              {!sidebarCollapsed && (
                <div className="px-6 mb-2">
                  <h3 className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                    Account
                  </h3>
                </div>
              )}
              <div className="space-y-1">
                {/* Logout Button as Navigation Item */}
                <button
                  onClick={logout}
                  className={`
                    flex items-center w-full px-6 py-3 transition-colors
                    text-red-600 dark:text-red-400 
                    hover:bg-red-50 dark:hover:bg-red-900/20
                    ${sidebarCollapsed ? 'justify-center' : ''}
                  `}
                  title={sidebarCollapsed ? 'Logout' : ''}
                >
                  <Power size={20} className={sidebarCollapsed ? '' : 'mr-3'} />
                  {!sidebarCollapsed && (
                    <span className="flex-1 text-left">Logout</span>
                  )}
                </button>
              </div>
            </div>
          </nav>
        </aside>

        {/* Overlay for mobile menu */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
            onClick={closeMobileMenu}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 p-8" style={{ paddingTop: '70px' }} >
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/publications" element={<PublicationManager />} />
            <Route path="/collaborators" element={<CollaboratorManager />} />
            <Route path="/users" element={<UserManager />} />
            <Route path="/institutions" element={<InstitutionManager />} />
            <Route path="/research" element={<ResearchManager />} />
            <Route path="/events" element={<EventManager />} />
            <Route path="/awards" element={<AwardManager />} />
            <Route path="/about" element={<About />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default Admin;