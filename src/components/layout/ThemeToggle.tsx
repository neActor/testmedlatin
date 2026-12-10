import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      onClick={toggleTheme}
      type="button"
      className="relative inline-flex h-8 w-16 items-center rounded-full bg-slate-200 dark:bg-slate-700 p-1 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-medic-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 cursor-pointer"
      title={isDark ? 'Переключить на светлую тему' : 'Переключить на тёмную тему'}
      aria-label="Переключение темы"
    >
      {/* Background Icons */}
      <div className="absolute inset-0 flex items-center justify-between px-2 text-slate-400 dark:text-slate-400 pointer-events-none">
        <Sun className="h-3.5 w-3.5 text-amber-500 opacity-90" />
        <Moon className="h-3.5 w-3.5 text-indigo-400 opacity-90" />
      </div>

      {/* Slider Knob */}
      <span
        className={`inline-flex h-6 w-6 transform items-center justify-center rounded-full bg-white dark:bg-slate-900 shadow-md transition-transform duration-300 ease-in-out ${
          isDark ? 'translate-x-8' : 'translate-x-0'
        }`}
      >
        {isDark ? (
          <Moon className="h-3.5 w-3.5 text-indigo-400" />
        ) : (
          <Sun className="h-3.5 w-3.5 text-amber-500" />
        )}
      </span>
    </button>
  );
};
