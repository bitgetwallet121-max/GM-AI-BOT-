
import React from 'react';
import { ChatMessage, Sender, MessageType } from '../types';

interface MessageBubbleProps {
  message: ChatMessage;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isBot = message.sender === Sender.BOT;

  return (
    <div className={`flex w-full mb-4 ${isBot ? 'justify-start' : 'justify-end'}`}>
      <div 
        className={`max-w-[80%] md:max-w-[70%] rounded-2xl px-4 py-2 shadow-md relative ${
          isBot 
            ? 'bg-[#182533] text-white rounded-bl-none' 
            : 'bg-[#2b5278] text-white rounded-br-none'
        }`}
      >
        {message.type === MessageType.IMAGE && message.imageData && (
          <div className="mb-2">
            <img 
              src={message.imageData} 
              alt="Uploaded" 
              className="rounded-lg max-h-64 w-full object-cover" 
            />
          </div>
        )}

        {message.type === MessageType.VOICE && message.audioData && (
          <div className="mb-2 flex items-center gap-2">
             <div className="bg-blue-500/20 p-2 rounded-full">
                <i className="fas fa-microphone text-blue-400"></i>
             </div>
             <audio controls src={message.audioData} className="h-8 w-40 md:w-56" />
          </div>
        )}

        <div className="whitespace-pre-wrap break-words text-sm md:text-base">
          {message.content}
        </div>

        <div className="text-[10px] text-gray-400 mt-1 text-right">
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          {!isBot && <span className="ml-1"><i className="fas fa-check-double text-blue-400"></i></span>}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
