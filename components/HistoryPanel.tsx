
import React, { useState, useRef, useEffect } from 'react';
import { HistoricalContext, ChatMessage, Language } from '../types';
import { askHistorian, generateChapterImage } from '../services/geminiService';
import { Loader } from './Loader';
import { I18N } from '../constants';

interface HistoryPanelProps {
  context: HistoricalContext | null;
  isLoading: boolean;
  bookName: string;
  chapter: number;
  lang: Language;
}

const TabButton: React.FC<{ active: boolean; onClick: () => void; icon: string; label: string }> = ({ active, onClick, icon, label }) => (
  <button
    onClick={onClick}
    className={`flex-1 flex flex-col items-center justify-center py-3 transition-all ${active ? 'text-stone-900 bg-white dark:bg-zinc-800 dark:text-zinc-100 shadow-sm' : 'text-stone-400 dark:text-zinc-500 hover:text-stone-600 dark:hover:text-zinc-300'}`}
  >
    <span className="text-lg mb-0.5">{icon}</span>
    <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
  </button>
);

export const HistoryPanel: React.FC<HistoryPanelProps> = ({ context, isLoading, bookName, chapter, lang }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'map' | 'timeline' | 'museum' | 'chat'>('overview');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [generatedMapUrl, setGeneratedMapUrl] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const t = I18N[lang];

  useEffect(() => {
    setChatHistory([{ id: 'init', role: 'model', text: t.askPlaceholder }]);
  }, [lang, t.askPlaceholder]);

  // Generate Map on tab switch if location exists
  useEffect(() => {
    if (activeTab === 'map' && context?.location && !generatedMapUrl) {
       generateChapterImage(context.location.name, 1, "Ancient map style, cartography, parchment, detailed borders", false)
         .then(url => setGeneratedMapUrl(url || null));
    }
  }, [activeTab, context, generatedMapUrl]);

  const sendMessage = async () => {
      if (!input.trim() || isChatLoading) return;
      const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: input };
      setChatHistory(prev => [...prev, userMsg]);
      setInput('');
      setIsChatLoading(true);
      const resp = await askHistorian(chatHistory, userMsg.text, context?.summary || '', lang);
      setChatHistory(prev => [...prev, { id: Date.now().toString(), role: 'model', text: resp }]);
      setIsChatLoading(false);
  };

  if (isLoading) return <div className="h-full flex items-center justify-center bg-[#F9F7F1] dark:bg-zinc-900"><Loader text={t.loading} /></div>;

  return (
    <div className="h-full flex flex-col bg-[#F9F7F1] dark:bg-zinc-900 border-l border-stone-200 dark:border-zinc-800 shadow-xl">
      {/* Tabs */}
      <div className="flex bg-stone-100 dark:bg-zinc-900 border-b border-stone-200 dark:border-zinc-800 shrink-0">
        <TabButton active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} icon="📜" label={t.context} />
        <TabButton active={activeTab === 'map'} onClick={() => setActiveTab('map')} icon="🗺️" label={t.map} />
        <TabButton active={activeTab === 'timeline'} onClick={() => setActiveTab('timeline')} icon="⏳" label={t.timeline} />
        <TabButton active={activeTab === 'museum'} onClick={() => setActiveTab('museum')} icon="🏛️" label={t.museum} />
        <TabButton active={activeTab === 'chat'} onClick={() => setActiveTab('chat')} icon="💬" label={t.chat} />
      </div>

      <div className="flex-1 overflow-y-auto p-5 scroll-smooth custom-scrollbar pb-safe">
        {!context ? (
             <div className="h-full flex flex-col items-center justify-center text-stone-400 opacity-60">
                 <span className="text-4xl mb-2">📖</span>
                 <p className="text-sm font-serif italic">Select a chapter to begin research</p>
             </div>
        ) : (
        <>
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-6 animate-fade-in">
                <div className="text-center pb-4 border-b border-stone-200/60 dark:border-zinc-700">
                    <span className="inline-block px-3 py-1 rounded-full bg-stone-200 dark:bg-zinc-700 text-stone-600 dark:text-zinc-300 text-xs font-bold uppercase tracking-widest mb-2">{context.timeline}</span>
                    <h2 className="text-2xl font-serif text-stone-900 dark:text-zinc-100 leading-tight">{context.summary}</h2>
                </div>
                
                <div className="bg-white dark:bg-zinc-800 p-4 rounded-xl border border-stone-100 dark:border-zinc-700 shadow-sm">
                   <h3 className="text-xs font-bold text-stone-400 dark:text-zinc-500 uppercase tracking-widest mb-3">{t.figures}</h3>
                   <div className="flex flex-wrap gap-2">
                      {context.keyFigures?.map((fig, i) => (
                        <span key={i} className="px-2 py-1 bg-stone-50 dark:bg-zinc-700 border border-stone-200 dark:border-zinc-600 rounded text-xs text-stone-700 dark:text-zinc-200 font-medium">{fig}</span>
                      ))}
                   </div>
                </div>

                {context.archaeologicalNote && (
                    <div className="bg-stone-800 dark:bg-black text-stone-200 p-5 rounded-xl shadow-lg relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-10 text-6xl">🏺</div>
                        <h3 className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-2">{t.archaeology}</h3>
                        <p className="text-sm font-serif italic leading-relaxed">{context.archaeologicalNote}</p>
                    </div>
                )}
              </div>
            )}

            {/* MAP TAB */}
            {activeTab === 'map' && (
              <div className="space-y-4 animate-fade-in">
                 {context.location ? (
                    <>
                        <div className="relative aspect-square rounded-xl overflow-hidden shadow-md border-4 border-white dark:border-zinc-700 bg-stone-200">
                             {generatedMapUrl ? (
                                <img src={generatedMapUrl} loading="lazy" alt="Map" className="w-full h-full object-cover scale-110 hover:scale-100 transition-transform duration-1000" />
                             ) : <Loader className="absolute inset-0" />}
                             <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                                 <h3 className="text-white font-bold text-lg">{context.location.name}</h3>
                                 <p className="text-stone-300 text-xs">{context.location.regionType}</p>
                             </div>
                        </div>
                        <div className="bg-white dark:bg-zinc-800 p-4 rounded-xl border border-stone-100 dark:border-zinc-700">
                            <h4 className="font-bold text-stone-800 dark:text-zinc-200 text-sm mb-1">{t.location}</h4>
                            <p className="text-stone-600 dark:text-zinc-400 text-sm leading-relaxed">{context.location.description}</p>
                            <div className="mt-3 pt-3 border-t border-stone-100 dark:border-zinc-700 flex justify-between text-xs text-stone-500 font-mono">
                                <span>Lat: {context.location.coordinates?.lat.toFixed(2)}</span>
                                <span>Lng: {context.location.coordinates?.lng.toFixed(2)}</span>
                            </div>
                        </div>
                    </>
                 ) : (
                     <div className="text-center py-10 text-stone-400">No location data available for this chapter.</div>
                 )}
              </div>
            )}

            {/* TIMELINE TAB */}
            {activeTab === 'timeline' && (
                <div className="space-y-0 animate-fade-in relative pl-4 border-l-2 border-stone-200 dark:border-zinc-700 ml-2">
                    <h3 className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-6 -ml-6 pl-6 bg-[#F9F7F1] dark:bg-zinc-900">{t.worldEvents}</h3>
                    {context.worldEvents?.map((evt, i) => (
                        <div key={i} className="relative mb-8 group">
                            <span className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-stone-300 dark:bg-zinc-600 group-hover:bg-stone-800 dark:group-hover:bg-zinc-400 transition-colors ring-4 ring-[#F9F7F1] dark:ring-zinc-900"></span>
                            <span className="text-xs font-mono text-stone-400 block mb-1">{evt.year}</span>
                            <h4 className="text-sm font-bold text-stone-800 dark:text-zinc-200">{evt.event}</h4>
                            <span className="text-[10px] font-bold uppercase text-stone-500 bg-stone-200 dark:bg-zinc-800 dark:text-zinc-400 px-1.5 rounded mt-1 inline-block">{evt.region}</span>
                        </div>
                    ))}
                </div>
            )}

            {/* MUSEUM TAB */}
            {activeTab === 'museum' && (
               <div className="space-y-4 animate-fade-in">
                   {context.artifacts?.map((art, i) => (
                       <div key={i} className="bg-white dark:bg-zinc-800 rounded-xl overflow-hidden shadow-sm border border-stone-100 dark:border-zinc-700 hover:shadow-md transition-shadow">
                           <div className="h-32 bg-stone-200 dark:bg-zinc-700 relative overflow-hidden">
                               <img src={`https://picsum.photos/seed/${art.name}/400/200?grayscale`} loading="lazy" alt={art.name} className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity" />
                               <div className="absolute top-2 right-2 bg-black/60 text-white text-[10px] px-2 py-0.5 rounded backdrop-blur">{art.type}</div>
                           </div>
                           <div className="p-4">
                               <h4 className="font-bold text-stone-900 dark:text-zinc-100 text-sm mb-1">{art.name}</h4>
                               <p className="text-xs text-stone-500 dark:text-zinc-400 mb-3">{art.location}</p>
                               <p className="text-sm text-stone-700 dark:text-zinc-300 leading-relaxed font-serif">{art.description}</p>
                           </div>
                       </div>
                   ))}
               </div>
            )}

            {/* CHAT TAB */}
            {activeTab === 'chat' && (
                <div className="flex flex-col h-full">
                    <div className="flex-1 space-y-4 pb-4">
                        {chatHistory.map((msg) => (
                            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] p-3 rounded-xl text-sm ${msg.role === 'user' ? 'bg-stone-800 dark:bg-zinc-700 text-white' : 'bg-white dark:bg-zinc-800 border border-stone-200 dark:border-zinc-700 text-stone-800 dark:text-zinc-200'}`}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        <div ref={chatEndRef} />
                    </div>
                    <div className="sticky bottom-0 bg-[#F9F7F1] dark:bg-zinc-900 pt-2 pb-safe">
                        <div className="flex gap-2">
                            <input 
                                value={input} 
                                onChange={e => setInput(e.target.value)} 
                                onKeyDown={e => e.key === 'Enter' && sendMessage()}
                                className="flex-1 bg-white dark:bg-zinc-800 border border-stone-200 dark:border-zinc-700 rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-stone-500 outline-none text-stone-800 dark:text-zinc-100" 
                                placeholder={t.askPlaceholder} 
                            />
                            <button onClick={sendMessage} className="bg-stone-800 dark:bg-zinc-700 text-white p-2 rounded-lg hover:bg-black dark:hover:bg-zinc-600 transition-colors">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
        )}
      </div>
    </div>
  );
};
