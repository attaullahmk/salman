import { Routes, Route } from 'react-router-dom';
import AdminLayout from './AdminLayout';
import Dashboard from './Dashboard';
import PublicationManager from './PublicationManager';
import CollaboratorManager from './CollaboratorManager';
import UserManager from './UserManager';
import SettingsPage from './SettingsPage';
import ResearchManager from './ResearchManager';
import InstitutionManager from './InstitutionManager';

const Admin = () => {
  return (
    <AdminLayout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/publications" element={<PublicationManager />} />
        <Route path="/collaborators" element={<CollaboratorManager />} />
        <Route path="/research" element={<ResearchManager />} />
        <Route path="/institutions" element={<InstitutionManager />} />
        <Route path="/users" element={<UserManager />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Routes>
    </AdminLayout>
  );
};

export default Admin;