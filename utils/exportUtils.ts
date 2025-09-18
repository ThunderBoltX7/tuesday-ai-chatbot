
import { type Conversation } from '../types';

export const exportChatAsTxt = (conversation: Conversation) => {
  if (!conversation) return;

  let content = `Chat with Tuesday\n`;
  content += `Title: ${conversation.title}\n`;
  content += `Date: ${new Date(conversation.createdAt).toLocaleString()}\n\n`;
  content += `------------------------------------\n\n`;

  conversation.messages.forEach(message => {
    const prefix = message.role === 'user' ? 'You' : 'Tuesday';
    content += `${prefix}:\n${message.text}\n\n`;
  });

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${conversation.title.replace(/\s/g, '_')}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
