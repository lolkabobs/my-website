
import React, { useState, useEffect, useCallback } from 'react';
import { BookSelector } from './components/BookSelector';
import { Loader } from './components/Loader';
import { HistoryPanel } from './components/HistoryPanel';
import { SettingsMenu } from './components/SettingsMenu';
import { VerseDetail } from './components/VerseDetail';
import { InstallPrompt } from './components/InstallPrompt';
import { ChapterView } from './components/ChapterView';
import { useSwipe } from './hooks/useSwipe';
import { useAudioPlayer } from './hooks/useAudioPlayer';
import { getChapterText, getHistoricalContext, generateChapterImage, getVerseAnalysis } from './services/geminiService';
import { IntegrityService } from './services/integrityService';
import { BibleBook, ChapterContent, HistoricalContext, AppSettings, VerseAnalysis } from './types';
import { BIBLE_BOOKS, I18N } from './constants';

const App: React.FC = () => {
  const [isEnvironmentSecure, setIsEnvironmentSecure] = useState(true);
  const [appSettings, setAppSettings] = useState<AppSettings>({
    fontSize: 'medium',
    theme: 'paper', 
    fontFamily: 'serif',
    language: 'ru',
  });
  
  const t = I18N[appSettings.language];
  const [selectedBook, setSelectedBook] = useState<BibleBook>(BIBLE_BOOKS[0]);
  const [selectedChapter, setSelectedChapter] = useState<number>(1);
  const [chapterContent, setChapterContent] = useState<ChapterContent | null>(null);
  const [historyContext, setHistoryContext] = useState<HistoricalContext | null>(null);
  const [chapterImage, setChapterImage] = useState<string | null>(null);
  
  const [loadingText, setLoadingText] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingImage, setLoadingImage] = useState(false);

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  
  const { isPlaying, isLoading: audioLoading, play, stop } = useAudioPlayer();
  const [selectedVerse, setSelectedVerse] = useState<{number: number, text: string} | null>(null);
  const [verseAnalysis, setVerseAnalysis] = useState<VerseAnalysis | null>(null);
  const [loadingVerse, setLoadingVerse] = useState(false);

  useEffect(() => { if (!IntegrityService.checkEnvironment()) setIsEnvironmentSecure(false); }, []);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => { window.removeEventListener('online', handleOnline); window.removeEventListener('offline', handleOffline); };
  }, []);

  useEffect(() => {
    if (!isEnvironmentSecure) return;
    const fetchData = async () => {
      stop(); 
      setLoadingText(true); setLoadingHistory(true); setLoadingImage(true);
      setChapterContent(null); setHistoryContext(null); setChapterImage(null);
      const scrollContainer = document.getElementById('main-scroll');
      if (scrollContainer) scrollContainer.scrollTop = 0;

      try {
        const textData = await getChapterText(selectedBook.names[appSettings.language], selectedChapter, appSettings.language);
        setChapterContent(textData);
        setLoadingText(false);
        const fullText = textData.verses.map(v => v.text).join(' ');
        
        if (!isOffline) {
            Promise.all([
                getHistoricalContext(selectedBook.names[appSettings.language], selectedChapter, fullText, appSettings.language)
                    .then(data => { setHistoryContext(data); setLoadingHistory(false); })
                    .catch(() => setLoadingHistory(false)),
                generateChapterImage(selectedBook.names['en'], selectedChapter)
                    .then(url => { if (url) setChapterImage(url); setLoadingImage(false); })
                    .catch(() => setLoadingImage(false))
            ]);
        } else { setLoadingHistory(false); setLoadingImage(false); }
      } catch (error) { setLoadingText(false); setLoadingHistory(false); setLoadingImage(false); }
    };
    fetchData();
  }, [selectedBook, selectedChapter, isOffline, stop, isEnvironmentSecure, appSettings.language]);

  const handleVerseClick = useCallback(async (verseNumber: number, text: string) => {
    setSelectedVerse({ number: verseNumber, text });
    setVerseAnalysis(null);
    setLoadingVerse(true);
    try {
        if (!isOffline) {
            const analysis = await getVerseAnalysis(selectedBook.names[appSettings.language], selectedChapter, verseNumber, text, appSettings.language);
            setVerseAnalysis(analysis);
        }
    } catch (e) { console.error(e); } 
    finally { setLoadingVerse(false); }
  }, [selectedBook.names, selectedChapter, isOffline, appSettings.language]);

  const handlePlayAudio = () => {
    if (isPlaying) { stop(); return; }
    if (!chapterContent || isOffline) return;
    const bookName = selectedBook.names[appSettings.language];
    play(`${bookName}, ${selectedChapter}. ` + chapterContent.verses.map(v => v.text).join(' '), `${bookName} ${selectedChapter}`, "Scriptura Pro", appSettings.language);
  };

  const handleNextChapter = useCallback(() => { if (selectedChapter < selectedBook.chapters) setSelectedChapter(c => c + 1); }, [selectedChapter, selectedBook.chapters]);
  const handlePrevChapter = useCallback(() => { if (selectedChapter > 1) setSelectedChapter(c => c - 1); }, [selectedChapter]);
  const handleSelectBook = useCallback((book: BibleBook) => { setSelectedBook(book); setSelectedChapter(1); }, []);

  const swipeHandlers = useSwipe({ onSwipedLeft: handleNextChapter, onSwipedRight: handlePrevChapter });

  // Update body theme class for Tailwind Dark Mode
  const getThemeClasses = () => {
    switch(appSettings.theme) {
        case 'paper': return 'bg-[#FDFBF7] text-[#2D2A26]';
        case 'dark': return 'dark bg-zinc-950 text-zinc-100'; // Added 'dark' class
        case 'focus': return 'bg-white text-black';
        default: return 'bg-[#FDFBF7] text-[#2D2A26]';
    }
  };

  if (!isEnvironmentSecure) return <div className="h-[100dvh] bg-black text-white flex items-center justify-center">Security Alert</div>;

  return (
    <div className={`h-[100dvh] flex flex-col transition-colors duration-500 relative ${getThemeClasses()} ${appSettings.fontFamily === 'serif' ? 'font-serif' : 'font-sans'}`}>
      
      <BookSelector
        selectedBook={selectedBook}
        selectedChapter={selectedChapter}
        onSelectBook={handleSelectBook}
        onSelectChapter={setSelectedChapter}
        lang={appSettings.language}
        onToggleSettings={() => setIsSettingsOpen(!isSettingsOpen)}
      />

      <SettingsMenu isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} settings={appSettings} onUpdate={setAppSettings} />
      {isOffline && <div className="bg-stone-800 text-white text-center py-1 text-xs font-bold uppercase tracking-widest sticky top-0 z-[60]">{t.noInternet}</div>}

      <main className="flex-1 flex relative overflow-hidden">
        <div id="main-scroll" className="flex-1 overflow-y-auto no-scrollbar relative scroll-smooth pb-safe" {...swipeHandlers}>
          
          <div className="relative w-full h-[40vh] md:h-[50vh] bg-stone-200 dark:bg-zinc-800 overflow-hidden shrink-0 select-none">
             {loadingImage ? (
                <div className="absolute inset-0 flex items-center justify-center"><Loader text={t.loading} className="scale-75 opacity-50" /></div>
            ) : chapterImage && (
                <img src={chapterImage} loading="lazy" alt="Chapter Art" className="w-full h-full object-cover animate-fade-in scale-105" />
            )}
            <div className={`absolute inset-0 bg-gradient-to-t ${appSettings.theme === 'dark' ? 'from-zinc-950' : 'from-[#FDFBF7]'} via-transparent opacity-90`}></div>
            
            <div className="absolute bottom-0 left-0 w-full p-8 md:p-16 flex flex-col md:flex-row justify-between items-end gap-6">
                <div className="max-w-3xl">
                     <h1 className={`text-5xl md:text-7xl font-display font-bold tracking-tight mb-2 ${appSettings.theme === 'dark' ? 'text-white' : 'text-stone-900'}`}>{selectedBook.names[appSettings.language]}</h1>
                     <p className={`text-xl font-light italic opacity-70`}>{t.book} {selectedChapter}</p>
                </div>
                <button 
                    onClick={handlePlayAudio}
                    disabled={audioLoading || loadingText || isOffline}
                    className={`flex items-center gap-3 px-6 py-3 rounded-full shadow-xl transition-all hover:scale-105 active:scale-95 backdrop-blur-md ${isPlaying ? 'bg-red-500/90 text-white' : 'bg-stone-900/90 dark:bg-zinc-800 text-white'}`}
                >
                    {audioLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : isPlaying ? '◼' : '▶'}
                    <span className="text-xs font-bold uppercase tracking-widest">{isPlaying ? t.stop : t.listen}</span>
                </button>
            </div>
          </div>

          <div className="max-w-3xl mx-auto px-8 pb-32 pt-12 relative min-h-[50vh]">
            <ChapterView 
              content={chapterContent}
              settings={appSettings}
              loading={loadingText}
              offline={isOffline}
              selectedVerseId={selectedVerse?.number}
              onVerseClick={handleVerseClick}
            />
             <div className="flex justify-between items-center mt-20 pt-10 border-t border-stone-200/50 dark:border-zinc-800">
                    <button disabled={selectedChapter <= 1} onClick={handlePrevChapter} className="text-sm font-bold uppercase tracking-widest opacity-60 hover:opacity-100 p-4 transition-opacity">← {t.prev}</button>
                    <button disabled={selectedChapter >= selectedBook.chapters} onClick={handleNextChapter} className="text-sm font-bold uppercase tracking-widest opacity-60 hover:opacity-100 p-4 transition-opacity">{t.next} →</button>
            </div>
          </div>
        </div>

        <div className={`fixed inset-y-0 right-0 w-full sm:w-[420px] lg:static lg:w-[400px] xl:w-[450px] z-40 transform transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] shadow-2xl lg:shadow-none border-l border-stone-200/50 dark:border-zinc-800 ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>
             <button className="lg:hidden absolute top-safe right-4 z-50 p-3 bg-white/80 dark:bg-zinc-800/80 backdrop-blur rounded-full shadow-md mt-4 text-stone-800 dark:text-zinc-200" onClick={() => setIsSidebarOpen(false)}>✕</button>
            <HistoryPanel context={historyContext} isLoading={loadingHistory} bookName={selectedBook.names[appSettings.language]} chapter={selectedChapter} lang={appSettings.language} />
        </div>
      </main>

      <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="lg:hidden fixed bottom-8 right-8 w-14 h-14 bg-stone-900 dark:bg-zinc-700 text-white rounded-full shadow-2xl z-50 flex items-center justify-center text-2xl active:scale-90 transition-transform">📜</button>
      <VerseDetail analysis={verseAnalysis} isLoading={loadingVerse} onClose={() => setSelectedVerse(null)} lang={appSettings.language} />
      <InstallPrompt />
    </div>
  );
};

export default App;
