
import React from 'react';
import { BIBLE_BOOKS, I18N } from '../constants';
import { BibleBook, Language } from '../types';

interface BookSelectorProps {
  selectedBook: BibleBook | null;
  selectedChapter: number;
  onSelectBook: (book: BibleBook) => void;
  onSelectChapter: (chapter: number) => void;
  lang: Language;
  onToggleSettings: () => void;
}

export const BookSelector: React.FC<BookSelectorProps> = React.memo(({
  selectedBook,
  selectedChapter,
  onSelectBook,
  onSelectChapter,
  lang,
  onToggleSettings
}) => {
  const t = I18N[lang];

  return (
    <nav className="sticky top-0 z-[45] w-full bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl border-b border-zinc-200/50 dark:border-zinc-800/50 pt-safe transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 md:h-16">
          
          {/* Logo / Title */}
          <div className="flex-shrink-0 flex items-center mr-2 md:mr-4">
             <span className="font-sans font-bold text-lg md:text-xl tracking-tight text-primary dark:text-white">
                Biblio<span className="text-zinc-400">History</span>
             </span>
          </div>

          {/* Controls */}
          <div className="flex flex-1 items-center justify-end space-x-2 md:space-x-4">
            
            {/* Book Select */}
            <div className="relative group max-w-[140px] md:max-w-[200px] w-full">
              <select
                className="block w-full pl-3 pr-8 md:pr-10 py-2.5 text-sm bg-surface-alt/80 dark:bg-zinc-800 border-none rounded-xl text-primary dark:text-zinc-100 font-medium transition-all hover:bg-zinc-100 dark:hover:bg-zinc-700 focus:ring-2 focus:ring-accent/20 appearance-none truncate"
                value={selectedBook?.id || ''}
                onChange={(e) => {
                  const book = BIBLE_BOOKS.find((b) => b.id === e.target.value);
                  if (book) onSelectBook(book);
                }}
              >
                <option value="" disabled>{t.book}</option>
                <optgroup label={t.oldTestament}>
                  {BIBLE_BOOKS.filter(b => b.testament === 'Old').map(book => (
                    <option key={book.id} value={book.id}>{book.names[lang]}</option>
                  ))}
                </optgroup>
                <optgroup label={t.newTestament}>
                  {BIBLE_BOOKS.filter(b => b.testament === 'New').map(book => (
                    <option key={book.id} value={book.id}>{book.names[lang]}</option>
                  ))}
                </optgroup>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                <svg className="h-4 w-4 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
                </svg>
              </div>
            </div>

            {/* Chapter List (Desktop) */}
            {selectedBook && (
              <div className="hidden sm:flex items-center space-x-1 overflow-x-auto no-scrollbar mask-image-linear-gradient max-w-[300px]">
                {Array.from({ length: selectedBook.chapters }, (_, i) => i + 1).map((chapter) => (
                  <button
                    key={chapter}
                    onClick={() => onSelectChapter(chapter)}
                    className={`
                      w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-all duration-200 flex-shrink-0
                      ${selectedChapter === chapter 
                        ? 'bg-primary text-white shadow-soft scale-110' 
                        : 'text-secondary hover:text-primary hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200'
                      }
                    `}
                  >
                    {chapter}
                  </button>
                ))}
              </div>
            )}
             
             {/* Chapter Dropdown (Mobile) */}
             {selectedBook && (
                 <div className="sm:hidden relative">
                    <select
                        className="appearance-none bg-surface-alt/80 dark:bg-zinc-800 py-2.5 pl-3 pr-8 rounded-xl text-sm font-medium focus:outline-none dark:text-zinc-100 active:bg-zinc-200 transition-colors"
                        value={selectedChapter}
                        onChange={(e) => onSelectChapter(Number(e.target.value))}
                    >
                         {Array.from({ length: selectedBook.chapters }, (_, i) => i + 1).map((chapter) => (
                             <option key={chapter} value={chapter}>{chapter}</option>
                         ))}
                    </select>
                     <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                        <svg className="h-3 w-3 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </div>
                 </div>
             )}

            <div className="w-px h-6 bg-zinc-200 dark:bg-zinc-700 mx-2"></div>

            {/* Settings Button */}
            <button 
                onClick={onToggleSettings}
                className="p-2 rounded-full text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-primary dark:hover:text-zinc-200 transition-colors active:scale-95 touch-manipulation"
                aria-label="Settings"
            >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
});
