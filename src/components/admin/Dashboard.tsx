
// components/admin/Dashboard.tsx
import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  BookOpen, 
  Users, 
  TrendingUp, 
  Eye,
  Download,
  Calendar,
  Award,
  Building,
  FileText,
  Plus,
  Loader,
  ArrowUp,
  ArrowDown,
  ExternalLink
} from 'lucide-react';
import { 
  collection, 
  getDocs, 
  query,
  orderBy,
  where,
  Timestamp,
  limit
} from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { Card, CardBody, CardHeader } from '../ui/Card';
import { Link } from 'react-router-dom';

interface Publication {
  id: string;
  title: string;
  year: string;
  journal: string;
  citations: number;
  status: string;
  createdAt: any;
}

interface Collaborator {
  id: string;
  name: string;
  institution: string;
  createdAt: any;
}

interface Grant {
  id: string;
  title: string;
  amount: string;
  status: string;
}

interface Event {
  id: string;
  title: string;
  date: string;
  type: string;
}

interface DashboardStats {
  totalPublications: number;
  totalCollaborators: number;
  totalCitations: number;
  totalGrants: number;
  activeGrants: number;
  totalEvents: number;
  monthlyViews?: number;
}

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats>({
    totalPublications: 0,
    totalCollaborators: 0,
    totalCitations: 0,
    totalGrants: 0,
    activeGrants: 0,
    totalEvents: 0,
    monthlyViews: 1200
  });
  const [recentPublications, setRecentPublications] = useState<Publication[]>([]);
  const [recentCollaborators, setRecentCollaborators] = useState<Collaborator[]>([]);
  const [recentGrants, setRecentGrants] = useState<Grant[]>([]);
  const [recentEvents, setRecentEvents] = useState<Event[]>([]);
  const [publicationsTrend, setPublicationsTrend] = useState<number>(0);
  const [collaboratorsTrend, setCollaboratorsTrend] = useState<number>(0);
  const [citationsTrend, setCitationsTrend] = useState<number>(0);

  const { user: currentUser } = useAuth();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch all data in parallel
      const [
        publicationsSnapshot,
        collaboratorsSnapshot,
        grantsSnapshot,
        eventsSnapshot,
        recentPublicationsSnapshot,
        recentCollaboratorsSnapshot,
        recentGrantsSnapshot,
        recentEventsSnapshot
      ] = await Promise.all([
        // Total counts
        getDocs(collection(db, 'publications')),
        getDocs(collection(db, 'collaborators')),
        getDocs(collection(db, 'grants')),
        getDocs(collection(db, 'events')),
        
        // Recent items with limits
        getDocs(query(
          collection(db, 'publications'),
          orderBy('createdAt', 'desc'),
          limit(5)
        )),
        getDocs(query(
          collection(db, 'collaborators'),
          orderBy('createdAt', 'desc'),
          limit(5)
        )),
        getDocs(query(
          collection(db, 'grants'),
          orderBy('createdAt', 'desc'),
          limit(3)
        )),
        getDocs(query(
          collection(db, 'events'),
          orderBy('date', 'desc'),
          limit(3)
        ))
      ]);

      // Calculate totals
      let totalCitations = 0;
      let activeGrants = 0;
      
      publicationsSnapshot.forEach(doc => {
        const data = doc.data();
        totalCitations += data.citations || 0;
      });

      grantsSnapshot.forEach(doc => {
        const data = doc.data();
        if (data.status === 'active') {
          activeGrants++;
        }
      });

      // Set stats
      setStats({
        totalPublications: publicationsSnapshot.size,
        totalCollaborators: collaboratorsSnapshot.size,
        totalCitations: totalCitations,
        totalGrants: grantsSnapshot.size,
        activeGrants: activeGrants,
        totalEvents: eventsSnapshot.size,
        monthlyViews: 1200 // You can implement actual view tracking separately
      });

      // Calculate trends (simplified - you might want to implement actual comparison with previous period)
      setPublicationsTrend(5); // +5 from last month
      setCollaboratorsTrend(3); // +3 from last month
      setCitationsTrend(12); // +12% from last month

      // Process recent publications
      const publicationsList: Publication[] = [];
      recentPublicationsSnapshot.forEach(doc => {
        const data = doc.data();
        publicationsList.push({
          id: doc.id,
          title: data.title || '',
          year: data.year || '',
          journal: data.journal || '',
          citations: data.citations || 0,
          status: data.status || 'published',
          createdAt: data.createdAt?.toDate?.() || data.createdAt
        });
      });
      setRecentPublications(publicationsList);

      // Process recent collaborators
      const collaboratorsList: Collaborator[] = [];
      recentCollaboratorsSnapshot.forEach(doc => {
        const data = doc.data();
        collaboratorsList.push({
          id: doc.id,
          name: data.name || '',
          institution: data.institution || '',
          createdAt: data.createdAt?.toDate?.() || data.createdAt
        });
      });
      setRecentCollaborators(collaboratorsList);

      // Process recent grants
      const grantsList: Grant[] = [];
      recentGrantsSnapshot.forEach(doc => {
        const data = doc.data();
        grantsList.push({
          id: doc.id,
          title: data.title || '',
          amount: data.amount || '',
          status: data.status || 'active'
        });
      });
      setRecentGrants(grantsList);

      // Process recent events
      const eventsList: Event[] = [];
      recentEventsSnapshot.forEach(doc => {
        const data = doc.data();
        let eventDate = '';
        if (data.date instanceof Timestamp) {
          eventDate = data.date.toDate().toISOString().split('T')[0];
        } else if (typeof data.date === 'string') {
          eventDate = data.date;
        }
        
        eventsList.push({
          id: doc.id,
          title: data.title || '',
          date: eventDate,
          type: data.type || 'conference'
        });
      });
      setRecentEvents(eventsList);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      alert('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date: any) => {
    if (!date) return '';
    
    const d = date instanceof Date ? date : date.toDate ? date.toDate() : new Date(date);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatEventDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published':
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100';
      case 'under review':
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100';
      case 'draft':
      case 'archived':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100';
    }
  };

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'conference':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100';
      case 'workshop':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100';
      case 'seminar':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100';
      case 'award':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100';
    }
  };

  const statsCards = [
    { 
      label: 'Total Publications', 
      value: stats.totalPublications.toString(), 
      icon: BookOpen, 
      change: `${publicationsTrend > 0 ? '+' : ''}${publicationsTrend}`, 
      color: 'primary',
      positive: publicationsTrend > 0
    },
    { 
      label: 'Active Collaborators', 
      value: stats.totalCollaborators.toString(), 
      icon: Users, 
      change: `${collaboratorsTrend > 0 ? '+' : ''}${collaboratorsTrend}`, 
      color: 'green',
      positive: collaboratorsTrend > 0
    },
    { 
      label: 'Total Citations', 
      value: `${stats.totalCitations}+`, 
      icon: TrendingUp, 
      change: `${citationsTrend > 0 ? '+' : ''}${citationsTrend}%`, 
      color: 'blue',
      positive: citationsTrend > 0
    },
   
    { 
      label: 'Active Grants', 
      value: stats.activeGrants.toString(), 
      icon: Award, 
      change: `${stats.totalGrants} total`, 
      color: 'yellow',
      positive: true
    },
    { 
      label: 'Upcoming Events', 
      value: stats.totalEvents.toString(), 
      icon: Calendar, 
      change: 'View all', 
      color: 'pink',
      positive: true
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Welcome back, {currentUser?.name}! Here's what's happening with your portfolio.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
        {statsCards.map((stat, index) => (
          <div key={index} className="bg-white dark:bg-slate-800 rounded-lg shadow p-4 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                <div className="flex items-center mt-1">
                  {stat.positive ? (
                    <ArrowUp size={12} className="text-green-600 mr-1" />
                  ) : (
                    <ArrowDown size={12} className="text-red-600 mr-1" />
                  )}
                  <span className={`text-xs ${stat.positive ? 'text-green-600' : 'text-red-600'}`}>
                    {stat.change}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">from last month</span>
                </div>
              </div>
              <div className={`p-3 rounded-lg bg-${stat.color}-100 dark:bg-${stat.color}-900/20`}>
                <stat.icon className={`text-${stat.color}-600`} size={24} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Publications */}
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow overflow-hidden">
          <div className="border-b border-gray-200 dark:border-slate-700 px-6 py-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Publications</h3>
              <Link 
                to="/admin/publications"
                className="text-sm text-primary-500 hover:text-primary-600 flex items-center"
              >
                <Download size={16} className="mr-1" />
                View All
              </Link>
            </div>
          </div>
          <div className="p-6">
            {recentPublications.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <BookOpen size={48} className="mx-auto mb-4 text-gray-300 dark:text-gray-600" />
                <p>No publications yet</p>
                <Link 
                  to="/admin/publications" 
                  className="inline-flex items-center mt-2 text-primary-500 hover:text-primary-600"
                >
                  <Plus size={16} className="mr-1" />
                  Add your first publication
                </Link>
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  {recentPublications.map((pub, index) => (
                    <div key={index} className="flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-slate-700/50 rounded-lg">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-gray-900 dark:text-white truncate">
                          {pub.title}
                        </p>
                        <div className="flex items-center mt-1 text-xs text-gray-500 dark:text-gray-400">
                          <Calendar size={12} className="mr-1 flex-shrink-0" />
                          <span className="truncate">{pub.year} • {pub.journal}</span>
                        </div>
                        <div className="flex items-center mt-1">
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {pub.citations} citations
                          </span>
                        </div>
                      </div>
                      <span className={`px-2 py-1 rounded text-xs font-medium ml-2 flex-shrink-0 ${getStatusColor(pub.status)}`}>
                        {pub.status}
                      </span>
                    </div>
                  ))}
                </div>
                <Link 
                  to="/admin/publications"
                  className="block w-full mt-4 text-center text-sm text-primary-500 hover:text-primary-600 py-2"
                >
                  View All Publications →
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Recent Collaborators */}
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow overflow-hidden">
          <div className="border-b border-gray-200 dark:border-slate-700 px-6 py-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Collaborators</h3>
              <Link 
                to="/admin/collaborators"
                className="text-sm text-primary-500 hover:text-primary-600"
              >
                View All
              </Link>
            </div>
          </div>
          <div className="p-6">
            {recentCollaborators.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <Users size={48} className="mx-auto mb-4 text-gray-300 dark:text-gray-600" />
                <p>No collaborators yet</p>
                <Link 
                  to="/admin/collaborators" 
                  className="inline-flex items-center mt-2 text-primary-500 hover:text-primary-600"
                >
                  <Plus size={16} className="mr-1" />
                  Add your first collaborator
                </Link>
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  {recentCollaborators.map((collab, index) => (
                    <div key={index} className="flex items-center p-3 hover:bg-gray-50 dark:hover:bg-slate-700/50 rounded-lg">
                      <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-slate-700 flex items-center justify-center mr-3 flex-shrink-0">
                        <Users size={20} className="text-gray-500 dark:text-gray-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm text-gray-900 dark:text-white truncate">
                          {collab.name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                          {collab.institution}
                        </p>
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 ml-2 flex-shrink-0">
                        {formatDate(collab.createdAt)}
                      </div>
                    </div>
                  ))}
                </div>
                <Link 
                  to="/admin/collaborators"
                  className="block w-full mt-4 text-center text-sm text-primary-500 hover:text-primary-600 py-2"
                >
                  View All Collaborators →
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Grants & Events Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        {/* Recent Grants */}
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow overflow-hidden">
          <div className="border-b border-gray-200 dark:border-slate-700 px-6 py-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Grants</h3>
              <Link 
                to="/admin/awards"
                className="text-sm text-primary-500 hover:text-primary-600"
              >
                View All
              </Link>
            </div>
          </div>
          <div className="p-6">
            {recentGrants.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <Award size={48} className="mx-auto mb-4 text-gray-300 dark:text-gray-600" />
                <p>No grants yet</p>
                <Link 
                  to="/admin/awards" 
                  className="inline-flex items-center mt-2 text-primary-500 hover:text-primary-600"
                >
                  <Plus size={16} className="mr-1" />
                  Add your first grant
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {recentGrants.map((grant, index) => (
                  <div key={index} className="p-4 border border-gray-200 dark:border-slate-700 rounded-lg hover:border-primary-500 dark:hover:border-primary-500 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 dark:text-white mb-1">
                          {grant.title}
                        </h4>
                        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400 mb-2">
                          <Award size={14} className="mr-1" />
                          {grant.amount}
                        </div>
                      </div>
                      <span className={`px-2 py-1 rounded text-xs font-medium ml-2 ${getStatusColor(grant.status)}`}>
                        {grant.status}
                      </span>
                    </div>
                    <Link 
                      to={`/admin/awards`}
                      className="inline-flex items-center text-sm text-primary-500 hover:text-primary-600 mt-2"
                    >
                      <ExternalLink size={14} className="mr-1" />
                      Manage grant
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow overflow-hidden">
          <div className="border-b border-gray-200 dark:border-slate-700 px-6 py-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Upcoming Events</h3>
              <Link 
                to="/admin/events"
                className="text-sm text-primary-500 hover:text-primary-600"
              >
                View All
              </Link>
            </div>
          </div>
          <div className="p-6">
            {recentEvents.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                <Calendar size={48} className="mx-auto mb-4 text-gray-300 dark:text-gray-600" />
                <p>No events yet</p>
                <Link 
                  to="/admin/events" 
                  className="inline-flex items-center mt-2 text-primary-500 hover:text-primary-600"
                >
                  <Plus size={16} className="mr-1" />
                  Add your first event
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {recentEvents.map((event, index) => (
                  <div key={index} className="flex items-center p-3 hover:bg-gray-50 dark:hover:bg-slate-700/50 rounded-lg">
                    <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex flex-col items-center justify-center mr-3">
                      <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                        {formatEventDate(event.date).split(' ')[0]}
                      </span>
                      <span className="text-xs text-blue-500 dark:text-blue-300">
                        {formatEventDate(event.date).split(' ')[1]}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm text-gray-900 dark:text-white truncate">
                        {event.title}
                      </h4>
                      <div className="flex items-center mt-1">
                        <span className={`px-2 py-1 rounded text-xs font-medium mr-2 ${getEventTypeColor(event.type)}`}>
                          {event.type}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {formatEventDate(event.date)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8">
        <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link 
            to="/admin/publications"
            className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg p-4 hover:border-primary-500 dark:hover:border-primary-500 transition-colors text-left"
          >
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-primary-100 dark:bg-primary-900/20 mr-3">
                <BookOpen size={20} className="text-primary-500" />
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Add Publication</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">New research paper</p>
              </div>
            </div>
          </Link>
          
          <Link 
            to="/admin/collaborators"
            className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg p-4 hover:border-primary-500 dark:hover:border-primary-500 transition-colors text-left"
          >
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/20 mr-3">
                <Users size={20} className="text-green-500" />
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Add Collaborator</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">New research partner</p>
              </div>
            </div>
          </Link>
          
          <Link 
            to="/admin/awards"
            className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg p-4 hover:border-primary-500 dark:hover:border-primary-500 transition-colors text-left"
          >
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-yellow-100 dark:bg-yellow-900/20 mr-3">
                <Award size={20} className="text-yellow-500" />
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Add Grant</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">New research grant</p>
              </div>
            </div>
          </Link>
          
          <Link 
            to="/admin/events"
            className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg p-4 hover:border-primary-500 dark:hover:border-primary-500 transition-colors text-left"
          >
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/20 mr-3">
                <Calendar size={20} className="text-purple-500" />
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Add Event</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Conference or workshop</p>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
