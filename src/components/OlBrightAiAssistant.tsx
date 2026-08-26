import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Sparkles, Languages, RefreshCw, Upload, CheckCircle2, AlertCircle, HelpCircle, BookOpen, Building2 } from 'lucide-react';

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export const OlBrightAiAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [language, setLanguage] = useState<'en' | 'om' | 'am'>('en');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'Akkaam! Welcome to OL-BRIGHT International College AI Assistant. 🎓\nHow can I assist you today? Ask me about our Degree, TVET, & Short-Term programs, tuition fees, campus locations (Dire Dawa & Nekemte), admission requirements, or check your registration status!',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || loading) return;

    const userMsg: Message = {
      id: `u_${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userQuery: query,
          language,
          sessionContext: { currentLanguage: language }
        })
      });

      const data = await res.json();
      const assistantMsg: Message = {
        id: `a_${Date.now()}`,
        sender: 'assistant',
        text: data.answer || 'I apologize, but I could not answer that question at this moment.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          id: `e_${Date.now()}`,
          sender: 'assistant',
          text: '⚠️ Network connection issue. Please verify your connection or try again shortly.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 print:hidden font-sans">
      {/* Floating Launcher Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="group relative flex items-center space-x-2 bg-[#002244] hover:bg-[#003366] text-white font-semibold py-2.5 px-4 rounded-full shadow-lg border border-[#C59B27]/50 transition-all transform hover:scale-105"
        >
          <div className="relative">
            <Bot className="w-5 h-5 text-[#C59B27]" />
            <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
          </div>
          <span className="text-xs tracking-wide">College Assistant</span>
        </button>
      )}

      {/* Floating Chat Modal Box */}
      {isOpen && (
        <div className="w-[360px] sm:w-[420px] h-[580px] bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-slate-800 p-3.5 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 bg-gradient-to-br from-orange-500 to-amber-500 rounded-xl text-white shadow-md">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm flex items-center space-x-1.5">
                  <span>OL-BRIGHT AI Assistant</span>
                  <span className="px-1.5 py-0.2 bg-emerald-500/20 text-emerald-400 text-[9px] font-black uppercase rounded">Online</span>
                </h3>
                <p className="text-[11px] text-slate-400">Official College Knowledge Base</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              {/* Language Switcher */}
              <div className="flex bg-slate-950 p-0.5 rounded-lg border border-slate-800 text-[10px] font-bold">
                <button
                  onClick={() => setLanguage('en')}
                  className={`px-1.5 py-0.5 rounded ${language === 'en' ? 'bg-orange-500 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  EN
                </button>
                <button
                  onClick={() => setLanguage('om')}
                  className={`px-1.5 py-0.5 rounded ${language === 'om' ? 'bg-orange-500 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  OM
                </button>
                <button
                  onClick={() => setLanguage('am')}
                  className={`px-1.5 py-0.5 rounded ${language === 'am' ? 'bg-orange-500 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  AM
                </button>
              </div>

              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Quick Prompts Banner */}
          <div className="bg-slate-900/90 border-b border-slate-800 px-3 py-2 flex items-center space-x-1.5 overflow-x-auto text-[11px] scrollbar-none">
            <span className="text-slate-500 font-bold shrink-0">Quick:</span>
            <button
              onClick={() => handleSendMessage('What programs do you offer?')}
              className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-full shrink-0 border border-slate-700"
            >
              📚 Programs
            </button>
            <button
              onClick={() => handleSendMessage('What are the tuition fees?')}
              className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-full shrink-0 border border-slate-700"
            >
              💵 Fees
            </button>
            <button
              onClick={() => handleSendMessage('Which campus offers Nursing?')}
              className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-full shrink-0 border border-slate-700"
            >
              🏥 Nursing
            </button>
            <button
              onClick={() => handleSendMessage('Check my registration status')}
              className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-full shrink-0 border border-slate-700"
            >
              🔍 Status
            </button>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 p-3.5 overflow-y-auto space-y-3 bg-slate-950/60">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-orange-500 text-white rounded-br-none shadow-md font-medium'
                      : 'bg-slate-900 text-slate-200 border border-slate-800 rounded-bl-none shadow-sm whitespace-pre-wrap'
                  }`}
                >
                  {m.text}
                </div>
                <span className="text-[9px] text-slate-500 px-1 mt-0.5 font-mono">
                  {m.timestamp}
                </span>
              </div>
            ))}

            {loading && (
              <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800 rounded-2xl p-3 text-xs text-orange-400 w-fit">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>AI searching official college database...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Box */}
          <div className="p-3 bg-slate-900 border-t border-slate-800">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center space-x-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  language === 'om'
                    ? 'Gaaffii dhiyeessi...'
                    : language === 'am'
                    ? 'ጥያቄዎን ያስገቡ...'
                    : 'Ask about programs, fees, status...'
                }
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-orange-500"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="p-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white rounded-xl transition-all shadow-md"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

        </div>
      )}
    </div>
  );
};
