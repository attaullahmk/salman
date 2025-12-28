
// components/admin/PublicationForm.tsx
import { useState } from 'react';
import { Save, Loader } from 'lucide-react';
import { Publication, PublicationFormData } from '../../types/publication';

interface PublicationFormProps {
  publication?: Publication | null;
  onClose: () => void;
  onSubmit: (data: PublicationFormData) => void;
  isSubmitting?: boolean;
}

const PublicationForm = ({ publication, onClose, onSubmit, isSubmitting = false }: PublicationFormProps) => {
  const [formData, setFormData] = useState<PublicationFormData>({
    year: publication?.year || new Date().getFullYear().toString(),
    title: publication?.title || '',
    journal: publication?.journal || '',
    type: publication?.type || 'Journal Article',
    link: publication?.link || '',
    badge: publication?.badge || 'q1',
    doi: publication?.doi || '',
    citations: publication?.citations || 0,
    abstract: publication?.abstract || '',
    authors: publication?.authors || [],
    keywords: publication?.keywords || [],
    volume: publication?.volume || '',
    issue: publication?.issue || '',
    pages: publication?.pages || '',
    status: publication?.status || 'published',
  });

  const [authorInput, setAuthorInput] = useState(publication?.authors?.join(', ') || '');
  const [keywordInput, setKeywordInput] = useState(publication?.keywords?.join(', ') || '');

  const publicationTypes = [
    'Journal Article',
    'Conference Paper',
    'Book Chapter',
    'Book',
    'Preprint',
    'Technical Report'
  ];

  const publicationBadges = [
    { value: 'q1', label: 'Q1 Journal' },
    { value: 'nature', label: 'Nature' },
    { value: 'conference', label: 'Conference Paper' },
    { value: 'book', label: 'Book Chapter' },
    { value: 'preprint', label: 'Preprint' },
    { value: 'report', label: 'Technical Report' }
  ];

  const publicationStatuses = [
    'published',
    'under-review',
    'accepted',
    'in-press',
    'preprint'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Process authors and keywords from comma-separated strings
    const processedData = {
      ...formData,
      authors: authorInput.split(',').map(a => a.trim()).filter(a => a),
      keywords: keywordInput.split(',').map(k => k.trim()).filter(k => k)
    };
    
    onSubmit(processedData);
  };

  const handleChange = (field: keyof PublicationFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Year *
          </label>
          <input
            type="text"
            value={formData.year}
            onChange={(e) => handleChange('year', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
            required
            disabled={isSubmitting}
            maxLength={4}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Type *
          </label>
          <select
            value={formData.type}
            onChange={(e) => handleChange('type', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
            required
            disabled={isSubmitting}
          >
            {publicationTypes.map(type => (
              <option key={type} value={type} className="dark:bg-slate-800">{type}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Title *
        </label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => handleChange('title', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
          required
          disabled={isSubmitting}
          placeholder="Enter publication title"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Journal/Conference Name *
        </label>
        <input
          type="text"
          value={formData.journal}
          onChange={(e) => handleChange('journal', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
          required
          disabled={isSubmitting}
          placeholder="e.g., Nature, IEEE Transactions, etc."
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Publication Badge
          </label>
          <select
            value={formData.badge}
            onChange={(e) => handleChange('badge', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
            disabled={isSubmitting}
          >
            {publicationBadges.map(badge => (
              <option key={badge.value} value={badge.value} className="dark:bg-slate-800">
                {badge.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Status
          </label>
          <select
            value={formData.status}
            onChange={(e) => handleChange('status', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
            disabled={isSubmitting}
          >
            {publicationStatuses.map(status => (
              <option key={status} value={status} className="dark:bg-slate-800">
                {status.charAt(0).toUpperCase() + status.slice(1).replace('-', ' ')}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Publication Link *
          </label>
          <input
            type="url"
            value={formData.link}
            onChange={(e) => handleChange('link', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
            required
            disabled={isSubmitting}
            placeholder="https://..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            DOI (Digital Object Identifier)
          </label>
          <input
            type="text"
            value={formData.doi || ''}
            onChange={(e) => handleChange('doi', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
            disabled={isSubmitting}
            placeholder="e.g., 10.1007/s11334-025-00623-3"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Number of Citations
          </label>
          <input
            type="number"
            value={formData.citations || 0}
            onChange={(e) => handleChange('citations', parseInt(e.target.value) || 0)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
            min="0"
            disabled={isSubmitting}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Volume
          </label>
          <input
            type="text"
            value={formData.volume || ''}
            onChange={(e) => handleChange('volume', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
            disabled={isSubmitting}
            placeholder="e.g., 10"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Issue
          </label>
          <input
            type="text"
            value={formData.issue || ''}
            onChange={(e) => handleChange('issue', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
            disabled={isSubmitting}
            placeholder="e.g., 2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Pages
          </label>
          <input
            type="text"
            value={formData.pages || ''}
            onChange={(e) => handleChange('pages', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
            disabled={isSubmitting}
            placeholder="e.g., 123-145"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Authors *
        </label>
        <input
          type="text"
          value={authorInput}
          onChange={(e) => setAuthorInput(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
          required
          disabled={isSubmitting}
          placeholder="John Doe, Jane Smith, Robert Johnson"
        />
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          Separate authors with commas
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Keywords *
        </label>
        <input
          type="text"
          value={keywordInput}
          onChange={(e) => setKeywordInput(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
          required
          disabled={isSubmitting}
          placeholder="Machine Learning, AI, Deep Learning, Natural Language Processing"
        />
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
          Separate keywords with commas
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Abstract
        </label>
        <textarea
          value={formData.abstract || ''}
          onChange={(e) => handleChange('abstract', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
          rows={4}
          disabled={isSubmitting}
          placeholder="Enter publication abstract..."
        />
      </div>

      <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-slate-700">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg transition-colors flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader size={16} className="animate-spin mr-2" />
              {publication ? 'Updating...' : 'Saving...'}
            </>
          ) : (
            <>
              <Save size={16} className="mr-2" />
              {publication ? 'Update Publication' : 'Add Publication'}
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default PublicationForm;