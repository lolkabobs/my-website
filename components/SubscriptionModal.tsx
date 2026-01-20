import React from 'react';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubscribe: () => void;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({ isOpen, onClose, onSubscribe }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-scale-in flex flex-col max-h-[90vh]">
        
        {/* Header Image or Gradient */}
        <div className="h-32 bg-gradient-to-br from-accent to-purple-600 flex items-center justify-center relative shrink-0">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 bg-white/20 hover:bg-white/30 text-white rounded-full p-1 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <h2 className="text-3xl font-bold text-white font-display tracking-tight">BiblioHistory+</h2>
        </div>

        <div className="p-6 md:p-8 flex-1 overflow-y-auto">
          <div className="text-center mb-6">
            <h3 className="text-xl font-semibold text-primary dark:text-white mb-2">Пробный период завершен</h3>
            <p className="text-secondary dark:text-zinc-400 text-sm">
              Продолжайте погружение в историю Библии с полным доступом.
            </p>
          </div>

          <div className="space-y-4 mb-8">
            <FeatureRow 
              icon="🎧" 
              title="Фоновая аудио-библия" 
              desc="Слушайте главы с выключенным экраном." 
            />
            <FeatureRow 
              icon="🏛️" 
              title="Безлимитный Историк" 
              desc="Задавайте любые вопросы ИИ-археологу без ограничений." 
            />
            <FeatureRow 
              icon="🎨" 
              title="4K Иллюстрации" 
              desc="Генерация визуализаций в высоком качестве." 
            />
          </div>

          <button
            onClick={onSubscribe}
            className="w-full py-4 bg-primary dark:bg-white text-white dark:text-black rounded-xl font-bold text-lg shadow-lg hover:opacity-90 transition-opacity active:scale-[0.98]"
          >
            Оформить за 299₽ / мес
          </button>
          
          <p className="text-center text-xs text-zinc-400 mt-4">
            Отмена в любое время. Безопасная оплата.
          </p>
        </div>
      </div>
    </div>
  );
};

const FeatureRow: React.FC<{ icon: string, title: string, desc: string }> = ({ icon, title, desc }) => (
  <div className="flex items-start space-x-4 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50">
    <div className="text-2xl pt-1">{icon}</div>
    <div>
      <h4 className="font-semibold text-primary dark:text-zinc-200 text-sm">{title}</h4>
      <p className="text-xs text-secondary dark:text-zinc-500">{desc}</p>
    </div>
  </div>
);
