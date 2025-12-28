// components/admin/EventsManager.tsx
import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search, Calendar, X, Loader, Save, Image as ImageIcon, MapPin, Users, Award } from 'lucide-react';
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

interface Event {
  id: string;
  title: string;
  date: string;
  location: string;
  type: 'conference' | 'workshop' | 'seminar' | 'award' | 'other';
  description: string;
  images: string[];
  participants?: number;
  role?: string;
  status: 'active' | 'upcoming' | 'past' | 'archived';
  createdAt?: any;
  createdBy?: string;
  updatedAt?: any;
  updatedBy?: string;
}

const EventsManager = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    date: '',
    location: '',
    type: 'conference',
    description: '',
    images: '',
    participants: '',
    role: '',
    status: 'active'
  });

  const { user: currentUser } = useAuth();

  const typeOptions = [
    { value: 'conference', label: 'Conference', icon: Award },
    { value: 'workshop', label: 'Workshop', icon: Users },
    { value: 'seminar', label: 'Seminar', icon: Calendar },
    { value: 'award', label: 'Award', icon: Award },
    { value: 'other', label: 'Other', icon: Calendar }
  ];

  const statusOptions = [
    { value: 'active', label: 'Active', color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100' },
    { value: 'upcoming', label: 'Upcoming', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100' },
    { value: 'past', label: 'Past', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100' },
    { value: 'archived', label: 'Archived', color: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100' }
  ];

  // Fetch events from Firebase
  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const eventsCollection = collection(db, 'events');
      const eventsQuery = query(eventsCollection, orderBy('date', 'desc'));
      const eventsSnapshot = await getDocs(eventsQuery);
      
      const eventsList: Event[] = [];
      eventsSnapshot.forEach((doc) => {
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
          location: data.location || '',
          type: data.type || 'conference',
          description: data.description || '',
          images: Array.isArray(data.images) ? data.images : [],
          participants: data.participants || 0,
          role: data.role || '',
          status: data.status || 'active',
          createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
          updatedAt: data.updatedAt?.toDate?.()?.toISOString() || data.updatedAt,
          createdBy: data.createdBy,
          updatedBy: data.updatedBy
        });
      });
      
      setEvents(eventsList);
    } catch (error) {
      console.error('Error fetching events:', error);
      alert('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.description.trim() || !formData.date || !formData.location.trim()) {
      alert('Please fill in all required fields');
      return;
    }

    try {
      setSaving(true);
      
      const imagesArray = formData.images
        .split(',')
        .map(image => image.trim())
        .filter(image => image.length > 0 && image.startsWith('http'));

      const eventData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        date: Timestamp.fromDate(new Date(formData.date)),
        location: formData.location.trim(),
        type: formData.type,
        images: imagesArray,
        participants: formData.participants ? parseInt(formData.participants) : 0,
        role: formData.role.trim(),
        status: formData.status,
        updatedAt: serverTimestamp(),
        updatedBy: currentUser?.id
      };

      if (selectedEvent) {
        // Update existing event
        const eventRef = doc(db, 'events', selectedEvent.id);
        await updateDoc(eventRef, eventData);
        alert('Event updated successfully!');
      } else {
        // Add new event
        const eventsCollection = collection(db, 'events');
        await addDoc(eventsCollection, {
          ...eventData,
          createdAt: serverTimestamp(),
          createdBy: currentUser?.id
        });
        alert('Event added successfully!');
      }
      
      setIsFormOpen(false);
      setSelectedEvent(null);
      resetForm();
      fetchEvents();
      
    } catch (error) {
      console.error('Error saving event:', error);
      alert('Failed to save event');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this event?')) {
      return;
    }

    try {
      const eventRef = doc(db, 'events', id);
      await deleteDoc(eventRef);
      
      fetchEvents();
      alert('Event deleted successfully');
    } catch (error) {
      console.error('Error deleting event:', error);
      alert('Failed to delete event');
    }
  };

  const handleEdit = (event: Event) => {
    setSelectedEvent(event);
    setFormData({
      title: event.title || '',
      date: event.date || '',
      location: event.location || '',
      type: event.type || 'conference',
      description: event.description || '',
      images: Array.isArray(event.images) ? event.images.join(', ') : '',
      participants: event.participants?.toString() || '',
      role: event.role || '',
      status: event.status || 'active'
    });
    setIsFormOpen(true);
  };

  const handleAdd = () => {
    setSelectedEvent(null);
    resetForm();
    setIsFormOpen(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      date: '',
      location: '',
      type: 'conference',
      description: '',
      images: '',
      participants: '',
      role: '',
      status: 'active'
    });
  };

  const handleFormChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const filteredEvents = events.filter(event =>
    event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.role?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'conference': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100';
      case 'workshop': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100';
      case 'seminar': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100';
      case 'award': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100';
    }
  };

  const getStatusColor = (status: string) => {
    const statusOption = statusOptions.find(s => s.value === status);
    return statusOption ? statusOption.color : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Events Management</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage conferences, workshops, and events</p>
        </div>
        <button 
          onClick={handleAdd} 
          className="btn-primary flex items-center px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors"
        >
          <Plus size={20} className="mr-2" />
          Add Event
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
                placeholder="Search events by title, description, location, or role..."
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
              <Calendar size={16} className="mr-2" />
              <span>Total: <span className="font-medium">{events.length}</span></span>
            </div>
            <div className="hidden md:block">|</div>
            <div className="hidden md:block">
              Active: <span className="font-medium">{events.filter(e => e.status === 'active').length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Events Table */}
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-slate-700">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Event Details</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Description</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Gallery</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
              {filteredEvents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <div className="text-gray-500 dark:text-gray-400">
                      {searchTerm ? 'No events found matching your search' : 'No events added yet'}
                    </div>
                    {!searchTerm && (
                      <button
                        onClick={handleAdd}
                        className="mt-4 btn-primary inline-flex items-center px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors"
                      >
                        <Plus size={20} className="mr-2" />
                        Add Your First Event
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredEvents.map((event) => {
                  const TypeIcon = typeOptions.find(t => t.value === event.type)?.icon || Calendar;
                  return (
                    <tr key={event.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50">
                      <td className="px-4 py-4">
                        <div className="flex items-start">
                          <div className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900 text-primary-500 flex items-center justify-center mr-3 mt-1">
                            <TypeIcon size={16} />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white mb-1">{event.title}</p>
                            <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-1">
                              <MapPin size={12} className="mr-1" />
                              {event.location}
                            </div>
                            <div className="flex items-center text-sm text-gray-500 dark:text-gray-400">
                              <Calendar size={12} className="mr-1" />
                              {formatDate(event.date)}
                            </div>
                            {event.role && (
                              <div className="mt-2">
                                <span className="px-2 py-1 bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-200 text-xs rounded">
                                  {event.role}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-sm text-gray-600 dark:text-gray-400 max-w-xs line-clamp-3">
                          {event.description}
                        </p>
                        {event.participants && event.participants > 0 && (
                          <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mt-2">
                            <Users size={12} className="mr-1" />
                            {event.participants} participants
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center">
                          <ImageIcon size={16} className="text-gray-400 mr-2" />
                          <div>
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {event.images.length} photos
                            </span>
                            {event.images.length > 0 && (
                              <div className="flex space-x-1 mt-1">
                                {event.images.slice(0, 2).map((img, idx) => (
                                  <div key={idx} className="w-8 h-8 rounded overflow-hidden">
                                    <img
                                      src={img}
                                      alt={`Thumbnail ${idx + 1}`}
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                ))}
                                {event.images.length > 2 && (
                                  <div className="w-8 h-8 rounded bg-gray-100 dark:bg-slate-700 flex items-center justify-center">
                                    <span className="text-xs text-gray-500 dark:text-gray-400">
                                      +{event.images.length - 2}
                                    </span>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-col space-y-1">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(event.status)}`}>
                            {statusOptions.find(s => s.value === event.status)?.label || event.status}
                          </span>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getTypeColor(event.type)}`}>
                            {event.type.charAt(0).toUpperCase() + event.type.slice(1)}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(event)}
                            className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                            title="Edit event"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(event.id)}
                            className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                            title="Delete event"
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
      {events.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/20 mr-4">
                <Calendar className="text-blue-500" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Events</p>
                <p className="text-2xl font-bold">{events.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-green-100 dark:bg-green-900/20 mr-4">
                <Calendar className="text-green-500" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Active Events</p>
                <p className="text-2xl font-bold">
                  {events.filter(e => e.status === 'active').length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-purple-100 dark:bg-purple-900/20 mr-4">
                <ImageIcon className="text-purple-500" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Photos</p>
                <p className="text-2xl font-bold">
                  {events.reduce((total, event) => total + (event.images?.length || 0), 0)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-orange-100 dark:bg-orange-900/20 mr-4">
                <Award className="text-orange-500" size={20} />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Conferences</p>
                <p className="text-2xl font-bold">
                  {events.filter(e => e.type === 'conference').length}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Event Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  {selectedEvent ? 'Edit Event' : 'Add Event'}
                </h2>
                <button
                  onClick={() => {
                    setIsFormOpen(false);
                    setSelectedEvent(null);
                    resetForm();
                  }}
                  className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={saving}
                >
                  <X size={24} />
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Event Title *
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => handleFormChange('title', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                      required
                      disabled={saving}
                      placeholder="UK Conference on Medical Image Understanding and Analysis"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Date *
                    </label>
                    <input
                      type="date"
                      value={formData.date}
                      onChange={(e) => handleFormChange('date', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                      required
                      disabled={saving}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Location *
                    </label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => handleFormChange('location', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                      required
                      disabled={saving}
                      placeholder="Leeds, UK"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Event Type
                    </label>
                    <select
                      value={formData.type}
                      onChange={(e) => handleFormChange('type', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                      disabled={saving}
                    >
                      {typeOptions.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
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
                    placeholder="Presented paper 'Can AI Be Faster, Accurate, and Explainable? SpikeNet Makes It Happen'..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Role (Optional)
                    </label>
                    <input
                      type="text"
                      value={formData.role}
                      onChange={(e) => handleFormChange('role', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                      disabled={saving}
                      placeholder="Presenter, Attendee, Organizer"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Participants (Optional)
                    </label>
                    <input
                      type="number"
                      value={formData.participants}
                      onChange={(e) => handleFormChange('participants', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                      disabled={saving}
                      placeholder="1500"
                      min="0"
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

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Image URLs (Optional)
                  </label>
                  <textarea
                    value={formData.images}
                    onChange={(e) => handleFormChange('images', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
                    disabled={saving}
                    rows={3}
                    placeholder="Enter image URLs separated by commas. Must be valid URLs starting with http/https"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Separate multiple image URLs with commas. Only URLs starting with http/https will be accepted.
                  </p>
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setIsFormOpen(false);
                      setSelectedEvent(null);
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
                        {selectedEvent ? 'Saving...' : 'Adding...'}
                      </>
                    ) : (
                      <>
                        {selectedEvent ? <Save size={16} className="mr-2" /> : <Plus size={16} className="mr-2" />}
                        {selectedEvent ? 'Save Changes' : 'Add Event'}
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

export default EventsManager;


