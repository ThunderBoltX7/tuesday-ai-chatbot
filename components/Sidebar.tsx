import React from 'react';
import { type Conversation } from '../types';
import { PlusIcon, TrashIcon, CogIcon, SunIcon, MoonIcon, LogoIcon } from './Icons';
import { APP_NAME } from '../constants';

interface SidebarProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  onNewChat: () => void;
  onSelectChat: (id: string) => void;
  onDeleteChat: (id: string) => void;
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  onSettingsClick: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  conversations,
  activeConversationId,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  isOpen,
  onClose,
  isDarkMode,
  toggleDarkMode,
  onSettingsClick
}) => {
  const sortedConversations = [...conversations].sort((a, b) => b.createdAt - a.createdAt);

  return (
    <>
      <div className={`fixed inset-0 bg-t-bg-dark/60 z-30 md:hidden transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={onClose}></div>
      <aside className={`fixed top-0 left-0 h-full bg-t-bg-light dark:bg-t-bg-dark border-r border-t-border-light dark:border-t-border-dark w-64 p-2 flex flex-col transform transition-transform z-40 ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 md:w-72`}>
        
        <div className="p-2 mb-2">
            <button
              onClick={onNewChat}
              className="w-full flex items-center justify-between gap-2 px-3 py-2 border border-t-border-light dark:border-t-border-dark rounded-md hover:bg-t-accent-light dark:hover:bg-t-accent-dark transition-colors"
            >
              <div className="flex items-center gap-2">
                <LogoIcon className="w-6 h-6"/>
                <span className="text-sm font-semibold">New Chat</span>
              </div>
              <PlusIcon className="w-5 h-5" />
            </button>
        </div>

        <div className="flex-grow overflow-y-auto pr-2 -mr-2">
          <ul className="space-y-1">
            {sortedConversations.map((convo) => (
              <li key={convo.id}>
                <div
                  onClick={() => onSelectChat(convo.id)}
                  className={`group w-full flex items-center justify-between p-2 rounded-md cursor-pointer transition-colors ${
                    activeConversationId === convo.id
                      ? 'bg-t-accent-light dark:bg-t-accent-dark'
                      : 'hover:bg-t-accent-light dark:hover:bg-t-accent-dark'
                  }`}
                >
                  <span className="truncate text-sm text-t-text-light dark:text-t-text-dark">{convo.title}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteChat(convo.id);
                    }}
                    className="p-1 rounded-md text-t-text-light/50 dark:text-t-text-dark/50 hover:text-red-500 dark:hover:text-red-500 hover:bg-t-accent-light dark:hover:bg-t-accent-dark opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="pt-2 border-t border-t-border-light dark:border-t-border-dark flex items-center justify-end text-t-text-light dark:text-t-text-dark">
          <div className="flex items-center gap-1">
            <button onClick={toggleDarkMode} title="Toggle theme" className="p-2 rounded-md hover:bg-t-accent-light dark:hover:bg-t-accent-dark transition-colors">
              {isDarkMode ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
            </button>
            <button onClick={onSettingsClick} title="Settings" className="p-2 rounded-md hover:bg-t-accent-light dark:hover:bg-t-accent-dark transition-colors">
              <CogIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};