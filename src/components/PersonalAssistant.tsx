import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Sparkles, ArrowRight, Calendar, Building, MessageSquare, ChevronRight, Compass } from 'lucide-react';
import { api } from '../services/apiClient.js';
import { YbfEvent } from '../types/index.js';

interface PersonalAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  onOpen: () => void;
  onNavigate: (path: string) => void;
  currentPath: string;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  suggestedAction?: {
    label: string;
    route: string;
  };
  eventsFound?: YbfEvent[];
}

export const PersonalAssistant: React.FC<PersonalAssistantProps> = ({
  isOpen,
  onClose,
  onOpen,
  onNavigate,
  currentPath,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `Hello 👋\nI'm your **YBF Concierge**.\n\nI can help you discover confidential founder roundtables, understand the Founders Circle membership, explore member deals, or guide your application.\n\nHow can I help you today?`,
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Context-aware quick actions based on currentPath (Section 8)
  const getContextualQuickActions = (): string[] => {
    if (currentPath.includes('/register')) {
      return [
        'Help with registration',
        'Tell me about this event',
        'What happens after registration?',
        'Is payment required in demo?',
      ];
    }
    if (currentPath.startsWith('/events/')) {
      return [
        'Why should I attend?',
        'Who is this event for?',
        'What is the fee?',
        'Register for this event',
      ];
    }
    if (currentPath === '/events') {
      return [
        'Find an event for me',
        'Show upcoming events',
        'Tell me about the Bengaluru Breakfast',
        'Help me choose an event',
      ];
    }
    if (currentPath.includes('membership')) {
      return [
        'Why join YBF?',
        'Membership benefits',
        'Is YBF right for me?',
        'How to apply',
      ];
    }
    if (currentPath.includes('business')) {
      return [
        'List my business',
        'Promote my business',
        'Offers & Deals by the Community',
        'Directory guidelines',
      ];
    }
    // Default / Home page
    return [
      'Explore YBF',
      'Upcoming Events',
      'Membership',
      'How YBF Works',
    ];
  };

  const currentQuickActions = getContextualQuickActions();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      // focus input when opened on desktop
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen, messages]);

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || inputValue;
    if (!query.trim() || isLoading) return;

    // Handle instant contextual shortcuts
    if (query === 'Register for this event' && currentPath.startsWith('/events/')) {
      const match = currentPath.match(/^\/events\/([^/]+)/);
      if (match && !currentPath.includes('/register')) {
        onNavigate(`/events/${match[1]}/register`);
        onClose();
        return;
      }
    }

    const userMessage: Message = {
      id: `msg-${Date.now()}-user`,
      role: 'user',
      content: query.trim(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const history = messages.slice(-4).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const response = await api.chatWithAssistant(query, history);

      const assistantMessage: Message = {
        id: `msg-${Date.now()}-assistant`,
        role: 'assistant',
        content: response.message,
        suggestedAction: response.suggestedAction,
        eventsFound: response.eventsFound,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now()}-error`,
          role: 'assistant',
          content: 'I apologize for the momentary delay. YBF events and membership applications are open—feel free to browse upcoming gatherings or apply directly.',
          suggestedAction: { label: 'Explore Events', route: '/events' },
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleActionClick = (route: string) => {
    onNavigate(route);
    onClose();
  };

  return (
    <>
      {/* 1. FIXED FLOATING LAUNCHER — ALWAYS VISIBLE WHILE SCROLLING (Section 6 & 17) */}
      {!isOpen && (
        <div className="fixed bottom-6 right-6 z-40 sm:bottom-6 sm:right-6 animate-in fade-in slide-in-from-bottom-4">
          <button
            onClick={onOpen}
            className="flex items-center gap-2.5 px-4 sm:px-5 py-3 sm:py-3.5 bg-[#0A1329] hover:bg-[#111F42] text-white rounded-full border border-blue-500/50 shadow-2xl shadow-blue-950/80 transition-all transform hover:-translate-y-0.5 cursor-pointer group"
            title="Open YBF Concierge"
          >
            <div className="relative">
              <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white">
                <Sparkles className="w-4 h-4 text-amber-300" />
              </div>
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 border-2 border-[#0A1329] rounded-full animate-pulse" />
            </div>

            <div className="text-left">
              <span className="block text-xs font-bold font-serif tracking-wide text-white group-hover:text-blue-200 transition-colors">
                ✦ YBF CONCIERGE
              </span>
              <span className="block text-[10px] text-blue-300/80 font-mono">
                ● Online · Contextual Guide
              </span>
            </div>
          </button>
        </div>
      )}

      {/* 2. SLIDE-OVER ASSISTANT PANEL */}
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
            onClick={onClose}
          />

          {/* Panel Container (Deep Navy YBF Branded) */}
          <div className="relative w-full max-w-md sm:max-w-lg bg-[#070D1E] h-full shadow-2xl flex flex-col z-10 border-l border-slate-800 text-white animate-in slide-in-from-right duration-200">
            
            {/* Header: Section 9 */}
            <div className="p-4 sm:p-5 border-b border-slate-800 bg-[#0B132B] flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-600 text-amber-300 flex items-center justify-center font-bold text-base shadow-sm">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-white text-sm font-serif tracking-wide">
                      ✦ YBF CONCIERGE
                    </h3>
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-800/60">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Online
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 font-sans">
                    "Your personal guide to YBF"
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Close concierge"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Contextual Quick Actions Banner (Section 7 & 8) */}
            <div className="px-4 py-3 bg-[#0A1125] border-b border-slate-800/90 space-y-2">
              <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span>QUICK ACTIONS</span>
                <span className="text-blue-400">PAGE CONTEXT</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {currentQuickActions.map((action, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(action)}
                    className="text-[11px] font-medium text-slate-200 bg-slate-900/90 hover:bg-blue-900/60 hover:text-white border border-slate-700/80 hover:border-blue-500/80 px-2.5 py-1.5 rounded-md transition-all cursor-pointer shadow-xs active:scale-95"
                  >
                    [ {action} ]
                  </button>
                ))}
              </div>
            </div>

            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {messages.map((m) => {
                const isAssistant = m.role === 'assistant';
                return (
                  <div
                    key={m.id}
                    className={`flex flex-col ${isAssistant ? 'items-start' : 'items-end'} space-y-2`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed shadow-sm ${
                        isAssistant
                          ? 'bg-[#101A33] text-slate-100 border border-slate-800'
                          : 'bg-blue-600 text-white rounded-br-xs'
                      }`}
                    >
                      <div className="whitespace-pre-line font-sans font-light">
                        {m.content}
                      </div>

                      {/* Assistant Suggested Action CTA Button */}
                      {m.suggestedAction && (
                        <div className="mt-3 pt-2.5 border-t border-slate-700/60">
                          <button
                            onClick={() => handleActionClick(m.suggestedAction!.route)}
                            className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 bg-blue-500 hover:bg-blue-400 text-white rounded-md transition-colors cursor-pointer shadow-xs"
                          >
                            <span>{m.suggestedAction.label}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      {/* Display found events if any */}
                      {m.eventsFound && m.eventsFound.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-slate-700/60 space-y-2">
                          <p className="text-[11px] font-mono text-blue-300 uppercase tracking-wider">
                            Matching Founder Gatherings:
                          </p>
                          <div className="space-y-1.5">
                            {m.eventsFound.map((evt) => (
                              <button
                                key={evt.id}
                                onClick={() => handleActionClick(`/events/${evt.id}`)}
                                className="w-full text-left p-2 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs transition-colors cursor-pointer flex items-center justify-between"
                              >
                                <span className="font-medium text-white truncate max-w-[240px]">
                                  {evt.title}
                                </span>
                                <span className="text-[10px] text-blue-400 font-mono shrink-0 ml-2">
                                  {evt.city} →
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {isLoading && (
                <div className="flex items-center gap-2 text-xs text-blue-300 bg-[#101A33] border border-slate-800 px-4 py-3 rounded-2xl w-fit">
                  <div className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
                  <span>YBF Concierge is consulting the founder knowledge base...</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <div className="p-3 sm:p-4 border-t border-slate-800 bg-[#0B132B]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex items-center gap-2"
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Ask YBF Concierge anything..."
                  disabled={isLoading}
                  className="flex-1 text-xs sm:text-sm px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim() || isLoading}
                  className="p-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white rounded-xl transition-colors cursor-pointer shadow-sm shrink-0"
                  aria-label="Send message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>

              <div className="flex items-center justify-between pt-2 text-[10px] text-slate-400 px-1 font-mono">
                <span>Intelligent Founder Advisory</span>
                <span>Chatham House Safe</span>
              </div>
            </div>

          </div>
        </div>
      )}
    </>
  );
};
