import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Confetti from 'react-confetti';
import { 
  PlayCircle, Plus, CheckCircle2, Award, 
  Trash2, Download, Youtube, ListTodo, Users, Search,
  GraduationCap, BookOpen, UserCircle, Send, LayoutDashboard, BrainCircuit, HardDrive,
  Cloud, CloudOff, RefreshCw, Loader2, Check, Settings, Lock, ChevronRight,
  Sparkles, Image as ImageIcon, Filter, AlertTriangle, ArrowLeft, Eye, Grid, Layers, ShieldAlert, LogOut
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
  if (!url) return null;
  const trimmed = url.trim();
  if (trimmed.length === 11 && !trimmed.includes('/')) return trimmed;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|shorts\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = trimmed.match(regExp);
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

const DEFAULT_CATEGORIES: Category[] = [
  { 
    id: 'cat-marketing', 
    name: 'Digital Marketing & Growth Masterclass 🚀', 
    price: 0,
    bannerUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200&auto=format&fit=crop',
    description: 'Learn SEO, Social Media Marketing, Content Strategy, and PPC Advertising.'
  },
  { 
    id: 'cat-design', 
    name: 'UI/UX & Graphic Design Pro 🎨', 
    price: 0,
    bannerUrl: 'https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?q=80&w=1200&auto=format&fit=crop',
    description: 'Master Figma, Adobe Photoshop, Color Theory, and Responsive Interface Design.'
  },
  { 
    id: 'cat-webdev', 
    name: 'Full Stack Web Development 💻', 
    price: 0,
    bannerUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=1200&auto=format&fit=crop',
    description: 'HTML5, CSS3, JavaScript, React, Node.js & Database Architecture from scratch.'
  },
  { 
    id: 'cat-python-ai', 
    name: 'Python, AI & Machine Learning 🤖', 
    price: 1200,
    bannerUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200&auto=format&fit=crop',
    description: 'Build Generative AI tools, Neural Networks, Python Automation, and Data Analytics.'
  },
  { 
    id: 'cat-video', 
    name: 'Video Editing & Content Creation 🎬', 
    price: 0,
    bannerUrl: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?q=80&w=1200&auto=format&fit=crop',
    description: 'Adobe Premiere Pro, CapCut, Motion Graphics, Sound Design and Storytelling.'
  },
  { 
    id: 'cat-spoken', 
    name: 'Spoken English & Professional Communication 🗣️', 
    price: 0,
    bannerUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1200&auto=format&fit=crop',
    description: 'Fluency, Public Speaking, Business Presentations, and Interview Preparation.'
  },
  { 
    id: 'cat-freelance', 
    name: 'Freelancing & YouTube Automation 💰', 
    price: 1500,
    bannerUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1200&auto=format&fit=crop',
    description: 'Upwork, Fiverr, YouTube Monetization, Client Outreach and Income Streams.'
  },
  { 
    id: 'cat-cyber', 
    name: 'Cyber Security & Ethical Hacking 🛡️', 
    price: 2000,
    bannerUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=1200&auto=format&fit=crop',
    description: 'Network Defense, Ethical Hacking, Penetration Testing, and Data Protection.'
  }
];

const DEFAULT_CLASSES: ClassItem[] = [
  // Digital Marketing
  { id: 'c1', categoryId: 'cat-marketing', youtubeUrl: 'https://www.youtube.com/watch?v=b4O8e-28qGk', videoId: 'b4O8e-28qGk', name: 'Digital Marketing 101 - Complete Overview', description: 'A complete introduction to digital marketing strategies and channel growth.', duration: 15, completed: false, order: 1, year: '2026', tags: ['Marketing', 'Intro', 'Growth'] },
  { id: 'c2', categoryId: 'cat-marketing', youtubeUrl: 'https://www.youtube.com/watch?v=FqjYnoEXRyw', videoId: 'FqjYnoEXRyw', name: 'Advanced SEO & Google Ranking', description: 'Learn how to optimize website content to rank on Google search results.', duration: 20, completed: false, order: 2, year: '2026', tags: ['SEO', 'Google', 'Organic'] },
  { id: 'c3', categoryId: 'cat-marketing', youtubeUrl: 'https://www.youtube.com/watch?v=pkp8BTh_6P4', videoId: 'pkp8BTh_6P4', name: 'Social Media Ad Campaign Mastery', description: 'Targeting, budgeting, and ad copy for Facebook and Instagram Ads.', duration: 25, completed: false, order: 3, year: '2026', tags: ['Meta Ads', 'Social Media'] },

  // UI/UX Design
  { id: 'c4', categoryId: 'cat-design', youtubeUrl: 'https://www.youtube.com/watch?v=rfscVS0vtbw', videoId: 'rfscVS0vtbw', name: 'Figma Fundamentals for Beginners', description: 'Learn essential Figma tools, frames, auto-layout, and components.', duration: 30, completed: false, order: 1, year: '2026', tags: ['Figma', 'UI Design'] },
  { id: 'c5', categoryId: 'cat-design', youtubeUrl: 'https://www.youtube.com/watch?v=c9Wg6Cb_YlU', videoId: 'c9Wg6Cb_YlU', name: 'Color Theory & Design Typography', description: 'Understanding visual hierarchy, contrast ratios, and font choices.', duration: 18, completed: false, order: 2, year: '2026', tags: ['UX', 'Typography'] },

  // Web Development
  { id: 'c6', categoryId: 'cat-webdev', youtubeUrl: 'https://www.youtube.com/watch?v=kqtD5dpn9C8', videoId: 'kqtD5dpn9C8', name: 'Modern Web Development Roadmap', description: 'Overview of frontend, backend, APIs, and modern deployment tools.', duration: 22, completed: false, order: 1, year: '2026', tags: ['WebDev', 'React'] },
  { id: 'c7', categoryId: 'cat-webdev', youtubeUrl: 'https://www.youtube.com/watch?v=1Rs2ND1ryYc', videoId: '1Rs2ND1ryYc', name: 'Building Responsive Interfaces with Tailwind CSS', description: 'Styling layout grids, flexboxes, and dark mode in modern web apps.', duration: 28, completed: false, order: 2, year: '2026', tags: ['CSS', 'Tailwind'] },

  // Python & AI
  { id: 'c8', categoryId: 'cat-python-ai', youtubeUrl: 'https://www.youtube.com/watch?v=ulprqHHWlng', videoId: 'ulprqHHWlng', name: 'Python Programming Essentials', description: 'Variables, loops, functions, and data structures in Python.', duration: 35, completed: false, order: 1, year: '2026', tags: ['Python', 'Coding'] },
  { id: 'c9', categoryId: 'cat-python-ai', youtubeUrl: 'https://www.youtube.com/watch?v=30LWjhZ8A50', videoId: '30LWjhZ8A50', name: 'Generative AI & LLM Integration', description: 'How to build custom AI assistants using Gemini API and prompt engineering.', duration: 40, completed: false, order: 2, year: '2026', tags: ['AI', 'Gemini', 'LLM'] },

  // Video Editing
  { id: 'c10', categoryId: 'cat-video', youtubeUrl: 'https://www.youtube.com/watch?v=Ke90Tje7VS0', videoId: 'Ke90Tje7VS0', name: 'Video Editing Basics - Timeline & Cuts', description: 'Mastering timeline trimming, transitions, and audio syncing.', duration: 25, completed: false, order: 1, year: '2026', tags: ['Video', 'Premiere'] },

  // Spoken English
  { id: 'c11', categoryId: 'cat-spoken', youtubeUrl: 'https://www.youtube.com/watch?v=juKd26qkNAw', videoId: 'juKd26qkNAw', name: 'Fluent Spoken English in 30 Days', description: 'Daily conversation practice, pronunciation tips, and confidence building.', duration: 20, completed: false, order: 1, year: '2026', tags: ['English', 'Communication'] },

  // Freelancing
  { id: 'c12', categoryId: 'cat-freelance', youtubeUrl: 'https://www.youtube.com/watch?v=Y64Msm93W_c', videoId: 'Y64Msm93W_c', name: 'Upwork & Fiverr Profile Success', description: 'How to write winning proposals and secure high-paying global clients.', duration: 30, completed: false, order: 1, year: '2026', tags: ['Freelance', 'Income'] },

  // Cyber Security
  { id: 'c13', categoryId: 'cat-cyber', youtubeUrl: 'https://www.youtube.com/watch?v=inWWhr5tnEA', videoId: 'inWWhr5tnEA', name: 'Cyber Security Fundamentals', description: 'Introduction to networking, firewall defense, and online privacy.', duration: 32, completed: false, order: 1, year: '2026', tags: ['Cyber', 'Security'] }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'categories' | 'category-detail' | 'courses' | 'classroom' | 'downloads' | 'todos' | 'clients' | 'profile'>('dashboard');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  
  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('categories');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch {}
    }
    return DEFAULT_CATEGORIES;
  });
  
  const [classes, setClasses] = useState<ClassItem[]>(() => {
    const saved = localStorage.getItem('classes');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      } catch {}
    }
    return DEFAULT_CLASSES;
  });
  const [todos, setTodos] = useState<Todo[]>(() => getInitialState('todos', []));
  const [clients, setClients] = useState<ClientNeed[]>(() => getInitialState('clients', []));
  
  // Retain login state across refreshes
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
          if (Array.isArray(userData.todos)) setTodos(userData.todos);
          if (Array.isArray(userData.clients)) setClients(userData.clients);
          if (Array.isArray(userData.purchasedClasses)) setPurchasedClasses(userData.purchasedClasses);
          if (Array.isArray(userData.completedClasses)) setCompletedClasses(userData.completedClasses);
          if (Array.isArray(userData.categories)) setCategories(userData.categories);
          if (Array.isArray(userData.classes)) setClasses(userData.classes);

          if (userData.userName && userData.userName !== userName) {
            setUserName(userData.userName);
          }
          setCreatorName(userData.userName || userName);
        } else {
          // New User init
          const newUserData: any = {
            userName,
            userNumber,
            todos,
            clients,
            purchasedClasses,
            completedClasses,
            categories,
            classes,
          };
          if (isAdmin) {
            newUserData.adminSettings = adminSettings || { whatsappNumber: "", bankAccount: "" };
          }
          await saveWorkspace(userNumber, newUserData);
          setCreatorName(userName);
        }

        // Fetch Admin's Data if not Admin (so admin created courses are visible to students)
        if (!isAdmin) {
          const adminData = await getWorkspace(ADMIN_NUMBER);
          if (adminData && isSubscribed) {
            if (Array.isArray(adminData.categories) && adminData.categories.length > 0) {
              setCategories(prev => {
                const existing = new Set(prev.map(c => c.id));
                const newAdminCats = adminData.categories.filter((c: any) => c && c.id && !existing.has(c.id));
                return newAdminCats.length > 0 ? [...prev, ...newAdminCats] : prev;
              });
            }
            if (Array.isArray(adminData.classes) && adminData.classes.length > 0) {
              setClasses(prev => {
                const existing = new Set(prev.map(c => c.id));
                const newAdminCls = adminData.classes.filter((c: any) => c && c.id && !existing.has(c.id));
                return newAdminCls.length > 0 ? [...prev, ...newAdminCls] : prev;
              });
            }
            if (adminData.adminSettings) setAdminSettings(adminData.adminSettings);
          }
        }

        setLastSyncedAt(new Date().toISOString());
        setSyncStatus('synced');
        setIsSyncInitialized(true);

        // Real-time Subscriptions
        unsubscribeUser = subscribeToWorkspace(userNumber, (freshData) => {
          if (!isSubscribed) return;
          if (Array.isArray(freshData.todos)) setTodos(freshData.todos);
          if (Array.isArray(freshData.clients)) setClients(freshData.clients);
          if (Array.isArray(freshData.purchasedClasses)) setPurchasedClasses(freshData.purchasedClasses);
          if (Array.isArray(freshData.completedClasses)) setCompletedClasses(freshData.completedClasses);
          if (Array.isArray(freshData.categories)) setCategories(freshData.categories);
          if (Array.isArray(freshData.classes)) setClasses(freshData.classes);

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
            if (Array.isArray(freshData.categories) && freshData.categories.length > 0) {
              setCategories(prev => {
                const existing = new Set(prev.map(c => c.id));
                const newAdminCats = freshData.categories.filter((c: any) => c && c.id && !existing.has(c.id));
                return newAdminCats.length > 0 ? [...prev, ...newAdminCats] : prev;
              });
            }
            if (Array.isArray(freshData.classes) && freshData.classes.length > 0) {
              setClasses(prev => {
                const existing = new Set(prev.map(c => c.id));
                const newAdminCls = freshData.classes.filter((c: any) => c && c.id && !existing.has(c.id));
                return newAdminCls.length > 0 ? [...prev, ...newAdminCls] : prev;
              });
            }
            if (freshData.adminSettings) setAdminSettings(freshData.adminSettings);
          });
        }

      } catch (error: any) {
        const msg = error?.message || String(error);
        if (msg.includes('offline') || msg.includes('Could not reach Cloud Firestore')) {
          console.warn("Cloud synchronization operating in offline mode.");
          setSyncStatus('synced');
          setIsSyncInitialized(true);
        } else {
          console.error("Cloud synchronization error:", error);
          setSyncStatus('error');
        }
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
    if (creatorName) localStorage.setItem('creatorName', creatorName);
  }, [categories, classes, todos, clients, purchasedClasses, completedClasses, adminSettings, creatorName]);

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
          await saveWorkspace(ADMIN_NUMBER, payload);
        }
        await saveWorkspace(userNumber, payload);
        
        setSyncStatus('synced');
        setLastSyncedAt(new Date().toISOString());
      } catch (error: any) {
        const msg = error?.message || String(error);
        if (msg.includes('offline') || msg.includes('Could not reach Cloud Firestore')) {
          console.info("Auto-save queued locally for offline sync.");
          setSyncStatus('synced');
        } else {
          console.error("Auto-save to cloud failed:", error);
          setSyncStatus('error');
        }
      }
    }, 1200);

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
    setCategories(DEFAULT_CATEGORIES);
    setClasses(DEFAULT_CLASSES);
    setTodos([]);
    setClients([]);
    setUserName('');
    setUserNumber('');
    setActiveTab('dashboard');
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 text-slate-900 relative overflow-hidden font-sans p-4">
        {/* Subtle decorative background gradient accents */}
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.96, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="bg-white p-8 md:p-10 rounded-3xl shadow-xl w-full max-w-md relative z-10 border border-slate-200/90"
        >
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-md shadow-indigo-500/20">
              <GraduationCap size={36} className="text-white" />
            </div>
          </div>
          
          <h1 className="text-3xl font-extrabold text-center text-slate-900 mb-2 tracking-tight">
            SkillFlow Pro
          </h1>
          <p className="text-center text-slate-500 text-sm font-medium mb-8">
            Next-Gen Learning Academy & Course Suite
          </p>
          
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Full Name (পূর্ণ নাম)</label>
              <input 
                type="text" 
                value={loginName}
                onChange={e => setLoginName(e.target.value)}
                placeholder="e.g. Yeasin Shah"
                className="w-full px-4 py-3.5 bg-slate-50 rounded-xl border border-slate-300 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 font-medium text-slate-900 placeholder-slate-400 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Registration ID (রেজিস্ট্রেশন নম্বর)</label>
              <input 
                type="text" 
                value={loginNumber}
                onChange={e => setLoginNumber(e.target.value)}
                placeholder="e.g. 556677 or ID-101"
                className="w-full px-4 py-3.5 bg-slate-50 rounded-xl border border-slate-300 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 font-medium text-slate-900 placeholder-slate-400 outline-none transition-all"
                onKeyDown={e => {
                  if (e.key === 'Enter' && loginName.trim() && loginNumber.trim()) {
                    setUserName(loginName.trim());
                    setUserNumber(loginNumber.trim());
                    localStorage.setItem('userName', loginName.trim());
                    localStorage.setItem('userNumber', loginNumber.trim());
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
                  localStorage.setItem('userName', loginName.trim());
                  localStorage.setItem('userNumber', loginNumber.trim());
                  setActiveTab('dashboard');
                } else {
                  alert("Please enter both your Name and Registration Number.");
                }
              }}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-md shadow-indigo-600/20 cursor-pointer flex items-center justify-center gap-2 text-base mt-2"
            >
              Enter Classroom Platform <ChevronRight size={18} />
            </button>

            <div className="bg-slate-50 border border-slate-200/80 p-4 rounded-xl text-xs text-slate-600 space-y-1.5 leading-relaxed">
              <p className="font-bold text-slate-800 flex items-center gap-1.5">
                <Cloud size={14} className="text-emerald-600" />
                Firestore Cloud Auto-Sync Enabled
              </p>
              <p>
                Logging in syncs your purchased courses, offline downloads, todo list, and learning progress across Mobile, Laptop, and Desktop instantly.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  if (isLoggedIn && !isSyncInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100 relative overflow-hidden font-sans">
        <div className="bg-slate-900/90 backdrop-blur-2xl p-10 rounded-3xl shadow-2xl w-full max-w-md border border-slate-800 text-center flex flex-col items-center">
          <div className="flex justify-center mb-6">
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
              className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full flex items-center justify-center shadow-lg shadow-indigo-500/20"
            />
          </div>
          <h2 className="text-2xl font-extrabold text-white mb-2">Connecting to SkillFlow Cloud...</h2>
          <p className="text-slate-400 text-sm mb-4">Retrieving your synchronized courses, class schedules, and saved lessons.</p>
          <div className="text-xs font-mono font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 py-1.5 px-4 rounded-full inline-block">
            User ID: {userNumber}
          </div>
        </div>
      </div>
    );
  }

  const downloadedCount = classes.filter((c: any) => c.isDownloaded).length;
  const pendingTodosCount = todos.filter((t: any) => !t.completed).length;

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
      {showConfetti && <Confetti className="z-50" />}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-72 bg-slate-900/90 backdrop-blur-2xl border-r border-slate-800/80 p-5 flex-shrink-0 justify-between z-40">
        <div className="space-y-6">
          {/* Logo & Platform Name */}
          <div className="flex items-center gap-3 px-2 py-1">
            <div className="w-10 h-10 bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <GraduationCap size={22} className="text-white" />
            </div>
            <div>
              <span className="text-lg font-black tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-300 bg-clip-text text-transparent block">
                SkillFlow Pro
              </span>
              <span className="text-[10px] uppercase tracking-widest font-bold text-indigo-400 block -mt-1">
                Academy Platform
              </span>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="space-y-1.5 pt-2">
            <MenuButton active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<LayoutDashboard size={18}/>}>
              Dashboard
            </MenuButton>
            <MenuButton active={activeTab === 'courses' || activeTab === 'category-detail'} onClick={() => setActiveTab('courses')} icon={<BookOpen size={18}/>}>
              All Courses
            </MenuButton>
            {activeTab === 'classroom' && (
              <MenuButton active={true} onClick={() => {}} icon={<Youtube size={18}/>}>
                Classroom Player
              </MenuButton>
            )}
            <MenuButton active={activeTab === 'downloads'} onClick={() => setActiveTab('downloads')} icon={<HardDrive size={18}/>} badge={downloadedCount}>
              Offline Hub
            </MenuButton>
            <MenuButton active={activeTab === 'todos'} onClick={() => setActiveTab('todos')} icon={<CheckCircle2 size={18}/>} badge={pendingTodosCount}>
              Study Planner
            </MenuButton>
            {isAdmin && (
              <MenuButton active={activeTab === 'clients'} onClick={() => setActiveTab('clients')} icon={<Users size={18}/>}>
                User Access
              </MenuButton>
            )}
            <MenuButton active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} icon={<UserCircle size={18}/>}>
              My Profile
            </MenuButton>
          </nav>
        </div>

        {/* Sidebar Footer User Card */}
        <div className="pt-4 border-t border-slate-800/80 space-y-3">
          <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white font-bold flex items-center justify-center flex-shrink-0 text-sm shadow-md">
                {userName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">{userName}</p>
                <p className="text-[10px] text-slate-400 font-mono truncate">ID: {userNumber}</p>
              </div>
            </div>
            {isAdmin && (
              <span className="text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-md uppercase">
                Admin
              </span>
            )}
          </div>

          <button 
            onClick={() => {
              setUserName('');
              setUserNumber('');
              setIsSyncInitialized(false);
              localStorage.removeItem('userName');
              localStorage.removeItem('userNumber');
            }}
            className="w-full py-2 px-3 text-xs font-bold text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer border border-slate-800/50"
          >
            <Users size={14} /> Switch Account
          </button>
        </div>
      </aside>

      {/* Main Content & Top Header Wrapper */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Header */}
        <header className="h-16 bg-slate-900/80 backdrop-blur-xl border-b border-slate-800/80 flex items-center justify-between px-4 md:px-8 z-30 flex-shrink-0">
          <div className="flex items-center gap-3">
            {/* Mobile Drawer Trigger */}
            <button 
              onClick={() => setMenuOpen(!menuOpen)}
              className="lg:hidden p-2 text-slate-400 hover:text-white bg-slate-800/80 rounded-xl cursor-pointer"
            >
              <Grid size={20} />
            </button>

            <div className="hidden sm:flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
              <span className="text-indigo-400 font-bold">SkillFlow Academy</span>
              <span>/</span>
              <span className="text-slate-200 capitalize">{activeTab.replace('-', ' ')}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-4">
            {/* Real-time Cloud Sync Badge */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-950/80 border border-slate-800 text-xs font-medium">
              {syncStatus === 'loading' || syncStatus === 'syncing' ? (
                <>
                  <Loader2 size={14} className="text-indigo-400 animate-spin" />
                  <span className="text-indigo-300 font-medium hidden sm:inline">Syncing Cloud...</span>
                </>
              ) : syncStatus === 'error' ? (
                <>
                  <CloudOff size={14} className="text-rose-400" />
                  <span className="text-rose-400 font-medium hidden sm:inline">Offline Mode</span>
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span className="text-emerald-400 font-medium hidden sm:inline">Cloud Synced</span>
                </>
              )}
            </div>

            {/* Quick Actions / Reset */}
            {!showResetConfirm ? (
              <button 
                onClick={() => setShowResetConfirm(true)} 
                className="p-2 text-slate-500 hover:text-rose-400 hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
                title="Reset Local Cache"
              >
                <Trash2 size={16} />
              </button>
            ) : (
              <div className="flex items-center gap-1 bg-rose-500/10 border border-rose-500/20 px-2 py-1 rounded-xl text-xs">
                <span className="text-rose-400 font-bold text-[10px] mr-1">Reset?</span>
                <button onClick={() => { resetAll(); setShowResetConfirm(false); }} className="px-2 py-0.5 bg-rose-600 text-white rounded font-bold">Yes</button>
                <button onClick={() => setShowResetConfirm(false)} className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded font-bold">No</button>
              </div>
            )}
          </div>
        </header>

        {/* Mobile Slide Drawer Menu */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 lg:hidden flex"
              onClick={() => setMenuOpen(false)}
            >
              <motion.div 
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="w-72 bg-slate-900 border-r border-slate-800 p-6 h-full flex flex-col justify-between"
                onClick={e => e.stopPropagation()}
              >
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center">
                        <GraduationCap size={20} className="text-white" />
                      </div>
                      <span className="text-base font-extrabold text-white">SkillFlow Pro</span>
                    </div>
                    <button onClick={() => setMenuOpen(false)} className="text-slate-400 text-lg">✕</button>
                  </div>

                  <nav className="space-y-2">
                    <MenuButton active={activeTab === 'dashboard'} onClick={() => { setActiveTab('dashboard'); setMenuOpen(false); }} icon={<LayoutDashboard size={18}/>}>
                      Dashboard
                    </MenuButton>
                    <MenuButton active={activeTab === 'courses'} onClick={() => { setActiveTab('courses'); setMenuOpen(false); }} icon={<BookOpen size={18}/>}>
                      All Courses
                    </MenuButton>
                    <MenuButton active={activeTab === 'downloads'} onClick={() => { setActiveTab('downloads'); setMenuOpen(false); }} icon={<HardDrive size={18}/>} badge={downloadedCount}>
                      Offline Hub
                    </MenuButton>
                    <MenuButton active={activeTab === 'todos'} onClick={() => { setActiveTab('todos'); setMenuOpen(false); }} icon={<CheckCircle2 size={18}/>} badge={pendingTodosCount}>
                      Study Planner
                    </MenuButton>
                    {isAdmin && (
                      <MenuButton active={activeTab === 'clients'} onClick={() => { setActiveTab('clients'); setMenuOpen(false); }} icon={<Users size={18}/>}>
                        User Access
                      </MenuButton>
                    )}
                    <MenuButton active={activeTab === 'profile'} onClick={() => { setActiveTab('profile'); setMenuOpen(false); }} icon={<UserCircle size={18}/>}>
                      My Profile
                    </MenuButton>
                  </nav>
                </div>

                <div className="pt-4 border-t border-slate-800 space-y-2">
                  <p className="text-xs font-bold text-white">{userName}</p>
                  <p className="text-[10px] text-slate-400 font-mono">Registration: {userNumber}</p>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content Area */}
        <main className="flex-1 h-full overflow-y-auto relative bg-slate-950 text-slate-100 p-4 md:p-8">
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
              onLogout={() => {
                localStorage.removeItem('userName');
                localStorage.removeItem('userNumber');
                setUserName('');
                setUserNumber('');
                setActiveTab('dashboard');
              }}
            />
          )}
        </AnimatePresence>
      </main>
      </div>

      {/* Certificate Modal */}
      <AnimatePresence>
        {showCertificate && (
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
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-800 bg-slate-100 p-2 rounded-full z-20 cursor-pointer"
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
        )}
      </AnimatePresence>
    </div>
  );
}

