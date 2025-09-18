import React, { useState, useRef, useEffect, useCallback } from 'react';
import { type Conversation, type Message, MessageRole, type Settings } from '../types';
import geminiService from '../services/geminiService';
import { MessageBubble, TypingIndicator } from './MessageBubble';
import { SendIcon, MicIcon, AttachmentIcon, MicStopIcon } from './Icons';
import { useSpeech } from '../hooks/useSpeech';
import { readFileAsText } from '../utils/fileUtils';
import { APP_NAME } from '../constants';

interface ChatViewProps {
  conversation: Conversation | null;
  updateConversation: (id: string, updates: Partial<Conversation>) => void;
  settings: Settings;
  isDarkMode: boolean;
}

export const ChatView: React.FC<ChatViewProps> = ({ conversation, updateConversation, settings, isDarkMode }) => {
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { isListening, transcript, startListening, stopListening, speak, setTranscript } = useSpeech();

  useEffect(() => {
    if (transcript) {
      setInput(transcript);
    }
  }, [transcript]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation?.messages, isStreaming]);

  useEffect(() => {
    // Auto-resize textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${scrollHeight}px`;
    }
  }, [input]);

  const handleSendMessage = useCallback(async (messageText: string, fileContent: string | null = null) => {
    if (!conversation || !messageText.trim()) return;
    
    setError(null);

    let fullPrompt = messageText;
    if (fileContent) {
        fullPrompt = `Based on the following content, please answer my question.\n\n---\n\n${fileContent}\n\n---\n\nQuestion: ${messageText}`;
    }

    const isFirstMessage = conversation.messages.length === 0;

    const newUserMessage: Message = { role: MessageRole.USER, text: fullPrompt };
    const updatedMessages = [...conversation.messages, newUserMessage];
    updateConversation(conversation.id, { messages: updatedMessages });

    setInput('');
    setTranscript('');
    setIsStreaming(true);

    // Generate title for the first message
    if (isFirstMessage) {
        geminiService.generateTitle(fullPrompt).then(title => {
            updateConversation(conversation.id, { title });
        });
    }

    try {
        const chatSession = geminiService.startChat(conversation.messages, settings.systemPrompt, settings.temperature);
        const stream = await chatSession.sendMessageStream(fullPrompt);

        let aiResponse = '';
        const aiMessage: Message = { role: MessageRole.AI, text: '' };
        let currentMessages = [...updatedMessages, aiMessage];
        updateConversation(conversation.id, { messages: currentMessages });

        for await (const chunk of stream) {
            aiResponse += chunk;
            currentMessages[currentMessages.length - 1].text = aiResponse;
            updateConversation(conversation.id, { messages: [...currentMessages] });
        }

        if (settings.speakReplies) {
            speak(aiResponse);
        }
    } catch (e: any) {
        const errorMessage = e.message || "An unknown error occurred.";
        setError(errorMessage);
        const errorAiMessage: Message = { role: MessageRole.AI, text: `Error: ${errorMessage}` };
        updateConversation(conversation.id, { messages: [...updatedMessages, errorAiMessage] });
    } finally {
        setIsStreaming(false);
    }

  }, [conversation, settings, updateConversation, setTranscript, speak]);


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(input);
  };

  const handleMicClick = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };
  
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        try {
            const content = await readFileAsText(file);
            const prompt = input || `Summarize this file: ${file.name}`;
            await handleSendMessage(prompt, content);
        } catch (error) {
            console.error("Error reading file:", error);
            setError("Failed to read the uploaded file.");
        }
    }
    if(fileInputRef.current) fileInputRef.current.value = '';
  };

  const renderChatContent = () => {
    if (!conversation) return null;

    if (conversation.messages.length === 0 && !isStreaming) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
          <h1 className="text-4xl font-bold text-t-text-light dark:text-t-text-dark">Ask {APP_NAME}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">By Mayank Ojha</p>
        </div>
      );
    }

    return (
      <>
        {conversation.messages.map((msg, index) => (
          <MessageBubble key={index} message={msg} isDarkMode={isDarkMode} />
        ))}
        {isStreaming && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </>
    );
  };

  return (
    <div className="flex-1 flex flex-col h-full max-w-4xl mx-auto w-full">
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        {renderChatContent()}
      </div>

      <div className="p-4 w-full">
        <form onSubmit={handleSubmit} className="relative">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder="Ask anything..."
            rows={1}
            disabled={isStreaming}
            className="w-full pl-12 pr-24 py-3 resize-none border border-t-border-light dark:border-t-border-dark rounded-md bg-t-bg-light dark:bg-t-accent-dark focus:outline-none focus:ring-1 focus:ring-gray-500 transition-shadow text-t-text-light dark:text-t-text-dark max-h-48 overflow-y-auto"
          />
          <div className="absolute left-3 top-[14px] flex items-center">
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".txt,.md,.js,.py,.html,.css,.json" />
            <button type="button" title="Attach file" onClick={() => fileInputRef.current?.click()} className="p-2 text-gray-400 hover:text-t-text-light dark:hover:text-t-text-dark">
              <AttachmentIcon className="w-5 h-5" />
            </button>
          </div>
          <div className="absolute right-3 top-[14px] flex items-center gap-1">
            <button type="button" title={isListening ? 'Stop listening' : 'Use microphone'} onClick={handleMicClick} className={`p-2 rounded-md ${isListening ? 'text-red-500' : 'text-gray-400 hover:text-t-text-light dark:hover:text-t-text-dark'}`}>
              {isListening ? <MicStopIcon className="w-5 h-5" /> : <MicIcon className="w-5 h-5" />}
            </button>
            <button type="submit" title="Send message" disabled={isStreaming || !input.trim()} className="p-2 rounded-md bg-t-text-light dark:bg-t-text-dark text-t-bg-light dark:text-t-bg-dark hover:opacity-90 disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:cursor-not-allowed transition-colors">
              <SendIcon className="w-5 h-5" />
            </button>
          </div>
        </form>
        <footer className="text-center p-2 text-xs text-gray-400 dark:text-gray-600">
            Made with ❤️ by Mayank Ojha
        </footer>
      </div>
    </div>
  );
};
