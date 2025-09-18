
export enum MessageRole {
  USER = 'user',
  AI = 'model',
  SYSTEM = 'system',
}

export interface Message {
  role: MessageRole;
  text: string;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
}

export interface Settings {
  systemPrompt: string;
  temperature: number;
  speakReplies: boolean;
}

export interface GeminiService {
  startChat: (history: Message[], systemInstruction: string, temperature: number) => {
    sendMessageStream: (message: string) => Promise<AsyncGenerator<string, void, unknown>>;
  };
}
