'use client';

import { useState } from 'react';
import { CookNote } from '@/types';

interface NoteInputProps {
  onAddNote: (content: string, category: CookNote['category'], stepId?: string) => void;
  stepId?: string;
  compact?: boolean;
}

export default function NoteInput({ onAddNote, stepId, compact = false }: NoteInputProps) {
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<CookNote['category']>('observation');
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSubmit = () => {
    if (!content.trim()) return;
    onAddNote(content.trim(), category, stepId);
    setContent('');
    setIsExpanded(false);
  };

  const categoryColors: Record<CookNote['category'], string> = {
    observation: 'bg-blue-100 text-blue-800 border-blue-300',
    issue: 'bg-red-100 text-red-800 border-red-300',
    success: 'bg-green-100 text-green-800 border-green-300',
    adjustment: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    general: 'bg-gray-100 text-gray-800 border-gray-300',
  };

  if (compact && !isExpanded) {
    return (
      <button
        onClick={() => setIsExpanded(true)}
        className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1"
      >
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Add note
      </button>
    );
  }

  return (
    <div className={`${compact ? 'bg-gray-50 p-2 rounded-md mt-2' : 'bg-white border border-gray-200 rounded-lg p-4 shadow-sm'}`}>
      <div className="flex gap-2 mb-2 flex-wrap">
        {(Object.keys(categoryColors) as CookNote['category'][]).map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-2 py-1 text-xs rounded-full border capitalize transition-all ${
              category === cat
                ? categoryColors[cat] + ' ring-2 ring-offset-1'
                : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <textarea
        value={content}
        onChange={e => setContent(e.target.value)}
        placeholder={`Add ${category} note...`}
        className="w-full border border-gray-200 rounded-md p-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
        rows={compact ? 2 : 3}
      />

      <div className="flex justify-end gap-2 mt-2">
        {compact && (
          <button
            onClick={() => setIsExpanded(false)}
            className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
          >
            Cancel
          </button>
        )}
        <button
          onClick={handleSubmit}
          disabled={!content.trim()}
          className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Add Note
        </button>
      </div>
    </div>
  );
}
