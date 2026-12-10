import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-[#E4E1DB] dark:border-slate-800 bg-[#FCFBF8] dark:bg-slate-900 py-6 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#77746E] dark:text-slate-400">
        <div>
          Тренажёр медицинской латинской терминологии • 197 проверенных заданий
        </div>
        <div className="flex items-center gap-4">
          <span>Светлая и тёмная темы</span>
          <span>•</span>
          <span>Автономный режим (localStorage)</span>
        </div>
      </div>
    </footer>
  );
};
