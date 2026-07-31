import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Confetti from 'react-confetti';
import { 
  PlayCircle, Plus, CheckCircle2, Award, 
  Trash2, Download, Youtube, ListTodo, Users, Search,
  GraduationCap, BookOpen, UserCircle, Send, LayoutDashboard, BrainCircuit, HardDrive,
  Cloud, CloudOff, RefreshCw, Loader2, Check, Settings,
  Sparkles, Image as ImageIcon, Filter, AlertTriangle, ArrowLeft, Eye, Grid, Layers, ShieldAlert
} from 'lucide-react';
import YouTube from 'react-youtube';
import { getWorkspace, saveWorkspace, subscribeToWorkspace } from './lib/firebase';

// Types
type Category = { price?: number; bannerUrl?: string; description?: string;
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
  tags?: string[];
  year?: string; price?: number;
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
    { id: 'cat-marketing', name: 'Marketing (Free Course) ��' },
    { id: 'cat-design', name: 'Design (Free Course) ��' }
  ]));
  
  const [classes, setClasses] = useState<ClassItem[]>(() => getInitialState('classes', [
    { id: 'c1', categoryId: 'cat-marketing', youtubeUrl: 'https://www.youtube.com/watch?v=b4O8e-28qGk', videoId: 'b4O8e-28qGk', name: 'Digital Marketing 101', description: 'A complete introduction to digital marketing strategies.', duration: 15, completed: false, order: 1, year: '2026', tags: ['Marketing', 'Intro'] },
    { id: 'c2', categoryId: 'cat-marketing', youtubeUrl: 'https://www.youtube.com/watch?v=FqjYnoEXRyw', videoId: 'FqjYnoEXRyw', name: 'Advanced SEO Techniques', description: 'Learn how to optimize your content for search engines.', duration: 20, completed: false, order: 2, year: '2026', tags: ['SEO', 'Google'] }
  ]));
  const [todos, setTodos] = useState<Todo[]>(() => getInitialState('todos', []));
  const [clients, setClients] = useState<ClientNeed[]>(() => getInitialState('clients', []));
  
  const [userName, setUserName] = useState(() => localStorage.getItem('userName') || '');
  const [userNumber, setUserNumber] = useState(() => localStorage.getItem('userNumber') || '');
  const [creatorName, setCreatorName] = useState(() => localStorage.getItem('creatorName') || '');
  
  const [showConfetti, setShowConfetti] = useState(false);
  const [certificateData, setCertificateData] = useState<{courseName: string, userName: string, date: string} | null>(null);
  const [showCertificate, setShowCertificate] = useState(false);
  const [activeVideo, setActiveVideo] = useState<string | null>(null);

  const isAdmin = userName === 'yeasinshah' && userNumber === '556677';
  const ADMIN_NUMBER = '556677';

  const [purchasedClasses, setPurchasedClasses] = useState<string[]>(() => getInitialState('purchasedClasses', []));
  const [completedClasses, setCompletedClasses] = useState<string[]>(() => getInitialState('completedClasses', []));
  const [adminSettings, setAdminSettings] = useState(() => getInitialState('adminSettings', { whatsappNumber: '', bankAccount: '' }));

  // Cloud Sync Status Tracking
  const [syncStatus, setSyncStatus] = useState<'idle' | 'loading' | 'syncing' | 'synced' | 'error'>('idle');
  const [isSyncInitialized, setIsSyncInitialized] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  // Firestore Sync Initial Load and Subscription
  useEffect(() => {
    if (!userName || !userNumber) {
      setIsSyncInitialized(false);
      setSyncStatus('idle');
      return;
    }

    let isSubscribed = true;
    let unsubscribeAdmin: (() => void) | null = null;
    let unsubscribeUser: (() => void) | null = null;

    const performSync = async () => {
      setSyncStatus('loading');
      try {
        // Fetch User's Data
        const userData = await getWorkspace(userNumber);
        
        if (!isSubscribed) return;

        if (userData) {
          setTodos(userData.todos || []);
          setClients(userData.clients || []);
          setPurchasedClasses(userData.purchasedClasses || []);
          setCompletedClasses(userData.completedClasses || []);
          if (isAdmin) {
             setCategories(userData.categories || []);
             setClasses(userData.classes || []);
             setAdminSettings(userData.adminSettings || { whatsappNumber: '', bankAccount: '' });
          }
          if (userData.userName && userData.userName !== userName) {
            setUserName(userData.userName);
          }
          setCreatorName(userData.userName || userName);
        } else {
          // New User
          const newUserData: any = {
            userName,
            userNumber,
            todos,
            clients,
            purchasedClasses,
            completedClasses,
          };
          if (isAdmin) {
            newUserData.categories = categories;
            newUserData.classes = classes;
            newUserData.adminSettings = adminSettings || { whatsappNumber: "", bankAccount: "" };
          }
          await saveWorkspace(userNumber, newUserData);
          setCreatorName(userName);
        }

        // Fetch Admin's Data if not Admin
        if (!isAdmin) {
          const adminData = await getWorkspace(ADMIN_NUMBER);
          if (adminData && isSubscribed) {
            setCategories(adminData.categories || []);
            setClasses(adminData.classes || []);
            setAdminSettings(adminData.adminSettings || { whatsappNumber: '', bankAccount: '' });
          }
        }

        setLastSyncedAt(new Date().toISOString());
        setSyncStatus('synced');
        setIsSyncInitialized(true);

        // Real-time Subscriptions
        unsubscribeUser = subscribeToWorkspace(userNumber, (freshData) => {
          if (!isSubscribed) return;
          setTodos(freshData.todos || []);
          setClients(freshData.clients || []);
          setPurchasedClasses(freshData.purchasedClasses || []);
          setCompletedClasses(freshData.completedClasses || []);
          if (isAdmin) {
             setCategories(freshData.categories || []);
             setClasses(freshData.classes || []);
             setAdminSettings(freshData.adminSettings || { whatsappNumber: '', bankAccount: '' });
          }
          if (freshData.userName) {
            setUserName(freshData.userName);
            setCreatorName(freshData.userName);
          }
          setLastSyncedAt(freshData.updatedAt || new Date().toISOString());
          setSyncStatus('synced');
        });

        if (!isAdmin) {
          unsubscribeAdmin = subscribeToWorkspace(ADMIN_NUMBER, (freshData) => {
            if (!isSubscribed) return;
            setCategories(freshData.categories || []);
            setClasses(freshData.classes || []);
            setAdminSettings(freshData.adminSettings || { whatsappNumber: '', bankAccount: '' });
          });
        }

      } catch (error) {
        console.error("Cloud synchronization error:", error);
        setSyncStatus('error');
      }
    };

    performSync();

    return () => {
      isSubscribed = false;
      if (unsubscribeUser) unsubscribeUser();
      if (unsubscribeAdmin) unsubscribeAdmin();
    };
  }, [userName, userNumber, isAdmin]);

  // Save to local storage for offline support
  useEffect(() => {
    localStorage.setItem('categories', JSON.stringify(categories));
    localStorage.setItem('classes', JSON.stringify(classes));
    localStorage.setItem('todos', JSON.stringify(todos));
    localStorage.setItem('clients', JSON.stringify(clients));
    localStorage.setItem('purchasedClasses', JSON.stringify(purchasedClasses));
    localStorage.setItem('completedClasses', JSON.stringify(completedClasses));
    localStorage.setItem('adminSettings', JSON.stringify(adminSettings));
    localStorage.setItem('userName', userName);
    localStorage.setItem('userNumber', userNumber);
    localStorage.setItem('creatorName', creatorName);
  }, [categories, classes, todos, clients, purchasedClasses, completedClasses, adminSettings, userName, userNumber, creatorName]);

  // Continuous Auto-Save to Firestore when states change (Debounced)
  useEffect(() => {
    if (!isSyncInitialized || !userName || !userNumber) return;

    const saveTimeout = setTimeout(async () => {
      setSyncStatus('syncing');
      try {
        const payload: any = {
          userName,
          userNumber,
          todos,
          clients,
          purchasedClasses,
          completedClasses,
          categories,
          classes
        };
        if (isAdmin) {
          payload.adminSettings = adminSettings || { whatsappNumber: "", bankAccount: "" };
        }
        await saveWorkspace(userNumber, payload);
        
        setSyncStatus('synced');
        setLastSyncedAt(new Date().toISOString());
      } catch (error) {
        console.error("Auto-save to cloud failed:", error);
        setSyncStatus('error');
      }
    }, 1500); // 1.5s debounce

    return () => clearTimeout(saveTimeout);
  }, [categories, classes, todos, clients, purchasedClasses, completedClasses, adminSettings, isSyncInitialized, userName, userNumber, isAdmin]);


  const handleCompleteAll = () => {
    const allClassIds = classes.map(c => c.id);
    setCompletedClasses(allClassIds);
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
      const isCompleted = completedClasses.includes(c.id);
      return `"${cat}","${c.name}","${c.description}",${c.duration},${isCompleted},"${c.youtubeUrl}"`;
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
    setCategories([{ id: 'cat-marketing', name: 'Marketing (Free Course) ��' }, { id: 'cat-design', name: 'Design (Free Course) ��' }]);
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
            <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-600/30 animate-bounce">
              <GraduationCap size={36} className="text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-extrabold text-center text-slate-800 mb-2">SkillVault</h1>
          <p className="text-center text-slate-500 font-medium mb-8">Please enter your academic credentials to proceed.</p>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Full Name (পূর্ণ নাম)</label>
              <input 
                type="text" 
                value={loginName}
                onChange={e => setLoginName(e.target.value)}
                placeholder="e.g. Jane Doe"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Identity / Registration Number (রেজিস্ট্রেশন নম্বর)</label>
              <input 
                type="text" 
                value={loginNumber}
                onChange={e => setLoginNumber(e.target.value)}
                placeholder="e.g. ID-123456"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                onKeyDown={e => {
                  if (e.key === 'Enter' && loginName.trim() && loginNumber.trim()) {
                    setUserName(loginName.trim());
                    setUserNumber(loginNumber.trim());
                    setActiveTab('dashboard');
                  }
                }}
              />
            </div>
            <button 
              onClick={() => {
                if (loginName.trim() && loginNumber.trim()) {
                  setUserName(loginName.trim());
                    setUserNumber(loginNumber.trim());
                    setActiveTab('dashboard');
                } else {
                  alert("Both Name and Identity Number are required to enter the class.");
                }
              }}
              className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-600/20 cursor-pointer flex items-center justify-center gap-2"
            >
              Enter Academy
            </button>
            <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl text-xs text-slate-500 space-y-2 leading-relaxed">
              <p className="font-bold text-slate-700 flex items-center gap-1.5">
                <Cloud size={12} className="text-indigo-600 animate-pulse" />
                Multi-Device Synchronization (মাল্টি-ডিভাইস সিঙ্ক)
              </p>
              <p>
                <strong>Students / Users:</strong> Log in with the registration number assigned by your course owner to instantly download and view all classes.
              </p>
              <p>
                <strong>কোর্স শিক্ষার্থী:</strong> শিক্ষক/কোর্সের মালিকের দেওয়া রেজিস্ট্রেশন নম্বর দিয়ে প্রবেশ করুন, তার যুক্ত করা সকল কোর্স ও ক্লাস স্বয়ংক্রিয়ভাবে লোড হয়ে যাবে।
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isLoggedIn && !isSyncInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-64 bg-indigo-600 rounded-b-[40%] shadow-lg"></div>
        <div className="bg-white p-10 rounded-3xl shadow-xl w-full max-w-md relative z-10 border border-slate-100 text-center flex flex-col items-center">
          <div className="flex justify-center mb-6">
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
              className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full flex items-center justify-center shadow-lg"
            />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Connecting to SkillVault Cloud...</h2>
          <p className="text-slate-500 text-sm mb-4">Retrieving your synchronized courses, class schedules, and tasks.</p>
          <div className="text-xs text-indigo-600 font-bold bg-indigo-50 py-1.5 px-3 rounded-full inline-block">
            User: {userNumber}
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
        
        <div className="flex items-center gap-4">
          {/* Real-time Cloud Sync Badge */}
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-50 border border-slate-100 text-xs font-bold select-none">
            {syncStatus === 'loading' || syncStatus === 'syncing' ? (
              <>
                <Loader2 size={13} className="text-indigo-600 animate-spin animate-duration-1000" />
                <span className="text-indigo-600 hidden md:inline">Syncing to Cloud...</span>
              </>
            ) : syncStatus === 'error' ? (
              <>
                <CloudOff size={13} className="text-red-500" />
                <span className="text-red-500 hidden md:inline">Cloud Offline</span>
              </>
            ) : (
              <>
                <Cloud size={13} className="text-green-500" />
                <span className="text-green-600 hidden md:inline">Synced</span>
              </>
            )}
          </div>

          <div className="relative">
            <button 
              onClick={() => { setMenuOpen(!menuOpen); setShowResetConfirm(false); }} 
              className="flex items-center gap-2 px-4 py-2 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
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
                    <div className="text-xs text-slate-500 truncate">ID: {userNumber}</div>
                  </div>
                  
                  <MenuButton active={activeTab === 'dashboard'} onClick={() => { setActiveTab('dashboard'); setMenuOpen(false); }} icon={<LayoutDashboard size={18}/>}>Dashboard</MenuButton>
                  <MenuButton active={activeTab === 'courses'} onClick={() => { setActiveTab('courses'); setMenuOpen(false); }} icon={<BookOpen size={18}/>}>Courses</MenuButton>
                  {activeTab === 'classroom' && (
                    <MenuButton active={true} onClick={() => setMenuOpen(false)} icon={<Youtube size={18}/>}>Classroom</MenuButton>
                  )}
                  <MenuButton active={activeTab === 'downloads'} onClick={() => { setActiveTab('downloads'); setMenuOpen(false); }} icon={<HardDrive size={18}/>}>Downloads</MenuButton>
                  <MenuButton active={activeTab === 'todos'} onClick={() => { setActiveTab('todos'); setMenuOpen(false); }} icon={<CheckCircle2 size={18}/>}>Goals</MenuButton>
                  {isAdmin && (
                    <MenuButton active={activeTab === 'clients'} onClick={() => { setActiveTab('clients'); setMenuOpen(false); }} icon={<Users size={18}/>}>User Access</MenuButton>
                  )}
                  <MenuButton active={activeTab === 'profile'} onClick={() => { setActiveTab('profile'); setMenuOpen(false); }} icon={<UserCircle size={18}/>}>Profile Settings</MenuButton>
                  
                  <div className="border-t border-slate-100 mt-2 pt-2">
                    <button 
                      onClick={() => {
                        // Secure Log Out / Switch User
                        setUserName('');
                        setUserNumber('');
                        setIsSyncInitialized(false);
                        localStorage.removeItem('userName');
                        localStorage.removeItem('userNumber');
                        setMenuOpen(false);
                      }} 
                      className="w-full px-4 py-2 text-left text-sm font-bold text-slate-500 hover:bg-slate-50 hover:text-indigo-600 flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <Users size={16} /> Switch User / Log Out
                    </button>

                    {!showResetConfirm ? (
                      <button onClick={() => setShowResetConfirm(true)} className="w-full px-4 py-2 text-left text-sm font-bold text-slate-400 hover:bg-slate-50 hover:text-red-600 flex items-center gap-2 transition-colors">
                        <Trash2 size={16} /> Reset App Data
                      </button>
                    ) : (
                      <div className="px-4 py-2 flex flex-col gap-2 bg-red-50/50">
                        <span className="text-xs font-bold text-red-500">Reset local cache?</span>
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
              completedClasses={completedClasses}
              onCompleteAll={handleCompleteAll}
              onPlay={playVideo}
              downloadCSV={downloadCSV}
              onViewCertificate={(courseName: string) => { setCertificateData({ courseName: typeof courseName === 'string' ? courseName : 'SkillVault AI Masterclass', userName: userName, date: new Date().toLocaleDateString() }); setShowCertificate(true); }}
            />
          )}
          {activeTab === 'courses' && (
            <CoursesView 
              key="courses"
              categories={categories} 
              setCategories={setCategories} 
              classes={classes}
              setClasses={setClasses}
              purchasedClasses={purchasedClasses}
              completedClasses={completedClasses}
              isAdmin={isAdmin}
              adminSettings={adminSettings}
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
              completedClasses={completedClasses}
              setCompletedClasses={setCompletedClasses}
              purchasedClasses={purchasedClasses}
              isAdmin={isAdmin}
              adminSettings={adminSettings}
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
          {activeTab === 'clients' && isAdmin && (
            <AccessManagementView
              key="clients"
              categories={categories} 
            />
          )}
          {activeTab === 'profile' && (
            <ProfileView 
              key="profile"
              userName={userName} 
              setUserName={setUserName}
              userNumber={userNumber}
              setUserNumber={setUserNumber}
              syncStatus={syncStatus}
              lastSyncedAt={lastSyncedAt}
              isAdmin={isAdmin}
              adminSettings={adminSettings}
              setAdminSettings={setAdminSettings}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Certificate Modal */}
      <AnimatePresence>

        {showCertificate && (() => {
          return (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-sm"
            >
              <motion.div 
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-white rounded-xl w-full max-w-4xl shadow-2xl relative overflow-hidden"
              >
                <button 
                  onClick={() => setShowCertificate(false)}
                  className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 bg-slate-100 p-2 rounded-full z-20"
                >
                  ✕
                </button>
                
                <div className="p-8 md:p-12 border-[12px] md:border-[20px] border-slate-900 bg-amber-50/30 w-full text-center relative overflow-hidden min-h-[500px] flex flex-col items-center justify-center">
                  {/* Decorative elements */}
                  <div className="absolute top-0 left-0 w-32 h-32 border-b-[8px] border-r-[8px] border-indigo-900 rounded-br-full opacity-10"></div>
                  <div className="absolute bottom-0 right-0 w-32 h-32 border-t-[8px] border-l-[8px] border-indigo-900 rounded-tl-full opacity-10"></div>
                  
                  <Award className="w-16 h-16 text-indigo-600 mb-6" />
                  <h2 className="text-3xl md:text-5xl font-serif text-slate-900 font-extrabold uppercase tracking-widest mb-2">Certificate</h2>
                  <h3 className="text-lg md:text-xl font-serif text-slate-600 uppercase tracking-widest mb-8">of Completion</h3>
                  
                  <p className="text-xs md:text-sm text-slate-500 uppercase tracking-widest mb-4">This is proudly presented to</p>
                  <h1 className="text-2xl md:text-4xl font-serif text-indigo-900 font-bold mb-4 border-b-2 border-indigo-200 pb-2 inline-block px-12">{certificateData?.userName || userName}</h1>
                  
                  <p className="text-xs md:text-sm text-slate-500 uppercase tracking-widest mb-4 mt-6">For successfully completing the course</p>
                  <h2 className="text-xl md:text-2xl font-serif text-slate-800 font-bold mb-12 max-w-2xl">{certificateData?.courseName || "The Complete Masterclass"}</h2>
                  
                  <div className="flex flex-col md:flex-row justify-between items-center md:items-end w-full px-4 md:px-12 mt-8 gap-8 md:gap-0">
                     <div className="text-center border-t border-slate-300 pt-2 w-48 order-2 md:order-1">
                       <p className="font-serif text-slate-800 font-bold">{certificateData?.date || new Date().toLocaleDateString()}</p>
                       <p className="text-xs text-slate-500 uppercase mt-1">Date</p>
                     </div>
                     <div className="w-24 h-24 rounded-full border-4 border-yellow-500 flex items-center justify-center relative order-1 md:order-2 shadow-lg">
                        <div className="absolute inset-0 bg-yellow-50 rounded-full opacity-90"></div>
                        <Award className="text-yellow-600 w-10 h-10 relative z-10" />
                     </div>
                     <div className="text-center border-t border-slate-300 pt-2 w-48 order-3">
                       <p className="font-serif text-slate-800 font-bold italic text-lg">{creatorName || 'Instructor'}</p>
                       <p className="text-xs text-slate-500 uppercase mt-1">Authorized Signature</p>
                     </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          );
        })}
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

function DashboardView({ classes, categories, completedClasses, onCompleteAll, onPlay, downloadCSV, onViewCertificate }: any) {
  const [searchQuery, setSearchQuery] = useState('');

  const totalClasses = classes.length;
  const completedCount = classes.filter((c: any) => completedClasses.includes(c.id)).length;
  const progress = totalClasses === 0 ? 0 : Math.round((completedCount / totalClasses) * 100);

  const sortedClasses = [...classes].sort((a: any, b: any) => {
    if (a.categoryId !== b.categoryId) return a.categoryId.localeCompare(b.categoryId);
    return (a.order || 0) - (b.order || 0);
  });
  const upNext = sortedClasses.find(c => !completedClasses.includes(c.id));

  const searchResults = searchQuery.trim() === '' ? [] : classes.filter((c: any) => {
    const nameMatch = c.name.toLowerCase().includes(searchQuery.toLowerCase());
    const descMatch = c.description.toLowerCase().includes(searchQuery.toLowerCase());
    const yearMatch = c.year && c.year.toLowerCase().includes(searchQuery.toLowerCase());
    const tagsMatch = c.tags && c.tags.some((t: string) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return nameMatch || descMatch || yearMatch || tagsMatch;
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-8 max-w-7xl mx-auto p-4 md:p-8"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-4">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Academic Overview ��</h1>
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
            onClick={() => onViewCertificate('SkillVault AI Masterclass')}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg font-bold transition-colors shadow-sm"
          >
            <Award size={16} /> Certificate
          </button>
        </div>
      </div>

      {/* Dynamic Search Bar */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search courses and classes by name, year, or tags... (যেমন: Digital, 2026, Marketing)"
            className="w-full pl-12 pr-4 py-4 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-slate-700 placeholder-slate-400 text-sm md:text-base"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-500 px-2.5 py-1.5 rounded-lg transition-colors"
            >
              Clear
            </button>
          )}
        </div>

        {searchQuery.trim() !== '' && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 pt-6 border-t border-slate-100 space-y-4"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-800">
                Search Results ({searchResults.length} matches)
              </h3>
              <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full uppercase">Academic Filter</span>
            </div>

            {searchResults.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {searchResults.map((c: any) => {
                  const category = categories.find((cat: any) => cat.id === c.categoryId);
                  return (
                    <div 
                      key={c.id} 
                      className="bg-slate-50 hover:bg-white p-4 rounded-xl border border-slate-200 hover:border-indigo-300 transition-all flex items-center justify-between group shadow-sm hover:shadow-md"
                    >
                      <div className="flex-1 min-w-0 pr-4">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="text-[10px] font-bold text-indigo-600 bg-indigo-100 px-2 py-0.5 rounded uppercase tracking-wider">
                            {category?.name || 'Class'}
                          </span>
                          {c.year && (
                            <span className="text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded uppercase tracking-wider">
                              Year: {c.year}
                            </span>
                          )}
                        </div>
                        <h4 className="font-bold text-slate-800 text-sm md:text-base truncate group-hover:text-indigo-900 transition-colors">
                          {c.name}
                        </h4>
                        <p className="text-xs text-slate-500 line-clamp-1 mt-1">
                          {c.description}
                        </p>
                      </div>
                      <button 
                        onClick={() => onPlay(c.id)}
                        className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 transition-all flex-shrink-0 shadow-sm group-hover:scale-105"
                      >
                        <PlayCircle size={18} />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-8 text-center text-slate-400 font-medium">
                No matching classes found. Try typing a year (e.g. &quot;2026&quot;) or a specific topic.
              </div>
            )}
          </motion.div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Completed Courses Certificates */}
        {(() => {
           const completedCats = categories.filter((cat: any) => {
             const catClasses = classes.filter((c: any) => c.categoryId === cat.id);
             if (catClasses.length === 0) return false;
             return catClasses.every((c: any) => completedClasses.includes(c.id));
           });
           if (completedCats.length > 0) {
             return (
               <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mb-8 w-full md:col-span-3">
                 <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                   <Award className="text-yellow-500" /> Your Certificates
                 </h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   {completedCats.map((cat: any) => (
                     <div key={cat.id} className="flex items-center justify-between p-4 border border-slate-200 rounded-xl bg-slate-50 hover:bg-indigo-50/50 transition-colors">
                       <div className="flex items-center gap-3 min-w-0">
                         <div className="w-10 h-10 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center flex-shrink-0">
                           <Award size={18} />
                         </div>
                         <span className="font-bold text-slate-700 truncate">{cat.name}</span>
                       </div>
                       <button onClick={() => onViewCertificate(cat.name)} className="text-sm font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 whitespace-nowrap px-3 py-1.5 bg-indigo-100/50 rounded-lg">
                         <Award size={14} /> View Certificate
                       </button>
                     </div>
                   ))}
                 </div>
               </div>
             );
           }
           return null;
        })()}

      {/* Progress Card */}
        <div className="md:col-span-2 bg-white rounded-2xl p-8 shadow-sm border border-slate-100 flex flex-col justify-center">
          <div className="flex justify-between items-end mb-4">
            <h2 className="text-2xl font-bold text-slate-800">Curriculum Progress ��</h2>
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
            <span className="text-slate-500 font-medium">{completedCount} of {totalClasses} classes completed</span>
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
              <h3 className="text-2xl font-bold leading-tight mb-2">No pending classes ��</h3>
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
            Learning Journey ��️
          </h3>
        </div>
        
        <div className="space-y-6 md:space-y-12 relative z-10 overflow-hidden px-4 md:px-0">
          <AnimatePresence>
            {categories.map((cat: any, idx: number) => {
              const catClasses = classes.filter((c: any) => c.categoryId === cat.id);
              const completedCatCount = catClasses.filter((c: any) => completedClasses.includes(c.id)).length;
              const isAllCompleted = catClasses.length > 0 && completedCatCount === catClasses.length;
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
                          <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">{completedCatCount} / {catClasses.length} Completed</span>
                       </div>
                       
                       {catClasses.length > 0 ? (
                         <div className="space-y-3 mt-2">
                           {catClasses.map((c: any) => {
                             const isCompleted = completedClasses.includes(c.id);
                             return (
                               <div key={c.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 group">
                                 <div className="flex items-center gap-3 overflow-hidden">
                                   {isCompleted ? (
                                     <CheckCircle2 size={16} className="text-green-500 flex-shrink-0" />
                                   ) : (
                                     <div className="w-4 h-4 rounded-full border-2 border-slate-300 flex-shrink-0" />
                                   )}
                                   <span className={`text-sm truncate ${isCompleted ? 'text-slate-400 line-through' : 'text-slate-700 font-medium'}`}>{c.name}</span>
                                 </div>
                                 <button onClick={() => onPlay(c.id)} className="opacity-0 group-hover:opacity-100 w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center flex-shrink-0 hover:bg-indigo-600 hover:text-white transition-all shadow-sm">
                                    <PlayCircle size={14} />
                                 </button>
                               </div>
                             );
                           })}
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

const PRESET_BANNERS = [
  { id: 'mkt', name: 'Digital Marketing & Growth', url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200&auto=format&fit=crop' },
  { id: 'des', name: 'UI/UX & Graphic Design', url: 'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?q=80&w=1200&auto=format&fit=crop' },
  { id: 'ai', name: 'AI & Data Science Engineering', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200&auto=format&fit=crop' },
  { id: 'dev', name: 'Web Development & Coding', url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=1200&auto=format&fit=crop' },
  { id: 'biz', name: 'Business Strategy & Analytics', url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1200&auto=format&fit=crop' },
];

function CoursesView({ categories, setCategories, classes, setClasses, purchasedClasses, completedClasses, isAdmin, adminSettings, onPlay }: any) {
  const [selectedCatId, setSelectedCatId] = useState<string | null>(categories.length > 0 ? categories[0].id : null);
  const [viewMode, setViewMode] = useState<'catalog' | 'detail'>('catalog');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals state
  const [showAddCourseModal, setShowAddCourseModal] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState<any>(null);
  
  // New Course Form state
  const [newCatName, setNewCatName] = useState('');
  const [newCatPrice, setNewCatPrice] = useState('');
  const [newCatBanner, setNewCatBanner] = useState(PRESET_BANNERS[0].url);
  const [newCatDesc, setNewCatDesc] = useState('');

  // New Lesson Form state
  const [showAddLessonForm, setShowAddLessonForm] = useState(false);
  const [url, setUrl] = useState('');
  const [className, setClassName] = useState('');
  const [classDesc, setClassDesc] = useState('');
  const [classDuration, setClassDuration] = useState('');
  const [classTags, setClassTags] = useState('');
  const [classYear, setClassYear] = useState('');

  // Buy course state
  const [transactionId, setTransactionId] = useState('');
  const [paymentSent, setPaymentSent] = useState(false);

  const selectedCat = categories.find((c: any) => c.id === selectedCatId);
  const catClasses = selectedCat ? classes.filter((c: any) => c.categoryId === selectedCat.id).sort((a: any, b: any) => a.order - b.order) : [];

  const isCoursePaid = selectedCat?.price > 0;
  const hasPurchasedCourse = isAdmin || !isCoursePaid || purchasedClasses.includes(selectedCat?.id);

  // Add Category Handler
  const addCategory = () => {
    if (!newCatName.trim()) return;
    const newId = generateId();
    const newCat = { 
      id: newId, 
      name: newCatName.trim(),
      price: newCatPrice ? parseFloat(newCatPrice) : 0,
      bannerUrl: newCatBanner || PRESET_BANNERS[Math.floor(Math.random() * PRESET_BANNERS.length)].url,
      description: newCatDesc.trim() || 'Comprehensive video course masterclass.'
    };
    setCategories([...categories, newCat]);
    setNewCatName('');
    setNewCatPrice('');
    setNewCatBanner(PRESET_BANNERS[0].url);
    setNewCatDesc('');
    setSelectedCatId(newId);
    setShowAddCourseModal(false);
    setViewMode('detail');
  };

  // Delete Category Handler (Works everywhere with Modal confirm)
  const confirmDeleteCategory = () => {
    if (!courseToDelete) return;
    const targetId = courseToDelete.id;
    const newCats = categories.filter((c: any) => c.id !== targetId);
    setCategories(newCats);
    setClasses(classes.filter((c: any) => c.categoryId !== targetId));
    if (selectedCatId === targetId) {
      setSelectedCatId(newCats.length > 0 ? newCats[0].id : null);
    }
    setCourseToDelete(null);
  };

  const addClass = async () => {
    if (!url) { alert("Please provide a valid YouTube URL."); return; }
    const videoId = extractVideoId(url);
    if (!videoId) { alert("Invalid YouTube URL."); return; }
    if (!selectedCatId) return;

    const maxOrder = catClasses.length > 0 ? Math.max(...catClasses.map((c: any) => c.order || 0)) : 0;
    const parsedTags = classTags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);

    const newClass: ClassItem = {
      id: generateId(),
      categoryId: selectedCatId,
      youtubeUrl: url,
      videoId,
      name: className || 'Untitled Video Lesson',
      description: classDesc || 'Interactive video session.',
      duration: parseInt(classDuration) || 10,
      completed: false,
      order: maxOrder + 1,
      tags: parsedTags.length > 0 ? parsedTags : ['General'],
      year: classYear.trim() || '2026'
    };
    
    setClasses([...classes, newClass]);
    setUrl(''); setClassName(''); setClassDesc(''); setClassDuration(''); setClassTags(''); setClassYear('');
    setShowAddLessonForm(false);
  };

  const toggleComplete = (id: string) => {
    setClasses(classes.map((c: any) => c.id === id ? { ...c, completed: !c.completed } : c));
  };

  const removeClass = (id: string) => {
    setClasses(classes.filter((c: any) => c.id !== id));
  };

  const handleBuy = () => {
    if (!transactionId.trim()) {
      alert("Please enter your transaction ID first.");
      return;
    }
    const message = `Hello Admin, I have paid BDT ${selectedCat.price} for the course "${selectedCat.name}".\n\nTransaction ID: ${transactionId}\n\nMy Registration Number: ${localStorage.getItem('userNumber')}`;
    const whatsappUrl = `https://wa.me/${adminSettings?.whatsappNumber || ''}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    setPaymentSent(true);
  };

  const filteredCategories = categories.filter((cat: any) => 
    cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (cat.description && cat.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="min-h-full bg-slate-50 flex flex-col">
      {/* Top Navigation & Action Header */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-30 px-4 md:px-8 py-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="p-2.5 bg-indigo-600 text-white rounded-2xl shadow-md">
              <GraduationCap size={22} />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-800 tracking-tight">Courses & Curriculum</h1>
              <p className="text-xs text-slate-500 font-medium">{categories.length} Total Courses Available</p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            {/* View switcher buttons */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                onClick={() => setViewMode('catalog')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  viewMode === 'catalog' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Grid size={14} /> Catalog
              </button>
              {selectedCat && (
                <button
                  onClick={() => setViewMode('detail')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                    viewMode === 'detail' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Layers size={14} /> Course Detail
                </button>
              )}
            </div>

            <button
              onClick={() => setShowAddCourseModal(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 flex-shrink-0 cursor-pointer"
            >
              <Plus size={16} /> Create Course
            </button>
          </div>
        </div>
      </div>

      {/* Main Body */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8">
        {viewMode === 'catalog' ? (
          /* Catalog View Mode */
          <div className="space-y-6">
            {/* Search Bar */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-3">
              <Search size={20} className="text-slate-400" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search courses by name or topic..."
                className="w-full bg-transparent text-sm font-medium text-slate-700 focus:outline-none placeholder-slate-400"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="text-xs font-bold text-slate-400 hover:text-slate-600 px-2 py-1 bg-slate-100 rounded-md">
                  Clear
                </button>
              )}
            </div>

            {/* Courses Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCategories.map((cat: any, idx: number) => {
                const cClasses = classes.filter((c: any) => c.categoryId === cat.id);
                const completedCount = cClasses.filter((c: any) => completedClasses.includes(c.id)).length;
                const progressPct = cClasses.length > 0 ? Math.round((completedCount / cClasses.length) * 100) : 0;
                const bannerImage = cat.bannerUrl || PRESET_BANNERS[idx % PRESET_BANNERS.length].url;

                return (
                  <motion.div
                    key={cat.id}
                    layout
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="bg-white rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group"
                  >
                    {/* Course Graphic Banner */}
                    <div className="h-48 w-full relative overflow-hidden bg-slate-900">
                      <img 
                        src={bannerImage} 
                        alt={cat.name} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent"></div>
                      
                      {/* Top Badges & Delete Button */}
                      <div className="absolute top-3 left-3 right-3 flex justify-between items-center z-10">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider backdrop-blur-md shadow-sm border ${
                          cat.price > 0 
                            ? 'bg-amber-500/90 text-white border-amber-300/30' 
                            : 'bg-emerald-500/90 text-white border-emerald-300/30'
                        }`}>
                          {cat.price > 0 ? `BDT ${cat.price}` : 'FREE COURSE'}
                        </span>

                        {/* Prominent Delete Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setCourseToDelete(cat);
                          }}
                          title="Delete Course"
                          className="w-8 h-8 rounded-full bg-slate-900/70 hover:bg-red-600 text-white flex items-center justify-center transition-all backdrop-blur-md border border-white/20 hover:scale-110 cursor-pointer shadow-lg"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      {/* Title & Info on Image */}
                      <div className="absolute bottom-3 left-4 right-4 text-white">
                        <h3 className="font-extrabold text-lg leading-snug line-clamp-1 drop-shadow-sm">{cat.name}</h3>
                        <p className="text-xs text-slate-300 font-medium flex items-center gap-2 mt-0.5">
                          <span>{cClasses.length} Video Lessons</span>
                          <span>•</span>
                          <span>{progressPct}% Completed</span>
                        </p>
                      </div>
                    </div>

                    {/* Card Content Body */}
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {cat.description || 'Interactive masterclass video module with comprehensive guides.'}
                      </p>

                      {/* Progress Bar */}
                      <div>
                        <div className="flex justify-between text-[11px] font-bold text-slate-500 mb-1.5">
                          <span>Progress</span>
                          <span>{completedCount} / {cClasses.length} Lessons</span>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-indigo-600 rounded-full transition-all duration-500" 
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>

                      {/* Action Button */}
                      <div className="pt-2 flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedCatId(cat.id);
                            setViewMode('detail');
                          }}
                          className="flex-1 bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white font-bold py-2.5 px-4 rounded-xl text-xs transition-all duration-200 flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                        >
                          <PlayCircle size={16} /> Open Course
                        </button>
                        
                        <button
                          onClick={() => setCourseToDelete(cat)}
                          className="p-2.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-colors cursor-pointer"
                          title="Delete Course"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}

              {filteredCategories.length === 0 && (
                <div className="col-span-full py-16 text-center bg-white rounded-3xl border border-dashed border-slate-200 shadow-sm p-8">
                  <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <BookOpen size={28} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-1">No Courses Found</h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto mb-6">Create a new course to start adding video lessons to your workspace.</p>
                  <button
                    onClick={() => setShowAddCourseModal(true)}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition-all inline-flex items-center gap-2"
                  >
                    <Plus size={16} /> Add Your First Course
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Single Course Detail Mode */
          <div>
            {selectedCat ? (
              <div className="space-y-6 max-w-4xl mx-auto">
                {/* Back button */}
                <button
                  onClick={() => setViewMode('catalog')}
                  className="text-xs font-bold text-slate-600 hover:text-indigo-600 flex items-center gap-1.5 transition-colors bg-white px-3 py-2 rounded-xl border border-slate-200 shadow-sm cursor-pointer"
                >
                  <ArrowLeft size={14} /> Back to Course Catalog
                </button>

                {/* Hero Header Card */}
                <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-200">
                  <div className="w-full h-56 md:h-72 overflow-hidden relative bg-slate-950">
                    <img 
                      src={selectedCat.bannerUrl || PRESET_BANNERS[0].url} 
                      alt={selectedCat.name} 
                      className="w-full h-full object-cover opacity-90"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent flex flex-col justify-between p-6 md:p-8">
                      {/* Top Action Buttons on Hero */}
                      <div className="flex justify-between items-center">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider backdrop-blur-md shadow-sm border ${
                          isCoursePaid ? 'bg-amber-500/90 text-white border-amber-300/30' : 'bg-emerald-500/90 text-white border-emerald-300/30'
                        }`}>
                          {isCoursePaid ? `BDT ${selectedCat.price}` : 'FREE COURSE'}
                        </span>

                        {/* Prominent Red Delete Course Button */}
                        <button
                          onClick={() => setCourseToDelete(selectedCat)}
                          className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition-all shadow-lg flex items-center gap-2 cursor-pointer border border-red-400/30"
                        >
                          <Trash2 size={15} /> Delete Course
                        </button>
                      </div>

                      {/* Bottom Banner Title */}
                      <div>
                        <h1 className="text-2xl md:text-4xl font-extrabold text-white tracking-tight drop-shadow-md">{selectedCat.name}</h1>
                        <p className="text-slate-200 text-xs md:text-sm font-medium mt-2 max-w-2xl leading-relaxed">
                          {selectedCat.description || 'Master this course with step-by-step video lessons and downloadable resources.'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Header Sub-bar */}
                  <div className="p-4 md:p-6 bg-slate-50 border-t border-slate-100 flex flex-wrap justify-between items-center gap-4">
                    <div className="flex items-center gap-4 text-xs font-bold text-slate-600">
                      <span>{catClasses.length} Lessons</span>
                      <span>•</span>
                      <span>Total Duration: {catClasses.reduce((acc: number, c: any) => acc + (c.duration || 0), 0)} mins</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setShowAddLessonForm(!showAddLessonForm)}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-colors shadow-sm flex items-center gap-2 cursor-pointer"
                      >
                        <Plus size={16} /> {showAddLessonForm ? 'Cancel Form' : 'Add Video Lesson'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Lock Warning for Paid Unpurchased Course */}
                {!hasPurchasedCourse && (
                  <div className="bg-amber-50 rounded-3xl p-6 md:p-8 border border-amber-200 shadow-sm space-y-4">
                    <div className="flex items-center gap-3 text-amber-900 font-extrabold text-lg">
                      <ShieldAlert size={22} className="text-amber-600" />
                      Course Locked - Access Required
                    </div>
                    <p className="text-xs md:text-sm text-amber-800 leading-relaxed">
                      To get full access to all video lessons in this course, please complete payment of <strong>BDT {selectedCat.price}</strong> and submit your transaction ID below.
                    </p>
                    
                    <div className="max-w-md space-y-3 bg-white p-5 rounded-2xl border border-amber-100 shadow-sm">
                      {adminSettings?.bankAccount && (
                        <div className="p-3 bg-amber-50 rounded-xl border border-amber-200/60">
                          <p className="text-[10px] text-amber-700 font-bold uppercase">Payment Number</p>
                          <p className="font-mono text-sm font-bold text-amber-950">{adminSettings.bankAccount}</p>
                        </div>
                      )}
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Transaction ID</label>
                        <input 
                          type="text"
                          value={transactionId}
                          onChange={(e) => setTransactionId(e.target.value)}
                          placeholder="bKash / Nagad TrxID"
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                      <button 
                        onClick={handleBuy}
                        className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-3 rounded-xl text-xs transition-colors shadow-sm flex justify-center items-center gap-2 cursor-pointer"
                      >
                        Send Payment Request via WhatsApp
                      </button>
                      {paymentSent && (
                        <p className="text-xs text-emerald-600 text-center font-bold p-2 bg-emerald-50 rounded-lg">
                          Payment details sent! Access will be granted shortly.
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Add Video Lesson Form */}
                <AnimatePresence>
                  {showAddLessonForm && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-white rounded-3xl p-6 shadow-md border border-indigo-200 space-y-4"
                    >
                      <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                        <Plus size={18} className="text-indigo-600" /> Add New Video Lesson
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <input 
                          type="text" 
                          value={url} 
                          onChange={e => setUrl(e.target.value)}
                          placeholder="YouTube Video URL *"
                          className="md:col-span-2 px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 text-xs font-mono"
                        />
                        <input 
                          type="text" 
                          value={className} 
                          onChange={e => setClassName(e.target.value)}
                          placeholder="Lesson Title *"
                          className="px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 text-xs font-medium"
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <input 
                          type="number" 
                          value={classDuration} 
                          onChange={e => setClassDuration(e.target.value)}
                          placeholder="Duration (Minutes)"
                          className="px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 text-xs"
                        />
                        <input 
                          type="text" 
                          value={classTags} 
                          onChange={e => setClassTags(e.target.value)}
                          placeholder="Tags (comma separated)"
                          className="px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 text-xs"
                        />
                        <input 
                          type="text" 
                          value={classYear} 
                          onChange={e => setClassYear(e.target.value)}
                          placeholder="Year / Session (e.g. 2026)"
                          className="px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 text-xs font-medium"
                        />
                      </div>
                      <textarea 
                        value={classDesc} 
                        onChange={e => setClassDesc(e.target.value)}
                        placeholder="Brief lesson description..."
                        rows={2}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 text-xs resize-none"
                      />
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => setShowAddLessonForm(false)}
                          className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-200"
                        >
                          Cancel
                        </button>
                        <button 
                          onClick={addClass}
                          disabled={!url || !className}
                          className="px-5 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2 cursor-pointer shadow-sm"
                        >
                          <Plus size={16} /> Save Lesson
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Lessons List */}
                <div className="space-y-3">
                  <h3 className="text-lg font-bold text-slate-800 py-1">Lessons & Curriculum</h3>
                  
                  {catClasses.map((c: any, index: number) => {
                    const isCompleted = completedClasses.includes(c.id);

                    return (
                      <motion.div 
                        key={c.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`bg-white rounded-2xl p-4 shadow-sm border flex flex-col sm:flex-row gap-4 sm:items-center justify-between transition-all ${
                          isCompleted ? 'border-slate-200 bg-slate-50/60' : 'border-slate-200/80 hover:border-indigo-300 hover:shadow-md'
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <button 
                            disabled={!hasPurchasedCourse}
                            onClick={() => onPlay(c.id)}
                            className={`w-11 h-11 rounded-2xl flex-shrink-0 flex items-center justify-center font-bold transition-all shadow-sm ${
                              hasPurchasedCourse 
                                ? 'bg-indigo-600 text-white hover:bg-indigo-700 hover:scale-105 cursor-pointer' 
                                : 'bg-slate-100 text-slate-400'
                            }`}
                          >
                            {isCompleted ? <CheckCircle2 size={20} className="text-white" /> : <PlayCircle size={22} />}
                          </button>
                          
                          <div className="min-w-0">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 mb-0.5 flex items-center gap-2 flex-wrap">
                              <span>Lesson {index + 1} • {c.duration} mins</span>
                              {c.year && (
                                <span className="bg-amber-50 text-amber-800 border border-amber-200 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase">
                                  Year: {c.year}
                                </span>
                              )}
                            </div>
                            <h4 className={`text-sm font-bold truncate ${isCompleted ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                              {c.name}
                            </h4>
                            {c.tags && c.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1">
                                {c.tags.map((tag: string, tIdx: number) => (
                                  <span key={tIdx} className="text-[9px] font-bold uppercase tracking-wider bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md border border-slate-200/50">
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0">
                          {hasPurchasedCourse && (
                            <button 
                              onClick={() => onPlay(c.id)}
                              className="px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-xl transition-colors cursor-pointer flex items-center gap-1"
                            >
                              <PlayCircle size={14} /> Play
                            </button>
                          )}

                          <button 
                            onClick={() => toggleComplete(c.id)}
                            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-colors cursor-pointer ${
                              isCompleted ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            {isCompleted ? 'Done' : 'Mark Done'}
                          </button>

                          <button 
                            onClick={() => removeClass(c.id)}
                            title="Delete Lesson"
                            className="p-2 text-slate-300 hover:text-red-500 transition-colors rounded-lg cursor-pointer"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}

                  {catClasses.length === 0 && (
                    <div className="py-12 text-center text-slate-500 bg-white rounded-2xl border border-dashed border-slate-200 p-6">
                      <p className="text-sm font-bold text-slate-700 mb-1">No lessons added yet</p>
                      <p className="text-xs text-slate-400 mb-4">Click &quot;Add Video Lesson&quot; above to populate this course.</p>
                      <button
                        onClick={() => setShowAddLessonForm(true)}
                        className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-xl hover:bg-indigo-700 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus size={15} /> Add First Lesson
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="py-20 text-center text-slate-400 font-medium bg-white rounded-3xl border border-dashed border-slate-200">
                Please select a course from the catalog to view lessons.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Delete Course Confirmation Modal */}
      <AnimatePresence>
        {courseToDelete && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl max-w-md w-full p-6 md:p-8 shadow-2xl border border-slate-100 relative overflow-hidden"
            >
              <div className="w-14 h-14 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
                <AlertTriangle size={28} />
              </div>

              <h3 className="text-xl font-extrabold text-slate-800 text-center mb-2">
                Delete Course?
              </h3>
              
              <p className="text-xs md:text-sm text-slate-600 text-center leading-relaxed mb-6">
                Are you sure you want to delete <strong className="text-slate-900">&quot;{courseToDelete.name}&quot;</strong>? This will permanently remove the course and all associated video lessons.
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => setCourseToDelete(null)}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDeleteCategory}
                  className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Trash2 size={16} /> Delete Course
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create New Course Modal */}
      <AnimatePresence>
        {showAddCourseModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl border border-slate-100 space-y-5"
            >
              <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                <h3 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
                  <Plus size={20} className="text-indigo-600" /> Create New Course
                </h3>
                <button 
                  onClick={() => setShowAddCourseModal(false)}
                  className="text-slate-400 hover:text-slate-700 text-sm font-bold bg-slate-100 rounded-full w-7 h-7 flex items-center justify-center"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Course Title *</label>
                  <input 
                    type="text" 
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="e.g. AI & Python Masterclass"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Price (BDT)</label>
                    <input 
                      type="number" 
                      value={newCatPrice}
                      onChange={(e) => setNewCatPrice(e.target.value)}
                      placeholder="0 for Free"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Cover Graphic Preset</label>
                    <select
                      value={newCatBanner}
                      onChange={(e) => setNewCatBanner(e.target.value)}
                      className="w-full px-3 py-3 rounded-xl border border-slate-200 text-xs font-semibold focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white"
                    >
                      {PRESET_BANNERS.map((preset) => (
                        <option key={preset.id} value={preset.url}>{preset.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Banner Preview */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Custom Image URL (Optional)</label>
                  <input 
                    type="text" 
                    value={newCatBanner}
                    onChange={(e) => setNewCatBanner(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-none mb-2"
                  />
                  {newCatBanner && (
                    <div className="h-28 rounded-xl overflow-hidden relative border border-slate-200 bg-slate-900">
                      <img src={newCatBanner} alt="Preview" className="w-full h-full object-cover opacity-90" />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent flex items-end p-3">
                        <span className="text-[10px] text-white font-bold uppercase tracking-wider">Graphic Cover Preview</span>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                  <textarea 
                    value={newCatDesc}
                    onChange={(e) => setNewCatDesc(e.target.value)}
                    placeholder="What will students learn in this course?"
                    rows={2}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowAddCourseModal(false)}
                  className="flex-1 py-3 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={addCategory}
                  disabled={!newCatName.trim()}
                  className="flex-1 py-3 bg-indigo-600 disabled:opacity-50 text-white font-bold text-xs rounded-xl hover:bg-indigo-700 shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Plus size={16} /> Create Course
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
function DownloadsView({ classes, categories, onPlay }: any) {
  const downloadedClasses = classes.filter((c: any) => c.isDownloaded);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-5xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-extrabold text-slate-800">Internal Storage ��</h2>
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
        <h2 className="text-2xl font-bold text-slate-800 mb-6">Your Goals & Targets</h2>
        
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

function AccessManagementView({ categories }: any) {
  const [targetUserNumber, setTargetUserNumber] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [statusMessage, setStatusMessage] = useState({ text: '', type: '' });
  const [isLoading, setIsLoading] = useState(false);

  const grantAccess = async () => {
    if (!targetUserNumber.trim()) {
      setStatusMessage({ text: 'Please enter a user registration number.', type: 'error' });
      return;
    }
    if (!selectedCourseId) {
      setStatusMessage({ text: 'Please select a course.', type: 'error' });
      return;
    }

    setIsLoading(true);
    setStatusMessage({ text: 'Fetching user data...', type: 'info' });

    try {
      const userData = await getWorkspace(targetUserNumber);
      
      let currentPurchases = userData?.purchasedClasses || [];
      if (currentPurchases.includes(selectedCourseId)) {
        setStatusMessage({ text: 'User already has access to this course.', type: 'error' });
        setIsLoading(false);
        return;
      }

      currentPurchases = [...currentPurchases, selectedCourseId];
      
      await saveWorkspace(targetUserNumber, {
        userName: userData?.userName || 'Unknown User',
        userNumber: targetUserNumber,
        categories: userData?.categories || [],
        classes: userData?.classes || [],
        todos: userData?.todos || [],
        clients: userData?.clients || [],
        purchasedClasses: currentPurchases,
        completedClasses: userData?.completedClasses || [],
        adminSettings: userData?.adminSettings || { whatsappNumber: "", bankAccount: "" }
      });

      setStatusMessage({ text: 'Access granted successfully!', type: 'success' });
      setTargetUserNumber('');
      setSelectedCourseId('');
    } catch (error) {
      console.error(error);
      setStatusMessage({ text: 'Failed to grant access. Please try again.', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-2xl mx-auto space-y-8 p-4 md:p-8">
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
        <div className="flex items-center gap-3 mb-6">
          <Users className="text-indigo-600" />
          <h2 className="text-2xl font-bold text-slate-800">Manage User Access</h2>
        </div>
        <p className="text-slate-500 mb-8">Grant premium course access to students after verifying their payment on WhatsApp.</p>
        
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Student Registration Number</label>
            <input 
              type="text" 
              value={targetUserNumber} 
              onChange={e => setTargetUserNumber(e.target.value)}
              placeholder="e.g. 556677"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
            />
          </div>
          
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">Select Course</label>
            <select
              value={selectedCourseId}
              onChange={e => setSelectedCourseId(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
            >
              <option value="">-- Choose a Course --</option>
              {categories.map((c: any) => (
                <option key={c.id} value={c.id}>
                  {c.name} {c.price > 0 ? `(BDT ${c.price})` : '(Free)'}
                </option>
              ))}
            </select>
          </div>

          <button 
            onClick={grantAccess}
            disabled={isLoading}
            className="w-full bg-indigo-600 text-white px-6 py-4 rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-sm disabled:opacity-70 flex justify-center items-center gap-2"
          >
            {isLoading ? <Loader2 className="animate-spin" size={20} /> : 'Grant Course Access'}
          </button>

          {statusMessage.text && (
            <div className={`p-4 rounded-xl text-sm font-bold text-center ${
              statusMessage.type === 'error' ? 'bg-red-50 text-red-600 border border-red-200' :
              statusMessage.type === 'success' ? 'bg-green-50 text-green-600 border border-green-200' :
              'bg-blue-50 text-blue-600 border border-blue-200'
            }`}>
              {statusMessage.text}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function ProfileView({ userName, setUserName, userNumber, setUserNumber, syncStatus, lastSyncedAt, isAdmin, adminSettings, setAdminSettings }: any) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-2xl mx-auto space-y-8 p-4 md:p-8">
      {isAdmin && (
        <div className="bg-indigo-50 border border-indigo-200 rounded-3xl p-8 shadow-sm">
          <h2 className="text-2xl font-bold text-indigo-900 mb-6 flex items-center gap-3">
            <Settings className="text-indigo-600" />
            Admin Payment Settings
          </h2>
          <p className="text-indigo-700 mb-8 text-sm">Configure how users will pay for premium courses. These settings will be shown to users when they try to access locked content.</p>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-bold text-indigo-900 mb-2">WhatsApp Number (For TrxID verification)</label>
              <input 
                type="text" 
                value={adminSettings?.whatsappNumber || ''} 
                onChange={e => setAdminSettings({...adminSettings, whatsappNumber: e.target.value})}
                placeholder="e.g. +8801XXXXXXXXX"
                className="w-full px-4 py-3 rounded-xl border border-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm bg-white"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-indigo-900 mb-2">Bank / bKash / Nagad Account Info</label>
              <input 
                type="text" 
                value={adminSettings?.bankAccount || ''} 
                onChange={e => setAdminSettings({...adminSettings, bankAccount: e.target.value})}
                placeholder="e.g. bKash Personal: 01XXXXXXXXX"
                className="w-full px-4 py-3 rounded-xl border border-indigo-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm bg-white"
              />
            </div>
          </div>
        </div>
      )}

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
              disabled
              className="w-full px-4 py-3 rounded-xl border border-slate-100 bg-slate-50 text-slate-500 focus:outline-none cursor-not-allowed font-mono font-bold"
            />
            <span className="text-xs text-slate-400 mt-1 block">To switch student accounts, click the "Switch User / Log Out" option in the options menu.</span>
          </div>
        </div>
      </div>

      {/* Cloud Synchronization and Device Link Dashboard */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 space-y-6">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Cloud className="text-indigo-600" />
              Cloud Synchronization (ক্লাউড সিঙ্ক্রোনাইজেশন)
            </h3>
            <p className="text-sm text-slate-500 mt-1">Access your courses, todos, and progress automatically on your Laptop, Desktop, or Phone.</p>
          </div>
          
          <div className="flex items-center">
            {syncStatus === 'synced' && (
              <span className="bg-green-50 border border-green-200 text-green-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
                Connected & Synced
              </span>
            )}
            {syncStatus === 'syncing' && (
              <span className="bg-amber-50 border border-amber-200 text-amber-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5">
                <Loader2 size={12} className="animate-spin text-amber-500" />
                Syncing Changes...
              </span>
            )}
            {syncStatus === 'offline' && (
              <span className="bg-rose-50 border border-rose-200 text-rose-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5">
                <CloudOff size={12} />
                Offline Mode
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-5 rounded-2xl border border-slate-200/60">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Active Sync ID (রজিস্ট্রেশন নম্বর)</span>
            <span className="font-mono text-base font-bold text-slate-700">{userNumber || 'N/A'}</span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Last Backup (সর্বশেষ ক্লাউড ব্যাকআপ)</span>
            <span className="text-sm font-semibold text-slate-600">
              {lastSyncedAt ? new Date(lastSyncedAt).toLocaleTimeString() : 'Syncing now...'}
            </span>
          </div>
        </div>

        <div className="text-xs text-slate-500 space-y-2 bg-indigo-50/40 p-4 rounded-xl border border-indigo-100/50 leading-relaxed">
          <p className="font-semibold text-indigo-900">�� How multi-device access works:</p>
          <p>Any course you add or action items you update are encrypted and saved securely to SkillVault Firestore Database under your unique ID <strong className="font-mono">{userNumber}</strong>.</p>
          <p>Log in with this exact same registration number (<strong className="font-mono">{userNumber}</strong>) on your smartphone or any other device, and your entire classroom, learned skills, downloads, and progress will download instantly!</p>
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

function ClassroomView({ activeVideo, classes, setClasses, categories, completedClasses, setCompletedClasses, purchasedClasses, isAdmin, adminSettings, onBack, onPlay }: any) {
  const currentClass = classes.find((c: any) => c.id === activeVideo);
  if (!currentClass) {
    setTimeout(() => onBack(), 0);
    return null;
  }
  
  const category = categories.find((c: any) => c.id === currentClass.categoryId);
  const catClasses = classes.filter((c: any) => c.categoryId === currentClass.categoryId).sort((a: any,b: any) => a.order - b.order);
  const currentIndex = catClasses.findIndex((c: any) => c.id === activeVideo);
  const nextClass = currentIndex < catClasses.length - 1 ? catClasses[currentIndex + 1] : null;

  const [note, setNote] = useState('');
  const [notes, setNotes] = useState<{content: string}[]>([]);

  // Study Timer (Pomodoro)
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  
  // Payment state
  const [transactionId, setTransactionId] = useState('');
  const [paymentSent, setPaymentSent] = useState(false);
  const isPaid = category?.price > 0;
  const hasPurchased = isAdmin || !isPaid || purchasedClasses.includes(category?.id);
  const isCompleted = completedClasses.includes(currentClass.id);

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
    const newClasses = categories.map((c: any) => c.id === currentClass.id ? { ...c, isDownloaded: !c.isDownloaded } : c);
    setClasses(newClasses);
  };

  const handleBuy = () => {
    if (!transactionId.trim()) {
      alert("Please enter a transaction ID first.");
      return;
    }
    const message = `Hello Admin, I have paid BDT ${currentClass.price} for the course "${currentClass.name}".\n\nTransaction ID: ${transactionId}\n\nMy Registration Number: ${localStorage.getItem('userNumber')}`;
    const whatsappUrl = `https://wa.me/${adminSettings?.whatsappNumber || ''}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    setPaymentSent(true);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col xl:flex-row min-h-full xl:h-full">
      {/* Left side: Remaining Classes */}
      <div className="w-full xl:w-96 bg-white xl:h-full flex flex-col flex-shrink-0 border-t xl:border-t-0 xl:border-l border-slate-200 order-2 xl:order-1">
         <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col gap-2">
            <button onClick={onBack} className="hidden xl:block text-slate-500 hover:text-indigo-600 font-bold transition-colors self-start mb-2">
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
      <div className="flex-1 flex flex-col xl:h-full bg-slate-50 order-1 xl:order-2">
        <div className="xl:hidden p-4 bg-white border-b border-slate-200 flex items-center">
           <button onClick={onBack} className="text-slate-500 hover:text-indigo-600 font-bold transition-colors">
              ← Back to Courses
           </button>
        </div>
        {!hasPurchased ? (
          <div className="flex-1 flex items-center justify-center p-8 overflow-y-auto">
            <div className="bg-white max-w-lg w-full p-8 rounded-3xl shadow-sm border border-slate-200">
               <h2 className="text-2xl font-bold text-slate-800 mb-2">Unlock this Course</h2>
               <p className="text-slate-500 mb-6">This is a premium course. To get access, please complete the payment and send the transaction ID.</p>
               
               <div className="bg-slate-50 p-6 rounded-2xl mb-6 space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-200 pb-4">
                     <span className="font-bold text-slate-700">Course</span>
                     <span className="text-slate-800 font-medium text-right ml-4">{currentClass.name}</span>
                  </div>
                  <div className="flex justify-between items-center pb-2">
                     <span className="font-bold text-slate-700">Amount</span>
                     <span className="font-extrabold text-2xl text-emerald-600">BDT {currentClass.price}</span>
                  </div>
               </div>

               <div className="space-y-4 mb-6">
                 {adminSettings?.bankAccount && (
                   <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl">
                     <p className="text-xs text-indigo-500 font-bold uppercase mb-1">Send money to</p>
                     <p className="font-mono text-indigo-900 font-bold">{adminSettings.bankAccount}</p>
                   </div>
                 )}
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1">Transaction ID</label>
                    <input 
                      type="text"
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      placeholder="Enter bKash/Nagad/Rocket TrxID"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                    />
                  </div>
                  <button 
                    onClick={handleBuy}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl transition-colors shadow-sm flex justify-center items-center gap-2"
                  >
                    Send to WhatsApp
                  </button>
                  {paymentSent && (
                    <p className="text-sm text-emerald-600 text-center font-bold mt-4 p-3 bg-emerald-50 rounded-lg">
                      Payment info sent! Please wait for admin confirmation.
                    </p>
                  )}
               </div>
            </div>
          </div>
        ) : (
          <>
            <div className="bg-black w-full aspect-video relative flex-shrink-0 shadow-lg">
              <YouTube 
                videoId={currentClass.videoId} 
                opts={{ width: '100%', height: '100%', playerVars: { autoplay: 1, modestbranding: 1, rel: 0, showinfo: 0, controls: 1 } }}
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
                          const newCompleted = isCompleted 
                            ? completedClasses.filter((id: string) => id !== currentClass.id)
                            : [...completedClasses, currentClass.id];
                          setCompletedClasses(newCompleted);
                          if (!isCompleted && nextClass) onPlay(nextClass.id);
                        }}
                        className={`px-6 py-3 rounded-xl font-bold transition-colors whitespace-nowrap shadow-sm flex items-center gap-2 ${
                          isCompleted ? 'bg-green-100 text-green-700 border-2 border-green-500' : 'bg-indigo-600 text-white hover:bg-indigo-700'
                        }`}
                      >
                        {isCompleted ? 'Completed ✓' : 'Complete & Next Class'}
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
          </>
        )}
      </div>
    </motion.div>
  );
}
