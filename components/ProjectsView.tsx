
import React, { useState, useMemo } from 'react';
import { Project, Task, TaskStatus, TaskPriority } from '../types';
import { 
  ChevronRight, 
  Target, 
  LayoutGrid, 
  Calendar, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  MoreVertical,
  Activity,
  ListTodo
} from 'lucide-react';

interface ProjectsViewProps {
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
}

const ProjectsView: React.FC<ProjectsViewProps> = ({ projects, setProjects, tasks, setTasks }) => {
  const [activeProjectMenu, setActiveProjectMenu] = useState<string | null>(null);

  const handleAddProject = () => {
    const newProject: Project = {
      id: Math.random().toString(36).substr(2, 9),
      name: 'Yeni Stratejik Hedef',
      description: 'Bu projenin vizyonunu ve ana hedeflerini tanımlayın...',
      progress: 0,
      status: 'active'
    };
    setProjects([newProject, ...projects]);
  };

  const deleteProject = (id: string) => {
    if (confirm('Bu projeyi ve ilişkili görev bağlantılarını silmek istediğinize emin misiniz?')) {
      setProjects(prev => prev.filter(p => p.id !== id));
      // Optionally unlink tasks
      setTasks(prev => prev.map(t => t.projectId === id ? { ...t, projectId: undefined } : t));
    }
  };

  const getProjectTasks = (projectId: string) => {
    return tasks.filter(t => t.projectId === projectId);
  };

  const calculateDynamicProgress = (projectId: string) => {
    const projectTasks = getProjectTasks(projectId);
    if (projectTasks.length === 0) return 0;
    const completed = projectTasks.filter(t => t.status === TaskStatus.COMPLETED).length;
    return Math.round((completed / projectTasks.length) * 100);
  };

  const addQuickTask = (projectId: string, title: string) => {
    if (!title.trim()) return;
    const newTask: Task = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      description: '',
      status: TaskStatus.TODO,
      priority: TaskPriority.MEDIUM,
      projectId,
      subtasks: [],
      createdAt: Date.now()
    };
    setTasks(prev => [newTask, ...prev]);
  };

  return (
    <div className="space-y-8 h-full animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-3xl font-black text-[#4A3728] tracking-tight">Proje Portföyü</h3>
          <p className="text-sm text-gray-500 font-medium uppercase tracking-[0.2em] mt-1">Stratejik Hedef Yönetimi</p>
        </div>
        <button 
          onClick={handleAddProject}
          className="bg-[#4A3728] text-white px-8 py-4 rounded-[2rem] font-black flex items-center gap-3 hover:bg-[#2D1E14] transition-all shadow-xl hover:shadow-2xl active:scale-95 group"
        >
          <div className="bg-amber-400 p-1 rounded-lg text-[#4A3728] group-hover:rotate-90 transition-transform">
            <Plus size={18} />
          </div>
          Yeni Proje Başlat
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: Project Cards */}
        <div className="lg:col-span-8 space-y-6">
          {projects.length === 0 ? (
            <div className="bg-white rounded-[3rem] p-20 border-2 border-dashed border-gray-100 flex flex-col items-center text-center">
               <div className="bg-gray-50 p-10 rounded-full mb-6">
                 <Target size={60} className="text-gray-200" />
               </div>
               <h4 className="text-xl font-bold text-gray-400">Henüz bir projeniz yok</h4>
               <p className="text-sm text-gray-300 mt-2 max-w-xs">Büyük hedeflerinizi projelere dönüştürerek daha organize çalışın.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {projects.map(project => {
                const projectTasks = getProjectTasks(project.id);
                const progress = calculateDynamicProgress(project.id);
                const isUrgent = projectTasks.some(t => t.priority === TaskPriority.URGENT && t.status !== TaskStatus.COMPLETED);

                return (
                  <div key={project.id} className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-500 relative group overflow-hidden">
                    {isUrgent && (
                      <div className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-black px-6 py-1 rotate-45 translate-x-6 translate-y-2 uppercase tracking-tighter">
                        KRİTİK
                      </div>
                    )}
                    
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex-1 mr-8">
                        <div className="flex items-center gap-3 mb-2">
                          <div className={`w-3 h-3 rounded-full ${progress === 100 ? 'bg-emerald-500' : 'bg-amber-400'}`}></div>
                          <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                            {progress === 100 ? 'Tamamlandı' : 'Aktif Süreç'}
                          </span>
                        </div>
                        <input 
                          className="text-2xl font-black text-[#4A3728] outline-none border-none bg-transparent w-full placeholder:text-gray-200"
                          value={project.name}
                          onChange={(e) => setProjects(projects.map(p => p.id === project.id ? {...p, name: e.target.value} : p))}
                        />
                        <textarea 
                          className="text-sm text-gray-500 w-full outline-none border-none bg-transparent resize-none h-12 mt-2 leading-relaxed"
                          value={project.description}
                          onChange={(e) => setProjects(projects.map(p => p.id === project.id ? {...p, description: e.target.value} : p))}
                          placeholder="Proje vizyonunu buraya yazın..."
                        />
                      </div>
                      
                      <div className="flex flex-col items-end gap-4">
                        <div className="relative">
                          <button 
                            onClick={() => setActiveProjectMenu(activeProjectMenu === project.id ? null : project.id)}
                            className="p-3 bg-gray-50 rounded-2xl text-gray-400 hover:bg-amber-50 hover:text-amber-800 transition-all"
                          >
                            <MoreVertical size={20} />
                          </button>
                          {activeProjectMenu === project.id && (
                            <div className="absolute right-0 top-14 w-48 bg-white rounded-2xl shadow-2xl border border-gray-100 p-2 z-50 animate-in zoom-in-95">
                              <button 
                                onClick={() => deleteProject(project.id)}
                                className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl transition-all text-xs font-bold"
                              >
                                <Trash2 size={16} /> Projeyi Sil
                              </button>
                            </div>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="text-4xl font-black text-[#4A3728] tracking-tighter">{progress}%</div>
                          <div className="text-[9px] font-black text-amber-600 uppercase tracking-widest mt-1">HEDEF TAMAMLAMA</div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Dynamic Progress Bar */}
                    <div className="w-full bg-gray-50 h-4 rounded-full mb-8 overflow-hidden border border-gray-100 shadow-inner">
                      <div 
                        className={`h-full transition-all duration-1000 ease-out rounded-full ${progress === 100 ? 'bg-emerald-500' : 'bg-gradient-to-r from-[#4A3728] to-amber-500'}`} 
                        style={{ width: `${progress}%` }} 
                      />
                    </div>

                    {/* Associated Tasks Preview */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between px-2">
                         <h5 className="text-[11px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                           <ListTodo size={14} className="text-amber-600" /> Bağlı Görevler ({projectTasks.length})
                         </h5>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {projectTasks.slice(0, 4).map(task => (
                          <div key={task.id} className="flex items-center gap-3 p-3 bg-gray-50/50 border border-gray-100 rounded-2xl">
                            {task.status === TaskStatus.COMPLETED ? (
                              <div className="bg-emerald-500 text-white p-0.5 rounded-full"><CheckCircle2 size={12} /></div>
                            ) : (
                              <div className="w-4 h-4 rounded-full border border-gray-300" />
                            )}
                            <span className={`text-[11px] font-bold truncate ${task.status === TaskStatus.COMPLETED ? 'text-gray-300 line-through' : 'text-[#4A3728]'}`}>
                              {task.title}
                            </span>
                          </div>
                        ))}
                        
                        {/* Quick Add Inside Card */}
                        <div className="flex items-center gap-3 p-2 bg-amber-50/30 border border-dashed border-amber-200 rounded-2xl focus-within:bg-white focus-within:border-amber-400 transition-all">
                          <Plus size={14} className="text-amber-400 ml-1" />
                          <input 
                            type="text" 
                            placeholder="Yeni görev ekle..."
                            className="bg-transparent outline-none text-[11px] font-bold text-[#4A3728] w-full"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                addQuickTask(project.id, (e.target as HTMLInputElement).value);
                                (e.target as HTMLInputElement).value = '';
                              }
                            }}
                          />
                        </div>
                      </div>
                      
                      {projectTasks.length > 4 && (
                        <div className="text-[9px] font-bold text-gray-400 text-center uppercase tracking-tighter">
                           + {projectTasks.length - 4} diğer görev daha var
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-50">
                      <div className="flex items-center gap-6">
                        <div className="flex flex-col">
                          <span className="text-[10px] font-black text-gray-300 uppercase">Durum</span>
                          <span className="text-xs font-bold text-[#4A3728] flex items-center gap-1.5 mt-0.5">
                            <Activity size={12} className="text-blue-500" /> {projectTasks.length} Aktif Görev
                          </span>
                        </div>
                        <div className="w-px h-8 bg-gray-100"></div>
                        <div className="flex flex-col">
                          <span className="text-[10px] font-black text-gray-300 uppercase">Son İşlem</span>
                          <span className="text-xs font-bold text-[#4A3728] flex items-center gap-1.5 mt-0.5">
                            <Clock size={12} className="text-amber-600" /> Bugün 14:20
                          </span>
                        </div>
                      </div>
                      <button className="px-6 py-2 bg-amber-50 text-amber-800 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-amber-100 hover:-translate-y-0.5 transition-all">
                        Detaylı Analiz
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Project Guide & Stats */}
        <div className="lg:col-span-4 space-y-6">
           <div className="bg-[#4A3728] rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden sticky top-8">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-400/10 rounded-full -mr-16 -mt-16 blur-3xl"></div>
              
              <h4 className="text-xl font-black mb-8 flex items-center gap-3">
                <Target className="text-amber-400" /> Yönetim Rehberi
              </h4>
              
              <div className="space-y-8">
                {[
                  { id: '01', title: 'Vizyon Belirle', desc: 'Projenin amacını bir cümle ile tanımlayın.', status: 'done' },
                  { id: '02', title: 'Görevleri Bağla', desc: 'İlgili tüm görevleri bu projeye atayın.', status: 'active' },
                  { id: '03', title: 'İvme Yakala', desc: 'Görevler tamamlandıkça ilerleme otomatik artar.', status: 'pending' },
                  { id: '04', title: 'Sonuca Ulaş', desc: '%100 olduğunda projeyi arşive taşıyın.', status: 'pending' },
                ].map(step => (
                  <div key={step.id} className="flex gap-5 group">
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-sm flex-shrink-0 transition-all ${
                      step.status === 'done' ? 'bg-amber-400 text-[#4A3728]' : 'bg-white/10 text-white/40 group-hover:bg-white/20'
                    }`}>
                      {step.id}
                    </div>
                    <div>
                      <div className="font-bold text-sm tracking-wide">{step.title}</div>
                      <div className="text-[11px] text-white/50 leading-relaxed mt-1">{step.desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-12 p-6 bg-white/5 rounded-[2rem] border border-white/10">
                 <div className="flex items-center gap-3 text-amber-400 mb-3">
                   <AlertCircle size={20} />
                   <span className="text-xs font-black uppercase tracking-widest">Profesyonel İpucu</span>
                 </div>
                 <p className="text-[11px] text-white/60 leading-relaxed">
                   Projelerinizin sağlıklı ilerlemesi için haftalık en az %15'lik bir artış hedefleyin. WorkNest AI, durağanlaşan projeler için size bildirim gönderecektir.
                 </p>
              </div>
           </div>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #E5E1DA; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #D2CEC4; }
      `}} />
    </div>
  );
};

export default ProjectsView;
