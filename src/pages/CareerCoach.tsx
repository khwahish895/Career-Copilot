import { useEffect, useState, useRef } from 'react';
import { useAuth } from '../lib/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent } from '../components/ui/card';
import { ScrollArea } from '../components/ui/scroll-area';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { Send, Target, Sparkles, User, Brain } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, addDoc, query, orderBy, onSnapshot } from 'firebase/firestore';
import { ai, MODELS } from '../lib/gemini';
import { ChatMessage } from '../types';
import { motion } from 'motion/react';

export default function CareerCoach() {
  const { user, profile } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'users', user.uid, 'chat'),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      const msgs = snap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as ChatMessage[];
      setMessages(msgs);
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !user) return;

    const userMsg = input;
    setInput('');
    setSending(true);

    try {
      await addDoc(collection(db, 'users', user.uid, 'chat'), {
        userId: user.uid,
        role: 'user',
        content: userMsg,
        createdAt: new Date().toISOString()
      });

      const systemPrompt = `
        You are an elite AI Career Coach and Strategist. 
        User Profile: Targeting role of "${profile?.targetRole}", Skills: ${profile?.skills?.join(', ')}.
        Your goal is to provide blunt, strategic, and supportive career advice. 
        Keep answers concise but high-impact.
      `;

      const chat = ai.chats.create({
        model: MODELS.flash,
        config: { systemInstruction: systemPrompt }
      });

      const result = await chat.sendMessage({
        message: userMsg
      });

      const aiResponse = result.text;

      await addDoc(collection(db, 'users', user.uid, 'chat'), {
        userId: user.uid,
        role: 'model',
        content: aiResponse,
        createdAt: new Date().toISOString()
      });

    } catch (err) {
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-[1024px] mx-auto border bg-[#F8FAFC] rounded-xl shadow-none overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b px-6 py-4 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <Brain size={18} />
            </div>
            <div>
                <h2 className="text-[14px] font-bold text-slate-900 leading-tight uppercase tracking-tight">AI Career Coach</h2>
                <div className="flex items-center gap-1.5 mt-0.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span className="text-[10px] uppercase font-black text-slate-400">Context Active</span>
                </div>
            </div>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4 md:p-6">
        <div className="space-y-4 pb-4">
          {messages.length === 0 && (
            <div className="text-center py-12 space-y-4">
                <h3 className="text-[13px] font-bold italic tracking-tight text-slate-400">"What's on your mind today?"</h3>
                <div className="flex flex-wrap items-center justify-center gap-2">
                    <QuickChoice text="How can I improve my salary?" onClick={() => setInput("How can I improve my salary?")} />
                    <QuickChoice text="Is my resume market-ready?" onClick={() => setInput("Is my resume market-ready?")} />
                    <QuickChoice text="What's the best way to network?" onClick={() => setInput("What's the best way to network?")} />
                </div>
            </div>
          )}
          {messages.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`
                max-w-[85%] rounded-lg p-3 text-[12px] leading-relaxed shadow-sm
                ${m.role === 'user' 
                  ? 'bg-primary text-white font-medium' 
                  : 'bg-white border text-slate-700'}
              `}>
                {m.content}
              </div>
            </motion.div>
          ))}
          {sending && (
            <div className="flex justify-start">
              <div className="bg-white border max-w-[85%] rounded-lg p-3 shadow-sm italic text-[12px] text-slate-400 animate-pulse">
                Thinking...
              </div>
            </div>
          )}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="p-4 bg-white border-t flex-shrink-0">
        <div className="flex gap-2 bg-[#F8FAFC] border rounded-lg p-1 px-3 items-center focus-within:border-primary/50 transition-colors max-w-3xl mx-auto">
          <input 
            className="flex-1 bg-transparent border-none focus:ring-0 text-[12px] text-slate-900 py-2 placeholder:text-slate-400 outline-none"
            placeholder="Type your question... (Shift + Enter for new line)"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            disabled={sending}
          />
          <Button 
            size="icon" 
            className="h-8 w-8 shrink-0 rounded-md"
            onClick={handleSend}
            disabled={sending || !input.trim()}
          >
            <Send size={14} />
          </Button>
        </div>
      </div>
    </div>
  );
}

function QuickChoice({ text, onClick }: { text: string, onClick: () => void }) {
    return (
        <button 
          onClick={onClick}
          className="px-3 py-1.5 rounded-md border bg-white hover:bg-slate-50 transition-colors text-[11px] font-bold text-slate-600 shadow-sm"
        >
            {text}
        </button>
    )
}
