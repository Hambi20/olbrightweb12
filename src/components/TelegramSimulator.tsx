import React, { useState, useEffect, useRef } from 'react';
import { BotResponse, BotResponseButton } from '../server/botEngine';
import { Send, Image, RotateCcw, Smartphone, ShieldAlert, CheckCircle2, Globe, GraduationCap } from 'lucide-react';
import { safeFetchJson } from '../lib/api';
import { optimizeImageFile } from '../utils/imageOptimizer';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  buttons?: BotResponseButton[];
  photoUrl?: string;
  timestamp: string;
}

export const TelegramSimulator: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [simUserId, setSimUserId] = useState('sim_user_1001');
  const [receiptImage, setReceiptImage] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  // Initial Bot Interaction on Load
  useEffect(() => {
    fetchBotResponse({ telegramUserId: simUserId, actionPayload: 'NAV:SYNC' });
  }, [simUserId]);

  const fetchBotResponse = async (payload: {
    telegramUserId: string;
    userMessage?: string;
    actionPayload?: string;
    receiptDataUrl?: string;
  }) => {
    setLoading(true);
    try {
      const data: BotResponse = await safeFetchJson('/api/bot/interact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const newBotMsg: ChatMessage = {
        id: `bot_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        sender: 'bot',
        text: data.messageText,
        buttons: data.buttons,
        photoUrl: data.photoUrl,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, newBotMsg]);
    } catch (err) {
      console.error('Error in Telegram simulator interaction:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendText = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    const userText = inputText.trim();
    const userMsg: ChatMessage = {
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      sender: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    fetchBotResponse({ telegramUserId: simUserId, userMessage: userText });
  };

  const handleButtonClick = (button: BotResponseButton) => {
    if (button.webAppUrl) {
      let relativePath = button.webAppUrl;
      try {
        if (relativePath.startsWith('http://') || relativePath.startsWith('https://')) {
          const u = new URL(relativePath);
          relativePath = u.pathname + u.search + u.hash;
        }
      } catch (err) {
        // Fallback
      }
      if (!relativePath.startsWith('/')) {
        relativePath = '/' + relativePath;
      }
      window.history.pushState({}, '', relativePath);
      window.dispatchEvent(new Event('popstate'));
      return;
    }
    if (button.url) {
      window.open(button.url, '_blank');
      return;
    }
    const userMsg: ChatMessage = {
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      sender: 'user',
      text: button.text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    fetchBotResponse({ telegramUserId: simUserId, actionPayload: button.actionPayload });
  };

  const handleResetSession = async () => {
    setMessages([]);
    setLoading(true);
    try {
      const data: BotResponse = await safeFetchJson('/api/bot/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ telegramUserId: simUserId })
      });
      setMessages([
        {
          id: `bot_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          sender: 'bot',
          text: data.messageText,
          buttons: data.buttons,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch (err) {
      console.error('Failed to reset session:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const optimized = await optimizeImageFile(file, { maxDimension: 1920, quality: 0.82 });
      const targetFile = optimized.file;
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setReceiptImage(base64);

        const userMsg: ChatMessage = {
          id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          sender: 'user',
          text: '📎 Payment Receipt Uploaded',
          photoUrl: base64,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        setMessages((prev) => [...prev, userMsg]);
        fetchBotResponse({ telegramUserId: simUserId, receiptDataUrl: base64 });
      };
      reader.readAsDataURL(targetFile);
    }
  };

  return (
    <div className="py-6 px-4 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      
      {/* Left Column: Quick Test Controls & Info */}
      <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-5 text-slate-200">
        <div className="flex items-center space-x-3 border-b border-slate-800 pb-3">
          <div className="w-9 h-9 rounded-lg bg-[#C59B27]/20 text-[#D4AF37] flex items-center justify-center font-bold">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-white text-base">Bot Simulator</h2>
            <p className="text-xs text-slate-400">Mobile Telegram API Testbed</p>
          </div>
        </div>

        {/* Test Preset Scenario Controls */}
        <div className="space-y-3">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Test Preset Scenarios
          </label>

          <div className="grid grid-cols-1 gap-2">
            <button
              onClick={() => {
                setSimUserId('user_om_01');
                handleResetSession();
              }}
              className="w-full text-left px-3 py-2 bg-slate-800 hover:bg-slate-700/80 rounded-xl text-xs font-semibold border border-slate-700/60 flex items-center justify-between text-slate-200 transition-all"
            >
              <span>🔴 Start Registration (Afaan Oromoo)</span>
              <Globe className="w-3.5 h-3.5 text-[#D4AF37]" />
            </button>

            <button
              onClick={() => {
                setSimUserId('user_am_01');
                handleResetSession();
              }}
              className="w-full text-left px-3 py-2 bg-slate-800 hover:bg-slate-700/80 rounded-xl text-xs font-semibold border border-slate-700/60 flex items-center justify-between text-slate-200 transition-all"
            >
              <span>🟢 Start Registration (Amharic)</span>
              <Globe className="w-3.5 h-3.5 text-emerald-400" />
            </button>

            <button
              onClick={() => {
                setSimUserId('user_en_01');
                handleResetSession();
              }}
              className="w-full text-left px-3 py-2 bg-slate-800 hover:bg-slate-700/80 rounded-xl text-xs font-semibold border border-slate-700/60 flex items-center justify-between text-slate-200 transition-all"
            >
              <span>🔵 Start Registration (English)</span>
              <Globe className="w-3.5 h-3.5 text-blue-400" />
            </button>

            <button
              onClick={() => {
                setSimUserId('100001'); // caalaa's existing ID
                fetchBotResponse({ telegramUserId: '100001', actionPayload: 'NAV:REGISTER' });
              }}
              className="w-full text-left px-3 py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 rounded-xl text-xs font-semibold border border-amber-500/30 flex items-center justify-between transition-all"
            >
              <span>⚠️ Test Duplicate Reg Detection</span>
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
            </button>

            <div className="pt-2 border-t border-slate-800 space-y-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Direct Telegram Category Commands:</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => {
                    setInputText('/ai');
                    fetchBotResponse({ telegramUserId: simUserId, userMessage: '/ai' });
                  }}
                  className="px-2.5 py-1.5 bg-blue-950/60 hover:bg-blue-900/80 text-blue-200 border border-blue-800/60 rounded-lg text-[11px] font-bold text-left truncate transition col-span-2"
                >
                  /ai (OL-BRIGHT AI Assistant)
                </button>

                <button
                  onClick={() => {
                    setInputText('/start');
                    fetchBotResponse({ telegramUserId: simUserId, userMessage: '/start' });
                  }}
                  className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/60 rounded-lg text-[11px] font-bold text-left truncate transition"
                >
                  /start (Main Menu)
                </button>

                <button
                  onClick={() => {
                    setInputText('/library');
                    fetchBotResponse({ telegramUserId: simUserId, userMessage: '/library' });
                  }}
                  className="px-2.5 py-1.5 bg-slate-800 hover:bg-emerald-900/50 text-emerald-300 border border-slate-700/60 rounded-lg text-[11px] font-bold text-left truncate transition"
                >
                  /library (E-Library)
                </button>

                <button
                  onClick={() => {
                    setInputText('/sis');
                    fetchBotResponse({ telegramUserId: simUserId, userMessage: '/sis' });
                  }}
                  className="px-2.5 py-1.5 bg-slate-800 hover:bg-amber-900/50 text-amber-300 border border-slate-700/60 rounded-lg text-[11px] font-bold text-left truncate transition"
                >
                  /sis (Grades)
                </button>

                <button
                  onClick={() => {
                    setInputText('/lms');
                    fetchBotResponse({ telegramUserId: simUserId, userMessage: '/lms' });
                  }}
                  className="px-2.5 py-1.5 bg-slate-800 hover:bg-indigo-900/50 text-indigo-300 border border-slate-700/60 rounded-lg text-[11px] font-bold text-left truncate transition"
                >
                  /lms (Courses)
                </button>

                <button
                  onClick={() => {
                    setInputText('/group');
                    fetchBotResponse({ telegramUserId: simUserId, userMessage: '/group' });
                  }}
                  className="px-2.5 py-1.5 bg-sky-950/60 hover:bg-sky-900/80 text-sky-200 border border-sky-800/60 rounded-lg text-[11px] font-bold text-left truncate transition"
                >
                  /group (@olbrightcollege)
                </button>

                <button
                  onClick={() => {
                    setInputText('/attendance');
                    fetchBotResponse({ telegramUserId: simUserId, userMessage: '/attendance' });
                  }}
                  className="px-2.5 py-1.5 bg-slate-800 hover:bg-emerald-900/50 text-emerald-300 border border-slate-700/60 rounded-lg text-[11px] font-bold text-left truncate transition"
                >
                  /attendance
                </button>

                <button
                  onClick={() => {
                    setInputText('/report');
                    fetchBotResponse({ telegramUserId: simUserId, userMessage: '/report' });
                  }}
                  className="px-2.5 py-1.5 bg-slate-800 hover:bg-rose-900/50 text-rose-300 border border-slate-700/60 rounded-lg text-[11px] font-bold text-left truncate transition"
                >
                  /report (Help)
                </button>

                <button
                  onClick={() => {
                    setInputText('/sdk');
                    fetchBotResponse({ telegramUserId: simUserId, userMessage: '/sdk' });
                  }}
                  className="px-2.5 py-1.5 bg-slate-800 hover:bg-indigo-900/50 text-indigo-300 border border-slate-700/60 rounded-lg text-[11px] font-bold text-left truncate transition"
                >
                  /sdk (Dev Hub)
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* User Identity Switcher */}
        <div className="space-y-2 border-t border-slate-800 pt-4">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
            Simulated Telegram User ID
          </label>
          <input
            type="text"
            value={simUserId}
            onChange={(e) => setSimUserId(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-[#D4AF37] focus:outline-none focus:border-[#C59B27]"
          />
          <p className="text-[11px] text-slate-500">
            Each User ID maintains an isolated state machine session.
          </p>
        </div>

        {/* Reset Session Button */}
        <button
          onClick={handleResetSession}
          className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-bold border border-slate-700 flex items-center justify-center space-x-2 transition-all shadow-sm"
        >
          <RotateCcw className="w-4 h-4 text-[#D4AF37]" />
          <span>Reset Bot Session</span>
        </button>

        {/* College Features Highlight Box */}
        <div className="bg-gradient-to-br from-slate-950 to-slate-900 border border-slate-800 rounded-xl p-3.5 text-xs text-slate-400 space-y-2">
          <div className="font-bold text-slate-200 flex items-center space-x-1.5">
            <GraduationCap className="w-4 h-4 text-[#C59B27]" />
            <span>OL-BRIGHT Bot Features</span>
          </div>
          <ul className="list-disc list-inside space-y-1 text-[11px] text-slate-400">
            <li>Multilingual (Oromo, Amharic, English)</li>
            <li>Campus filter (Dire Dawa, Nekemte)</li>
            <li>Coming Soon notice (Harar, Adama)</li>
            <li>Referral code engine (OLB25)</li>
            <li>Payment receipt screenshot upload</li>
          </ul>
        </div>

      </div>

      {/* Right Column: Android Phone Simulator Frame */}
      <div className="lg:col-span-8 flex justify-center">
        <div className="w-full max-w-md bg-slate-950 rounded-[38px] p-3 shadow-2xl border-4 border-slate-800 relative">
          
          {/* Top Notch & Speaker */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-28 h-4 bg-slate-900 rounded-full flex items-center justify-center space-x-2 z-20">
            <div className="w-2 h-2 rounded-full bg-slate-800"></div>
            <div className="w-10 h-1 bg-slate-800 rounded-full"></div>
          </div>

          {/* Phone Screen Canvas */}
          <div className="bg-gradient-to-b from-[#091118] via-[#0b1d28] to-[#08151e] rounded-[30px] overflow-hidden flex flex-col h-[640px] border border-amber-500/30 shadow-[0_0_30px_rgba(197,155,39,0.15)] pt-6">
            
            {/* Telegram Header */}
            <div className="bg-gradient-to-r from-[#0b1d28] via-[#0E5265] to-[#0b1d28] px-4 py-3 border-b border-amber-500/30 flex items-center space-x-3 shadow-md z-10">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#0E5265] to-[#083a48] border border-amber-400/60 text-amber-300 flex items-center justify-center font-extrabold text-sm shadow-[0_0_10px_rgba(212,175,55,0.3)]">
                OLB
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-white text-sm truncate flex items-center space-x-1">
                  <span>OL-BRIGHT College Bot</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20" />
                </h3>
                <p className="text-[11px] text-amber-300/90 flex items-center space-x-1 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse inline-block shadow-[0_0_6px_#fbbf24]"></span>
                  <span>luxury secure channel • online</span>
                </p>
              </div>
            </div>

            {/* Chat Body (Scrollable) */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#0f2331]/40 via-[#0a1622]/85 to-[#070e17] relative">
              {/* Subtle background crest watermark */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03]">
                <div className="text-9xl font-black text-amber-400 tracking-widest">OLB</div>
              </div>

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col relative z-10 ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs whitespace-pre-wrap leading-relaxed shadow-md ${
                      msg.sender === 'user'
                        ? 'bg-gradient-to-r from-[#0E5265] to-[#0b4050] text-white border border-amber-500/40 rounded-br-none shadow-[0_4px_12px_rgba(14,82,101,0.4)]'
                        : 'bg-gradient-to-br from-[#132230] to-[#0c1822] text-slate-100 border border-amber-500/25 rounded-bl-none shadow-[0_4px_12px_rgba(0,0,0,0.5)]'
                    }`}
                  >
                    {/* Render Image if uploaded */}
                    {msg.photoUrl && (
                      <div className="mb-2 rounded-lg overflow-hidden border border-amber-500/30 max-h-48">
                        <img src={msg.photoUrl} alt="Uploaded Receipt" className="w-full object-cover" />
                      </div>
                    )}

                    <div className="font-normal tracking-wide">{msg.text}</div>
                    
                    <div className="text-[10px] text-amber-300/60 text-right mt-1 font-mono">
                      {msg.timestamp}
                    </div>
                  </div>

                  {/* Inline Keyboards rendered under bot messages */}
                  {msg.sender === 'bot' && msg.buttons && msg.buttons.length > 0 && (
                    <div className="w-full max-w-[88%] mt-2 grid grid-cols-1 gap-1.5 relative z-10">
                      {msg.buttons.map((btn, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleButtonClick(btn)}
                          className="w-full py-2.5 px-3 bg-gradient-to-r from-amber-500/25 via-amber-600/20 to-amber-500/25 hover:from-amber-500/35 hover:to-amber-600/35 active:scale-[0.99] text-amber-200 font-bold text-xs rounded-xl shadow-md border border-amber-400/50 transition-all text-center truncate flex items-center justify-center space-x-1.5 backdrop-blur-sm"
                        >
                          <span>{btn.text}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-center space-x-2 text-slate-400 text-xs py-2 px-3 bg-[#182533] rounded-2xl w-fit">
                  <span className="animate-bounce">●</span>
                  <span className="animate-bounce delay-100">●</span>
                  <span className="animate-bounce delay-200">●</span>
                  <span className="text-[11px] ml-1">typing...</span>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Bottom Input Area */}
            <div className="bg-[#17212b] p-2.5 border-t border-slate-800 flex items-center space-x-2">
              
              {/* Image Upload Button */}
              <label
                title="Upload Payment Screenshot/Receipt"
                className="p-2 text-slate-400 hover:text-[#D4AF37] bg-slate-800/80 hover:bg-slate-800 rounded-xl cursor-pointer transition-all border border-slate-700/60"
              >
                <Image className="w-4 h-4" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              <form onSubmit={handleSendText} className="flex-1 flex items-center space-x-2">
                <input
                  type="text"
                  placeholder="Type a message or response..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="flex-1 bg-[#0e1621] border border-slate-700/80 text-white placeholder-slate-500 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#C59B27]"
                />
                <button
                  type="submit"
                  disabled={!inputText.trim()}
                  className="p-2 bg-[#C59B27] hover:bg-[#B38A1F] disabled:opacity-40 text-slate-950 font-bold rounded-xl transition-all shadow-md"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>

            </div>

          </div>

        </div>
      </div>

    </div>
  );
};
