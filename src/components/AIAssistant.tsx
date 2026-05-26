import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, X, Send, Sparkles, ChevronDown, User, Heart, MessageCircle } from 'lucide-react';
import { User as UserType } from '../types';

interface AIAssistantProps {
  currentLang: 'sw' | 'en';
  user: UserType | null;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function AIAssistant({ currentLang, user }: AIAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: currentLang === 'sw' 
        ? `Habari mdogo wangu! Mimi ni **Kaka Mkuu AI Bot** 👨🏾‍🎓. Nimepewa ujuzi wote na Kaka Raphael kuhusu mikopo ya HESLB, vyeti vya RITA, namba za NIDA na udahili wa vyuo vikuu (TCU). \n\nUna swali gani hivi leo nisaidie uandikaji salama?`
        : `Hello my fellow graduate! I am **Kaka Mkuu AI Bot** 👨🏾‍🎓. Created by Brother Raphael to assist you with HESLB loans, RITA, NIDA cards, and TCU direct admissions. \n\nWhat are you preparing right now? Let's check together!`
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll the chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const newMessages: Message[] = [
      ...messages,
      { role: 'user', content: textToSend }
    ];
    
    setMessages(newMessages);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: newMessages,
          userContext: user ? {
            fullName: user.fullName,
            combination: user.combination,
            schoolName: user.schoolName,
            indexNumber: user.indexNumber
          } : null
        })
      });

      if (!response.ok) {
        throw new Error('Failed to fetch reply');
      }

      const data = await response.json();
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: data.response }
      ]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        { 
          role: 'assistant', 
          content: currentLang === 'sw' 
            ? 'Pole sana mdogo wangu, nimeshindwa kuwasiliana na bodi kuu ya AI hivi sasa. Tafadhali jaribu tena kidogo.' 
            : 'Apologies my friend, I experienced a brief network glitch connects. Please retry your question shortly.' 
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickReplies = currentLang === 'sw' ? [
    'Nisaidie kuhusu HESLB 🎓',
    'Namba ya NIDA inachelewa? 💳',
    'Vigezo vya RITA ni vipi? 📜',
    `Ushauri wa combo yangu (${user?.combination || 'sanaa'}) 💡`
  ] : [
    'HESLB Loan application guide 🎓',
    'How to get NIDA fast? 💳',
    'RITA validation fee & requirements 📜',
    'TCU entry cut-off points 🏫'
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsOpen(true)}
            className="flex items-center space-x-2.5 px-4.5 py-4.5 bg-[#1b4332] hover:bg-[#112d21] text-white rounded-full shadow-xl cursor-pointer border border-emerald-500/20 group"
          >
            <Sparkles className="h-5.5 w-5.5 text-yellow-300 animate-pulse" />
            <span className="font-bold text-xs pr-1 font-mono tracking-wide uppercase hidden sm:inline">
              {currentLang === 'sw' ? 'Msaidizi wa AI' : 'Ask AI Bot'}
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ y: 80, scale: 0.9, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 80, scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="w-[92vw] sm:w-[420px] h-[550px] bg-white rounded-3xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-[#1b4332] p-4 text-white flex items-center justify-between">
              <div className="flex items-center space-x-3 text-left">
                <div className="w-10 h-10 rounded-xl bg-white/10 text-xl flex items-center justify-center border border-white/10 shadow-xs">
                  👨🏾‍🎓
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-bold text-sm">Kaka Mkuu Assistant</h3>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  </div>
                  <p className="text-[10px] text-emerald-100 font-medium uppercase tracking-wider font-mono">
                    {user ? `${user.fullName} (${user.combination}) Helper` : 'Form Six AI bot'}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1.5 hover:bg-white/10 rounded-lg text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Message Feed */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 text-left">
              {messages.map((m, index) => {
                const isAssistant = m.role === 'assistant';
                return (
                  <div 
                    key={index} 
                    className={`flex items-start gap-2.5 ${isAssistant ? '' : 'flex-row-reverse'}`}
                  >
                    <div className={`w-7 h-7 rounded-lg text-xs flex items-center justify-center shrink-0 border select-none ${
                      isAssistant 
                        ? 'bg-[#1b4332]/10 border-[#1b4332]/25 text-[#1b4332]' 
                        : 'bg-emerald-600 border-emerald-500 text-white'
                    }`}>
                      {isAssistant ? '🎓' : <User className="w-3.5 h-3.5" />}
                    </div>
                    
                    <div className={`max-w-[80%] rounded-2xl p-3 text-xs leading-relaxed shadow-3xs ${
                      isAssistant 
                        ? 'bg-white border border-slate-150 text-slate-850 rounded-tl-none' 
                        : 'bg-[#1b4332] text-white rounded-tr-none'
                    }`}>
                      {/* Very basic formatting of boldness and line breaks */}
                      <p className="whitespace-pre-line">
                        {m.content.split('**').map((chunk, i) => 
                          i % 2 === 1 ? <strong key={i} className="font-black text-[#1b4332]/95 dark:text-amber-250">{chunk}</strong> : chunk
                        )}
                      </p>
                    </div>
                  </div>
                );
              })}

              {isLoading && (
                <div className="flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-[#1b4332]/10 border border-[#1b4332]/25 text-xs flex items-center justify-center shrink-0">
                    🎓
                  </div>
                  <div className="bg-white border border-slate-150 rounded-2xl rounded-tl-none p-3 shadow-3xs">
                    <div className="flex space-x-1 items-center py-1">
                      <div className="w-1.5 h-1.5 bg-[#1b4332] rounded-full animate-bounce [animation-delay:-0.3s]" />
                      <div className="w-1.5 h-1.5 bg-[#1b4332] rounded-full animate-bounce [animation-delay:-0.15s]" />
                      <div className="w-1.5 h-1.5 bg-[#1b4332] rounded-full animate-bounce" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Suggestions Box */}
            <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 flex gap-1.5 overflow-x-auto scrollbar-none whitespace-nowrap">
              {quickReplies.map((qr) => (
                <button
                  key={qr}
                  onClick={() => handleSendMessage(qr)}
                  className="px-2.5 py-1 bg-white hover:bg-[#1b4332]/5 text-slate-700 hover:text-[#1b4332] rounded-lg border border-slate-200 text-[10px] font-bold cursor-pointer transition-colors shrink-0"
                >
                  {qr}
                </button>
              ))}
            </div>

            {/* Footer Input */}
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputValue);
              }}
              className="p-3 bg-white border-t border-slate-150 flex items-center gap-2"
            >
              <input
                type="text"
                placeholder={currentLang === 'sw' ? 'Andika swali lako hapa...' : 'Ask how to apply...'}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="flex-1 bg-slate-100 text-xs text-slate-850 p-2.5 rounded-xl border border-transparent focus:border-slate-200 focus:bg-white outline-hidden transition-all placeholder:text-slate-400 font-sans"
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isLoading}
                className="p-2.5 bg-[#1b4332] hover:bg-[#112d21] disabled:bg-slate-200 text-white disabled:text-slate-400 rounded-xl transition-colors cursor-pointer shrink-0"
                title={currentLang === 'sw' ? 'Tuma swali' : 'Send query'}
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
