
import React, { useState, useMemo } from 'react';
import { Task, TaskStatus, TaskPriority, SubTask, Project } from '../types';
import { 
  MoreVertical, 
  Clock, 
  Bell, 
  Plus, 
  Filter, 
  Search, 
  ChevronRight, 
  CheckCircle2, 
  Circle, 
  Calendar,
  AlertCircle,
  X,
  Trash2,
  Check,
  LayoutGrid,
  Trophy,
  FolderKanban
} from 'lucide-react';

interface TasksViewProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  projects: Project[];
}

const TasksView: React.FC<TasksViewProps> = ({ tasks, setTasks, projects }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'Hepsi'>('Hepsi');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const columns = [
    { id: TaskStatus.TODO, title: 'Bekliyor', bgColor: 'bg-amber-50', textColor: 'text-amber-800', borderColor: 'border-amber-100' },
    { id: TaskStatus.IN_PROGRESS, title: 'Devam Ediyor', bgColor: 'bg-blue-50', textColor: 'text-blue-800', borderColor: 'border-blue-100' },
    { id: TaskStatus.COMPLETED, title: 'Tamamlandı', bgColor: 'bg-emerald-50', textColor: 'text-emerald-800', borderColor: 'border-emerald-100' },
  ];

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           task.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPriority = priorityFilter === 'Hepsi' || task.priority === priorityFilter;
      return matchesSearch && matchesPriority;
    });
  }, [tasks, searchTerm, priorityFilter]);

  const selectedTask = useMemo(() => tasks.find(t => t.id === selectedTaskId), [tasks, selectedTaskId]);

  const moveTask = (taskId: string, newStatus: TaskStatus) => {
    setTasks(prev => prev.map(t => t.id === taskId ? {...t, status: newStatus} : t));
  };

  const updateTask = (taskId: string, fields: Partial<Task>) => {
    setTasks(prev => prev.map(t => t.id === taskId ? {...t, ...fields} : t));
  };

  const deleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
    setSelectedTaskId(null);
  };

  const addTaskToCol = (status: TaskStatus) => {
    const newTask: Task = {
      id: Math.random().toString(36).substr(2, 9),
      title: 'Yeni Görev',
      description: 'Görev detaylarını buraya ekleyin...',
      status,
      priority: TaskPriority.MEDIUM,
      subtasks: [],
      createdAt: Date.now()
    };
    setTasks(prev => [newTask, ...prev]);
    setSelectedTaskId(newTask.id);
  };

  const toggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        return {
          ...t,
          subtasks: t.subtasks.map(st => st.id === subtaskId ? {...st, isCompleted: !st.isCompleted} : st)
        };
      }
      return t;
    }));
  };

  const addSubtask = (taskId: string, title: string) => {
    if (!title.trim()) return;
    const newSub: SubTask = { id: Math.random().toString(36).substr(2, 5), title, isCompleted: false };
    setTasks(prev => prev.map(t => t.id === taskId ? {...t, subtasks: [...t.subtasks, newSub]} : t));
  };

  const removeSubtask = (taskId: string, subtaskId: string) => {
    setTasks(prev => prev.map(t => t.id === taskId ? {...t, subtasks: t.subtasks.filter(st => st.id !== subtaskId)} : t));
  };

  const getPriorityClasses = (priority: TaskPriority) => {
    switch (priority) {
      case TaskPriority.URGENT: return 'bg-red-500 text-white shadow-sm';
      case TaskPriority.HIGH: return 'bg-orange-500 text-white shadow-sm';
      case TaskPriority.MEDIUM: return 'bg-amber-500 text-white shadow-sm';
      case TaskPriority.LOW: return 'bg-emerald-500 text-white shadow-sm';
      default: return 'bg-gray-400 text-white';
    }
  };

  const calculateProgress = (task: Task) => {
    if (task.subtasks.length === 0) return task.status === TaskStatus.COMPLETED ? 100 : 0;
    const completed = task.subtasks.filter(s => s.isCompleted).length;
    return Math.round((completed / task.subtasks.length) * 100);
  };

  const getProjectName = (projectId?: string) => {
    if (!projectId) return null;
    return projects.find(p => p.id === projectId)?.name || null;
  };

  return (
    <div className="space-y-6 h-full flex flex-col relative select-none">
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/50 p-4 rounded-3xl border border-gray-100 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-amber-100 text-amber-900 rounded-2xl">
            <LayoutGrid size={24} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-[#4A3728]">İş Akışım</h3>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-widest">Görev ve Operasyon Takibi</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-amber-600 transition-colors" size={16} />
            <input 
              type="text" 
              placeholder="Görevlerde ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2.5 bg-white border border-gray-100 rounded-2xl text-sm focus:ring-2 focus:ring-amber-200 outline-none w-48 md:w-64 transition-all shadow-sm"
            />
          </div>
          <div className="flex items-center gap-1.5 bg-white/80 p-1 rounded-2xl border border-gray-100 shadow-sm">
            {['Hepsi', TaskPriority.URGENT, TaskPriority.HIGH].map(p => (
              <button 
                key={p}
                onClick={() => setPriorityFilter(p as any)}
                className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase transition-all tracking-wider ${priorityFilter === p ? 'bg-[#4A3728] text-white shadow-md' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Kanban Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 flex-1 overflow-hidden min-h-0">
        {columns.map(col => {
          const colTasks = filteredTasks.filter(t => t.status === col.id);
          return (
            <div 
              key={col.id} 
              className="bg-gray-50/60 rounded-[2.5rem] p-6 flex flex-col min-h-0 border border-gray-100/50"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                const taskId = e.dataTransfer.getData('taskId');
                moveTask(taskId, col.id);
              }}
            >
              <div className="flex items-center justify-between mb-6 shrink-0 px-2">
                <div className="flex items-center gap-3">
                   <div className={`w-2 h-2 rounded-full ${col.id === TaskStatus.TODO ? 'bg-amber-400' : col.id === TaskStatus.IN_PROGRESS ? 'bg-blue-400' : 'bg-emerald-400'}`}></div>
                   <span className={`text-[11px] font-black uppercase tracking-[0.2em] text-[#4A3728]/70`}>
                    {col.title}
                  </span>
                </div>
                <span className="bg-white/80 px-2.5 py-1 rounded-lg border border-gray-100 text-[#4A3728] text-[10px] font-black shadow-sm">{colTasks.length}</span>
              </div>

              <div className="space-y-5 overflow-y-auto pr-2 custom-scrollbar flex-1 pb-4">
                {colTasks.map(task => {
                  const progress = calculateProgress(task);
                  const projectName = getProjectName(task.projectId);
                  return (
                    <div 
                      key={task.id}
                      onClick={() => setSelectedTaskId(task.id)}
                      className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 hover:shadow-xl hover:border-amber-100 hover:-translate-y-1 transition-all duration-300 cursor-pointer group active:scale-[0.98] relative overflow-hidden"
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('taskId', task.id);
                        e.dataTransfer.effectAllowed = 'move';
                      }}
                    >
                      {/* Priority Strip */}
                      <div className={`absolute top-0 left-0 w-1.5 h-full ${task.priority === TaskPriority.URGENT ? 'bg-red-500' : task.priority === TaskPriority.HIGH ? 'bg-orange-500' : task.priority === TaskPriority.MEDIUM ? 'bg-amber-500' : 'bg-emerald-500'} opacity-90`} />
                      
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1.5">
                            <div className={`text-[9px] font-black uppercase tracking-widest ${task.priority === TaskPriority.URGENT ? 'text-red-500' : 'text-gray-400'}`}>
                              {task.priority} Öncelik
                            </div>
                            {projectName && (
                              <div className="bg-amber-50 text-amber-800 text-[8px] font-black px-1.5 py-0.5 rounded-md border border-amber-100 uppercase tracking-tighter flex items-center gap-1">
                                <FolderKanban size={8} /> {projectName}
                              </div>
                            )}
                          </div>
                          <h5 className="font-bold text-[#4A3728] text-[15px] leading-tight group-hover:text-amber-900 transition-colors">{task.title}</h5>
                        </div>
                        <div className="bg-gray-50 p-2 rounded-xl text-gray-300 group-hover:text-amber-600 group-hover:bg-amber-50 transition-all ml-2">
                          <ChevronRight size={16} />
                        </div>
                      </div>

                      <p className="text-[12px] text-gray-500 mb-5 line-clamp-2 leading-relaxed">{task.description}</p>
                      
                      {/* Progress Bar */}
                      {(task.subtasks.length > 0 || task.status === TaskStatus.COMPLETED) && (
                        <div className="mb-5 bg-gray-50/50 p-3 rounded-2xl border border-gray-50">
                          <div className="flex justify-between items-center text-[9px] font-black text-gray-400 uppercase mb-2 tracking-tighter">
                            <span className="flex items-center gap-1"><Trophy size={10} className={progress === 100 ? 'text-amber-500' : ''} /> Tamamlanma</span>
                            <span className={progress === 100 ? 'text-emerald-600' : 'text-amber-700'}>{progress}%</span>
                          </div>
                          <div className="w-full bg-gray-200/50 h-1.5 rounded-full overflow-hidden">
                            <div 
                              className={`h-full transition-all duration-700 ease-out ${progress === 100 ? 'bg-emerald-500' : 'bg-amber-500'}`} 
                              style={{ width: `${progress}%` }} 
                            />
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-4 border-t border-gray-50/80">
                        <div className="flex items-center gap-3">
                          {task.dueDate && (
                            <div className={`flex items-center gap-1.5 text-[9px] font-black uppercase tracking-tight px-2 py-1 rounded-lg ${task.dueDate < Date.now() && task.status !== TaskStatus.COMPLETED ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-700'}`}>
                              <Calendar size={10} />
                              {new Date(task.dueDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}
                            </div>
                          )}
                          {task.subtasks.length > 0 && (
                            <div className="flex items-center gap-1 text-gray-400 text-[10px] font-bold">
                               <CheckCircle2 size={12} className={task.subtasks.every(s => s.isCompleted) ? 'text-emerald-500' : 'text-gray-300'} />
                               {task.subtasks.filter(s => s.isCompleted).length}/{task.subtasks.length}
                            </div>
                          )}
                        </div>
                        <div className="w-7 h-7 rounded-full bg-amber-100 border border-white shadow-sm flex items-center justify-center text-[9px] font-black text-amber-900">AY</div>
                      </div>
                    </div>
                  );
                })}
                
                <button 
                  onClick={() => addTaskToCol(col.id)}
                  className="w-full py-6 border-2 border-dashed border-gray-200/50 rounded-[2rem] flex flex-col items-center justify-center text-gray-300 hover:border-amber-300/50 hover:bg-amber-50/30 hover:text-amber-400 transition-all group gap-2"
                >
                  <Plus size={24} className="group-hover:scale-110 transition-transform bg-white p-1 rounded-full shadow-sm" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Yeni Görev Ekle</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Task Detail Modal */}
      {selectedTask && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-[#4A3728]/20 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.14)] flex flex-col max-h-[92vh] overflow-hidden border border-white/50 animate-in zoom-in-95 duration-300">
            {/* Modal Header */}
            <div className="p-10 pb-6 flex items-start justify-between bg-gradient-to-b from-gray-50/50 to-transparent">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-3 mb-4">
                  <div className="relative">
                    <select 
                      value={selectedTask.status} 
                      onChange={(e) => moveTask(selectedTask.id, e.target.value as TaskStatus)}
                      className="text-[10px] font-black uppercase tracking-widest px-4 py-2 bg-white border border-gray-100 rounded-xl outline-none cursor-pointer hover:border-amber-200 transition-all shadow-sm appearance-none pr-8"
                    >
                      {columns.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                    </select>
                    <ChevronRight size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 rotate-90 pointer-events-none" />
                  </div>
                  
                  <div className="relative">
                    <select 
                      value={selectedTask.priority} 
                      onChange={(e) => updateTask(selectedTask.id, { priority: e.target.value as TaskPriority })}
                      className={`text-[10px] font-black uppercase tracking-widest px-4 py-2 border rounded-xl outline-none cursor-pointer transition-all shadow-sm appearance-none pr-8 ${getPriorityClasses(selectedTask.priority)}`}
                    >
                      {Object.values(TaskPriority).map(p => <option key={p} value={p}>{p} Öncelik</option>)}
                    </select>
                    <ChevronRight size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-white rotate-90 pointer-events-none" />
                  </div>

                  <div className="relative">
                    <select 
                      value={selectedTask.projectId || ''} 
                      onChange={(e) => updateTask(selectedTask.id, { projectId: e.target.value || undefined })}
                      className="text-[10px] font-black uppercase tracking-widest px-4 py-2 bg-amber-50 text-amber-800 border border-amber-100 rounded-xl outline-none cursor-pointer hover:bg-amber-100 transition-all shadow-sm appearance-none pr-8"
                    >
                      <option value="">Proje Yok</option>
                      {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                    <FolderKanban size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-amber-600 pointer-events-none" />
                  </div>
                </div>
                <input 
                  value={selectedTask.title}
                  onChange={(e) => updateTask(selectedTask.id, { title: e.target.value })}
                  placeholder="Görev Başlığı"
                  className="text-4xl font-black text-[#4A3728] outline-none border-none bg-transparent w-full placeholder:text-gray-200"
                />
              </div>
              <div className="flex gap-2 ml-4">
                <button 
                  onClick={() => { if(confirm('Bu görevi silmek istediğinize emin misiniz?')) deleteTask(selectedTask.id); }} 
                  className="p-4 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all"
                  title="Sil"
                >
                  <Trash2 size={22} />
                </button>
                <button 
                  onClick={() => setSelectedTaskId(null)} 
                  className="p-4 text-gray-300 hover:text-amber-800 hover:bg-amber-50 rounded-2xl transition-all"
                  title="Kapat"
                >
                  <X size={22} />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-10 pt-2 custom-scrollbar space-y-10">
              {/* Description Section */}
              <div className="space-y-4">
                <h6 className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
                  <div className="w-1 h-3 bg-amber-400 rounded-full"></div> Açıklama
                </h6>
                <textarea 
                  value={selectedTask.description}
                  onChange={(e) => updateTask(selectedTask.id, { description: e.target.value })}
                  className="w-full h-40 p-6 bg-gray-50/50 border border-gray-100 rounded-[2rem] text-[15px] text-[#4A3728] leading-relaxed resize-none outline-none focus:border-amber-200 focus:bg-white transition-all shadow-inner"
                  placeholder="Bu görev hakkında detaylı bilgi verin..."
                />
              </div>

              {/* Due Date & Progress */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-4">
                   <h6 className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
                     <div className="w-1 h-3 bg-blue-400 rounded-full"></div> Teslim Tarihi
                   </h6>
                   <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                     <Calendar size={20} className="text-amber-600" />
                     <input 
                       type="date" 
                       value={selectedTask.dueDate ? new Date(selectedTask.dueDate).toISOString().split('T')[0] : ''}
                       onChange={(e) => updateTask(selectedTask.id, { dueDate: e.target.value ? new Date(e.target.value).getTime() : undefined })}
                       className="text-sm font-bold text-[#4A3728] bg-transparent outline-none cursor-pointer flex-1"
                     />
                   </div>
                </div>
                <div className="flex flex-col items-end justify-center">
                   <h6 className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4">Mevcut İlerleme</h6>
                   <div className="text-5xl font-black text-amber-800 tracking-tighter">{calculateProgress(selectedTask)}<span className="text-2xl text-amber-400 ml-1">%</span></div>
                </div>
              </div>

              {/* Subtasks Section */}
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h6 className="text-[11px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
                    <div className="w-1 h-3 bg-emerald-400 rounded-full"></div> Alt Görevler
                  </h6>
                  <span className="text-[10px] font-black bg-gray-100 px-3 py-1 rounded-full text-gray-500">
                    {selectedTask.subtasks.filter(s => s.isCompleted).length} / {selectedTask.subtasks.length}
                  </span>
                </div>
                <div className="space-y-3">
                  {selectedTask.subtasks.map(st => (
                    <div key={st.id} className="group flex items-center gap-4 p-5 bg-white border border-gray-100 rounded-2xl hover:border-amber-200 hover:shadow-md transition-all">
                      <button onClick={() => toggleSubtask(selectedTask.id, st.id)} className="shrink-0">
                        {st.isCompleted ? (
                          <div className="bg-emerald-500 text-white p-1 rounded-full"><Check size={14} /></div>
                        ) : (
                          <div className="w-6 h-6 rounded-full border-2 border-gray-200 hover:border-amber-400 transition-colors" />
                        )}
                      </button>
                      <input 
                        value={st.title} 
                        onChange={(e) => {
                          const newSubs = selectedTask.subtasks.map(s => s.id === st.id ? {...s, title: e.target.value} : s);
                          updateTask(selectedTask.id, { subtasks: newSubs });
                        }}
                        className={`flex-1 text-[14px] outline-none bg-transparent ${st.isCompleted ? 'text-gray-300 line-through' : 'text-[#4A3728] font-bold'}`}
                      />
                      <button 
                        onClick={() => removeSubtask(selectedTask.id, st.id)} 
                        className="opacity-0 group-hover:opacity-100 p-2 text-gray-300 hover:text-red-500 transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                  <div className="flex items-center gap-4 p-5 bg-amber-50/30 border-2 border-dashed border-amber-200/50 rounded-2xl group-focus-within:border-amber-400 transition-all">
                    <Plus size={20} className="text-amber-400" />
                    <input 
                      type="text"
                      placeholder="Yeni bir alt görev tanımlayın..."
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          addSubtask(selectedTask.id, (e.target as HTMLInputElement).value);
                          (e.target as HTMLInputElement).value = '';
                        }
                      }}
                      className="flex-1 bg-transparent outline-none text-[14px] text-[#4A3728] font-bold placeholder:text-amber-300"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-10 pt-6 border-t border-gray-50 flex justify-between items-center bg-gray-50/30">
              <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                 <AlertCircle size={14} className="text-amber-500" /> Gerçek zamanlı senkronize edildi
              </div>
              <button 
                onClick={() => setSelectedTaskId(null)}
                className="px-10 py-4 bg-[#4A3728] text-white rounded-2xl font-black hover:bg-[#2D1E14] transition-all flex items-center gap-3 shadow-xl hover:shadow-2xl active:scale-95"
              >
                <Check size={20} /> Kaydet ve Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #E5E1DA; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #D2CEC4; }
        
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .animate-in { animation: fadeIn 0.3s ease-out; }
      `}} />
    </div>
  );
};

export default TasksView;
