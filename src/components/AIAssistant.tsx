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
      setIsLoading(false);
    } catch (err) {
      console.warn("Express backend AI chat failed or unreachable, running dynamic client fallback:", err);
      
      const greeting = user?.fullName ? `Habari ${user.fullName}! ` : 'Habari mdogo wangu! ';
      const comboText = user?.combination || 'A-level';
      const lowercaseMsg = textToSend.toLowerCase();

      let replyText = '';
      if (currentLang === 'sw') {
        const defaultRepliesSW = {
          heslb: `Kuhusu bodi ya mikopo (HESLB): Fomu za maombi hufunguliwa mtandaoni kupitia mfumo wa OLAMS (olams.heslb.go.tz) kuanzia mwezi Juni/Julai kila mwaka. \n\n**Mambo muhimu kwanza:** \n1. Uhakiki wa Cheti cha Kuzaliwa kupitia e-RITA (Tsh 10,000).\n2. Kusajili namba ya NIDA (NIN).\n3. Kutayarisha barua na vitambulisho vya wadhamini wako.\n\nJe, unataka maelekezo ya jinsi ya kuanza na e-RITA kwanza?`,
          tcu: `Kuhusu Udahili wa Vyuo Vikuu (TCU): Vyuo hufungua dirisha la maombi kuanzia mwezi Julai baada ya matokeo ya Kidato cha Sita kutoka.\n\n**Vigezo vya kujiunga:**\n- Lazima uwe na masomo mawili ya Principal yenye kiwango cha D au zaidi (Pointi 4 au zaidi).\n- Tumia fursa ya kupitia TCU Guidebook mapema kujua kozi zipi zinalipwa na zinaendana na mchepuo wako wa **${comboText}**.\n\nUna mpango wa kusomea kozi gani chuoni?`,
          nida: `Kuhusu NIDA (NIN): Namba ya Kitambulisho cha Taifa huchukua siku chache ukienda ofisini kwao.\n\n**Jinsi ya kufanya haraka:**\n1. Tembelea ofisi ya NIDA ya wilaya yako.\n2. Beba cheti halisi cha kuzaliwa, kitambulisho cha kupiga kura, au kadi ya kliniki ya utotoni.\n3. Unaweza pia kufanya uhakiki kupitia portal yao ili kupata namba (NIN) ya tarakimu 20, ambayo inatosha kujaza fomu za TCU na HESLB!`,
          rita: `Kuhusu e-RITA (Cheti cha Kuzaliwa): Uhakiki wa cheti chako kwenye mfumo wa e-RITA ni hatua ya kwanza kabisa ya lazima.\n\n**Hatua rahisi:**\n1. Fungua akaunti kwenye e-RITA portal (e.rita.go.tz).\n2. Lipia ada rasmi ya Tsh 10,000 na kusubiri siku 2 hadi 5 za kazi ili kupata cheti chenye namba maalum ya uhakiki inayotambuliwa na HESLB.\n\nHakikisha majina yako kwenye cheti yanalandana kikamilifu na majina ya kwenye cheti chako cha Form Four!`,
          default: `Kama msomi mzuri wa mchepuo wa **${comboText}**, nikushauri uanze kwa kuhakikisha e-RITA na NIDA zako vipo sawa. Nusu ya wanafunzi wanaofeli kupata mikopo huwa wamekosea majina au nyaraka hizi mbili za kwanza.\n\nJe, unataka nikupe msaada wa kwanza kuhusu nini leo kati ya: \n- **HESLB (Mikopo)** \n- **TCU (Udahili)** \n- **RITA (Uhakiki wa vyeti)** \n- **NIDA (Vitambulisho)**?`
        };

        if (lowercaseMsg.includes('mkopo') || lowercaseMsg.includes('heslb') || lowercaseMsg.includes('loan')) {
          replyText = greeting + defaultRepliesSW.heslb;
        } else if (lowercaseMsg.includes('tcu') || lowercaseMsg.includes('chuo') || lowercaseMsg.includes('udahili') || lowercaseMsg.includes('university') || lowercaseMsg.includes('admission')) {
          replyText = greeting + defaultRepliesSW.tcu;
        } else if (lowercaseMsg.includes('nida') || lowercaseMsg.includes('nin') || lowercaseMsg.includes('kitambulisho')) {
          replyText = greeting + defaultRepliesSW.nida;
        } else if (lowercaseMsg.includes('rita') || lowercaseMsg.includes('cheti') || lowercaseMsg.includes('verification') || lowercaseMsg.includes('kuzaliwa')) {
          replyText = greeting + defaultRepliesSW.rita;
        } else {
          replyText = greeting + defaultRepliesSW.default;
        }
      } else {
        const defaultRepliesEN = {
          heslb: `Regarding Higher Education Students' Loans Board (HESLB): Applications are open online on the OLAMS system (olams.heslb.go.tz) every year around June/July.\n\n**Essential requirements first:**\n1. Birth certificate verified by e-RITA (Tsh 10,000 official fee).\n2. National ID Number (NIN) from NIDA.\n3. Verified guarantors' signature and ID copies.\n\nWould you like me to guide you on how to start verifying your birth certificate first?`,
          tcu: `Regarding Tertiary/University Admission (TCU): Direct applications generally commence in July after the Form Six NECTA ACSEE results are made official.\n\n**Entry Cut-Offs:**\n- Minimum of 2 principal passes of D grade or higher (total of 4 combination points).\n- Consult the official TCU Guidebook early to match your A-Level combination **${comboText}** with eligible degree pathways.\n\nWhat program do you plan to pursue?`,
          nida: `Regarding NIDA (National Identification Number): \n\n**To get your NIN fast:**\n1. Visit your local district NIDA office with your physical birth certificate, voter cards, or high school leaving papers.\n2. Request a 20-digit National ID Number (NIN). This number is all you need to complete university and loan register screens! No physical PVC card is required.`,
          rita: `Regarding RITA Registration & Birth Legalization: Verifying your birth details via e-RITA is a mandatory first step before starting your loan request.\n\n**Simple Steps:**\n1. Register an account on the e-RITA portal (e.rita.go.tz).\n2. Submit your registry code and settle the 10,000 Tsh statutory fee.\n3. Verification takes about 2 to 5 standard working days.\n\nEnsure that names printed on your birth credential match perfectly with your NECTA O-Level index registers!`,
          default: `As a candidate of combination **${comboText}**, I highly recommend preparing both your NIDA NIN and e-RITA certificate legalization right now! Over half of loan rejections occur due to mismatched names or spelling errors between school and birth files.\n\nWhich phase should I help you set up or clarify first:\n- **HESLB (Loans)**\n- **TCU (Admissions)**\n- **RITA (Birth papers)**\n- **NIDA (National ID)**?`
        };

        if (lowercaseMsg.includes('loan') || lowercaseMsg.includes('heslb') || lowercaseMsg.includes('mkopo')) {
          replyText = greeting + defaultRepliesEN.heslb;
        } else if (lowercaseMsg.includes('tcu') || lowercaseMsg.includes('university') || lowercaseMsg.includes('chuo') || lowercaseMsg.includes('admission')) {
          replyText = greeting + defaultRepliesEN.tcu;
        } else if (lowercaseMsg.includes('nida') || lowercaseMsg.includes('nin') || lowercaseMsg.includes('id card') || lowercaseMsg.includes('kitambulisho')) {
          replyText = greeting + defaultRepliesEN.nida;
        } else if (lowercaseMsg.includes('rita') || lowercaseMsg.includes('birth') || lowercaseMsg.includes('certificate') || lowercaseMsg.includes('cheti') || lowercaseMsg.includes('kuzaliwa')) {
          replyText = greeting + defaultRepliesEN.rita;
        } else {
          replyText = greeting + defaultRepliesEN.default;
        }
      }

      setTimeout(() => {
        setMessages(prev => [
          ...prev,
          { role: 'assistant', content: replyText }
        ]);
        setIsLoading(false);
      }, 600);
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
