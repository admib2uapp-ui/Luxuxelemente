import React, { useState, useEffect, useRef } from 'react';
import { Send, Paperclip, Bot, User, Mic } from 'lucide-react';
import { sendMessageToGemini } from '../services/geminiService';
import { useMessages } from '../services/useData';

interface ChatInterfaceProps {
    user: { id: string, name: string, role: string };
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ user }) => {
  const messages = useMessages();
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!inputText.trim()) return;

    const text = inputText;
    setInputText('');
    setIsLoading(true);

    try {
      await sendMessageToGemini(text, user.name, user.role);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
      {/* Chat Header */}
      <div className="p-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <span className="font-semibold text-slate-700">Cash AI Operational</span>
        </div>
        <div className="text-xs text-slate-500">
            Connected as <span className="font-bold">{user.name}</span> ({user.role})
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        {messages.length === 0 && (
             <div className="text-center text-slate-400 text-sm mt-10">Initializing secure channel...</div>
        )}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl p-4 shadow-sm ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white rounded-br-none'
                  : 'bg-white border border-slate-200 text-slate-800 rounded-bl-none'
              }`}
            >
              <div className="flex items-center gap-2 mb-1 opacity-70 text-xs">
                 {msg.role === 'model' ? <Bot size={12} /> : <User size={12} />}
                 <span>{msg.role === 'model' ? 'Cash AI' : 'User'}</span>
              </div>
              <div className="whitespace-pre-wrap text-sm leading-relaxed">{msg.text}</div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-none p-4 shadow-sm">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-75"></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-150"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-slate-100">
        <div className="relative flex items-end gap-2">
            <button className="p-3 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
                <Paperclip size={20} />
            </button>
            <div className="flex-1 bg-slate-100 rounded-2xl p-1">
                <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={`Command as ${user.role}...`}
                    className="w-full bg-transparent border-none focus:ring-0 resize-none max-h-32 min-h-[44px] py-3 px-4 text-slate-700 placeholder-slate-400 text-sm"
                    rows={1}
                />
            </div>
            <button className="p-3 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
                <Mic size={20} />
            </button>
            <button 
                onClick={handleSend}
                disabled={isLoading || !inputText.trim()}
                className={`p-3 rounded-full transition-colors ${
                    inputText.trim() 
                    ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md' 
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
            >
                <Send size={20} />
            </button>
        </div>
        <div className="text-center mt-2">
             <span className="text-[10px] text-slate-400">AI can make mistakes. Verify critical financial data.</span>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
