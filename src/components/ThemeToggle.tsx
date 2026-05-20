import { Sun, Moon } from 'lucide-react';
import { motion } from 'motion/react';

interface ThemeToggleProps {
  theme: 'light' | 'dark';
  onChange: (theme: 'light' | 'dark') => void;
}

export default function ThemeToggle({ theme, onChange }: ThemeToggleProps) {
  const isDark = theme === 'dark';

  return (
    <div
      id="theme-toggle-hover-group"
      className="p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900/80 border border-zinc-200/60 dark:border-zinc-800/80 flex items-center gap-0.5 select-none font-sans relative"
    >
      {/* Light Option Button */}
      <button
        type="button"
        onMouseEnter={() => {
          if (theme !== 'light') onChange('light');
        }}
        onClick={() => onChange('light')}
        className={`relative px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer z-10 ${
          !isDark
            ? 'text-amber-600 dark:text-amber-400'
            : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-350'
        }`}
        title="Hover or click to switch to Light Mode"
      >
        <Sun className={`w-3.5 h-3.5 transition-transform duration-300 ${!isDark ? 'text-amber-500 rotate-12 scale-110' : ''}`} />
        <span className="relative">Light</span>
        {!isDark && (
          <motion.div
            layoutId="activeThemeBackdrop"
            className="absolute inset-0 bg-white dark:bg-zinc-800 border border-zinc-200/55 dark:border-zinc-700/50 rounded-lg shadow-sm -z-10"
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
          />
        )}
      </button>

      {/* Dark Option Button */}
      <button
        type="button"
        onMouseEnter={() => {
          if (theme !== 'dark') onChange('dark');
        }}
        onClick={() => onChange('dark')}
        className={`relative px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer z-10 ${
          isDark
            ? 'text-indigo-500 dark:text-indigo-400'
            : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-350'
        }`}
        title="Hover or click to switch to Dark Mode"
      >
        <Moon className={`w-3.5 h-3.5 transition-transform duration-300 ${isDark ? 'text-indigo-400 -rotate-12 scale-110' : ''}`} />
        <span className="relative">Dark</span>
        {isDark && (
          <motion.div
            layoutId="activeThemeBackdrop"
            className="absolute inset-0 bg-white dark:bg-zinc-800 border border-zinc-200/55 dark:border-zinc-700/50 rounded-lg shadow-sm -z-10"
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
          />
        )}
      </button>
    </div>
  );
}
