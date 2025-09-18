import React, { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { ChatView } from './components/ChatView';
import { SettingsModal } from './components/SettingsModal';
import { type Conversation, type Settings } from './types';
import useLocalStorage from './hooks/useLocalStorage';
import { DEFAULT_SETTINGS } from './constants';

function App() {
  const [isDarkMode, setIsDarkMode] = useLocalStorage<boolean>('tuesday-dark-mode', false);
  const [conversations, setConversations] = useLocalStorage<Conversation[]>('tuesday-conversations', []);
  const [activeConversationId, setActiveConversationId] = useLocalStorage<string | null>('tuesday-active-convo', null);
  const [settings, setSettings] = useLocalStorage<Settings>('tuesday-settings', DEFAULT_SETTINGS);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Ensure there's always at least one conversation
  useEffect(() => {
    if (conversations.length === 0) {
      const newConversation: Conversation = {
        id: `convo-${Date.now()}`,
        title: 'New Chat',
        messages: [],
        createdAt: Date.now()
      };
      setConversations([newConversation]);
      setActiveConversationId(newConversation.id);
    } else if (!activeConversationId || !conversations.find(c => c.id === activeConversationId)) {
        // If active ID is invalid, set to the most recent chat
        const sorted = [...conversations].sort((a, b) => b.createdAt - a.createdAt);
        setActiveConversationId(sorted[0]?.id || null);
    }
  }, [conversations, activeConversationId, setConversations, setActiveConversationId]);


  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);
  
  const activeConversation = conversations.find(c => c.id === activeConversationId) || null;

  const createNewChat = () => {
    const newConversation: Conversation = {
      id: `convo-${Date.now()}`,
      title: 'New Chat',
      messages: [],
      createdAt: Date.now()
    };
    setConversations(prev => [...prev, newConversation]);
    setActiveConversationId(newConversation.id);
    if(window.innerWidth < 768) setIsSidebarOpen(false);
  };

  const selectChat = (id: string) => {
    setActiveConversationId(id);
    if(window.innerWidth < 768) setIsSidebarOpen(false);
  };
  
  const deleteChat = (id: string) => {
      if (!window.confirm("Are you sure you want to delete this chat?")) return;
      
      setConversations(prev => prev.filter(c => c.id !== id));
      
      // The useEffect will handle setting a new active chat or creating a new one.
      if (activeConversationId === id) {
          setActiveConversationId(null); 
      }
  };

  const updateConversation = useCallback((id: string, updates: Partial<Conversation>) => {
    setConversations(prev =>
      prev.map(convo => 
        convo.id === id ? { ...convo, ...updates } : convo
      )
    );
  }, [setConversations]);
  
  return (
    <div className={`flex h-screen bg-t-bg-light dark:bg-t-bg-dark text-t-text-light dark:text-t-text-dark font-sans transition-colors duration-300`}>
      <Sidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        onNewChat={createNewChat}
        onSelectChat={selectChat}
        onDeleteChat={deleteChat}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        isDarkMode={isDarkMode}
        toggleDarkMode={toggleDarkMode}
        onSettingsClick={() => setIsSettingsOpen(true)}
      />
      <main className="flex-1 flex flex-col items-center border-l border-t-border-light dark:border-t-border-dark">
        <ChatView
          conversation={activeConversation}
          updateConversation={updateConversation}
          settings={settings}
          isDarkMode={isDarkMode}
        />
      </main>

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSettingsChange={setSettings}
      />
    </div>
  );
}

export default App;