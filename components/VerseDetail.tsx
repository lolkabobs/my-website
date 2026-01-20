
import React, { useState } from 'react';
import { VerseAnalysis, Language } from '../types';
import { Loader } from './Loader';
import { I18N } from '../constants';

interface VerseDetailProps {
  analysis: VerseAnalysis | null;
  isLoading: boolean;
  onClose: () => void;
  lang: Language;
}

export const VerseDetail: React.FC<VerseDetailProps> = ({ analysis, isLoading, onClose, lang }) => {
  const [activeTab, setActiveTab] = useState<'microscope' | 'commentary'>('microscope');
  const t = I18N[lang];

  if (!isLoading && !analysis) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center sm:p-4 bg-stone-900/40 backdrop-blur-sm pb-safe" onClick={onClose}>
      <div 
        className="bg-[#FDFBF7] dark:bg-zinc-900 w-full max-w-2xl sm:rounded-2xl rounded-t-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] sm:max-h-[80vh] animate-fade-in-up"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-stone-200 dark:border-zinc-800 bg-[#F9F7F1] dark:bg-zinc-900">
          <h3 className="text-xl font-bold text-stone-900 dark:text-zinc-100 font-display">
            {isLoading ? t.analysisLoading : `${t.book} ${analysis?.verseNumber}`}
          </h3>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-stone-200 dark:hover:bg-zinc-700 text-stone-500">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {isLoading ? (
          <div className="py-20 flex justify-center items-center flex-col">
            <Loader text={t.analysisLoading} />
          </div>
        ) : analysis ? (
          <>
            <div className="flex border-b border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-800">
               <button onClick={() => setActiveTab('microscope')} className={`flex-1 py-4 text-sm font-bold uppercase tracking-wider transition-all ${activeTab === 'microscope' ? 'text-stone-900 dark:text-white border-b-2 border-stone-900 dark:border-white' : 'text-stone-400 dark:text-zinc-500'}`}>{t.microscope}</button>
               <button onClick={() => setActiveTab('commentary')} className={`flex-1 py-4 text-sm font-bold uppercase tracking-wider transition-all ${activeTab === 'commentary' ? 'text-stone-900 dark:text-white border-b-2 border-stone-900 dark:border-white' : 'text-stone-400 dark:text-zinc-500'}`}>{t.perspectives}</button>
            </div>

            <div className="overflow-y-auto p-6 md:p-8 space-y-8 custom-scrollbar">
                {activeTab === 'microscope' && (
                  <div className="space-y-8 animate-fade-in">
                      {/* Original Text Card */}
                      <div className="text-center p-8 bg-white dark:bg-zinc-800 border border-stone-100 dark:border-zinc-700 rounded-xl shadow-sm">
                         <div className="text-4xl font-serif text-stone-800 dark:text-zinc-100 mb-2">{analysis.originalLanguage}</div>
                         <div className="text-sm text-stone-500 font-mono tracking-wide">{analysis.phonetic}</div>
                      </div>

                      <div className="grid gap-6 md:grid-cols-2">
                          <div className="bg-stone-50 dark:bg-zinc-800 p-5 rounded-xl border border-stone-100 dark:border-zinc-700">
                             <h4 className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-stone-800 dark:bg-zinc-400"></span>
                                {t.interpretation}
                             </h4>
                             <p className="text-stone-800 dark:text-zinc-200 leading-relaxed">{analysis.originalWordMeanings}</p>
                          </div>
                          <div className="bg-stone-50 dark:bg-zinc-800 p-5 rounded-xl border border-stone-100 dark:border-zinc-700">
                             <h4 className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-stone-800 dark:bg-zinc-400"></span>
                                Philology
                             </h4>
                             <p className="text-stone-800 dark:text-zinc-200 leading-relaxed">{analysis.philologyDetails}</p>
                          </div>
                      </div>
                  </div>
                )}

                {activeTab === 'commentary' && analysis.commentaries && (
                   <div className="space-y-6 animate-fade-in">
                       <CommentaryCard era={t.eras.patristic} text={analysis.commentaries.patristic} color="border-amber-300" icon="🏛️" />
                       <CommentaryCard era={t.eras.medieval} text={analysis.commentaries.medieval} color="border-red-300" icon="🏰" />
                       <CommentaryCard era={t.eras.nineteenth} text={analysis.commentaries.nineteenth} color="border-emerald-300" icon="📜" />
                       <CommentaryCard era={t.eras.modern} text={analysis.commentaries.modern} color="border-blue-300" icon="🔭" />
                   </div>
                )}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
};

const CommentaryCard: React.FC<{ era: string; text: string; color: string; icon: string }> = ({ era, text, color, icon }) => (
    <div className={`relative pl-6 border-l-4 ${color} bg-white dark:bg-zinc-800 p-4 rounded-r-xl shadow-sm`}>
        <div className="flex items-center gap-2 mb-2">
            <span className="text-lg">{icon}</span>
            <h4 className="font-bold text-stone-900 dark:text-zinc-100 text-sm uppercase tracking-wide">{era}</h4>
        </div>
        <p className="text-stone-600 dark:text-zinc-300 font-serif leading-relaxed text-[15px]">{text}</p>
    </div>
);
