
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ChatMessage, MessageType, Sender } from './types';
import { getGeminiResponse } from './services/geminiService';
import MessageBubble from './components/MessageBubble';

// Simple ID generator to avoid external dependencies
const generateId = () => Math.random().toString(36).substring(2, 15);

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initial Bot Greeting
  useEffect(() => {
    const startMessage: ChatMessage = {
      id: 'start',
      type: MessageType.TEXT,
      content: 'Hi আমি GM AI BOT আমাকে তৈরি করেছে @JAHIDVAI12।\n\nআমি আপনাকে সব ধরণের তথ্য দিতে, ভাষা বুঝতে এবং ছবি বা ভয়েস মেসেজ বিশ্লেষণ করতে সাহায্য করতে পারি। আপনি কি জানতে চান?',
      sender: Sender.BOT,
      timestamp: new Date(),
    };
    setMessages([startMessage]);
  }, []);

  const scrollToBottom = useCallback(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, scrollToBottom]);

  const handleSendMessage = async (text?: string, type: MessageType = MessageType.TEXT, media?: string) => {
    const messageContent = text || inputText;
    if (!messageContent.trim() && !media) return;

    const userMsg: ChatMessage = {
      id: generateId(),
      type,
      content: messageContent,
      sender: Sender.USER,
      timestamp: new Date(),
      imageData: type === MessageType.IMAGE ? media : undefined,
      audioData: type === MessageType.VOICE ? media : undefined,
    };

    setMessages(prev => [...prev, userMsg]);
    if (type === MessageType.TEXT) setInputText('');
    setIsTyping(true);

    try {
      const prompt = messageContent || (type === MessageType.IMAGE ? "Analyze this image" : "Analyze this audio");
      const botResponse = await getGeminiResponse(prompt, type, media);

      const botMsg: ChatMessage = {
        id: generateId(),
        type: MessageType.TEXT,
        content: botResponse,
        sender: Sender.BOT,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      console.error("Error in handleSendMessage:", err);
    } finally {
      setIsTyping(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      handleSendMessage("এই ছবিতে কী আছে বলো", MessageType.IMAGE, base64);
    };
    reader.readAsDataURL(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      
      recorder.onstop = async () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onload = (e) => {
          const base64 = e.target?.result as string;
          handleSendMessage("ভয়েস মেসেজটি শোনো", MessageType.VOICE, base64);
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
    } catch (err) {
      console.error("Microphone access denied", err);
      alert("Microphone access is required.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop();
      setIsRecording(false);
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-4xl mx-auto border-x border-[#17212b] bg-[#0e1621] overflow-hidden">
      {/* Header */}
      <header className="bg-[#17212b] p-4 flex items-center justify-between shadow-lg z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-blue-400 to-indigo-600 h-10 w-10 rounded-full flex items-center justify-center font-bold text-white shadow-md">
            GM
          </div>
          <div>
            <h1 className="text-white font-semibold leading-tight">GM AI BOT</h1>
            <p className="text-blue-400 text-xs">bot • online</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-gray-400">
           <i className="fas fa-search cursor-pointer hover:text-white transition-colors"></i>
           <i className="fas fa-ellipsis-v cursor-pointer hover:text-white transition-colors"></i>
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 telegram-bg relative scroll-smooth">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        {isTyping && (
          <div className="flex justify-start mb-4">
            <div className="bg-[#182533] text-white rounded-2xl rounded-bl-none px-4 py-2 flex items-center gap-1 shadow-sm">
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </main>

      {/* Footer / Input Area */}
      <footer className="bg-[#17212b] p-3 flex items-end gap-2 border-t border-[#0e1621] shrink-0">
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="p-2 text-gray-400 hover:text-blue-400 transition-colors"
          title="Attach photo"
        >
          <i className="fas fa-paperclip text-xl"></i>
        </button>
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileUpload} 
          className="hidden" 
          accept="image/*"
        />
        
        <div className="flex-1 bg-[#242f3d] rounded-2xl px-4 py-2 flex items-center min-h-[44px]">
          <textarea
            rows={1}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            placeholder="Write a message..."
            className="bg-transparent border-none focus:ring-0 w-full text-white resize-none max-h-32 text-sm md:text-base outline-none py-1"
          />
        </div>

        <div className="flex items-center gap-2">
          {inputText.trim() ? (
            <button 
              onClick={() => handleSendMessage()}
              className="bg-blue-500 hover:bg-blue-600 h-10 w-10 rounded-full flex items-center justify-center transition-all active:scale-90"
            >
              <i className="fas fa-paper-plane text-white"></i>
            </button>
          ) : (
            <button 
              onMouseDown={startRecording}
              onMouseUp={stopRecording}
              onTouchStart={(e) => { e.preventDefault(); startRecording(); }}
              onTouchEnd={(e) => { e.preventDefault(); stopRecording(); }}
              className={`${isRecording ? 'bg-red-500 animate-pulse' : 'bg-blue-500'} hover:opacity-90 h-10 w-10 rounded-full flex items-center justify-center transition-all active:scale-125 select-none`}
            >
              <i className={`fas ${isRecording ? 'fa-microphone-slash' : 'fa-microphone'} text-white`}></i>
            </button>
          )}
        </div>
      </footer>

      {/* Info Label */}
      <div className="bg-[#17212b] text-center pb-2">
        <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">
          GM AI BOT by @JAHIDVAI12
        </span>
      </div>
    </div>
  );
};

export default App;
