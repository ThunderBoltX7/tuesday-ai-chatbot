import React, { useState, memo } from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter/';
import { oneDark, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import remarkGfm from 'remark-gfm';
import { Message, MessageRole } from '../types';
import { LogoIcon, UserIcon, CopyIcon } from './Icons';

interface MessageBubbleProps {
  message: Message;
  isDarkMode: boolean;
}

const CodeBlock = memo(({ node, inline, className, children, ...props }: any) => {
  const [copied, setCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || '');
  const codeText = String(children).replace(/\n$/, '');

  const handleCopy = () => {
    navigator.clipboard.writeText(codeText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const codeStyle = props.isDarkMode ? oneDark : oneLight;

  return !inline && match ? (
    <div className="relative my-2 bg-t-accent-dark rounded-md">
      <div className="flex items-center justify-between px-4 py-1 bg-gray-700 text-xs text-gray-300 rounded-t-md">
        <span>{match[1]}</span>
        <button onClick={handleCopy} className="flex items-center gap-1">
          <CopyIcon className="w-4 h-4" />
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <SyntaxHighlighter
        style={codeStyle}
        language={match[1]}
        PreTag="div"
        customStyle={{ margin: 0, padding: '1rem', background: 'transparent' }}
        {...props}
      >
        {codeText}
      </SyntaxHighlighter>
    </div>
  ) : (
    <code className="px-1 bg-t-accent-light dark:bg-t-accent-dark rounded-sm text-sm" {...props}>
      {children}
    </code>
  );
});

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isDarkMode }) => {
  const isUser = message.role === MessageRole.USER;

  return (
    <div className={`w-full flex animate-fade-in ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-xl md:max-w-3xl flex gap-3 p-1`}>
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${isUser ? 'bg-t-accent-light dark:bg-t-accent-dark' : 'bg-t-text-light dark:bg-t-text-dark text-t-bg-light dark:text-t-bg-dark'}`}>
          {isUser ? <UserIcon className="w-5 h-5" /> : <LogoIcon className="w-5 h-5" />}
        </div>
        <div className="prose prose-sm dark:prose-invert max-w-none prose-p:my-2 prose-headings:my-2 prose-pre:bg-transparent prose-pre:p-0 text-t-text-light dark:text-t-text-dark break-words">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              code: (props) => <CodeBlock {...props} isDarkMode={isDarkMode} />,
            }}
          >
            {message.text}
          </ReactMarkdown>
        </div>
      </div>
    </div>
  );
};

export const TypingIndicator: React.FC = () => (
    <div className="w-full flex justify-start animate-fade-in">
        <div className="max-w-xl md:max-w-2xl flex gap-3 p-1 items-center">
            <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-t-text-light dark:bg-t-text-dark text-t-bg-light dark:text-t-bg-dark">
                <LogoIcon className="w-5 h-5"/>
            </div>
            <div className="flex items-center gap-1.5 p-3 bg-t-accent-light dark:bg-t-accent-dark rounded-lg">
                <div className="animate-bounce [animation-delay:-0.3s] w-2 h-2 bg-gray-500 rounded-full"></div>
                <div className="animate-bounce [animation-delay:-0.15s] w-2 h-2 bg-gray-500 rounded-full"></div>
                <div className="animate-bounce w-2 h-2 bg-gray-500 rounded-full"></div>
            </div>
        </div>
    </div>
);