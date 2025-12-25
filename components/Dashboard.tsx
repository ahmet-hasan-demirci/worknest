
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  NotebookPen, 
  CheckSquare, 
  FolderKanban, 
  Sparkles, 
  LogOut,
  Plus,
  Search,
  Bell,
  X
} from 'lucide-react';
import Overview from './Overview';
import NotesView from './NotesView';
import TasksView from './TasksView';
import ProjectsView from './ProjectsView';
import AIAssistant from './AIAssistant';
import { Note, Task, Project, TaskStatus, TaskPriority } from '../types';

interface DashboardProps {
  onLogout: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'notes' | 'tasks' | 'projects' | 'ai'>('overview');
  const [activeNotification, setActiveNotification] = useState<{title: string, msg: string, id: string} | null>(null);
  
  const [notes, setNotes] = useState<Note[]>([
    { id: '1', title: 'Haftalık Mutfak Alışverişi', content: 'Süt, Yumurta, Ekmek almayı unutma.', tags: ['kişisel'], createdAt: Date.now() }
  ]);
  const [tasks, setTasks] = useState<Task[]>([
    { 
      id: 't1', 
      title: 'Anasayfa Tasarımı', 
      description: 'Logo ve renk paleti seçimi yapılması gerekiyor.', 
      status: TaskStatus.IN_PROGRESS, 
      priority: TaskPriority.HIGH,
      dueDate: Date.now() + 86400000 * 2,
      projectId: 'p1',
      subtasks: [
        { id: 'st1', title: 'Renk paleti seçimi', isCompleted: true },
        { id: 'st2', title: 'Logo eskizleri', isCompleted: false }
      ],
      createdAt: Date.now() 
    }
  ]);
  const [projects, setProjects] = useState<Project[]>([
    { id: 'p1', name: 'Mobil Uygulama Lansmanı', description: 'Finans takip uygulaması.', progress: 75, status: 'active' }
  ]);

  // AI Helpers
  const deleteNoteByTitle = (title: string) => {
    setNotes(prev => prev.filter(n => n.title.toLowerCase() !== title.toLowerCase()));
  };

  const deleteTaskByTitle = (title: string) => {
    setTasks(prev => prev.filter(t => t.title.toLowerCase() !== title.toLowerCase()));
  };

  const deleteProjectByName = (name: string) => {
    setProjects(prev => prev.filter(p => p.name.toLowerCase() !== name.toLowerCase()));
  };

  const updateTaskByTitle = (title: string, fields: Partial<Task>) => {
    // If projectId is a name, find the ID
    if (fields.projectId) {
      const proj = projects.find(p => p.name.toLowerCase() === fields.projectId?.toLowerCase() || p.id === fields.projectId);
      if (proj) fields.projectId = proj.id;
    }
    setTasks(prev => prev.map(t => t.title.toLowerCase() === title.toLowerCase() ? { ...t, ...fields } : t));
  };

  const addNote = (note: Partial<Note>) => {
    const newNote: Note = {
      id: Math.random().toString(36).substr(2, 9),
      title: note.title || 'Adsız Not',
      content: note.content || '',
      tags: note.tags || [],
      createdAt: Date.now(),
      isArchived: false
    };
    setNotes(prev => [newNote, ...prev]);
    return newNote;
  };

  const addTask = (task: Partial<Task>) => {
    const newTask: Task = {
      id: Math.random().toString(36).substr(2, 9),
      title: task.title || 'Yeni Görev',
      description: task.description || '',
      status: task.status || TaskStatus.TODO,
      priority: task.priority || TaskPriority.MEDIUM,
      projectId: task.projectId,
      subtasks: [],
      createdAt: Date.now()
    };
    setTasks(prev => [newTask, ...prev]);
    return newTask;
  };

  const addProject = (project: Partial<Project>) => {
    const newProject: Project = {
      id: Math.random().toString(36).substr(2, 9),
      name: project.name || 'Yeni Proje',
      description: project.description || '',
      progress: 0,
      status: 'active'
    };
    setProjects(prev => [newProject, ...prev]);
    return newProject;
  };

  const menuItems = [
    { id: 'overview', label: 'Özet', icon: LayoutDashboard },
    { id: 'notes', label: 'Notlar', icon: NotebookPen },
    { id: 'tasks', label: 'Görevler', icon: CheckSquare },
    { id: 'projects', label: 'Projeler', icon: FolderKanban },
    { id: 'ai', label: 'AI Asistan', icon: Sparkles },
  ];

  return (
    <div className="flex h-screen bg-[#FDFBF7] relative overflow-hidden">
      <aside className="w-64 bg-[#4A3728] text-[#F5EFE7] flex flex-col z-20">
        <div className="p-8"><h1 className="text-2xl font-bold tracking-widest uppercase">WorkNest</h1></div>
        <nav className="flex-1 px-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  activeTab === item.id ? 'bg-[#8B5E3C] text-white' : 'hover:bg-white/5 text-white/70'
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="p-4 border-t border-white/10">
          <button onClick={onLogout} className="w-full flex items-center gap-3 px-4 py-3 text-white/60 hover:text-white transition-colors">
            <LogOut size={20} /><span>Çıkış Yap</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-hidden flex flex-col">
        <header className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-8 shrink-0 z-10">
          <h2 className="text-xl font-bold text-[#4A3728]">{menuItems.find(m => m.id === activeTab)?.label}</h2>
          <div className="flex items-center gap-6">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input type="text" placeholder="Her şeyi ara..." className="pl-10 pr-4 py-2 bg-gray-50 border-none rounded-full focus:ring-2 focus:ring-amber-200 outline-none w-64 text-sm" />
            </div>
            <div className="flex items-center gap-3 border-l pl-6">
              <div className="text-right">
                <div className="text-sm font-bold text-[#4A3728]">Ahmet Yılmaz</div>
                <div className="text-xs text-gray-500">Premium Üye</div>
              </div>
              <div className="w-10 h-10 rounded-full bg-amber-200 flex items-center justify-center font-bold text-amber-700">AY</div>
            </div>
          </div>
        </header>

        <div className="flex-1 p-8 max-w-7xl mx-auto w-full overflow-auto">
          {activeTab === 'overview' && <Overview stats={{ activeTasks: tasks.length, ongoingProjects: projects.length }} />}
          {activeTab === 'notes' && <NotesView notes={notes} setNotes={setNotes} deleteNote={(id) => setNotes(prev => prev.filter(n => n.id !== id))} />}
          {activeTab === 'tasks' && <TasksView tasks={tasks} setTasks={setTasks} projects={projects} />}
          {activeTab === 'projects' && <ProjectsView projects={projects} setProjects={setProjects} tasks={tasks} setTasks={setTasks} />}
          {activeTab === 'ai' && (
            <AIAssistant 
              onAction={{ 
                addNote, 
                addTask, 
                addProject,
                deleteNote: deleteNoteByTitle,
                deleteTask: deleteTaskByTitle,
                deleteProject: deleteProjectByName,
                updateTask: updateTaskByTitle
              }} 
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
