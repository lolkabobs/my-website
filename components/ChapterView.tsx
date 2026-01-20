
import React from 'react';
import { ChapterContent, AppSettings } from '../types';

interface ChapterViewProps {
  content: ChapterContent | null;
  settings: AppSettings;
  loading: boolean;
  offline: boolean;
  selectedVerseId: number | undefined;
  onVerseClick: (number: number, text: string) => void;
}

export const ChapterView: React.FC<ChapterViewProps> = React.memo(({ 
  content, 
  settings, 
  loading, 
  offline, 
  selectedVerseId, 
  onVerseClick 
}) => {

  const getFontSizeClass = () => {
    switch(settings.fontSize) {
        case 'small': return 'prose-base';
        case 'large': return 'prose-xl';
        default: return 'prose-lg';
    }
  };

  const isDark = settings.theme === 'dark';

  if (loading) {
    return (
        <div className="py-20 flex flex-col items-center">
            <div className="flex space-x-1 mb-4">
                <div className="w-2 h-2 bg-zinc-300 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-2 h-2 bg-zinc-300 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-2 h-2 bg-zinc-300 rounded-full animate-bounce"></div>
            </div>
            <p className="text-sm text-zinc-400 font-medium uppercase tracking-widest">Загрузка текста...</p>
        </div>
    );
  }

  if (offline && !content) {
    return (
       <div className="text-center py-20 text-secondary">
          <p className="mb-4 text-4xl">📡</p>
          <h3 className="text-lg font-bold">Вы офлайн</h3>
          <p className="text-sm">Подключитесь к интернету, чтобы загрузить эту главу.</p>
       </div>
    );
  }

  if (!content) return null;

  return (
    <div className={`
        animate-fade-in-up prose max-w-none leading-loose select-text transition-colors duration-300
        ${getFontSizeClass()} 
        ${isDark ? 'prose-invert' : ''} 
    `}>
         {content.verses?.map((verse) => (
              <span 
                  key={verse.number} 
                  onClick={() => onVerseClick(verse.number, verse.text)}
                  className={`
                      group relative inline hover:bg-accent/10 rounded cursor-pointer transition-colors decoration-clone py-1
                      ${selectedVerseId === verse.number ? 'bg-accent/20' : ''}
                  `}
              >
                  <sup className={`text-[0.6em] font-sans mr-1 select-none font-bold align-top opacity-50 ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
                      {verse.number}
                  </sup>
                  {verse.text}{' '}
              </span>
          ))}
    </div>
  );
}, (prev, next) => {
    return (
        prev.content === next.content &&
        prev.loading === next.loading &&
        prev.offline === next.offline &&
        prev.selectedVerseId === next.selectedVerseId &&
        prev.settings.fontSize === next.settings.fontSize &&
        prev.settings.fontFamily === next.settings.fontFamily &&
        prev.settings.theme === next.settings.theme
    );
});
