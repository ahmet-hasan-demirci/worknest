
import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Sparkles, 
  Brain, 
  ListChecks, 
  CalendarRange, 
  Loader2, 
  Plus, 
  Trash2, 
  Check, 
  X,
  Bot,
  Zap,
  RotateCcw,
  RefreshCw
} from 'lucide-react';
import { getAIAdviceWithTools } from '../geminiService';
import { Note, Task, Project } from '../types';

interface AIAssistantProps {
  onAction: {
    addNote: (note: Partial<Note>) => Note;
    addTask: (task: Partial<Task>) => Task;
    addProject: (project: Partial<Project>) => Project;
    deleteNote: (title: string) => void;
    deleteTask: (title: string) => void;
    deleteProject: (name: string) => void;
    updateTask: (title: string, fields: Partial<Task>) => void;
  };
}

interface PendingAction {
  id: string;
  type: 'create_note' | 'create_task' | 'create_project' | 'delete_note' | 'delete_task' | 'delete_project' | 'update_task';
  args: any;
  status: 'pending' | 'completed' | 'cancelled';
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  actions?: PendingAction[];
}

const AIAssistant: React.FC<AIAssistantProps> = ({ onAction }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Merhaba! Ben WorkNest AI. Senin için not alabilir, görevlerini düzenleyebilir veya projelerini yönetebilirim. Bugün nasıl yardımcı olabilirim?' }
  ]);
  const [history, setHistory] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isLoading]);

  const executeAction = (action: PendingAction, messageIdx: number) => {
    try {
      const { type, args } = action;
      if (type === 'create_note') onAction.addNote(args);
      else if (type === 'create_task') onAction.addTask(args);
      else if (type === 'create_project') onAction.addProject(args);
      else if (type === 'delete_note') onAction.deleteNote(args.title);
      else if (type === 'delete_task') onAction.deleteTask(args.title);
      else if (type === 'delete_project') onAction.deleteProject(args.name);
      else if (type === 'update_task') onAction.updateTask(args.title, args);

      setMessages(prev => prev.map((msg, i) => {
        if (i === messageIdx && msg.actions) {
          return {
            ...msg,
            actions: msg.actions.map(a => a.id === action.id ? { ...a, status: 'completed' } : a)
          };
        }
        return msg;
      }));
    } catch (err) {
      console.error("Eylem gerçekleştirilemedi:", err);
    }
  };

  const cancelAction = (action: PendingAction, messageIdx: number) => {
    setMessages(prev => prev.map((msg, i) => {
      if (i === messageIdx && msg.actions) {
        return {
          ...msg,
          actions: msg.actions.map(a => a.id === action.id ? { ...a, status: 'cancelled' } : a)
        };
      }
      return msg;
    }));
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setHistory(prev => [...prev, { role: 'user', parts: [{ text: userMsg }] }]);
    setIsLoading(true);

    try {
      const response = await getAIAdviceWithTools(userMsg, history);
      
      const parts = response.candidates?.[0]?.content?.parts || [];
      const textPart = parts.find(p => p.text);
      const functionCalls = parts.filter(p => p.functionCall);
      
      const newActions: PendingAction[] = functionCalls.map(fc => ({
        id: Math.random().toString(36).substr(2, 9),
        type: fc.functionCall!.name as any,
        args: fc.functionCall!.args,
        status: 'pending'
      }));

      const assistantMsg = textPart?.text || (newActions.length > 0 ? "İsteğin için şu eylemleri hazırladım:" : "Sana nasıl yardımcı olabilirim?");
      
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: assistantMsg,
        actions: newActions.length > 0 ? newActions : undefined
      }]);
      
      setHistory(prev => [...prev, { role: 'model', parts: [{ text: assistantMsg }] }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Üzgünüm, şu an bağlantıda bir sorun yaşıyorum." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const getActionLabel = (action: PendingAction) => {
    switch (action.type) {
      case 'create_note': return `Notu Ekle: ${action.args.title}`;
      case 'create_task': return `Görev Oluştur: ${action.args.title}`;
      case 'create_project': return `Proje Başlat: ${action.args.name}`;
      case 'delete_note': return `Notu Sil: ${action.args.title}`;
      case 'delete_task': return `Görevi Kaldır: ${action.args.title}`;
      case 'delete_project': return `Projeyi Sil: ${action.args.name}`;
      case 'update_task': return `Güncelle: ${action.args.title}`;
      default: return 'Eylemi Onayla';
    }
  };

  const getActionIcon = (action: PendingAction) => {
    if (action.type.startsWith('create')) return <Plus size={14} />;
    if (action.type.startsWith('delete')) return <Trash2 size={14} />;
    if (action.type.startsWith('update')) return <RefreshCw size={14} />;
    return <Zap size={14} />;
  };

  return (
    <div className="flex flex-col h-full gap-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 shrink-0">
        {[
          { title: "Yeni Görev", icon: ListChecks, color: "border-orange-400", prompt: "Bugün için 'Rapor Hazırla' isimli yüksek öncelikli bir görev ekle." },
          { title: "Proje Atama", icon: Zap, color: "border-blue-400", prompt: "'Rapor Hazırla' görevini 'Mobil Uygulama' projesine ata." },
          { title: "Temizlik", icon: Trash2, color: "border-red-400", prompt: "'Eski Not' isimli notu siler misin?" }
        ].map((card, i) => (
          <button 
            key={i} 
            onClick={() => setInput(card.prompt)}
            className={`bg-white p-5 rounded-3xl border-l-8 ${card.color} shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all text-left group`}
          >
            <div className="flex items-center gap-2 mb-2">
              <card.icon size={18} className="text-[#4A3728] group-hover:scale-110 transition-transform" />
              <h5 className="font-bold text-[10px] uppercase tracking-wider text-[#4A3728]">{card.title}</h5>
            </div>
            <p className="text-[11px] text-gray-400 leading-snug line-clamp-2">{card.prompt}</p>
          </button>
        ))}
      </div>

      <div className="flex-1 bg-white rounded-[2.5rem] shadow-sm border border-gray-100 flex flex-col overflow-hidden relative">
        <div className="p-6 border-b flex items-center justify-between bg-gray-50/50">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-[1.2rem] bg-[#4A3728] flex items-center justify-center shadow-lg">
              <Sparkles size={22} className="text-amber-400" />
            </div>
            <div>
              <div className="font-black text-sm text-[#4A3728] tracking-tight">WorkNest Intelligence</div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-[9px] text-gray-400 font-black uppercase tracking-widest">Çalışıyor</span>
              </div>
            </div>
          </div>
          <button onClick={() => setMessages([{ role: 'assistant', content: 'Sohbet temizlendi.' }])} className="p-2 text-gray-300 hover:text-amber-600 transition-all">
            <RotateCcw size={18} />
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-auto p-8 space-y-8 custom-scrollbar">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
              <div className="flex flex-col gap-2 max-w-[80%]">
                <div className={`p-6 rounded-[2rem] shadow-sm relative ${
                  m.role === 'user' ? 'bg-[#4A3728] text-white rounded-tr-none' : 'bg-gray-50/80 text-[#4A3728] border border-gray-100 rounded-tl-none'
                }`}>
                  <div className="text-sm leading-relaxed">{m.content}</div>
                </div>
                
                {m.actions && m.actions.length > 0 && (
                  <div className="flex flex-col gap-2 mt-1">
                    {m.actions.map((action) => (
                      <div key={action.id} className="flex items-center gap-2">
                        {action.status === 'pending' ? (
                          <div className="flex gap-2 w-full">
                            <button 
                              onClick={() => executeAction(action, idx)}
                              className={`flex-1 flex items-center justify-center gap-2 py-3 border rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 ${
                                action.type.startsWith('delete') 
                                ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100' 
                                : action.type.startsWith('update') 
                                ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                                : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                              }`}
                            >
                              {getActionIcon(action)} {getActionLabel(action)}
                            </button>
                            <button onClick={() => cancelAction(action, idx)} className="p-3 bg-gray-50 text-gray-400 border border-gray-100 rounded-2xl hover:bg-red-50 hover:text-red-500 transition-all">
                              <X size={14} />
                            </button>
                          </div>
                        ) : action.status === 'completed' ? (
                          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-2xl text-[9px] font-black uppercase w-full">
                            <Check size={14} /> İşlem Başarılı
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-400 border border-gray-200 rounded-2xl text-[9px] font-black uppercase w-full">
                            <X size={14} /> İptal Edildi
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-gray-50 p-6 rounded-[2rem] rounded-tl-none flex items-center gap-4 border border-gray-100">
                <Loader2 size={16} className="animate-spin text-amber-500" />
                <span className="text-[10px] font-black text-gray-400 uppercase">İşleniyor...</span>
              </div>
            </div>
          )}
        </div>

        <div className="p-6 bg-gray-50/30 border-t">
          <div className="flex gap-4 bg-white p-2 rounded-[1.8rem] shadow-inner border border-gray-100 focus-within:border-amber-300 transition-all">
            <input 
              type="text" 
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder="Yeni görev ekle, notu sil veya proje ata..." 
              className="flex-1 bg-transparent px-4 py-3 outline-none text-sm font-medium text-[#4A3728]"
            />
            <button 
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="bg-[#4A3728] text-white p-4 rounded-[1.4rem] hover:bg-[#2D1E14] disabled:opacity-20 transition-all shadow-lg active:scale-95"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
