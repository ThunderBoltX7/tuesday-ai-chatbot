
import React from 'react';
import { APP_NAME } from '../constants';
import { LogoIcon, CogIcon, SunIcon, MoonIcon } from './Icons';

interface HeaderProps {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  onSettingsClick: () => void;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (isOpen: boolean) => void;
}

export const Header: React.FC<HeaderProps> = ({ isDarkMode, toggleDarkMode, onSettingsClick, isSidebarOpen, setIsSidebarOpen }) => {
  return (
    <header className="flex items-center justify-between p-4 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700 fixed top-0 left-0 right-0 z-20">
      <div className="flex items-center gap-4">
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="md:hidden p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
           <svg className="w-6 h-6 text-gray-800 dark:text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7"></path></svg>
        </button>
        <LogoIcon className="h-8 w-8" />
        <h1 className="text-xl font-bold text-gray-800 dark:text-white">{APP_NAME}</h1>
        <p className="hidden sm:block text-sm text-gray-500 dark:text-gray-400">Your Smart AI Assistant</p>
      </div>
      <div className="flex items-center gap-2">
        <button onClick={toggleDarkMode} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
          {isDarkMode ? <SunIcon className="w-6 h-6 text-yellow-400" /> : <MoonIcon className="w-6 h-6 text-gray-700" />}
        </button>
        <button onClick={onSettingsClick} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
          <CogIcon className="w-6 h-6 text-gray-700 dark:text-gray-300" />
        </button>
      </div>
    </header>
  );
};
