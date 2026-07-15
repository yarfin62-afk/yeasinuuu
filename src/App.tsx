import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Confetti from 'react-confetti';
import { 
  PlayCircle, Plus, CheckCircle2, Award, 
  Trash2, Download, Youtube, ListTodo, Users, Search,
  GraduationCap, BookOpen, UserCircle, Send, LayoutDashboard, BrainCircuit, HardDrive
} from 'lucide-react';
import YouTube from 'react-youtube';

// Types
type Category = {
  id: string;
  name: string;
};

type ClassItem = {
  id: string;
  categoryId: string;
  youtubeUrl: string;
  videoId: string;
  name: string;
  description: string;
  duration: number;
  completed: boolean;
  order: number;
  isDownloaded?: boolean;
};

type Todo = {
  id: string;
  task: string;
  deadline: string;
  completed: boolean;
};

type ClientNeed = {
  id: string;
  name: string;
  needs: string;
  summary?: string;
};

// Utilities
const extractVideoId = (url: string) => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

const generateId = () => Math.random().toString(36).substr(2, 9);

const getInitialState = <T,>(key: string, defaultValue: T): T => {
  const saved = localStorage.getItem(key);
  if (saved !== null) {
    try { return JSON.parse(saved); } catch { return defaultValue; }
  }
  return defaultValue;
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'categories' | 'category-detail' | 'courses' | 'classroom' | 'downloads' | 'todos' | 'clients' | 'profile'>('dashboard');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  
  const [categories, setCategories] = useState<Category[]>(() => getInitialState('categories', [
    { id: 'cat-marketing', name: 'Marketing (Free Course) 🚀' },
    { id: 'cat-design', name: 'Design (Free Course) 🎨' }
  ]));
  
  const [classes, setClasses] = useState<ClassItem[]>(() => getInitialState('classes', [
    { id: 'c1', categoryId: 'cat-marketing', youtubeUrl: 'https://www.youtube.com/watch?v=b4O8e-28qGk', videoId: 'b4O8e-28qGk', name: 'Digital Marketing 101', description: 'A complete introduction to digital marketing strategies.', duration: 15, completed: false, order: 1 },
    { id: 'c2', categoryId: 'cat-marketing', youtubeUrl: 'https://www.youtube.com/watch?v=FqjYnoEXRyw', videoId: 'FqjYnoEXRyw', name: 'Advanced SEO Techniques', description: 'Learn how to optimize your content for search engines.', duration: 20, completed: false, order: 2 }
  ]));
  const [todos, setTodos] = useState<Todo[]>(() => getInitialState('todos', []));
  const [clients, setClients] = useState<ClientNeed[]>(() => getInitialState('clients', []));
  
  const [userName, setUserName] = useState(() => localStorage.getItem('userName') || '');
  const [userNumber, setUserNumber] = useState(() => localStorage.getItem('userNumber') || '');
  
  const [showConfetti, setShowConfetti] = useState(false);
  const [showCertificate, setShowCertificate] = useState(false);
  const [activeVideo, setActiveVideo] = useState<string | null>(null);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('categories', JSON.stringify(categories));
    localStorage.setItem('classes', JSON.stringify(classes));
    localStorage.setItem('todos', JSON.stringify(todos));
    localStorage.setItem('clients', JSON.stringify(clients));
    localStorage.setItem('userName', userName);
    localStorage.setItem('userNumber', userNumber);
  }, [categories, classes, todos, clients, userName, userNumber]);

  const handleCompleteAll = () => {
    const updatedClasses = classes.map(c => ({ ...c, completed: true }));
    setClasses(updatedClasses);
    setShowConfetti(true);
    setTimeout(() => {
      setShowCertificate(true);
      setShowConfetti(false);
    }, 4000);
  };

  const downloadCSV = () => {
    const headers = ['Category,Name,Description,Duration,Completed,URL'];
    const rows = classes.map(c => {
      const cat = categories.find(cat => cat.id === c.categoryId)?.name || 'Unknown';
      return `"${cat}","${c.name}","${c.description}",${c.duration},${c.completed},"${c.youtubeUrl}"`;
    });
    
    const csvContent = "data:text/csv;charset=utf-8," + headers.concat(rows).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "my_classes.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const [menuOpen, setMenuOpen] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [loginName, setLoginName] = useState('');
  const [loginNumber, setLoginNumber] = useState('');
  const isLoggedIn = !!userName && !!userNumber;

  const playVideo = (id: string) => {
    setActiveVideo(id);
    setActiveTab('classroom');
  };

  const resetAll = () => {
    localStorage.clear();
    setCategories([{ id: 'cat-marketing', name: 'Marketing (Free Course) 🚀' }, { id: 'cat-design', name: 'Design (Free Course) 🎨' }]);
    setClasses([]);
    setTodos([]);
    setClients([]);
    setUserName('');
    setUserNumber('');
    setActiveTab('dashboard');
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-64 bg-indigo-600 rounded-b-[40%] shadow-lg"></div>
        <div className="bg-white p-10 rounded-3xl shadow-xl w-full max-w-md relative z-10 border border-slate-100">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-600/30">
              <GraduationCap size={36} className="text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-extrabold text-center text-slate-800 mb-2">SkillVault</h1>
          <p className="text-center text-slate-500 font-medium mb-8">Please enter your academic credentials to proceed.</p>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Full Name</label>
              <input 
                type="text" 
                value={loginName}
                onChange={e => setLoginName(e.target.value)}
                placeholder="e.g. Jane Doe"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Identity / Registration Number</label>
              <input 
                type="text" 
                value={loginNumber}
                onChange={e => setLoginNumber(e.target.value)}
                placeholder="e.g. ID-123456"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
              />
            </div>
            <button 
              onClick={() => {
                if (loginName.trim() && loginNumber.trim()) {
                  setUserName(loginName.trim());
                  setUserNumber(loginNumber.trim());
                } else {
                  alert("Both Name and Identity Number are required to enter the class.");
                }
              }}
              className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-600/20"
            >
              Enter Academy
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-slate-50 text-slate-900 overflow-hidden font-sans">
      <div className="zigzag-path"></div>
      {showConfetti && <Confetti className="z-50" />}
      
      {/* Top Navigation */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 z-30 flex-shrink-0 shadow-sm relative">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-md">
            <GraduationCap size={18} className="text-white" />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-slate-900">SkillVault</span>
        </div>
        
        <div className="relative">
          <button 
            onClick={() => { setMenuOpen(!menuOpen); setShowResetConfirm(false); }} 
            className="flex items-center gap-2 px-4 py-2 hover:bg-slate-100 rounded-full transition-colors"
          >
            <div className="w-8 h-8 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center font-bold text-sm">
              {userName.charAt(0).toUpperCase()}
            </div>
            <span className="font-bold text-sm hidden sm:block text-slate-700">Options</span>
            <div className="flex gap-1">
               <span className="w-1.5 h-1.5 bg-slate-400 rounded-full"></span>
               <span className="w-1.5 h-1.5 bg-slate-400 rounded-full"></span>
               <span className="w-1.5 h-1.5 bg-slate-400 rounded-full"></span>
            </div>
          </button>
          
          <AnimatePresence>
            {menuOpen && (
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden flex flex-col py-2 z-50 origin-top-right"
              >
                <div className="px-4 py-3 border-b border-slate-100 mb-2">
                  <div className="font-bold text-slate-800 truncate">{userName}</div>
                  <div className="text-xs text-slate-500 truncate">{userNumber}</div>
                </div>
                
                <MenuButton active={activeTab === 'dashboard'} onClick={() => { setActiveTab('dashboard'); setMenuOpen(false); }} icon={<LayoutDashboard size={18}/>}>Dashboard</MenuButton>
                <MenuButton active={activeTab === 'courses'} onClick={() => { setActiveTab('courses'); setMenuOpen(false); }} icon={<BookOpen size={18}/>}>Courses</MenuButton>
                {activeTab === 'classroom' && (
                  <MenuButton active={true} onClick={() => setMenuOpen(false)} icon={<Youtube size={18}/>}>Classroom</MenuButton>
                )}
                <MenuButton active={activeTab === 'downloads'} onClick={() => { setActiveTab('downloads'); setMenuOpen(false); }} icon={<HardDrive size={18}/>}>Downloads</MenuButton>
                <MenuButton active={activeTab === 'todos'} onClick={() => { setActiveTab('todos'); setMenuOpen(false); }} icon={<CheckCircle2 size={18}/>}>Tasks</MenuButton>
                <MenuButton active={activeTab === 'clients'} onClick={() => { setActiveTab('clients'); setMenuOpen(false); }} icon={<Users size={18}/>}>Clients</MenuButton>
                <MenuButton active={activeTab === 'profile'} onClick={() => { setActiveTab('profile'); setMenuOpen(false); }} icon={<UserCircle size={18}/>}>Profile Settings</MenuButton>
                
                <div className="border-t border-slate-100 mt-2 pt-2">
                  {!showResetConfirm ? (
                    <button onClick={() => setShowResetConfirm(true)} className="w-full px-4 py-2 text-left text-sm font-bold text-slate-500 hover:bg-slate-50 flex items-center gap-2 transition-colors">
                      <Trash2 size={16} /> Reset App Data
                    </button>
                  ) : (
                    <div className="px-4 py-2 flex flex-col gap-2">
                      <span className="text-xs font-bold text-red-500">Are you sure?</span>
                      <div className="flex gap-2">
                        <button onClick={() => { resetAll(); setShowResetConfirm(false); setMenuOpen(false); }} className="flex-1 text-center py-1 text-xs font-bold bg-red-100 text-red-600 rounded">Yes</button>
                        <button onClick={() => setShowResetConfirm(false)} className="flex-1 text-center py-1 text-xs font-bold bg-slate-100 text-slate-600 rounded">No</button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 h-full overflow-y-auto relative bg-slate-50">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <DashboardView 
              key="dashboard"
              classes={classes} 
              categories={categories}
              onCompleteAll={handleCompleteAll}
              onPlay={playVideo}
              downloadCSV={downloadCSV}
              onViewCertificate={() => setShowCertificate(true)}
            />
          )}
          {activeTab === 'courses' && (
            <CoursesView 
              key="courses"
              categories={categories} 
              setCategories={setCategories} 
              classes={classes}
              setClasses={setClasses}
              onPlay={playVideo}
            />
          )}
          {activeTab === 'classroom' && activeVideo && (
            <ClassroomView 
              key="classroom"
              activeVideo={activeVideo}
              classes={classes}
              setClasses={setClasses}
              categories={categories}
              onBack={() => {
                 setActiveTab('courses');
                 setActiveVideo(null);
              }}
              onPlay={playVideo}
            />
          )}
          {activeTab === 'downloads' && (
            <DownloadsView 
              key="downloads"
              classes={classes}
              categories={categories}
              onPlay={playVideo}
            />
          )}
          {activeTab === 'todos' && (
            <TodosView 
              key="todos"
              todos={todos} 
              setTodos={setTodos} 
            />
          )}
          {activeTab === 'clients' && (
            <ClientsView 
              key="clients"
              clients={clients} 
              setClients={setClients} 
            />
          )}
          {activeTab === 'profile' && (
            <ProfileView 
              key="profile"
              userName={userName} 
              setUserName={setUserName}
              userNumber={userNumber}
              setUserNumber={setUserNumber}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Certificate Modal */}
      <AnimatePresence>
        {showCertificate && (() => {
          const total = classes.length;
          const completed = classes.filter(c => c.completed).length;
          const isComplete = total > 0 && completed === total;
          return (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-2xl p-10 max-w-2xl w-full shadow-2xl relative border-[12px] border-slate-900"
            >
              <button 
                onClick={() => setShowCertificate(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 bg-slate-100 p-2 rounded-full"
              >
                ✕
              </button>
              <div className="text-center space-y-6">
                <Award className="w-24 h-24 text-yellow-500 mx-auto" />
                <h2 className="text-4xl font-serif text-slate-900 font-bold">
                  {isComplete ? "Certificate of Completion" : "Certificate of Participation"}
                </h2>
                <p className="text-xl text-slate-600 italic">
                  {isComplete 
                    ? "This certifies that you have successfully completed all your scheduled classes on SkillVault AI." 
                    : "This certifies that you are actively learning and participating in classes on SkillVault AI."}
                </p>
                <div className="pt-12 mt-8 flex justify-between items-end px-12">
                  <div className="text-left w-40">
                    <div className="border-b-2 border-slate-900 pb-2 mb-2 font-serif text-xl">{userName || "Your Name"}</div>
                    <div className="text-xs text-slate-500 font-bold uppercase tracking-wider">Student Name</div>
                  </div>
                  <div className="text-right w-40">
                    <div className="border-b-2 border-slate-900 pb-2 mb-2 font-serif text-xl">{new Date().toLocaleDateString()}</div>
                    <div className="text-xs text-slate-500 font-bold uppercase tracking-wider">Date Issued</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )})()}
      </AnimatePresence>
    </div>
  );
}

function MenuButton({ active, onClick, children, icon }: any) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-2.5 transition-all text-sm font-bold text-left ${
        active ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-50 text-slate-700 hover:text-slate-900'
      }`}
    >
      <div className={`${active ? 'text-indigo-600' : 'text-slate-400'}`}>
        {icon}
      </div>
      {children}
    </button>
  );
}

// --- Views ---

function DashboardView({ classes, categories, onCompleteAll, onPlay, downloadCSV, onViewCertificate }: any) {
  const totalClasses = classes.length;
  const completedClasses = classes.filter((c: any) => c.completed).length;
  const progress = totalClasses === 0 ? 0 : Math.round((completedClasses / totalClasses) * 100);

  const sortedClasses = [...classes].sort((a: any, b: any) => {
    if (a.categoryId !== b.categoryId) return a.categoryId.localeCompare(b.categoryId);
    return (a.order || 0) - (b.order || 0);
  });
  const upNext = sortedClasses.find(c => !c.completed);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-8 max-w-7xl mx-auto p-4 md:p-8"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Academic Overview 🎓</h1>
          <p className="text-slate-500 mt-2 font-medium">Your personal learning trajectory and progress.</p>
        </div>
        <div className="flex gap-3 mt-4 md:mt-0">
           <button 
            onClick={downloadCSV}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-lg font-medium transition-colors shadow-sm"
          >
            <Download size={16} /> Export Data
          </button>
          <button 
            onClick={onViewCertificate}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg font-bold transition-colors shadow-sm"
          >
            <Award size={16} /> Certificate
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Progress Card */}
        <div className="md:col-span-2 bg-white rounded-2xl p-8 shadow-sm border border-slate-100 flex flex-col justify-center">
          <div className="flex justify-between items-end mb-4">
            <h2 className="text-2xl font-bold text-slate-800">Curriculum Progress 🚀</h2>
            <span className="text-5xl font-black text-indigo-600">{progress}%</span>
          </div>
          <div className="h-4 bg-slate-100 rounded-full overflow-hidden mb-6">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="h-full bg-indigo-600 rounded-full"
            />
          </div>
          <div className="flex justify-between items-center pt-6 border-t border-slate-100 text-sm">
            <span className="text-slate-500 font-medium">{completedClasses} of {totalClasses} classes completed</span>
            <button 
              onClick={onCompleteAll}
              className="text-green-600 font-bold hover:text-green-700 transition-colors flex items-center gap-1"
            >
              <CheckCircle2 size={16} /> Mark all complete
            </button>
          </div>
        </div>

        {/* Up Next Card */}
        <div className="bg-indigo-600 rounded-2xl p-8 text-white shadow-lg flex flex-col justify-between">
          <div>
            <div className="text-indigo-200 text-sm font-bold uppercase tracking-wider mb-2">Up Next</div>
            {upNext ? (
              <>
                <h3 className="text-2xl font-bold leading-tight mb-2">{upNext.name}</h3>
                <p className="text-indigo-200 text-sm line-clamp-2">{upNext.description}</p>
              </>
            ) : (
              <h3 className="text-2xl font-bold leading-tight mb-2">No pending classes 🎉</h3>
            )}
          </div>
          <div className="mt-6">
             <button 
                onClick={() => {
                  if (upNext) onPlay(upNext.id);
                  else if (classes.length > 0) onPlay(classes[0].id);
                }}
                disabled={classes.length === 0}
                className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-white text-indigo-600 disabled:opacity-80 hover:bg-indigo-50 rounded-xl font-bold transition-colors"
              >
                <PlayCircle size={20} />
                {upNext ? 'Start Class' : 'Review Classes'}
              </button>
          </div>
        </div>
      </div>

      {/* Zigzag Learning Journey Timeline */}
      <div className="mt-16 pt-8 relative">
        <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-indigo-100 transform -translate-x-1/2 z-0 hidden md:block rounded-full"></div>
        <div className="text-center mb-12 relative z-10">
          <h3 className="text-3xl font-extrabold text-slate-800 inline-block bg-slate-50 px-6 rounded-full shadow-sm border border-slate-200 py-2">
            Learning Journey 🗺️
          </h3>
        </div>
        
        <div className="space-y-6 md:space-y-12 relative z-10 overflow-hidden px-4 md:px-0">
          <AnimatePresence>
            {categories.map((cat: any, idx: number) => {
              const catClasses = classes.filter((c: any) => c.categoryId === cat.id);
              const completedCount = catClasses.filter((c: any) => c.completed).length;
              const isAllCompleted = catClasses.length > 0 && completedCount === catClasses.length;
              const isEven = idx % 2 === 0;
              return (
                <motion.div 
                  layout
                  key={cat.id} 
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.5, type: "spring", bounce: 0.3 }}
                  className={`flex flex-col md:flex-row items-center justify-between w-full ${isEven ? 'md:flex-row-reverse' : ''}`}
                >
                   
                   {/* Empty space for alternating layout on desktop */}
                   <div className="hidden md:block md:w-5/12"></div>
                   
                   {/* Center Node (Desktop) */}
                   <div className="hidden md:flex w-2/12 justify-center relative z-10">
                     <motion.div 
                        initial={{ scale: 0 }}
                        whileInView={{ scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ type: "spring", delay: 0.2 }}
                        className={`w-10 h-10 rounded-full border-4 border-slate-50 flex items-center justify-center shadow-lg ${isAllCompleted ? 'bg-green-500' : 'bg-indigo-500'}`}
                     >
                        {isAllCompleted ? <CheckCircle2 size={18} className="text-white" /> : <div className="w-3 h-3 bg-white rounded-full" />}
                     </motion.div>
                   </div>
                   
                   {/* Card */}
                   <div className="w-full md:w-5/12 flex justify-center">
                     <div 
                       className={`w-full bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col gap-4 ${isAllCompleted ? 'opacity-90 bg-slate-50' : 'hover:shadow-xl hover:border-indigo-300 transition-all duration-300 transform hover:-translate-y-1'}`}
                     >
                       <div className="flex justify-between items-start">
                          <h4 className={`font-bold text-xl ${isAllCompleted ? 'text-slate-600' : 'text-slate-800'}`}>{cat.name}</h4>
                          <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">{completedCount} / {catClasses.length} Completed</span>
                       </div>
                       
                       {catClasses.length > 0 ? (
                         <div className="space-y-3 mt-2">
                           {catClasses.map((c: any) => (
                             <div key={c.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 group">
                               <div className="flex items-center gap-3 overflow-hidden">
                                 {c.completed ? (
                                   <CheckCircle2 size={16} className="text-green-500 flex-shrink-0" />
                                 ) : (
                                   <div className="w-4 h-4 rounded-full border-2 border-slate-300 flex-shrink-0" />
                                 )}
                                 <span className={`text-sm truncate ${c.completed ? 'text-slate-400 line-through' : 'text-slate-700 font-medium'}`}>{c.name}</span>
                               </div>
                               <button onClick={() => onPlay(c.id)} className="opacity-0 group-hover:opacity-100 w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center flex-shrink-0 hover:bg-indigo-600 hover:text-white transition-all shadow-sm">
                                  <PlayCircle size={14} />
                               </button>
                             </div>
                           ))}
                         </div>
                       ) : (
                         <div className="text-sm text-slate-400 italic py-4 text-center border border-dashed rounded-xl mt-2 border-slate-200">
                           No classes in this category yet.
                         </div>
                       )}
                     </div>
                   </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
          
          {categories.length === 0 && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center text-slate-500 py-16 bg-white rounded-3xl border border-dashed border-slate-200 max-w-2xl mx-auto shadow-sm"
            >
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen size={32} className="text-slate-400" />
              </div>
              <h4 className="text-xl font-bold text-slate-700 mb-2">No categories added to your journey yet.</h4>
              <p className="text-sm">Head over to the Courses section to build your curriculum.</p>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function CoursesView({ categories, setCategories, classes, setClasses, onPlay }: any) {
  const [newCat, setNewCat] = useState('');
  const [selectedCatId, setSelectedCatId] = useState(categories.length > 0 ? categories[0].id : null);
  
  const [url, setUrl] = useState('');
  const [className, setClassName] = useState('');
  const [classDesc, setClassDesc] = useState('');
  const [classDuration, setClassDuration] = useState('');
  
  const selectedCat = categories.find((c: any) => c.id === selectedCatId);
  const catClasses = selectedCat ? classes.filter((c: any) => c.categoryId === selectedCat.id).sort((a: any,b: any) => a.order - b.order) : [];

  const addCategory = () => {
    if (!newCat.trim()) return;
    const newId = generateId();
    setCategories([...categories, { id: newId, name: newCat }]);
    setNewCat('');
    setSelectedCatId(newId);
  };

  const removeCategory = (e: any, id: string) => {
    e.stopPropagation();
    const newCats = categories.filter((c: any) => c.id !== id);
    setCategories(newCats);
    setClasses(classes.filter((c: any) => c.categoryId !== id));
    if (selectedCatId === id) setSelectedCatId(newCats.length > 0 ? newCats[0].id : null);
  };

  const addClass = async () => {
    if (!url) { alert("Please provide at least a YouTube URL."); return; }
    const videoId = extractVideoId(url);
    if (!videoId) { alert("Invalid YouTube URL. Please make sure it's a valid link."); return; }
    if (!selectedCatId) return;

    const maxOrder = catClasses.length > 0 ? Math.max(...catClasses.map((c: any) => c.order || 0)) : 0;
    
    const newClass: ClassItem = {
      id: generateId(),
      categoryId: selectedCatId,
      youtubeUrl: url,
      videoId,
      name: className || 'Untitled Class',
      description: classDesc || 'No description provided.',
      duration: parseInt(classDuration) || 10,
      completed: false,
      order: maxOrder + 1
    };
    
    setClasses([...classes, newClass]);
    setUrl(''); setClassName(''); setClassDesc(''); setClassDuration('');
  };

  const toggleComplete = (id: string) => {
    setClasses(classes.map((c: any) => c.id === id ? { ...c, completed: !c.completed } : c));
  };

  const removeClass = (id: string) => {
    setClasses(classes.filter((c: any) => c.id !== id));
  };

  return (
    <div className="h-full flex flex-col md:flex-row">
      {/* Left: Categories List */}
      <div className="w-full md:w-80 bg-white border-r border-slate-200 flex flex-col flex-shrink-0">
        <div className="p-4 border-b border-slate-200 bg-slate-50">
          <h2 className="font-bold text-slate-800 text-lg">Curriculum Categories</h2>
        </div>
        <div className="p-4 space-y-2 flex-1 overflow-y-auto">
          {categories.map((cat: any) => (
            <div 
              key={cat.id} 
              onClick={() => setSelectedCatId(cat.id)}
              className={`p-3 rounded-xl cursor-pointer flex justify-between items-center transition-colors border ${
                selectedCatId === cat.id ? 'bg-indigo-50 border-indigo-200' : 'bg-white border-transparent hover:bg-slate-50'
              }`}
            >
              <span className={`font-bold text-sm ${selectedCatId === cat.id ? 'text-indigo-700' : 'text-slate-700'}`}>
                {cat.name}
              </span>
              <button 
                onClick={(e) => removeCategory(e, cat.id)}
                className="text-slate-300 hover:text-red-500 transition-colors p-1"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
          {categories.length === 0 && (
            <div className="text-sm text-slate-500 text-center py-4">No categories yet.</div>
          )}
        </div>
        <div className="p-4 border-t border-slate-200 bg-slate-50">
          <div className="flex gap-2">
            <input 
              type="text" 
              value={newCat} 
              onChange={e => setNewCat(e.target.value)}
              placeholder="New Category..."
              className="flex-1 px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              onKeyDown={e => e.key === 'Enter' && addCategory()}
            />
            <button 
              onClick={addCategory}
              disabled={!newCat.trim()}
              className="bg-indigo-600 text-white p-2 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Right: Category Details & Classes */}
      <div className="flex-1 bg-slate-50 p-4 md:p-8 overflow-y-auto">
        {selectedCat ? (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100 flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">{selectedCat.name}</h1>
                <p className="text-slate-500 font-medium mt-1">{catClasses.length} total classes</p>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100 space-y-4">
              <h2 className="text-xl font-bold text-slate-800">Add New Class</h2>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <input 
                  type="text" 
                  value={url} 
                  onChange={e => setUrl(e.target.value)}
                  placeholder="YouTube URL"
                  className="md:col-span-2 px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-mono"
                />
                <input 
                  type="text" 
                  value={className} 
                  onChange={e => setClassName(e.target.value)}
                  placeholder="Class Name"
                  className="px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
                <input 
                  type="number" 
                  value={classDuration} 
                  onChange={e => setClassDuration(e.target.value)}
                  placeholder="Mins"
                  className="px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
              </div>
              <textarea 
                value={classDesc} 
                onChange={e => setClassDesc(e.target.value)}
                placeholder="Class Description..."
                rows={2}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none text-sm"
              />
              <div className="flex justify-end">
                <button 
                  onClick={addClass}
                  disabled={!url || !className}
                  className="bg-indigo-600 disabled:bg-indigo-300 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-indigo-700 transition-colors flex items-center gap-2"
                >
                  <Plus size={18} /> Add Class
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {catClasses.map((c: any, index: number) => (
                <motion.div 
                  key={c.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`bg-white rounded-2xl p-4 shadow-sm border flex gap-4 items-center transition-all ${c.completed ? 'opacity-70 border-slate-100' : 'border-indigo-100 hover:shadow-md'}`}
                >
                  <div 
                    className="w-12 h-12 bg-slate-50 text-slate-400 rounded-xl flex-shrink-0 flex items-center justify-center font-bold cursor-pointer hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                    onClick={() => !c.completed && onPlay(c.id)}
                  >
                     {c.completed ? <CheckCircle2 className="text-green-500" /> : <PlayCircle />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-500 mb-1">
                      Class {index + 1} • {c.duration} mins
                    </div>
                    <h3 className={`text-base font-semibold leading-tight truncate ${c.completed ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                      {c.name}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 pr-2">
                    {c.completed ? (
                      <span className="text-[10px] font-bold text-green-500 px-3 py-1 bg-green-50 rounded-lg">COMPLETE</span>
                    ) : (
                      <button 
                        onClick={() => toggleComplete(c.id)}
                        className="text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-600 px-4 py-2 rounded-lg transition-colors"
                      >
                        Mark Done
                      </button>
                    )}
                    <button 
                      onClick={() => removeClass(c.id)}
                      className="text-slate-300 hover:text-red-500 transition-colors p-2"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </motion.div>
              ))}
              {catClasses.length === 0 && (
                <div className="py-12 text-center text-slate-500 bg-white rounded-2xl border border-dashed border-slate-200">
                  No classes added to this category yet.
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="h-full flex items-center justify-center text-slate-400 font-medium">
            Select or create a category to get started.
          </div>
        )}
      </div>
    </div>
  );
}

function DownloadsView({ classes, categories, onPlay }: any) {
  const downloadedClasses = classes.filter((c: any) => c.isDownloaded);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-5xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-extrabold text-slate-800">Internal Storage 💾</h2>
        <p className="text-slate-500 mt-2">Manage your offline courses downloaded for security and fast access.</p>
      </div>

      <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100">
        {downloadedClasses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {downloadedClasses.map((c: any) => {
              const category = categories.find((cat: any) => cat.id === c.categoryId);
              return (
                <div key={c.id} className="bg-slate-50 p-5 rounded-2xl border border-slate-200 hover:shadow-md transition-all flex flex-col group">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-xs font-bold text-indigo-600 bg-indigo-100 px-2 py-1 rounded uppercase tracking-wider">{category?.name || 'Course'}</span>
                    <span className="text-xs font-bold text-green-600 bg-green-100 px-2 py-1 rounded flex items-center gap-1">
                      <Download size={12} /> Offline
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-800 text-lg mb-2 line-clamp-2">{c.name}</h4>
                  <p className="text-sm text-slate-500 line-clamp-2 flex-grow mb-4">{c.description}</p>
                  <div className="flex items-center justify-between mt-auto">
                    <span className="text-xs font-medium text-slate-400">{c.duration} mins</span>
                    <button 
                      onClick={() => onPlay(c.id)} 
                      className="bg-indigo-600 text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-indigo-700 transition-colors shadow-sm"
                    >
                      <PlayCircle size={20} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <HardDrive size={32} className="text-slate-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-700 mb-2">Internal Storage Empty</h3>
            <p className="text-slate-500">Download files from the classroom to access them offline directly in the application.</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function TodosView({ todos, setTodos }: any) {
  const [task, setTask] = useState('');
  const [deadline, setDeadline] = useState('');

  const addTodo = () => {
    if (!task.trim()) return;
    setTodos([...todos, { id: generateId(), task, deadline, completed: false }]);
    setTask('');
    setDeadline('');
  };

  const toggleTodo = (id: string) => {
    setTodos(todos.map((t: any) => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const removeTodo = (id: string) => {
    setTodos(todos.filter((t: any) => t.id !== id));
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-3xl mx-auto space-y-8">
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
        <h2 className="text-2xl font-bold text-slate-800 mb-6">Action Items & Deadlines</h2>
        
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <input 
            type="text" 
            value={task} 
            onChange={e => setTask(e.target.value)}
            placeholder="What needs to be done?"
            className="flex-1 px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            onKeyDown={e => e.key === 'Enter' && addTodo()}
          />
          <input 
            type="date" 
            value={deadline}
            onChange={e => setDeadline(e.target.value)}
            className="px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700"
          />
          <button 
            onClick={addTodo}
            className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
          >
            <Plus size={20} /> Add Task
          </button>
        </div>

        <div className="space-y-3">
          <AnimatePresence>
            {todos.map((t: any) => (
              <motion.div 
                key={t.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className={`flex items-center gap-4 p-4 rounded-xl border transition-colors ${
                  t.completed ? 'bg-slate-50 border-slate-100' : 'bg-white border-slate-200 shadow-sm'
                }`}
              >
                <button 
                  onClick={() => toggleTodo(t.id)}
                  className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                    t.completed ? 'bg-green-500 border-green-500 text-white' : 'border-slate-300 hover:border-indigo-500 text-transparent'
                  }`}
                >
                  <CheckCircle2 size={16} />
                </button>
                <div className="flex-1">
                  <p className={`font-medium ${t.completed ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                    {t.task}
                  </p>
                  {t.deadline && (
                    <p className="text-xs text-indigo-500 font-medium mt-1">Due: {new Date(t.deadline).toLocaleDateString()}</p>
                  )}
                </div>
                <button 
                  onClick={() => removeTodo(t.id)}
                  className="text-slate-400 hover:text-red-500 p-2 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
          {todos.length === 0 && (
             <div className="text-center py-8 text-slate-500">You have no pending tasks.</div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function ClientsView({ clients, setClients }: any) {
  const [name, setName] = useState('');
  const [needs, setNeeds] = useState('');
  const [summary, setSummary] = useState('');

  const addClient = () => {
    if (!name.trim() || !needs.trim()) return;
    setClients([...clients, { id: generateId(), name, needs, summary }]);
    setName('');
    setNeeds('');
    setSummary('');
  };

  const removeClient = (id: string) => {
    setClients(clients.filter((c: any) => c.id !== id));
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-4xl mx-auto space-y-8">
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
        <div className="flex items-center gap-3 mb-6">
          <Search className="text-indigo-500" />
          <h2 className="text-2xl font-bold text-slate-800">Client Needs Matcher</h2>
        </div>
        <p className="text-slate-500 mb-8">Record client requirements and write summaries based on your learned skills.</p>
        
        <div className="space-y-4 mb-8">
          <input 
            type="text" 
            value={name} 
            onChange={e => setName(e.target.value)}
            placeholder="Client Name or Project Name"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <textarea 
            value={needs}
            onChange={e => setNeeds(e.target.value)}
            placeholder="What are their specific needs or challenges?"
            rows={2}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
          />
          <textarea 
            value={summary}
            onChange={e => setSummary(e.target.value)}
            placeholder="Solution summary based on your skills..."
            rows={2}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
          />
          <button 
            onClick={addClient}
            className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-indigo-700 transition-colors w-full"
          >
            Add Client Profile
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence>
            {clients.map((c: any) => (
              <motion.div 
                key={c.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-slate-50 rounded-2xl p-6 border border-slate-200 relative group flex flex-col h-full"
              >
                <button 
                  onClick={() => removeClient(c.id)}
                  className="absolute top-4 right-4 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 size={16} />
                </button>
                <h3 className="font-bold text-slate-800 text-lg mb-2">{c.name}</h3>
                <div className="space-y-2 flex-1">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Needs</span>
                    <p className="text-slate-600 text-sm leading-relaxed">{c.needs}</p>
                  </div>
                  {c.summary && (
                    <div className="pt-2">
                      <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block mb-1">Solution Summary</span>
                      <p className="text-slate-700 text-sm leading-relaxed bg-indigo-50/50 p-3 rounded-lg border border-indigo-100/50">{c.summary}</p>
                    </div>
                  )}
                </div>
                <div className="mt-4 pt-4 border-t border-slate-200 text-xs font-medium text-indigo-600 flex items-center gap-1">
                  <Search size={14}/> Cross-reference with learned skills
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}

function ProfileView({ userName, setUserName, userNumber, setUserNumber }: any) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-2xl mx-auto space-y-8 p-4 md:p-8">
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
        <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-3">
          <UserCircle className="text-indigo-600" />
          Student Profile
        </h2>
        <p className="text-slate-500 mb-8">Your details will appear on your Google Certificate of Completion.</p>
        
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Full Name</label>
            <input 
              type="text" 
              value={userName} 
              onChange={e => setUserName(e.target.value)}
              placeholder="e.g. Jane Doe"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Registration / ID Number</label>
            <input 
              type="text" 
              value={userNumber} 
              onChange={e => setUserNumber(e.target.value)}
              placeholder="e.g. 12345678"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* Vercel Deployment Guide Card */}
      <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white rounded-3xl p-8 shadow-xl border border-indigo-950">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-3">
          <Award className="text-amber-400" />
          Vercel Deployment Guide (ভার্সেল ডেপ্লয়মেন্ট গাইড)
        </h3>
        <p className="text-indigo-200 text-sm mb-6 leading-relaxed">
          The code is fully configured for hosting on Vercel with serverless function proxy support for the backend API.
        </p>

        <div className="space-y-4 text-sm">
          <div className="flex gap-3">
            <div className="w-6 h-6 rounded-full bg-indigo-800 flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5 text-amber-300">1</div>
            <div>
              <p className="font-bold text-white">Export Code</p>
              <p className="text-indigo-200 text-xs">Export your current workspace as a ZIP archive or push it directly to GitHub using the Settings menu.</p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="w-6 h-6 rounded-full bg-indigo-800 flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5 text-amber-300">2</div>
            <div>
              <p className="font-bold text-white">Import to Vercel</p>
              <p className="text-indigo-200 text-xs">Go to your Vercel Dashboard, click "Add New" → "Project", and select the imported repository.</p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="w-6 h-6 rounded-full bg-indigo-800 flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5 text-amber-300">3</div>
            <div>
              <p className="font-bold text-white">Build & Output Configuration</p>
              <ul className="list-disc pl-4 text-xs text-indigo-200 space-y-1 mt-1">
                <li><strong className="text-white">Framework Preset:</strong> Other or Vite</li>
                <li><strong className="text-white">Build Command:</strong> <code className="bg-indigo-950 px-1 py-0.5 rounded font-mono text-amber-300 text-[11px]">npm run build</code></li>
                <li><strong className="text-white">Output Directory:</strong> <code className="bg-indigo-950 px-1 py-0.5 rounded font-mono text-amber-300 text-[11px]">dist/client</code></li>
              </ul>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="w-6 h-6 rounded-full bg-indigo-800 flex items-center justify-center font-bold text-xs flex-shrink-0 mt-0.5 text-amber-300">4</div>
            <div>
              <p className="font-bold text-white">API Serverless Routing</p>
              <p className="text-indigo-200 text-xs">The provided <code className="text-amber-300">vercel.json</code> automatically points all <code className="text-amber-300">/api/*</code> traffic to our Vercel Serverless Function <code className="text-amber-300">/api/index.ts</code>.</p>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-indigo-800 flex items-center justify-between text-xs text-indigo-300">
          <span>Configured Files: vercel.json, api/index.ts</span>
          <span className="text-amber-400 font-semibold flex items-center gap-1">✓ Production-Ready</span>
        </div>
      </div>
    </motion.div>
  );
}

function ClassroomView({ activeVideo, classes, setClasses, categories, onBack, onPlay }: any) {
  const currentClass = classes.find((c: any) => c.id === activeVideo);
  if (!currentClass) return null;
  
  const category = categories.find((c: any) => c.id === currentClass.categoryId);
  const catClasses = classes.filter((c: any) => c.categoryId === currentClass.categoryId).sort((a: any,b: any) => a.order - b.order);
  const currentIndex = catClasses.findIndex((c: any) => c.id === activeVideo);
  const nextClass = currentIndex < catClasses.length - 1 ? catClasses[currentIndex + 1] : null;

  const [note, setNote] = useState('');
  const [notes, setNotes] = useState<{content: string}[]>([]);

  // Study Timer (Pomodoro)
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  useEffect(() => {
    let interval: any;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => setTimerSeconds(prev => prev - 1), 1000);
    } else if (timerSeconds === 0) {
      setIsTimerRunning(false);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerSeconds]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const addNote = () => {
    if (!note.trim()) return;
    setNotes([...notes, { content: note }]);
    setNote('');
  };

  const toggleDownload = () => {
    const newClasses = classes.map((c: any) => c.id === currentClass.id ? { ...c, isDownloaded: !c.isDownloaded } : c);
    setClasses(newClasses);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full flex flex-col xl:flex-row">
      {/* Left side: Remaining Classes */}
      <div className="w-full xl:w-96 bg-white h-full flex flex-col flex-shrink-0 border-r border-slate-200">
         <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col gap-2">
            <button onClick={onBack} className="text-slate-500 hover:text-indigo-600 font-bold transition-colors self-start mb-2">
              ← Back to Courses
            </button>
            <h3 className="font-bold text-slate-900">{category?.name} - Classes</h3>
         </div>
         
         <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {catClasses.map((c: any, index: number) => (
              <div 
                key={c.id} 
                onClick={() => onPlay(c.id)}
                className={`p-4 rounded-xl cursor-pointer transition-colors flex items-center gap-3 border ${
                  c.id === activeVideo 
                    ? 'bg-indigo-50 border-indigo-200 shadow-sm' 
                    : 'bg-white border-slate-100 hover:bg-slate-50'
                }`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-xs ${
                  c.completed ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-500'
                }`}>
                  {c.completed ? <CheckCircle2 size={16} /> : (index + 1)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className={`font-bold text-sm truncate ${c.id === activeVideo ? 'text-indigo-900' : 'text-slate-700'}`}>
                    {c.name}
                  </div>
                  <div className="text-xs flex items-center gap-2 mt-1">
                     <span className="text-slate-400">{c.duration} mins</span>
                     {c.isDownloaded && <span className="bg-green-100 text-green-600 px-2 py-0.5 rounded text-[10px] font-bold">Offline</span>}
                  </div>
                </div>
              </div>
            ))}
         </div>
         
         {/* Timer Widget inside Sidebar */}
         <div className="p-4 border-t border-slate-200 bg-indigo-50 flex items-center justify-between">
           <div className="flex items-center gap-2">
             <BrainCircuit size={18} className="text-indigo-600" />
             <span className="font-bold text-indigo-900">Study Timer</span>
           </div>
           <div className="flex items-center gap-3">
             <span className="font-mono font-bold text-lg text-indigo-700">{formatTime(timerSeconds)}</span>
             <button onClick={() => setIsTimerRunning(!isTimerRunning)} className="bg-indigo-600 text-white p-1.5 rounded-md hover:bg-indigo-700">
               {isTimerRunning ? <span className="text-xs px-1 font-bold">PAUSE</span> : <PlayCircle size={16} />}
             </button>
             <button onClick={() => { setIsTimerRunning(false); setTimerSeconds(25*60); }} className="text-indigo-600 text-xs font-bold hover:underline">Reset</button>
           </div>
         </div>
      </div>

      {/* Right side: Video and Notes */}
      <div className="flex-1 flex flex-col h-full bg-slate-50">
        <div className="bg-black w-full aspect-video relative flex-shrink-0 shadow-lg">
          <YouTube 
            videoId={currentClass.videoId} 
            opts={{ width: '100%', height: '100%', playerVars: { autoplay: 1 } }}
            className="w-full h-full absolute inset-0"
            iframeClassName="w-full h-full"
          />
        </div>

        <div className="p-6 md:p-8 bg-white flex-1 overflow-y-auto flex flex-col md:flex-row gap-8">
          <div className="flex-1">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
               <div>
                 <h1 className="text-3xl font-extrabold text-slate-800">{currentClass.name}</h1>
                 <p className="text-slate-500 mt-2 text-sm max-w-2xl">{currentClass.description}</p>
               </div>
               <div className="flex flex-wrap items-center gap-2">
                 <button 
                    onClick={toggleDownload}
                    className={`px-4 py-3 rounded-xl font-bold transition-colors flex items-center gap-2 shadow-sm ${
                      currentClass.isDownloaded ? 'bg-green-50 text-green-600 border border-green-200 hover:bg-green-100' : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    <Download size={18} /> {currentClass.isDownloaded ? 'Downloaded' : 'Download for Offline'}
                  </button>
                 <button 
                    onClick={() => {
                      const newClasses = classes.map((c: any) => c.id === currentClass.id ? { ...c, completed: true } : c);
                      setClasses(newClasses);
                      if (nextClass) onPlay(nextClass.id);
                    }}
                    className={`px-6 py-3 rounded-xl font-bold transition-colors whitespace-nowrap shadow-sm flex items-center gap-2 ${
                      currentClass.completed ? 'bg-green-100 text-green-700 border-2 border-green-500' : 'bg-indigo-600 text-white hover:bg-indigo-700'
                    }`}
                  >
                    {currentClass.completed ? 'Completed ✓' : 'Complete & Next Class'}
                  </button>
               </div>
            </div>
          </div>
          
          <div className="w-full md:w-80 flex flex-col h-64 md:h-auto border border-slate-200 rounded-2xl overflow-hidden bg-slate-50">
            <div className="p-3 border-b border-slate-200 bg-white font-bold text-slate-700 text-sm">
              Personal Notes
            </div>
            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {notes.length === 0 && <div className="text-xs text-slate-400 text-center mt-4">No notes yet.</div>}
              {notes.map((n, idx) => (
                <div key={idx} className="bg-white p-3 rounded-lg text-sm text-slate-700 shadow-sm border border-slate-100">
                  {n.content}
                </div>
              ))}
            </div>
            <div className="p-3 bg-white border-t border-slate-200 flex gap-2">
              <input 
                 type="text" 
                 value={note}
                 onChange={e => setNote(e.target.value)}
                 placeholder="Jot down a note..."
                 className="flex-1 px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                 onKeyDown={e => e.key === 'Enter' && addNote()}
              />
              <button 
                 onClick={addNote}
                 disabled={!note.trim()}
                 className="bg-indigo-600 text-white w-10 h-10 rounded-lg flex items-center justify-center hover:bg-indigo-700 disabled:opacity-50 transition-colors"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
