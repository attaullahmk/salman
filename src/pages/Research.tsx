// components/Research.tsx
import { useState, useEffect } from 'react';
import { 
  Brain, 
  Network, 
  ChartLine, 
  Cpu, 
  Heart, 
  Shield,
  BookOpen,
  Target,
  Loader
} from 'lucide-react';
import { Card, CardBody } from '../components/ui/Card';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';

const Research = () => {
  const [researchFocus, setResearchFocus] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const iconMap: { [key: string]: any } = {
    'brain': Brain,
    'network': Network,
    'chart-line': ChartLine,
    'cpu': Cpu,
    'heart': Heart,
    'shield': Shield,
    'book-open': BookOpen,
    'target': Target
  };

  // Fetch research areas from Firebase
  useEffect(() => {
    fetchResearchAreas();
  }, []);

  const fetchResearchAreas = async () => {
    try {
      setLoading(true);
      const researchCollection = collection(db, 'research_areas');
      // Only show active research areas
      const researchQuery = query(
        researchCollection, 
        orderBy('createdAt', 'desc')
      );
      
      const researchSnapshot = await getDocs(researchQuery);
      
      const researchList: any[] = [];
      researchSnapshot.forEach((doc) => {
        const data = doc.data();
        // Only include active research areas for frontend
        if (data.status === 'active') {
          researchList.push({
            id: doc.id,
            title: data.title || '',
            description: data.description || '',
            icon: data.icon || 'brain',
            projects: data.projects || []
          });
        }
      });
      
      setResearchFocus(researchList);
    } catch (error) {
      console.error('Error fetching research areas:', error);
      // Fallback to default data if Firebase fails
      setResearchFocus(getDefaultResearchFocus());
    } finally {
      setLoading(false);
    }
  };

  const getDefaultResearchFocus = () => {
    return [
      {
        id: '1',
        title: 'Explainable AI (XAI)',
        icon: 'brain',
        description: 'Developing transparent and interpretable AI systems that provide insights into their decision-making processes for clinical applications.',
      },
      {
        id: '2',
        title: 'eXplainable Deep Learning',
        icon: 'network',
        description: 'Creating methods to interpret and explain complex deep learning models for various medical and financial applications.',
      },
      {
        id: '3',
        title: 'Evaluation Metrics for XAI',
        icon: 'chart-line',
        description: 'Designing quantitative and qualitative metrics to assess the effectiveness and trustworthiness of XAI methods.',
      },
      {
        id: '4',
        title: 'Multimodal AI Systems',
        icon: 'cpu',
        description: 'Integrating multiple AI models and leveraging knowledge graphs for enhanced reasoning and explainability in complex systems.',
      },
      {
        id: '5',
        title: 'Medical Imaging with AI',
        icon: 'heart',
        description: 'Applying AI and XAI techniques to medical imaging for improved cancer detection, diagnosis and treatment planning.',
      },
      {
        id: '6',
        title: 'Trustworthy AI',
        icon: 'shield',
        description: 'Developing ethical, reliable, and human-centered AI systems that are safe for real-world clinical applications.',
      },
    ];
  };

  if (loading) {
    return (
      <div className="pt-20 sm:pt-24 pb-12 sm:pb-16 bg-gray-50 dark:bg-slate-900">
        <div className="container mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-3 sm:mb-4 text-gray-900 dark:text-slate-200">
            Research Focus
          </h2>
          <p className="text-base sm:text-lg text-center mb-8 sm:mb-12 text-gray-600 dark:text-slate-400 max-w-2xl mx-auto">
            Loading research areas...
          </p>
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 sm:pt-24 pb-12 sm:pb-16 bg-gray-50 dark:bg-slate-900">
      <div className="container mx-auto px-4 sm:px-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-center mb-3 sm:mb-4 text-gray-900 dark:text-slate-200">
          Research Focus
        </h2>
        <p className="text-base sm:text-lg text-center mb-8 sm:mb-12 text-gray-600 dark:text-slate-400 max-w-2xl mx-auto">
          {researchFocus.length}+ research areas in Explainable AI and its applications
        </p>

        {/* Research Areas Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 max-w-6xl mx-auto mb-12 sm:mb-16">
          {researchFocus.map((area, index) => {
            const IconComponent = iconMap[area.icon] || Brain;
            return (
              <Card key={area.id || index} hover>
                <CardBody>
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-primary-100 dark:bg-primary-900 text-primary-500 flex items-center justify-center mb-3 sm:mb-4">
                    <IconComponent size={24} />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3 text-gray-900 dark:text-slate-200">
                    {area.title}
                  </h3>
                  <p className="text-sm sm:text-base text-gray-600 dark:text-slate-400">
                    {area.description}
                  </p>
                  {area.projects && area.projects.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-slate-700">
                      <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Related Projects:
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {area.projects.slice(0, 2).map((project: string, idx: number) => (
                          <span
                            key={idx}
                            className="px-2 py-1 bg-gray-100 dark:bg-slate-700 text-xs text-gray-700 dark:text-gray-300 rounded"
                          >
                            {project}
                          </span>
                        ))}
                        {area.projects.length > 2 && (
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            +{area.projects.length - 2} more
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </CardBody>
              </Card>
            );
          })}
        </div>

        {/* Statistics Section */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-6xl mx-auto">
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6 text-center">
            <div className="text-2xl font-bold text-primary-500 dark:text-primary-400 mb-2">
              {researchFocus.length}
            </div>
            <div className="text-sm text-gray-600 dark:text-slate-400">
              Research Areas
            </div>
          </div>
          
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6 text-center">
            <div className="text-2xl font-bold text-green-500 mb-2">
              {researchFocus.filter(a => 
                a.title.toLowerCase().includes('xai') || 
                a.description.toLowerCase().includes('xai')
              ).length}
            </div>
            <div className="text-sm text-gray-600 dark:text-slate-400">
              XAI Focus Areas
            </div>
          </div>
          
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6 text-center">
            <div className="text-2xl font-bold text-purple-500 mb-2">
              {researchFocus.filter(a => 
                a.title.toLowerCase().includes('medical') || 
                a.description.toLowerCase().includes('medical') ||
                a.title.toLowerCase().includes('health') ||
                a.description.toLowerCase().includes('health')
              ).length}
            </div>
            <div className="text-sm text-gray-600 dark:text-slate-400">
              Medical AI Areas
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-6 text-center">
            <div className="text-2xl font-bold text-orange-500 mb-2">
              {researchFocus.reduce((total, area) => total + (area.projects?.length || 0), 0)}
            </div>
            <div className="text-sm text-gray-600 dark:text-slate-400">
              Active Projects
            </div>
          </div>
        </div>

        {/* Empty State */}
        {researchFocus.length === 0 && (
          <div className="text-center py-12">
            <Brain size={48} className="mx-auto text-gray-400 dark:text-slate-500 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-slate-200 mb-2">
              Research areas coming soon
            </h3>
            <p className="text-gray-600 dark:text-slate-400">
              Check back later for research updates
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Research;


