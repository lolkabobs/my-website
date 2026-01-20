
import React, { useState } from 'react';
import { AppSettings } from '../types';
import { I18N } from '../constants';

interface SettingsMenuProps {
  settings: AppSettings;
  onUpdate: (newSettings: AppSettings) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsMenu: React.FC<SettingsMenuProps> = ({ settings, onUpdate, isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'reading' | 'account'>('reading');
  const t = I18N[settings.language];

  if (!isOpen) return null;

  return (
    <div className="absolute top-16 right-4 z-50 w-80 bg-white rounded-xl shadow-2xl border border-stone-200 overflow-hidden animate-fade-in-up">
      <div className="flex border-b border-stone-100">
        <button onClick={() => setActiveTab('reading')} className={`flex-1 py-3 text-sm font-medium ${activeTab === 'reading' ? 'text-stone-900 bg-stone-50' : 'text-stone-500'}`}>{t.reading}</button>
        <button onClick={() => setActiveTab('account')} className={`flex-1 py-3 text-sm font-medium ${activeTab === 'account' ? 'text-stone-900 bg-stone-50' : 'text-stone-500'}`}>{t.account}</button>
      </div>

      <div className="p-6 space-y-6 bg-[#FDFBF7]">
        {activeTab === 'reading' ? (
          <>
            <div>
               <span className="text-xs uppercase tracking-widest text-stone-400 font-bold mb-3 block">{t.language}</span>
               <div className="flex gap-2">
                 {(['ru', 'en', 'es'] as const).map((lang) => (
                   <button key={lang} onClick={() => onUpdate({ ...settings, language: lang })} className={`flex-1 py-2 text-sm rounded border ${settings.language === lang ? 'bg-stone-800 text-white border-stone-800' : 'bg-white border-stone-200 text-stone-600'}`}>{lang.toUpperCase()}</button>
                 ))}
               </div>
            </div>

            <div>
              <span className="text-xs uppercase tracking-widest text-stone-400 font-bold mb-3 block">{t.fontSize}</span>
              <div className="flex bg-white rounded border border-stone-200 p-1">
                {(['small', 'medium', 'large'] as const).map((size) => (
                  <button key={size} onClick={() => onUpdate({ ...settings, fontSize: size })} className={`flex-1 py-1.5 text-xs font-serif rounded ${settings.fontSize === size ? 'bg-stone-100 text-stone-900 font-bold shadow-sm' : 'text-stone-500'}`}>{size === 'small' ? 'A' : size === 'medium' ? 'A+' : 'A++'}</button>
                ))}
              </div>
            </div>

            <div>
              <span className="text-xs uppercase tracking-widest text-stone-400 font-bold mb-3 block">{t.theme}</span>
              <div className="flex gap-3">
                <button onClick={() => onUpdate({ ...settings, theme: 'paper' })} className={`w-12 h-12 rounded-full border-2 bg-[#F9F7F1] ${settings.theme === 'paper' ? 'border-stone-800 ring-1 ring-stone-800' : 'border-stone-300'}`} title="Paper"></button>
                <button onClick={() => onUpdate({ ...settings, theme: 'dark' })} className={`w-12 h-12 rounded-full border-2 bg-[#1C1C1E] ${settings.theme === 'dark' ? 'border-stone-800 ring-1 ring-stone-800' : 'border-stone-300'}`} title="Dark"></button>
                <button onClick={() => onUpdate({ ...settings, theme: 'focus' })} className={`w-12 h-12 rounded-full border-2 bg-white ${settings.theme === 'focus' ? 'border-stone-800 ring-1 ring-stone-800' : 'border-stone-300'}`} title="Focus"></button>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-4">
             <div className="w-16 h-16 bg-stone-200 rounded-full mx-auto mb-4 flex items-center justify-center text-2xl">👤</div>
             <p className="font-serif font-bold text-stone-800">Scriptura Pro Member</p>
             <p className="text-xs text-stone-500 mt-1">ID: 994-221-SECURE</p>
          </div>
        )}
      </div>
    </div>
  );
};
