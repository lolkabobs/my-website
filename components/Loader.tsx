import React from 'react';

export const Loader: React.FC<{ text?: string, className?: string }> = ({ text = "Загрузка", className = "" }) => {
  return (
    <div className={`flex flex-col items-center justify-center p-8 space-y-4 ${className}`}>
      <div className="flex space-x-1">
        <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]"></div>
        <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]"></div>
        <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce"></div>
      </div>
      {text && <p className="text-secondary text-xs uppercase tracking-widest font-sans">{text}</p>}
    </div>
  );
};
