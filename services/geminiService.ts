import { type Message, type GeminiService } from '../types';

const geminiService: GeminiService & { generateTitle: (message: string) => Promise<string> } = {
  startChat: (history: Message[], systemInstruction: string, temperature: number) => {
    return {
      sendMessageStream: async function (message: string) {
        async function* streamWrapper() {
          try {
            const response = await fetch('/api/chat/stream', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                history,
                systemInstruction,
                temperature,
                message,
              }),
            });

            if (!response.ok || !response.body) {
              const errorText = await response.text();
              throw new Error(`API Error: ${response.statusText} - ${errorText}`);
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            
            while (true) {
              const { done, value } = await reader.read();
              if (done) {
                break;
              }
              yield decoder.decode(value);
            }
          } catch (error) {
            console.error("Error sending message:", error);
            throw new Error("Sorry, I encountered an error communicating with the server. Please try again.");
          }
        }
        return streamWrapper();
      }
    };
  },
  generateTitle: async (message: string): Promise<string> => {
    try {
      const response = await fetch('/api/title', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      });
      if (!response.ok) {
        throw new Error('Failed to generate title');
      }
      const data = await response.json();
      return data.title || "Chat";
    } catch (error) {
      console.error("Error generating title:", error);
      return "Chat"; // Fallback title
    }
  }
};

export default geminiService;