function MenuButton({ active, onClick, children, icon, badge }: any) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all text-sm font-semibold text-left cursor-pointer ${
        active 
          ? 'bg-gradient-to-r from-indigo-600/30 to-purple-600/20 text-indigo-300 border border-indigo-500/30 shadow-md shadow-indigo-500/10 font-bold' 
          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
      }`}
    >
      <div className="flex items-center gap-3">
        <div className={active ? 'text-indigo-400' : 'text-slate-500'}>
          {icon}
        </div>
        <span>{children}</span>
      </div>
      {badge !== undefined && (
        <span className={`text-xs px-2 py-0.5 rounded-full font-mono font-bold ${
          active ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400 border border-slate-700'
        }`}>
          {badge}
        </span>
      )}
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
    const catA = a?.categoryId || '';
    const catB = b?.categoryId || '';
    if (catA !== catB) return catA.localeCompare(catB);
    return (a?.order || 0) - (b?.order || 0);
  });
  const upNext = sortedClasses.find(c => c && c.id && !completedClasses.includes(c.id));

  const searchResults = searchQuery.trim() === '' ? [] : classes.filter((c: any) => {
    if (!c) return false;
    const nameMatch = (c.name || '').toLowerCase().includes(searchQuery.toLowerCase());
    const descMatch = (c.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    const yearMatch = c.year ? c.year.toLowerCase().includes(searchQuery.toLowerCase()) : false;
    const tagsMatch = Array.isArray(c.tags) && c.tags.some((t: string) => t && t.toLowerCase().includes(searchQuery.toLowerCase()));
    return nameMatch || descMatch || yearMatch || tagsMatch;
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="space-y-8 max-w-7xl mx-auto"
    >
      {/* Title & Action Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/90 border border-slate-800/80 p-6 md:p-8 rounded-3xl backdrop-blur-xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="text-indigo-400" size={18} />
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">Academy Hub</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white">
            Academic Overview
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Track learning trajectory, course completions, and certificates.
          </p>
        </div>

        <div className="flex gap-3 flex-wrap">
          <button 
            onClick={downloadCSV}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer"
          >
            <Download size={15} /> Export CSV Data
          </button>
          <button 
            onClick={() => onViewCertificate('SkillFlow Pro AI Masterclass')}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-500/20 to-yellow-500/10 border border-amber-500/30 text-amber-300 hover:bg-amber-500/30 rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer"
          >
            <Award size={15} className="text-amber-400" /> Complete Certificate
          </button>
        </div>
      </div>

      {/* Interactive Global Search */}
      <div className="bg-slate-900/90 rounded-3xl p-6 border border-slate-800/80 shadow-lg backdrop-blur-xl">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-500" size={20} />
          <input 
            type="text" 
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search classes, years, or tags... (e.g. Digital, 2026, Python, Design)"
            className="w-full pl-12 pr-12 py-3.5 bg-slate-950/80 rounded-2xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 font-medium text-slate-100 placeholder-slate-500 text-sm"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-400 px-2.5 py-1 rounded-lg transition-colors"
            >
              Clear
            </button>
          )}
        </div>

        {searchQuery.trim() !== '' && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 pt-6 border-t border-slate-800/80 space-y-4"
          >
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
                Matching Lessons ({searchResults.length})
              </h3>
              <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-full uppercase">
                Filter Mode
              </span>
            </div>

            {searchResults.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {searchResults.map((c: any) => {
                  const category = categories.find((cat: any) => cat.id === c.categoryId);
                  return (
                    <div 
                      key={c.id} 
                      className="bg-slate-950/60 hover:bg-slate-950 p-4 rounded-2xl border border-slate-800 hover:border-indigo-500/50 transition-all flex items-center justify-between group shadow-sm"
                    >
                      <div className="flex-1 min-w-0 pr-4">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded uppercase">
                            {category?.name || 'Class'}
                          </span>
                          {c.year && (
                            <span className="text-[10px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded uppercase">
                              {c.year}
                            </span>
                          )}
                        </div>
                        <h4 className="font-bold text-slate-100 text-sm truncate group-hover:text-indigo-300 transition-colors">
                          {c.name}
                        </h4>
                        <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">
                          {c.description}
                        </p>
                      </div>
                      <button 
                        onClick={() => onPlay(c.id)}
                        className="w-10 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center transition-all flex-shrink-0 shadow-md group-hover:scale-105"
                      >
                        <PlayCircle size={18} />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-8 text-center text-slate-500 text-sm font-medium">
                No matching classes found. Try searching for &quot;2026&quot; or another term.
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Progress & Up Next Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Progress Card */}
        <div className="md:col-span-2 bg-slate-900/90 rounded-3xl p-8 border border-slate-800/80 shadow-lg backdrop-blur-xl flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-end mb-4">
              <div>
                <h2 className="text-xl font-bold text-white">Curriculum Track</h2>
                <p className="text-xs text-slate-400 mt-0.5">{completedCount} of {totalClasses} Lessons Finished</p>
              </div>
              <span className="text-2xl font-black font-mono text-indigo-400">{progress}%</span>
            </div>

            <div className="w-full h-4 bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800 mb-6">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
                className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400 rounded-full shadow-lg shadow-indigo-500/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-800/80 text-center">
            <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
              <span className="text-slate-400 text-[10px] uppercase font-bold block mb-0.5">Total Lessons</span>
              <span className="text-lg font-bold text-white font-mono">{totalClasses}</span>
            </div>
            <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
              <span className="text-slate-400 text-[10px] uppercase font-bold block mb-0.5">Completed</span>
              <span className="text-lg font-bold text-emerald-400 font-mono">{completedCount}</span>
            </div>
            <div className="bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
              <span className="text-slate-400 text-[10px] uppercase font-bold block mb-0.5">Course Categories</span>
              <span className="text-lg font-bold text-indigo-400 font-mono">{categories.length}</span>
            </div>
          </div>
        </div>

        {/* Up Next Card */}
        <div className="bg-gradient-to-br from-indigo-950/80 via-slate-900 to-slate-900 rounded-3xl p-8 border border-indigo-500/30 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">Continue Learning</span>
            </div>
            {upNext ? (
              <>
                <h3 className="text-xl font-bold text-white leading-snug mb-2 line-clamp-2">{upNext.name}</h3>
                <p className="text-slate-400 text-xs line-clamp-2">{upNext.description}</p>
              </>
            ) : (
              <h3 className="text-lg font-bold text-emerald-400">All available classes completed! 🎉</h3>
            )}
          </div>

          <button 
            onClick={() => {
              if (upNext) onPlay(upNext.id);
              else if (classes.length > 0) onPlay(classes[0].id);
            }}
            disabled={classes.length === 0}
            className="mt-6 w-full py-3.5 px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl font-bold text-sm transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <PlayCircle size={18} /> {upNext ? 'Continue Next Lesson' : 'Start Learning'}
          </button>
        </div>
      </div>

{/* Category Progress Roadmap */}
      <div className="mt-12 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-white">Learning Roadmap</h3>
            <p className="text-xs text-slate-400">Interactive flowchart of your curriculum</p>
          </div>
          <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-full uppercase">
            {categories.length} Modules
          </span>
        </div>

        <div className="relative pt-10 pb-16 overflow-hidden rounded-3xl bg-slate-900/40 border border-slate-800/80 px-4 md:px-12 flex flex-col items-center">
          <div className="zigzag-path"></div>

          <div className="relative z-10 w-full max-w-xl flex flex-col gap-12">
            <AnimatePresence>
              {categories.map((cat: any, index: number) => {
                const catClasses = classes.filter((c: any) => c.categoryId === cat.id);
                const completedCatCount = catClasses.filter((c: any) => completedClasses.includes(c.id)).length;
                const isAllCompleted = catClasses.length > 0 && completedCatCount === catClasses.length;

                return (
                  <div key={cat.id} className="zigzag-item relative w-full" style={{ animationDelay: `${index * 0.15}s` }}>
                    
                    {/* SVG Connector Line to the next node */}
                    {index < categories.length - 1 && (
                      <svg className="absolute left-1/2 top-full w-full h-12 overflow-visible z-0 hidden md:block pointer-events-none" style={{ transform: 'translateX(-50%)' }}>
                        <line 
                          x1="50%" 
                          y1="0" 
                          x2={index % 2 === 0 ? "calc(50% - 60px)" : "calc(50% + 60px)"} 
                          y2="48" 
                          stroke="#6366F1" 
                          strokeWidth="2" 
                          strokeDasharray="5 5"
                          className="opacity-50"
                        />
                      </svg>
                    )}

                    <motion.div 
                      layout
                      className="relative bg-slate-900/90 rounded-3xl p-6 border border-slate-700/80 shadow-2xl backdrop-blur-xl flex flex-col w-full"
                    >
                      {/* Top Node connector dot */}
                      <div className="absolute w-4 h-4 rounded-full bg-indigo-500 border-4 border-slate-900 shadow-[0_0_15px_rgba(99,102,241,0.6)] z-20 hidden md:block"
                        style={{ left: '50%', transform: 'translate(-50%, -50%)', top: '0' }}
                      ></div>
                      
                      {/* Bottom Node connector dot */}
                      {index < categories.length - 1 && (
                        <div className="absolute w-4 h-4 rounded-full bg-indigo-500 border-4 border-slate-900 z-20 hidden md:block"
                          style={{ left: '50%', transform: 'translate(-50%, 50%)', bottom: '0' }}
                        ></div>
                      )}

                      <div>
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="font-bold text-lg text-white">{cat.name}</h4>
                          <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{cat.description || 'Comprehensive module curriculum'}</p>
                        </div>
                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border font-mono ${
                          isAllCompleted 
                            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                            : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-300'
                        }`}>
                          {completedCatCount}/{catClasses.length} Done
                        </span>
                      </div>

                      {catClasses.length > 0 ? (
                        <div className="space-y-2 mt-4 relative">
                          {/* Inner lesson connector line */}
                          <div className="absolute top-4 bottom-4 left-3 w-px bg-slate-800 z-0 hidden sm:block"></div>
                          
                          {catClasses.map((c: any, i: number) => {
                            const isCompleted = completedClasses.includes(c.id);
                            return (
                              <div 
                                key={c.id} 
                                className="relative z-10 flex items-center justify-between p-2.5 bg-slate-950/80 rounded-2xl border border-slate-800/80 hover:border-indigo-500/40 transition-all group sm:ml-6"
                              >
                                {/* Lesson dot */}
                                <div className={`absolute -left-6 w-2 h-2 rounded-full border hidden sm:block ${isCompleted ? 'bg-emerald-500 border-emerald-500' : 'bg-slate-900 border-slate-600'}`}></div>

                                <div className="flex items-center gap-3 min-w-0 pr-2">
                                  {isCompleted ? (
                                    <CheckCircle2 size={14} className="text-emerald-400 flex-shrink-0" />
                                  ) : (
                                    <PlayCircle size={14} className="text-slate-500 flex-shrink-0" />
                                  )}
                                  <span className={`text-xs font-medium truncate ${isCompleted ? 'text-slate-500 line-through' : 'text-slate-200'}`}>
                                    {c.name}
                                  </span>
                                </div>
                                <button 
                                  onClick={() => onPlay(c.id)} 
                                  className="w-7 h-7 rounded-lg bg-indigo-500/10 hover:bg-indigo-600 text-indigo-400 hover:text-white flex items-center justify-center flex-shrink-0 transition-all cursor-pointer"
                                >
                                  <PlayCircle size={14} />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="mt-4 p-4 rounded-2xl bg-slate-950/40 border border-slate-800/60 text-center">
                          <p className="text-xs text-slate-500">No lessons in this module yet.</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                  </div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>

        {categories.length === 0 && (
          <div className="text-center text-slate-400 py-16 bg-slate-900/90 rounded-3xl border border-slate-800/80">
            <BookOpen size={36} className="text-slate-600 mx-auto mb-3" />
            <h4 className="text-base font-bold text-slate-200">No categories created yet</h4>
            <p className="text-xs text-slate-400 mt-1">Navigate to All Courses to organize your learning tracks.</p>
          </div>
        )}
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
    const updatedCats = [...categories, newCat];
    setCategories(updatedCats);
    localStorage.setItem('categories', JSON.stringify(updatedCats));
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
    const newCls = classes.filter((c: any) => c.categoryId !== targetId);
    setCategories(newCats);
    setClasses(newCls);
    localStorage.setItem('categories', JSON.stringify(newCats));
    localStorage.setItem('classes', JSON.stringify(newCls));

    if (selectedCatId === targetId) {
      setSelectedCatId(newCats.length > 0 ? newCats[0].id : null);
    }
    setCourseToDelete(null);
  };

  const addClass = async () => {
    if (!url) { alert("Please provide a valid YouTube URL."); return; }
    const videoId = extractVideoId(url);
    if (!videoId) { alert("Invalid YouTube URL or Video ID."); return; }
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
    
    const updatedCls = [...classes, newClass];
    setClasses(updatedCls);
    localStorage.setItem('classes', JSON.stringify(updatedCls));
    setUrl(''); setClassName(''); setClassDesc(''); setClassDuration(''); setClassTags(''); setClassYear('');
    setShowAddLessonForm(false);
  };

  const toggleComplete = (id: string) => {
    const updated = classes.map((c: any) => c.id === id ? { ...c, completed: !c.completed } : c);
    setClasses(updated);
    localStorage.setItem('classes', JSON.stringify(updated));
  };

  const removeClass = (id: string) => {
    const updated = classes.filter((c: any) => c.id !== id);
    setClasses(updated);
    localStorage.setItem('classes', JSON.stringify(updated));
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
    (cat?.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (cat?.description && cat.description.toLowerCase().includes(searchQuery.toLowerCase()))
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
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="max-w-6xl mx-auto space-y-8">
      <div className="bg-slate-900/90 border border-slate-800/80 p-6 md:p-8 rounded-3xl backdrop-blur-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <HardDrive className="text-emerald-400" size={18} />
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">Offline Vault</span>
          </div>
          <h2 className="text-3xl font-extrabold text-white">Local Downloads</h2>
          <p className="text-slate-400 text-xs mt-1">Manage local video lessons stored securely for fast offline access.</p>
        </div>
        <div className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-2xl font-mono text-xs font-bold">
          {downloadedClasses.length} Lessons Stored
        </div>
      </div>

      <div className="bg-slate-900/90 rounded-3xl p-6 md:p-8 border border-slate-800/80 shadow-xl backdrop-blur-xl">
        {downloadedClasses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {downloadedClasses.map((c: any) => {
              const category = categories.find((cat: any) => cat.id === c.categoryId);
              return (
                <div key={c.id} className="bg-slate-950/70 p-5 rounded-2xl border border-slate-800/80 hover:border-indigo-500/30 transition-all flex flex-col group">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-full uppercase tracking-wider">
                      {category?.name || 'Course'}
                    </span>
                    <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full flex items-center gap-1">
                      <Download size={12} /> Offline
                    </span>
                  </div>
                  <h4 className="font-bold text-white text-base mb-2 line-clamp-2">{c.name}</h4>
                  <p className="text-xs text-slate-400 line-clamp-2 flex-grow mb-4">{c.description}</p>
                  <div className="flex items-center justify-between mt-auto pt-3 border-t border-slate-800/80">
                    <span className="text-xs font-medium font-mono text-slate-500">{c.duration || 10} mins</span>
                    <button 
                      onClick={() => onPlay(c.id)} 
                      className="bg-indigo-600 hover:bg-indigo-500 text-white w-9 h-9 rounded-xl flex items-center justify-center transition-all shadow-md shadow-indigo-600/20 cursor-pointer"
                    >
                      <PlayCircle size={18} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-slate-800/60 rounded-2xl border border-slate-700/50 flex items-center justify-center mx-auto mb-4 text-slate-400">
              <HardDrive size={30} />
            </div>
            <h3 className="text-lg font-bold text-slate-200 mb-1">Local Storage Empty</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">Click "Download for Offline" inside any lesson player in the Classroom view to save lessons locally.</p>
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
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="max-w-4xl mx-auto space-y-8">
      <div className="bg-slate-900/90 border border-slate-800/80 p-6 md:p-8 rounded-3xl backdrop-blur-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle2 className="text-indigo-400" size={18} />
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">Target Tracker</span>
          </div>
          <h2 className="text-3xl font-extrabold text-white">Study Goals & Milestones</h2>
          <p className="text-slate-400 text-xs mt-1">Organize your study goals, project deadlines, and learning targets.</p>
        </div>
        <div className="px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 rounded-2xl font-mono text-xs font-bold">
          {todos.filter((t: any) => !t.completed).length} Pending Tasks
        </div>
      </div>

      <div className="bg-slate-900/90 rounded-3xl p-6 md:p-8 border border-slate-800/80 shadow-xl backdrop-blur-xl space-y-6">
        <div className="flex flex-col md:flex-row gap-3">
          <input 
            type="text" 
            value={task} 
            onChange={e => setTask(e.target.value)}
            placeholder="Add a new learning target or milestone..."
            className="flex-1 bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            onKeyDown={e => e.key === 'Enter' && addTodo()}
          />
          <input 
            type="date" 
            value={deadline}
            onChange={e => setDeadline(e.target.value)}
            className="bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 font-mono"
          />
          <button 
            onClick={addTodo}
            disabled={!task.trim()}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white font-bold text-xs px-6 py-3 rounded-xl transition-all shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus size={16} /> Add Goal
          </button>
        </div>

        <div className="space-y-3">
          <AnimatePresence>
            {todos.map((t: any) => (
              <motion.div 
                key={t.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${
                  t.completed 
                    ? 'bg-slate-950/40 border-slate-800/50 opacity-60' 
                    : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                }`}
              >
                <button 
                  onClick={() => toggleTodo(t.id)}
                  className={`flex-shrink-0 w-6 h-6 rounded-lg border flex items-center justify-center transition-all cursor-pointer ${
                    t.completed 
                      ? 'bg-emerald-500 border-emerald-500 text-slate-950 font-bold' 
                      : 'border-slate-700 hover:border-indigo-500 text-transparent'
                  }`}
                >
                  <CheckCircle2 size={16} />
                </button>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${t.completed ? 'text-slate-500 line-through' : 'text-slate-200'}`}>
                    {t.task}
                  </p>
                  {t.deadline && (
                    <p className="text-[11px] text-indigo-400 font-mono mt-0.5">Target: {new Date(t.deadline).toLocaleDateString()}</p>
                  )}
                </div>
                <button 
                  onClick={() => removeTodo(t.id)}
                  className="text-slate-500 hover:text-rose-400 p-2 transition-colors cursor-pointer rounded-lg hover:bg-slate-800/60"
                >
                  <Trash2 size={16} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
          {todos.length === 0 && (
             <div className="text-center py-12 text-slate-500 text-xs border border-dashed border-slate-800/80 rounded-2xl">
               No targets added yet. Create one above to track your progress!
             </div>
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
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="max-w-3xl mx-auto space-y-8">
      <div className="bg-slate-900/90 border border-slate-800/80 p-6 md:p-8 rounded-3xl backdrop-blur-xl">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-2xl">
            <Users size={22} />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-white">Manage User Access</h2>
            <p className="text-xs text-slate-400">Grant paid course enrollments to students upon WhatsApp verification.</p>
          </div>
        </div>

        <div className="space-y-5 mt-6 pt-6 border-t border-slate-800/80">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Student Registration Number</label>
            <input 
              type="text" 
              value={targetUserNumber} 
              onChange={e => setTargetUserNumber(e.target.value)}
              placeholder="e.g. 556677"
              className="w-full bg-slate-950/70 border border-slate-800 rounded-2xl px-4 py-3.5 text-sm text-white placeholder-slate-600 font-mono focus:outline-none focus:border-indigo-500"
            />
          </div>
          
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Select Course</label>
            <select
              value={selectedCourseId}
              onChange={e => setSelectedCourseId(e.target.value)}
              className="w-full bg-slate-950/70 border border-slate-800 rounded-2xl px-4 py-3.5 text-sm text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="" className="bg-slate-900">-- Choose a Course Track --</option>
              {categories.map((c: any) => (
                <option key={c.id} value={c.id} className="bg-slate-900 text-white">
                  {c.name} {c.price > 0 ? `(BDT ${c.price})` : '(Free)'}
                </option>
              ))}
            </select>
          </div>

          <button 
            onClick={grantAccess}
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-indigo-600/20 disabled:opacity-70 flex justify-center items-center gap-2 cursor-pointer text-sm"
          >
            {isLoading ? <Loader2 className="animate-spin" size={18} /> : 'Grant Course Access'}
          </button>

          {statusMessage.text && (
            <div className={`p-4 rounded-2xl text-xs font-bold text-center border ${
              statusMessage.type === 'error' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
              statusMessage.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
              'bg-indigo-500/10 text-indigo-300 border-indigo-500/20'
            }`}>
              {statusMessage.text}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function ProfileView({ userName, setUserName, userNumber, setUserNumber, syncStatus, lastSyncedAt, isAdmin, adminSettings, setAdminSettings, onLogout }: any) {
  return (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -15 }} className="max-w-3xl mx-auto space-y-8">
      {isAdmin && (
        <div className="bg-slate-900/90 border border-indigo-500/30 rounded-3xl p-6 md:p-8 backdrop-blur-xl shadow-xl space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-500/20 text-indigo-400 rounded-2xl border border-indigo-500/30">
              <Settings size={22} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Admin Merchant Settings</h2>
              <p className="text-xs text-indigo-300">Configure bKash/Nagad and WhatsApp verification details for payment processing.</p>
            </div>
          </div>
          
          <div className="space-y-4 pt-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">WhatsApp Number (For TrxID verification)</label>
              <input 
                type="text" 
                value={adminSettings?.whatsappNumber || ''} 
                onChange={e => setAdminSettings({...adminSettings, whatsappNumber: e.target.value})}
                placeholder="e.g. +8801XXXXXXXXX"
                className="w-full bg-slate-950/70 border border-slate-800 rounded-2xl px-4 py-3 text-sm text-white font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">bKash / Nagad / Bank Account Number</label>
              <input 
                type="text" 
                value={adminSettings?.bankAccount || ''} 
                onChange={e => setAdminSettings({...adminSettings, bankAccount: e.target.value})}
                placeholder="e.g. bKash Personal: 01XXXXXXXXX"
                className="w-full bg-slate-950/70 border border-slate-800 rounded-2xl px-4 py-3 text-sm text-white font-mono focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* Student Profile Card */}
      <div className="bg-slate-900/90 rounded-3xl p-6 md:p-8 border border-slate-800/80 shadow-xl backdrop-blur-xl space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-500/10 text-purple-400 rounded-2xl border border-purple-500/20">
            <UserCircle size={22} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Student Credentials</h2>
            <p className="text-xs text-slate-400">Name will be rendered on your Certificate of Completion.</p>
          </div>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Full Display Name</label>
            <input 
              type="text" 
              value={userName} 
              onChange={e => setUserName(e.target.value)}
              placeholder="e.g. Jane Doe"
              className="w-full bg-slate-950/70 border border-slate-800 rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Registration ID</label>
            <input 
              type="text" 
              value={userNumber} 
              disabled
              className="w-full bg-slate-950/40 border border-slate-800/50 rounded-2xl px-4 py-3 text-sm text-indigo-400 font-mono font-bold cursor-not-allowed opacity-80"
            />
          </div>
        </div>
      </div>

      {/* Cloud Synchronization Card */}
      <div className="bg-slate-900/90 rounded-3xl p-6 md:p-8 border border-slate-800/80 shadow-xl backdrop-blur-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-2xl border border-emerald-500/20">
              <Cloud size={22} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Real-Time Cloud Sync</h3>
              <p className="text-xs text-slate-400">Multi-device state synchronization via Firebase Firestore</p>
            </div>
          </div>
          
          <div>
            {syncStatus === 'synced' && (
              <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-ping" />
                Live Cloud Synced
              </span>
            )}
            {syncStatus === 'syncing' && (
              <span className="bg-amber-500/10 border border-amber-500/20 text-amber-400 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 font-mono">
                <Loader2 size={12} className="animate-spin" />
                Syncing...
              </span>
            )}
            {syncStatus === 'offline' && (
              <span className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 font-mono">
                <CloudOff size={12} />
                Offline Mode
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-950/70 p-4 rounded-2xl border border-slate-800/80">
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-0.5">Active Sync ID</span>
            <span className="font-mono text-sm font-bold text-indigo-400">{userNumber || 'N/A'}</span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-0.5">Last Synced Timestamp</span>
            <span className="font-mono text-xs text-slate-300">
              {lastSyncedAt ? new Date(lastSyncedAt).toLocaleTimeString() : 'Syncing now...'}
            </span>
          </div>
        </div>

        <button 
          onClick={onLogout}
          className="w-full py-4 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-2xl transition-all shadow-lg flex items-center justify-center gap-2"
        >
          <LogOut size={18} /> Logout Session
        </button>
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
    const newClasses = classes.map((c: any) => c.id === currentClass.id ? { ...c, isDownloaded: !c.isDownloaded } : c);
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
    <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex flex-col xl:flex-row min-h-full xl:h-[calc(100vh-100px)] rounded-3xl overflow-hidden border border-slate-800/80 bg-slate-900/90 backdrop-blur-xl shadow-2xl">
      {/* Left side: Class List Sidebar */}
      <div className="w-full xl:w-96 bg-slate-950/80 xl:h-full flex flex-col flex-shrink-0 border-b xl:border-b-0 xl:border-r border-slate-800/80 order-2 xl:order-1">
         <div className="p-5 border-b border-slate-800/80 bg-slate-900/90 flex flex-col gap-2">
            <button onClick={onBack} className="text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors self-start flex items-center gap-1 cursor-pointer mb-1">
              ← Return to All Courses
            </button>
            <h3 className="font-extrabold text-white text-base truncate">{category?.name || 'Course Tracks'}</h3>
            <span className="text-[11px] text-slate-400 font-mono">{catClasses.length} Video Lessons</span>
         </div>
         
         <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
            {catClasses.map((c: any, index: number) => (
              <div 
                key={c.id} 
                onClick={() => onPlay(c.id)}
                className={`p-3.5 rounded-2xl cursor-pointer transition-all flex items-center gap-3 border ${
                  c.id === activeVideo 
                    ? 'bg-gradient-to-r from-indigo-600/30 to-purple-600/20 border-indigo-500/40 text-white shadow-md shadow-indigo-500/10' 
                    : 'bg-slate-900/50 border-slate-800/80 hover:bg-slate-800/50 text-slate-300'
                }`}
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 font-bold font-mono text-xs ${
                  completedClasses.includes(c.id) 
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                    : 'bg-slate-800 text-slate-400 border border-slate-700'
                }`}>
                  {completedClasses.includes(c.id) ? <CheckCircle2 size={15} /> : (index + 1)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className={`font-bold text-xs truncate ${c.id === activeVideo ? 'text-indigo-300' : 'text-slate-200'}`}>
                    {c.name}
                  </div>
                  <div className="text-[11px] flex items-center gap-2 mt-1">
                     <span className="text-slate-500 font-mono">{c.duration || 10} mins</span>
                     {c.isDownloaded && (
                       <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full text-[10px] font-bold font-mono flex items-center gap-0.5">
                         <Download size={10} /> Saved
                       </span>
                     )}
                  </div>
                </div>
              </div>
            ))}
         </div>
         
         {/* Study Timer Widget inside Sidebar */}
         <div className="p-4 border-t border-slate-800/80 bg-slate-900/90 flex items-center justify-between">
           <div className="flex items-center gap-2">
             <BrainCircuit size={16} className="text-indigo-400" />
             <span className="font-bold text-xs text-slate-200">Pomodoro Timer</span>
           </div>
           <div className="flex items-center gap-2.5">
             <span className="font-mono font-bold text-sm text-indigo-300">{formatTime(timerSeconds)}</span>
             <button 
               onClick={() => setIsTimerRunning(!isTimerRunning)} 
               className="bg-indigo-600 hover:bg-indigo-500 text-white px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer"
             >
               {isTimerRunning ? 'PAUSE' : 'START'}
             </button>
             <button 
               onClick={() => { setIsTimerRunning(false); setTimerSeconds(25*60); }} 
               className="text-slate-500 hover:text-slate-300 text-xs font-mono"
             >
               Reset
             </button>
           </div>
         </div>
      </div>

      {/* Right side: Video Player & Controls */}
      <div className="flex-1 flex flex-col xl:h-full bg-slate-950/90 order-1 xl:order-2 overflow-y-auto">
        {!hasPurchased ? (
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="bg-slate-900 max-w-lg w-full p-8 rounded-3xl border border-slate-800/80 shadow-2xl space-y-6">
               <div className="text-center">
                 <div className="w-14 h-14 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-2xl flex items-center justify-center mx-auto mb-3">
                   <Lock size={28} />
                 </div>
                 <h2 className="text-2xl font-bold text-white">Premium Lesson Locked</h2>
                 <p className="text-xs text-slate-400 mt-1">To access this premium course track, please verify your payment transaction ID below.</p>
               </div>
               
               <div className="bg-slate-950/70 p-5 rounded-2xl border border-slate-800/80 space-y-3">
                  <div className="flex justify-between items-center text-xs">
                     <span className="text-slate-400">Target Track:</span>
                     <span className="text-white font-bold text-right truncate ml-2">{currentClass.name}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs border-t border-slate-800/80 pt-2">
                     <span className="text-slate-400">Enrollment Fee:</span>
                     <span className="font-mono font-extrabold text-lg text-emerald-400">BDT {currentClass.price || category?.price || 0}</span>
                  </div>
               </div>

               <div className="space-y-4">
                 {adminSettings?.bankAccount && (
                   <div className="p-3.5 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-center">
                     <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider mb-0.5">Send Payment To</p>
                     <p className="font-mono text-sm text-white font-bold">{adminSettings.bankAccount}</p>
                   </div>
                 )}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Transaction ID (TrxID)</label>
                    <input 
                      type="text"
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      placeholder="e.g. bKash / Nagad TrxID"
                      className="w-full bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>
                  <button 
                    onClick={handleBuy}
                    className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-indigo-600/20 flex justify-center items-center gap-2 text-xs uppercase tracking-wider cursor-pointer"
                  >
                    Verify via WhatsApp
                  </button>
                  {paymentSent && (
                    <p className="text-xs text-emerald-400 text-center font-bold p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                      Verification request dispatched! Waiting for admin approval.
                    </p>
                  )}
               </div>
            </div>
          </div>
        ) : (
          <>
            <div className="bg-black w-full aspect-video relative flex-shrink-0 shadow-2xl border-b border-slate-800">
              <YouTube 
                videoId={currentClass.videoId} 
                opts={{ width: '100%', height: '100%', playerVars: { autoplay: 1, modestbranding: 1, rel: 0, showinfo: 0, controls: 1 } }}
                className="w-full h-full absolute inset-0"
                iframeClassName="w-full h-full"
              />
            </div>

            <div className="p-6 md:p-8 flex-1 flex flex-col md:flex-row gap-8">
              <div className="flex-1 space-y-4">
                 <div>
                   <div className="flex items-center gap-2 mb-1">
                     <span className="text-[11px] font-bold font-mono text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-0.5 rounded-full uppercase">
                       {category?.name || 'Lesson'}
                     </span>
                     {currentClass.year && (
                       <span className="text-[11px] font-bold font-mono text-slate-400 bg-slate-800 px-2.5 py-0.5 rounded-full">
                         {currentClass.year}
                       </span>
                     )}
                   </div>
                   <h1 className="text-2xl md:text-3xl font-extrabold text-white">{currentClass.name}</h1>
                   <p className="text-slate-400 mt-2 text-xs leading-relaxed max-w-2xl">{currentClass.description}</p>
                 </div>

                 <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-800/80">
                   <button 
                      onClick={toggleDownload}
                      className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 cursor-pointer border ${
                        currentClass.isDownloaded 
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                          : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-800'
                      }`}
                    >
                      <Download size={15} /> {currentClass.isDownloaded ? 'Downloaded Offline' : 'Save for Offline'}
                    </button>
                   <button 
                      onClick={() => {
                        const newCompleted = isCompleted 
                          ? completedClasses.filter((id: string) => id !== currentClass.id)
                          : [...completedClasses, currentClass.id];
                        setCompletedClasses(newCompleted);
                        if (!isCompleted && nextClass) onPlay(nextClass.id);
                      }}
                      className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all shadow-md flex items-center gap-2 cursor-pointer border ${
                        isCompleted 
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' 
                          : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white border-transparent shadow-indigo-600/20'
                      }`}
                    >
                      {isCompleted ? 'Lesson Completed ✓' : 'Complete & Next Lesson'}
                    </button>
                 </div>
              </div>
              
              {/* Sidebar Notes */}
              <div className="w-full md:w-80 flex flex-col h-72 md:h-auto border border-slate-800/80 rounded-2xl overflow-hidden bg-slate-900/90 shadow-lg">
                <div className="p-3 border-b border-slate-800/80 bg-slate-950 font-bold text-white text-xs flex items-center justify-between">
                  <span>Class Notes</span>
                  <span className="text-[10px] text-slate-500 font-mono">{notes.length} items</span>
                </div>
                <div className="flex-1 p-3 overflow-y-auto space-y-2.5">
                  {notes.length === 0 && <div className="text-xs text-slate-500 text-center mt-6 italic">No notes created for this lesson yet.</div>}
                  {notes.map((n, idx) => (
                    <div key={idx} className="bg-slate-950/70 p-3 rounded-xl text-xs text-slate-300 border border-slate-800/80 leading-relaxed">
                      {n.content}
                    </div>
                  ))}
                </div>
                <div className="p-2.5 bg-slate-950 border-t border-slate-800/80 flex gap-2">
                  <input 
                     type="text" 
                     value={note}
                     onChange={e => setNote(e.target.value)}
                     placeholder="Jot down a quick note..."
                     className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                     onKeyDown={e => e.key === 'Enter' && addNote()}
                  />
                  <button 
                     onClick={addNote}
                     disabled={!note.trim()}
                     className="bg-indigo-600 text-white px-3 py-2 rounded-lg hover:bg-indigo-500 disabled:opacity-50 transition-all flex items-center justify-center cursor-pointer"
                  >
                    <Plus size={14} />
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
