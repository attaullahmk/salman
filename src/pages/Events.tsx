// components/Events.tsx
import { useState, useEffect } from 'react';
import { Calendar, MapPin, Users, Image as ImageIcon, X, Loader } from 'lucide-react';
import { 
  collection, 
  getDocs, 
  query, 
  orderBy,
  where,
  Timestamp 
} from 'firebase/firestore';
import { db } from '../firebase';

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
}

const Events = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'conference' | 'workshop' | 'seminar'>('all');
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // Fetch events from Firebase
  useEffect(() => {
    fetchEvents();
  }, []);

  // const fetchEvents = async () => {
  //   try {
  //     setLoading(true);
  //     const eventsCollection = collection(db, 'events');
  //     // Only show active events, ordered by date (most recent first)
  //     const eventsQuery = query(
  //       eventsCollection, 
  //       where('status', '==', 'active'),
  //       orderBy('date', 'desc')
  //     );
      
  //     const eventsSnapshot = await getDocs(eventsQuery);
      
  //     const eventsList: Event[] = [];
  //     eventsSnapshot.forEach((doc) => {
  //       const data = doc.data();
  //       // Convert Firestore Timestamp to string date
  //       let eventDate = '';
  //       if (data.date instanceof Timestamp) {
  //         eventDate = data.date.toDate().toISOString().split('T')[0];
  //       } else if (typeof data.date === 'string') {
  //         eventDate = data.date;
  //       }
        
  //       eventsList.push({
  //         id: doc.id,
  //         title: data.title || '',
  //         date: eventDate,
  //         location: data.location || '',
  //         type: data.type || 'conference',
  //         description: data.description || '',
  //         images: Array.isArray(data.images) ? data.images : [],
  //         participants: data.participants || 0,
  //         role: data.role || '',
  //         status: data.status || 'active',
  //         createdAt: data.createdAt
  //       });
  //     });
      
  //     setEvents(eventsList);
  //   } catch (error) {
  //     console.error('Error fetching events:', error);
  //     // Fallback to default data if Firebase fails
  //     setEvents(getDefaultEvents());
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // components/Events.tsx - Updated fetchEvents function
const fetchEvents = async () => {
  try {
    setLoading(true);
    console.log('Fetching events from Firebase...');
    
    const eventsCollection = collection(db, 'events');
    // Try without the where clause first to see if data exists
    const eventsQuery = query(
      eventsCollection, 
      orderBy('date', 'desc')
    );
    
    const eventsSnapshot = await getDocs(eventsQuery);
    
    console.log('Found', eventsSnapshot.size, 'events total');
    
    const eventsList: Event[] = [];
    eventsSnapshot.forEach((doc) => {
      const data = doc.data();
      console.log('Event data:', doc.id, data);
      
      // Convert Firestore Timestamp to string date
      let eventDate = '';
      if (data.date instanceof Timestamp) {
        eventDate = data.date.toDate().toISOString().split('T')[0];
      } else if (typeof data.date === 'string') {
        eventDate = data.date;
      }
      
      // Check if event should be shown based on status
      const status = data.status || 'active';
      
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
        status: status,
        createdAt: data.createdAt
      });
    });
    
    // Filter by status on the client side instead
    const activeEvents = eventsList.filter(event => event.status === 'active');
    console.log('Active events:', activeEvents.length);
    
    if (activeEvents.length === 0 && eventsList.length > 0) {
      console.log('No active events found, showing all events');
      setEvents(eventsList);
    } else {
      setEvents(activeEvents);
    }
    
  } catch (error) {
    console.error('Error fetching events:', error);
    // Fallback to default data if Firebase fails
    console.log('Using default events');
    setEvents(getDefaultEvents());
  } finally {
    setLoading(false);
  }
};
  const getDefaultEvents = (): Event[] => {
    return [
      {
        id: '1',
        title: 'UK Conference on Medical Image Understanding and Analysis',
        date: '2024-07-24',
        location: 'Leeds, UK',
        type: 'conference',
        description: 'Presented paper "Can AI Be Faster, Accurate, and Explainable? SpikeNet Makes It Happen" at the 29th UK Conference on Medical Image Understanding and Analysis',
        images: ['https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSHOtjEqBxmhpm76oDcJixS4S-sTKSfdKp4Yg&s'],
        role: 'Presenter',
        status: 'active'
      },
      // Add other default events here...
    ];
  };

  const filteredEvents = events.filter(event => 
    filter === 'all' || event.type === filter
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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="pt-20 sm:pt-24 pb-12 sm:pb-16 bg-white dark:bg-slate-900">
        <div className="container mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-3 sm:mb-4 text-gray-900 dark:text-slate-200">
            Events & Gallery
          </h2>
          <p className="text-base sm:text-lg text-center mb-8 sm:mb-12 text-gray-600 dark:text-slate-400 max-w-2xl mx-auto">
            Loading events...
          </p>
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 sm:pt-24 pb-12 sm:pb-16 bg-white dark:bg-slate-900">
      <div className="container mx-auto px-4 sm:px-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-center mb-3 sm:mb-4 text-gray-900 dark:text-slate-200">
          Events & Gallery
        </h2>
        <p className="text-base sm:text-lg text-center mb-8 sm:mb-12 text-gray-600 dark:text-slate-400 max-w-2xl mx-auto">
          Conferences, workshops, and events attended throughout my research journey
        </p>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'all'
                ? 'bg-primary-500 text-white'
                : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-300 dark:hover:bg-slate-600'
            }`}
          >
            All Events
          </button>
          <button
            onClick={() => setFilter('conference')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'conference'
                ? 'bg-purple-500 text-white'
                : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-300 dark:hover:bg-slate-600'
            }`}
          >
            Conferences
          </button>
          <button
            onClick={() => setFilter('workshop')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'workshop'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-300 dark:hover:bg-slate-600'
            }`}
          >
            Workshops
          </button>
          <button
            onClick={() => setFilter('seminar')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'seminar'
                ? 'bg-green-500 text-white'
                : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-slate-300 hover:bg-gray-300 dark:hover:bg-slate-600'
            }`}
          >
            Seminars
          </button>
        </div>

        {/* Events Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredEvents.map((event) => (
            <div
              key={event.id}
              className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
            >
              {/* Event Header */}
              <div className="p-6 border-b border-gray-200 dark:border-slate-700">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                      {event.title}
                    </h3>
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${getTypeColor(event.type)}`}>
                        {event.type.charAt(0).toUpperCase() + event.type.slice(1)}
                      </span>
                      {event.role && (
                        <span className="px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-100">
                          {event.role}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-600 dark:text-gray-400">{formatDate(event.date)}</div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400 mb-3">
                  <div className="flex items-center">
                    <MapPin size={16} className="mr-2" />
                    {event.location}
                  </div>
                  {event.participants && event.participants > 0 && (
                    <div className="flex items-center">
                      <Users size={16} className="mr-2" />
                      {event.participants} participants
                    </div>
                  )}
                </div>

                <p className="text-gray-700 dark:text-gray-300">
                  {event.description}
                </p>
              </div>

              {/* Event Gallery */}
              <div className="p-6">
                <div className="flex items-center mb-4">
                  <ImageIcon size={20} className="mr-2 text-gray-500" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Event Gallery ({event.images.length} photos)
                  </span>
                </div>

                {event.images.length > 0 ? (
                  <>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {event.images.slice(0, 3).map((img, index) => (
                        <div
                          key={index}
                          className="relative aspect-square rounded-lg overflow-hidden cursor-pointer group"
                          onClick={() => {
                            setSelectedEvent(event);
                            setSelectedImage(img);
                          }}
                        >
                          <img
                            src={img}
                            alt={`${event.title} - Image ${index + 1}`}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
                          {index === 2 && event.images.length > 3 && (
                            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                              <span className="text-white font-semibold">
                                +{event.images.length - 3} more
                              </span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    <button
                      onClick={() => setSelectedEvent(event)}
                      className="mt-4 text-primary-500 hover:text-primary-600 text-sm font-medium"
                    >
                      View all {event.images.length} photos →
                    </button>
                  </>
                ) : (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <ImageIcon size={32} className="mx-auto mb-2" />
                    <p>No images available for this event</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredEvents.length === 0 && (
          <div className="text-center py-12">
            <Calendar size={48} className="mx-auto text-gray-400 dark:text-gray-500 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No events found
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Try selecting a different event type
            </p>
          </div>
        )}
      </div>

      {/* Image Modal */}
      {selectedEvent && selectedImage && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4">
          <div className="relative w-full max-w-6xl">
            <button
              onClick={() => {
                setSelectedImage(null);
                setSelectedEvent(null);
              }}
              className="absolute -top-12 right-0 text-white hover:text-gray-300 z-10"
            >
              <X size={32} />
            </button>

            <div className="flex flex-col lg:flex-row gap-6">
              {/* Main Image */}
              <div className="lg:w-2/3">
                <img
                  src={selectedImage}
                  alt="Event photo"
                  className="w-full h-auto max-h-[70vh] object-contain rounded-lg"
                />
              </div>

              {/* Thumbnails and Info */}
              <div className="lg:w-1/3">
                <div className="bg-slate-800/50 rounded-lg p-6 backdrop-blur-sm">
                  <h3 className="text-xl font-bold text-white mb-2">
                    {selectedEvent.title}
                  </h3>
                  <div className="flex items-center text-gray-300 mb-4">
                    <Calendar size={16} className="mr-2" />
                    {formatDate(selectedEvent.date)}
                  </div>
                  <div className="flex items-center text-gray-300 mb-6">
                    <MapPin size={16} className="mr-2" />
                    {selectedEvent.location}
                  </div>

                  <div className="grid grid-cols-3 gap-2 mb-6">
                    {selectedEvent.images.map((img, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedImage(img)}
                        className={`aspect-square rounded overflow-hidden ${
                          img === selectedImage ? 'ring-2 ring-primary-500' : ''
                        }`}
                      >
                        <img
                          src={img}
                          alt={`Thumbnail ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>

                  <p className="text-gray-300 text-sm">
                    {selectedEvent.description}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Events;



