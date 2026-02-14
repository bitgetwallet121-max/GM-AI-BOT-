
export enum MessageType {
  TEXT = 'text',
  IMAGE = 'image',
  VOICE = 'voice',
}

export enum Sender {
  BOT = 'bot',
  USER = 'user',
}

export interface ChatMessage {
  id: string;
  type: MessageType;
  content: string;
  sender: Sender;
  timestamp: Date;
  imageData?: string;
  audioData?: string;
}

export interface BotInfo {
  name: string;
  creator: string;
  token: string;
}
