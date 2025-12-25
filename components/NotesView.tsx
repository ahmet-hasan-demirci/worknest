
import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, 
  Tag as TagIcon, 
  Plus, 
  Loader2, 
  NotebookPen, 
  Bold, 
  Italic, 
  List, 
  Save, 
  Trash2, 
  Edit2, 
  Eye, 
  Clock,
  AlertTriangle,
  X,
  Hash,
  Archive,
  Inbox,
  ArchiveRestore,
  Bell,
  BellOff,
  Calendar,
  Timer,
  Play,
  Pause,
  RotateCcw,
  Zap,
  GripVertical
} from 'lucide-react';
import { summarizeNote } from '../geminiService';
import { Note } from '../types';

interface NotesViewProps {
  notes: Note[];
  setNotes: React.Dispatch<React.SetStateAction<Note[]>>;
  deleteNote: (id: string) => void;
}

const NotesView: React.FC<NotesViewProps> = ({ notes, setNotes, deleteNote }) => {
  const [showArchived, setShowArchived] = useState(false);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState<string | null>(null);
  const [newTagInput, setNewTagInput] = useState('');
  const [showReminderPicker, setShowReminderPicker] = useState(false);
  const [draggedNoteId, setDraggedNoteId] = useState<string | null>(null);
  
  const editorRef = useRef<HTMLDivElement>(null);

  // Filtered list
  const filteredNotes = notes.filter(n => !!n.isArchived === showArchived);
  const selectedNote = notes.find(n => n.id === selectedNoteId);

  // Per-note Timer Interval Logic
  useEffect(() => {
    const timer = setInterval(() => {
      setNotes(prev => prev.map(n => {
        if (n.timerActive && n.timerSeconds !== undefined && n.timerSeconds > 0) {
          const newSeconds = n.timerSeconds - 1;
          if (newSeconds === 0) {
            // Timer finished
            return { ...n, timerSeconds: 0, timerActive: false };
          }
          return { ...n, timerSeconds: newSeconds };
        }
        return n;
      }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Auto-select first note when switching between archive/inbox
  useEffect(() => {
    if (!selectedNoteId || !filteredNotes.find(n => n.id === selectedNoteId)) {
      setSelectedNoteId(filteredNotes[0]?.id || null);
      setIsEditing(false);
    }
  }, [showArchived, notes.length]);

  // Sync editor content
  useEffect(() => {
    if (isEditing && editorRef.current && selectedNote) {
      if (editorRef.current.innerHTML !== selectedNote.content) {
        editorRef.current.innerHTML = selectedNote.content;
      }
    }
  }, [isEditing, selectedNoteId]);

  const handleSummarize = async () => {
    if (!selectedNote) return;
    setIsSummarizing(true);
    try {
      const summary = await summarizeNote(selectedNote.content);
      if (summary) {
        updateNote({ summary });
      }
    } catch (err) {
      console.error("AI özetleme hatası:", err);
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleAddNote = () => {
    const newNote: Note = {
      id: Math.random().toString(36).substr(2, 9),
      title: 'Yeni Not',
      content: '',
      tags: [],
      createdAt: Date.now(),
      isArchived: false
    };
    setNotes([newNote, ...notes]);
    setSelectedNoteId(newNote.id);
    setShowArchived(false);
    setIsEditing(true);
  };

  const updateNote = (fields: Partial<Note>) => {
    if (!selectedNoteId) return;
    setNotes(prev => prev.map(n => n.id === selectedNoteId ? { ...n, ...fields } : n));
  };

  const toggleArchive = (id: string) => {
    setNotes(prev => prev.map(n => n.id === id ? { ...n, isArchived: !n.isArchived } : n));
    if (selectedNoteId === id) {
      setSelectedNoteId(null);
      setIsEditing(false);
    }
  };

  // Drag and Drop Logic
  const handleDragStart = (id: string) => {
    setDraggedNoteId(id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (targetId: string) => {
    if (!draggedNoteId || draggedNoteId === targetId) return;

    const dragIndex = notes.findIndex(n => n.id === draggedNoteId);
    const dropIndex = notes.findIndex(n => n.id === targetId);

    const newNotes = [...notes];
    const [draggedNote] = newNotes.splice(dragIndex, 1);
    newNotes.splice(dropIndex, 0, draggedNote);

    setNotes(newNotes);
    setDraggedNoteId(null);
  };

  // Timer Handlers
  const startTimer = (seconds: number) => {
    updateNote({ timerSeconds: seconds, timerActive: true, lastTimerDuration: seconds });
  };
  const toggleTimerActive = () => {
    if (selectedNote?.timerSeconds === 0) return;
    updateNote({ timerActive: !selectedNote?.timerActive });
  };
  const resetTimer = () => {
    updateNote({ timerSeconds: undefined, timerActive: false, lastTimerDuration: undefined });
  };

  // Reminder Handlers
  const setReminder = (dateTimeString: string) => {
    if (!dateTimeString) return;
    const reminderTime = new Date(dateTimeString).getTime();
    updateNote({ reminderAt: reminderTime });
    setShowReminderPicker(false);
  };
  const setQuickReminder = (minutes: number) => {
    const time = Date.now() + minutes * 60000;
    updateNote({ reminderAt: time });
    setShowReminderPicker(false);
  };
  const clearReminder = () => {
    updateNote({ reminderAt: undefined });
    setShowReminderPicker(false);
  };

  const confirmDelete = () => {
    if (noteToDelete) {
      deleteNote(noteToDelete);
      if (selectedNoteId === noteToDelete) {
        setSelectedNoteId(null);
        setIsEditing(false);
      }
      setNoteToDelete(null);
    }
  };

  const execCommand = (command: string, value: string = '') => {
    document.execCommand(command, false, value);
    if (editorRef.current) {
      updateNote({ content: editorRef.current.innerHTML });
    }
  };

  const addTag = () => {
    if (!newTagInput.trim() || !selectedNote) return;
    const tag = newTagInput.trim().toLowerCase();
    if (!selectedNote.tags.includes(tag)) {
      updateNote({ tags: [...selectedNote.tags, tag] });
    }
    setNewTagInput('');
  };

  const removeTag = (tagToRemove: string) => {
    if (!selectedNote) return;
    updateNote({ tags: selectedNote.tags.filter(t => t !== tagToRemove) });
  };

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex gap-8 h-full min-h-[600px] animate-in fade-in duration-500 relative">
      {/* Delete Confirmation Modal */}
      {noteToDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-[2rem] p-8 max-w-sm w-full shadow-2xl border border-amber-100 flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-6">
              <AlertTriangle size={32} />
            </div>
            <h3 className="text-xl font-bold text-[#4A3728] mb-2">Notu Sil?</h3>
            <p className="text-gray-500 text-sm mb-8">Bu işlem geri alınamaz. Bu notu kalıcı olarak silmek istediğinizden emin misiniz?</p>
            <div className="flex gap-3 w-full">
              <button onClick={() => setNoteToDelete(null)} className="flex-1 py-3 px-4 bg-gray-50 text-gray-600 font-bold rounded-xl hover:bg-gray-100 transition-all">İptal</button>
              <button onClick={confirmDelete} className="flex-1 py-3 px-4 bg-red-500 text-white font-bold rounded-xl hover:bg-red-600 transition-all shadow-lg shadow-red-200">Evet, Sil</button>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar List */}
      <div className="w-1/3 space-y-4 overflow-y-auto pr-2 pb-10 custom-scrollbar flex flex-col">
        <div className="flex gap-2 mb-2 p-1 bg-gray-50 rounded-2xl border border-gray-100">
          <button onClick={() => setShowArchived(false)} className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${!showArchived ? 'bg-white shadow-sm text-amber-900' : 'text-gray-400 hover:text-gray-600'}`}>
            <Inbox size={14} /> Gelen Kutusu
          </button>
          <button onClick={() => setShowArchived(true)} className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${showArchived ? 'bg-white shadow-sm text-amber-900' : 'text-gray-400 hover:text-gray-600'}`}>
            <Archive size={14} /> Arşiv
          </button>
        </div>

        {!showArchived && (
          <button onClick={handleAddNote} className="group w-full flex items-center justify-center gap-3 py-4 bg-gradient-to-r from-amber-50 to-[#F5EFE7] border border-amber-200 text-amber-900 rounded-2xl hover:shadow-md transition-all duration-300">
            <div className="bg-[#8B5E3C] p-1.5 rounded-lg group-hover:scale-110 transition-transform shadow-sm"><Plus size={18} className="text-white" /></div>
            <span className="font-bold tracking-wide">Yeni Not Ekle</span>
          </button>
        )}
        
        {filteredNotes.length === 0 && (
          <div className="text-center py-20 text-gray-400 italic text-sm flex flex-col items-center gap-4">
            <NotebookPen size={48} className="opacity-10" />
            {showArchived ? 'Arşivlenmiş bir notunuz bulunmuyor.' : 'Henüz hiç notunuz yok.'}
          </div>
        )}

        <div className="space-y-4">
          {filteredNotes.map(note => (
            <div 
              key={note.id} 
              draggable
              onDragStart={() => handleDragStart(note.id)}
              onDragOver={handleDragOver}
              onDrop={() => handleDrop(note.id)}
              onClick={() => { setSelectedNoteId(note.id); setIsEditing(false); setShowReminderPicker(false); }} 
              className={`group p-6 rounded-2xl cursor-pointer transition-all border relative ${
                selectedNoteId === note.id ? 'bg-white border-amber-400 shadow-xl scale-[1.02] z-10' : 'bg-white border-gray-100 hover:border-amber-200 hover:shadow-sm'
              } ${draggedNoteId === note.id ? 'opacity-50' : ''}`}
            >
              {/* Drag Handle Icon for UX */}
              <div className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity">
                <GripVertical size={16} />
              </div>

              <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                 <button onClick={(e) => { e.stopPropagation(); toggleArchive(note.id); }} className="p-2 text-gray-400 hover:text-amber-600 bg-white rounded-lg shadow-sm border border-gray-50">{note.isArchived ? <ArchiveRestore size={16} /> : <Archive size={16} />}</button>
                 <button onClick={(e) => { e.stopPropagation(); setNoteToDelete(note.id); }} className="p-2 text-gray-300 hover:text-red-500 bg-white rounded-lg shadow-sm border border-gray-50"><Trash2 size={16} /></button>
              </div>
              <h4 className="font-bold mb-2 text-[#4A3728] pr-12 pl-2">{note.title || 'Başlıksız Not'}</h4>
              
              <div className="flex gap-2 mb-2 pl-2">
                {note.reminderAt && (
                  <div className="flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 bg-amber-50 text-amber-700 rounded border border-amber-100 uppercase">
                    <Bell size={9} /> {new Date(note.reminderAt).toLocaleDateString('tr-TR', {day: 'numeric', month: 'short'})}
                  </div>
                )}
                {note.timerSeconds !== undefined && (
                  <div className={`flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded border uppercase ${note.timerSeconds === 0 ? 'bg-red-50 text-red-600 border-red-100' : 'bg-blue-50 text-blue-700 border-blue-100'}`}>
                    <Timer size={9} /> {formatTime(note.timerSeconds)}
                  </div>
                )}
              </div>

              <div className="text-xs text-gray-400 line-clamp-2 mb-3 leading-relaxed pointer-events-none h-8 pl-2" dangerouslySetInnerHTML={{ __html: note.content || '<i>İçerik boş...</i>' }} />
              <div className="flex items-center justify-between mt-2 pl-2">
                <div className="flex flex-wrap gap-1 max-w-[70%]">{note.tags.map(t => <span key={t} className="text-[9px] px-1.5 py-0.5 bg-amber-50 text-amber-700 rounded border border-amber-100 font-bold uppercase">#{t}</span>)}</div>
                <div className="flex items-center gap-1 text-[10px] text-gray-300 whitespace-nowrap"><Clock size={10} /> {new Date(note.createdAt).toLocaleDateString('tr-TR')}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detail Content Area */}
      <div className="flex-1 bg-white rounded-[2rem] p-10 border border-gray-100 shadow-sm flex flex-col h-full relative overflow-hidden">
        {selectedNote ? (
          <>
            <div className="flex justify-between items-center mb-8 shrink-0">
              <div className="flex-1">
                {isEditing ? (
                  <input className="text-4xl font-bold text-[#4A3728] outline-none border-none bg-transparent w-full border-b-2 border-transparent focus:border-amber-100 pb-2 transition-all" value={selectedNote.title} onChange={(e) => updateNote({ title: e.target.value })} placeholder="Not Başlığı..." autoFocus />
                ) : (
                  <h2 className="text-4xl font-bold text-[#4A3728] leading-tight">{selectedNote.title || 'Başlıksız Not'}</h2>
                )}
              </div>
              
              <div className="flex gap-3 shrink-0 ml-4">
                <div className="relative">
                  <button onClick={() => setShowReminderPicker(!showReminderPicker)} className={`p-3 rounded-2xl transition-all border border-gray-100 ${selectedNote.reminderAt ? 'bg-amber-100 text-amber-800 border-amber-200' : 'bg-gray-50 text-gray-400 hover:text-amber-600 hover:bg-amber-50'}`}>
                    <Bell size={22} />
                  </button>

                  {showReminderPicker && (
                    <div className="absolute right-0 top-14 w-64 bg-white rounded-3xl shadow-2xl border border-gray-100 p-5 z-[50] animate-in zoom-in-95">
                      <h5 className="text-[10px] font-bold text-[#4A3728] mb-4 uppercase tracking-widest flex items-center gap-2"><Zap size={14} className="text-amber-600" /> Akıllı Hatırlatıcı</h5>
                      <div className="grid grid-cols-2 gap-2 mb-4">
                        <button onClick={() => setQuickReminder(15)} className="text-[9px] font-bold py-2 bg-amber-50 text-amber-800 rounded-xl hover:bg-amber-100 border border-amber-100">15 DK SONRA</button>
                        <button onClick={() => setQuickReminder(60)} className="text-[9px] font-bold py-2 bg-amber-50 text-amber-800 rounded-xl hover:bg-amber-100 border border-amber-100">1 SAAT SONRA</button>
                        <button onClick={() => setQuickReminder(24 * 60)} className="text-[9px] font-bold py-2 bg-amber-50 text-amber-800 rounded-xl hover:bg-amber-100 border border-amber-100 col-span-2 uppercase">Yarın Bu Saatte</button>
                      </div>
                      <div className="text-[9px] font-bold text-gray-400 mb-2 uppercase tracking-tight">Özel Tarih Seç</div>
                      <input type="datetime-local" className="w-full text-xs p-2.5 bg-gray-50 border border-gray-100 rounded-xl mb-4 outline-none focus:border-amber-200" onChange={(e) => setReminder(e.target.value)} />
                      <div className="flex gap-2">
                        {selectedNote.reminderAt && <button onClick={clearReminder} className="flex-1 py-2 bg-red-50 text-red-600 text-[10px] font-bold rounded-xl border border-red-100">TEMİZLE</button>}
                        <button onClick={() => setShowReminderPicker(false)} className="flex-1 py-2 bg-gray-100 text-gray-400 text-[10px] font-bold rounded-xl">KAPAT</button>
                      </div>
                    </div>
                  )}
                </div>

                <button onClick={() => setIsEditing(!isEditing)} className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold transition-all shadow-sm ${isEditing ? 'bg-amber-600 text-white hover:bg-amber-700' : 'bg-[#4A3728] text-white hover:bg-[#634a36]'}`}>
                  {isEditing ? <Eye size={18} /> : <Edit2 size={18} />} {isEditing ? 'Önizle' : 'Düzenle'}
                </button>
              </div>
            </div>

            {/* Tags & Timer Info Bar */}
            <div className="flex flex-wrap gap-4 mb-8 items-center shrink-0">
               <div className="flex flex-wrap gap-2 items-center">
                  <div className="bg-amber-50 p-2 rounded-xl text-amber-700"><Hash size={16} /></div>
                  {selectedNote.tags.map(tag => (
                    <div key={tag} className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 text-[#4A3728] text-xs font-bold rounded-xl border border-gray-100">
                      {tag} {isEditing && <button onClick={() => removeTag(tag)} className="text-gray-400 hover:text-red-500"><X size={14} /></button>}
                    </div>
                  ))}
                  {isEditing && (
                    <div className="flex items-center gap-2 ml-2">
                      <input type="text" placeholder="Etiket..." value={newTagInput} onChange={(e) => setNewTagInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addTag()} className="text-xs text-[#4A3728] bg-transparent border-b border-gray-100 outline-none w-20 py-1 focus:border-amber-300 font-medium" />
                      <button onClick={addTag} className="p-1 text-amber-600 hover:bg-amber-50 rounded-lg"><Plus size={16} /></button>
                    </div>
                  )}
               </div>

               {/* Timer Widget */}
               <div className="h-6 w-px bg-gray-100 mx-2" />
               <div className="flex items-center gap-3 bg-gray-50/50 px-4 py-2 rounded-2xl border border-gray-100 group transition-all hover:bg-white hover:shadow-sm">
                  <Timer size={18} className={selectedNote.timerActive ? 'text-amber-600 animate-pulse' : 'text-gray-400'} />
                  {selectedNote.timerSeconds !== undefined ? (
                    <div className="flex items-center gap-3">
                      <span className={`text-sm font-mono font-bold ${selectedNote.timerSeconds === 0 ? 'text-red-500 animate-bounce' : 'text-[#4A3728]'}`}>
                        {formatTime(selectedNote.timerSeconds)}
                      </span>
                      <div className="flex gap-1">
                        <button onClick={toggleTimerActive} className="p-1.5 bg-white rounded-lg shadow-sm border border-gray-100 hover:text-amber-600">
                          {selectedNote.timerActive ? <Pause size={12} /> : <Play size={12} />}
                        </button>
                        <button onClick={resetTimer} className="p-1.5 bg-white rounded-lg shadow-sm border border-gray-100 hover:text-red-600">
                          <RotateCcw size={12} />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-1.5">
                      <button onClick={() => startTimer(25 * 60)} className="text-[10px] font-bold px-2 py-1 bg-white rounded-lg border border-gray-100 hover:bg-amber-50 hover:text-amber-700 transition-colors uppercase">Pomodoro</button>
                      <button onClick={() => startTimer(15 * 60)} className="text-[10px] font-bold px-2 py-1 bg-white rounded-lg border border-gray-100 hover:bg-amber-50 hover:text-amber-700 transition-colors uppercase">Kısa Ara</button>
                    </div>
                  )}
               </div>
            </div>

            {/* AI Summary Section */}
            {selectedNote.summary && (
              <div className="mb-8 p-6 bg-gradient-to-br from-amber-50 to-orange-50 rounded-3xl border border-amber-100 shadow-inner relative group animate-in slide-in-from-top-4 shrink-0">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 text-amber-800 font-bold text-sm"><Sparkles size={16} className="text-amber-600 animate-pulse" /> AI Özeti</div>
                  {!isEditing && <button onClick={handleSummarize} disabled={isSummarizing} className="text-[10px] text-amber-700 underline font-bold disabled:opacity-50">Yenile</button>}
                </div>
                <p className="text-sm text-amber-900 leading-relaxed italic pr-10">"{selectedNote.summary}"</p>
              </div>
            )}

            {isEditing ? (
              <div className="flex flex-col flex-1 overflow-hidden">
                <div className="flex gap-2 mb-6 pb-4 border-b border-gray-50 items-center shrink-0">
                  <button onMouseDown={(e) => { e.preventDefault(); execCommand('bold'); }} className="p-3 hover:bg-amber-50 hover:text-amber-700 rounded-xl text-gray-400 transition-colors"><Bold size={20} /></button>
                  <button onMouseDown={(e) => { e.preventDefault(); execCommand('italic'); }} className="p-3 hover:bg-amber-50 hover:text-amber-700 rounded-xl text-gray-400 transition-colors"><Italic size={20} /></button>
                  <button onMouseDown={(e) => { e.preventDefault(); execCommand('insertUnorderedList'); }} className="p-3 hover:bg-amber-50 hover:text-amber-700 rounded-xl text-gray-400 transition-colors"><List size={20} /></button>
                  <div className="w-px h-6 bg-gray-100 mx-2" />
                  <div className="flex-1" />
                  <button onClick={handleSummarize} disabled={isSummarizing} className="flex items-center gap-2 px-5 py-2.5 bg-amber-50 text-amber-700 rounded-2xl hover:bg-amber-100 transition-colors text-xs font-bold disabled:opacity-50 shadow-sm">
                    {isSummarizing ? <Loader2 className="animate-spin" size={14} /> : <Sparkles size={14} />} AI ile Analiz Et
                  </button>
                </div>
                
                <div ref={editorRef} contentEditable onInput={(e) => updateNote({ content: (e.target as HTMLDivElement).innerHTML })} className="flex-1 w-full outline-none text-[#4A3728] leading-relaxed text-xl bg-transparent overflow-y-auto custom-scrollbar focus:ring-0 pb-20" data-placeholder="Neler düşünüyorsun? Buraya yazabilirsin..." />
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto pr-4 custom-scrollbar">
                <div className="text-xl text-[#4A3728] leading-loose whitespace-pre-wrap rich-text-preview pb-20" dangerouslySetInnerHTML={{ __html: selectedNote.content || '<div class="text-gray-300 italic">İçerik bulunmuyor.</div>' }} />
                {!selectedNote.summary && !isSummarizing && selectedNote.content && (
                   <div className="mt-12 text-center border-t border-gray-50 pt-8 pb-10">
                     <button onClick={handleSummarize} className="inline-flex items-center gap-3 px-10 py-4 bg-[#8B5E3C] text-white rounded-2xl hover:bg-[#4A3728] transition-all font-bold shadow-lg hover:shadow-xl hover:-translate-y-1"><Sparkles size={20} /> AI ile Bu Notu Özetle</button>
                   </div>
                )}
              </div>
            )}
            
            {/* Bottom Info Bar */}
            {!isEditing && selectedNote.content && (
              <div className="absolute bottom-0 left-0 right-0 bg-white/80 backdrop-blur-sm px-10 py-6 border-t border-gray-50 flex justify-between items-center text-gray-400 text-[10px] font-bold uppercase tracking-widest z-20">
                <div className="flex gap-6">
                  <span className="flex items-center gap-2"><Clock size={14} /> {new Date(selectedNote.createdAt).toLocaleTimeString('tr-TR')}</span>
                  <button onClick={() => toggleArchive(selectedNote.id)} className="flex items-center gap-2 hover:text-amber-800 transition-colors">{selectedNote.isArchived ? <ArchiveRestore size={14} /> : <Archive size={14} />} {selectedNote.isArchived ? 'Geri Yükle' : 'Arşive Gönder'}</button>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${selectedNote.timerActive ? 'bg-blue-500 animate-pulse' : (selectedNote.timerSeconds === 0 ? 'bg-red-500' : 'bg-green-500')}`}></span>
                  {selectedNote.timerActive ? 'Zamanlayıcı Aktif' : (selectedNote.timerSeconds === 0 ? 'Süre Doldu' : 'Sistem Hazır')}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-200 space-y-6">
            <div className="bg-gray-50 p-12 rounded-[2.5rem] shadow-inner"><NotebookPen size={120} className="opacity-10" /></div>
            <div className="text-center">
              <h3 className="text-2xl font-bold text-gray-400 mb-2">{showArchived ? 'Arşivin Boş Görünüyor' : 'Not Defterin Boş Görünüyor'}</h3>
              <p className="max-w-xs mx-auto italic text-sm text-gray-300 leading-relaxed">{showArchived ? 'Burada henüz arşivlenmiş bir notun yok.' : 'Yeni bir fikir mi var? Hemen sol taraftaki butona basarak ilk notunu oluştur.'}</p>
            </div>
            {!showArchived && <button onClick={handleAddNote} className="px-10 py-4 bg-[#F5EFE7] text-amber-800 rounded-2xl font-bold border border-amber-200 hover:bg-amber-100 transition-all shadow-sm">Hemen Başlayın</button>}
          </div>
        )}
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        [contenteditable]:empty:before { content: attr(data-placeholder); color: #d1d5db; cursor: text; font-style: italic; }
        .rich-text-preview ul, [contenteditable] ul { list-style-type: disc; padding-left: 1.5rem; margin: 1rem 0; }
        .rich-text-preview b, .rich-text-preview strong { font-weight: 700; color: #4A3728; }
        .rich-text-preview i, .rich-text-preview em { font-style: italic; }
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #f1f1f1; border-radius: 10px; }
      `}} />
    </div>
  );
};

export default NotesView;
