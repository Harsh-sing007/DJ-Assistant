'use client';

import { useState, useRef, useEffect } from 'react';
import { PaperAirplaneIcon, MusicalNoteIcon, SparklesIcon, ChatBubbleBottomCenterTextIcon, XMarkIcon, ArrowsPointingOutIcon, ArrowsPointingInIcon } from '@heroicons/react/24/solid';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const suggestedQuestions = [
  "What makes a great DJ set?",
  "Recommend songs similar to...",
  "Explain music theory basics",
  "Tell me about genre fusion",
  "Latest music trends",
  "How to mix tracks smoothly?"
];

export default function Chatbot() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Set initial welcome message
  useEffect(() => {
    setMessages([
      {
        role: 'assistant',
        content: "Hey there! I'm your AI DJ assistant. I can help you with music recommendations, explain music theory, discuss different genres, or share DJ techniques. What would you like to know about music?"
      }
    ]);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: userMessage }),
      });

      if (!response.ok) throw new Error('Failed to get response');

      const data = await response.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
    } catch (error) {
      console.error('Error:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try asking your question again.'
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestedQuestion = (question: string) => {
    setInput(question);
  };

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  return (
    <>
      {/* Floating Chat Button */}
      <button
        onClick={toggleChat}
        className="fixed bottom-6 right-6 p-4 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-full shadow-lg hover:scale-110 transition-all z-50 group"
      >
        {isOpen ? (
          <XMarkIcon className="h-6 w-6" />
        ) : (
          <>
            <ChatBubbleBottomCenterTextIcon className="h-6 w-6" />
            <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-gray-800 text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
              Ask AI DJ
            </span>
          </>
        )}
      </button>

      {/* Chat Interface */}
      <div
        className={`fixed transition-all duration-300 transform ${isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0 pointer-events-none'
          } ${isFullscreen
            ? 'inset-4 z-50'
            : 'bottom-24 right-6'
          }`}
      >
        <div className={`flex flex-col bg-gray-800/50 rounded-xl shadow-lg backdrop-blur-lg border border-gray-700/50 overflow-hidden ${isFullscreen ? 'h-full w-full' : 'h-[600px] w-[400px]'
          }`}>
          <div className="p-4 border-b border-gray-700/50 bg-gray-800/70 flex items-center gap-2">
            <div className="flex items-center gap-2 flex-1">
              <MusicalNoteIcon className="h-5 w-5 text-purple-400" />
              <span className="font-medium text-gray-200">AI DJ Chat</span>
            </div>
            <button
              onClick={toggleFullscreen}
              className="p-1.5 hover:bg-gray-700/50 rounded-lg transition-colors"
              title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            >
              {isFullscreen ? (
                <ArrowsPointingInIcon className="h-4 w-4 text-gray-400" />
              ) : (
                <ArrowsPointingOutIcon className="h-4 w-4 text-gray-400" />
              )}
            </button>
            <SparklesIcon className="h-4 w-4 text-purple-400 animate-pulse" />
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'
                  } animate-fade-in`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl p-3 shadow-md ${message.role === 'user'
                      ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white'
                      : 'bg-gray-700/80 text-gray-200 border border-gray-600/50'
                    }`}
                >
                  {message.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start animate-fade-in">
                <div className="bg-gray-700/80 text-gray-200 rounded-2xl p-3 flex items-center gap-2 border border-gray-600/50">
                  <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                  <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 border-t border-gray-700/50 bg-gray-800/70">
            <div className="mb-4">
              <div className="text-sm text-gray-400 mb-2 flex items-center gap-2">
                <span>Try asking:</span>
                <div className="h-px flex-1 bg-gradient-to-r from-gray-700/50 to-transparent"></div>
              </div>
              <div className="flex flex-wrap gap-2">
                {suggestedQuestions.map((question, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestedQuestion(question)}
                    className="px-3 py-1.5 bg-gray-700/50 hover:bg-gray-600/50 text-gray-300 rounded-full text-sm transition-all hover:scale-105 border border-gray-600/30 hover:border-purple-500/30 hover:text-purple-400"
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="flex space-x-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about music, artists, genres, or DJ techniques..."
                className="flex-1 p-3 bg-gray-700/50 text-white placeholder-gray-400 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 border border-gray-600/30 hover:border-gray-500/50 transition-colors"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={isLoading}
                className="p-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl hover:opacity-90 disabled:opacity-50 transition-all hover:scale-105 shadow-lg disabled:hover:scale-100"
              >
                <PaperAirplaneIcon className="h-5 w-5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
} 