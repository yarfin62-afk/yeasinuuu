import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GraduationCap, LogIn, UserPlus, KeyRound, User, Briefcase, AlertCircle, CheckCircle2, Lock } from 'lucide-react';
import { getWorkspace, saveWorkspace } from './lib/firebase';

export default function AuthScreen({ onLogin }: { onLogin: (name: string, id: string, pass: string) => void }) {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [regName, setRegName] = useState('');
  const [regId, setRegId] = useState('');
  const [regPass, setRegPass] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleModeSwitch = (toLogin: boolean) => {
    setIsLoginMode(toLogin);
    setErrorMessage('');
    setSuccessMessage('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setIsLoading(true);

    try {
      if (isLoginMode) {
        const id = loginId.trim();
        const pass = loginPass.trim();

        if (!id) {
          setErrorMessage('Please enter your User ID.');
          setIsLoading(false);
          return;
        }

        // Admin hardcoded login check
        if (id === '556677') {
          if (pass === '556677' || pass === 'yeasinshah' || !pass) {
            onLogin('yeasinshah', '556677', pass || '556677');
            return;
          } else {
            setErrorMessage('Incorrect admin password.');
            setIsLoading(false);
            return;
          }
        }

        // Regular user login check
        const workspace = await getWorkspace(id);
        const localAccounts = JSON.parse(localStorage.getItem('registeredUsers') || '{}');
        const localUser = localAccounts[id];

        if (!workspace && !localUser) {
          setErrorMessage('Account not found! This User ID is not registered yet. Please click "Register" below to create your account first.');
          setIsLoading(false);
          return;
        }

        const registeredPass = workspace?.userPassword || localUser?.password;
        const userName = workspace?.userName || localUser?.name || id;

        if (registeredPass && registeredPass !== pass) {
          setErrorMessage('Incorrect password. Please enter the correct password.');
          setIsLoading(false);
          return;
        }

        // Login successful
        setSuccessMessage('Login verified! Redirecting to workspace...');
        setTimeout(() => {
          onLogin(userName, id, pass);
        }, 600);

      } else {
        // Registration Mode
        const id = regId.trim();
        const name = regName.trim();
        const pass = regPass.trim();

        if (!name || !id || !pass) {
          setErrorMessage('Please fill in all fields (Full Name, User ID, and Password).');
          setIsLoading(false);
          return;
        }

        // Check if ID is already registered
        const existingWorkspace = await getWorkspace(id);
        const localAccounts = JSON.parse(localStorage.getItem('registeredUsers') || '{}');

        if ((existingWorkspace && (existingWorkspace.userName || existingWorkspace.userPassword)) || localAccounts[id]) {
          setErrorMessage('This User ID is already registered! Please switch to Login mode to enter your workspace.');
          setIsLoading(false);
          return;
        }

        // Save newly registered user in Firestore
        const initialUserData: any = {
          userName: name,
          userNumber: id,
          userPassword: pass,
          todos: [],
          clients: [],
          purchasedClasses: [],
          completedClasses: [],
          deletedCourses: [],
          categories: [
            { 
              id: 'cat-ict-' + Date.now(), 
              name: 'HSC ICT Complete Prep 💻', 
              price: 0,
              type: 'academic',
              bannerUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=1200&auto=format&fit=crop',
              description: 'Complete syllabus for HSC Information and Communication Technology.'
            }
          ],
          classes: [
            {
              id: 'cls-' + Date.now(),
              categoryId: 'cat-ict-' + Date.now(),
              youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
              videoId: 'dQw4w9WgXcQ',
              name: 'Chapter 1: Information & Communication Systems',
              description: 'Introduction to global village concepts and modern networking.',
              duration: 25,
              completed: false,
              order: 1,
              tags: ['HSC', 'ICT'],
              year: '2026'
            }
          ]
        };

        await saveWorkspace(id, initialUserData);

        // Update local registry fallback
        localAccounts[id] = { name, password: pass };
        localStorage.setItem('registeredUsers', JSON.stringify(localAccounts));

        setSuccessMessage('Registration successful! Creating your personalized account...');
        setTimeout(() => {
          onLogin(name, id, pass);
        }, 800);
      }
    } catch (err: any) {
      console.error('Auth error:', err);
      setErrorMessage('Authentication error. Please check your internet connection.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-900 relative overflow-hidden font-sans p-4">
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <AnimatePresence mode="wait">
        {!isLoading ? (
          <motion.div
            key="auth-form"
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
            transition={{ duration: 0.3 }}
            className="bg-white p-8 md:p-10 rounded-3xl shadow-2xl w-full max-w-md relative z-10 border border-slate-200/80"
          >
            {/* Header / Logo */}
            <div className="flex justify-center mb-5">
              <div className="w-16 h-16 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
                <GraduationCap size={36} className="text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-extrabold text-center text-slate-900 mb-1 tracking-tight">
              SkillFlow Pro
            </h1>
            <p className="text-center text-slate-500 text-xs font-medium mb-6">
              {isLoginMode ? 'Enter your User ID & Password to login' : 'Register a new account to get started'}
            </p>

            {/* Mode Switch Tabs */}
            <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 mb-6">
              <button
                type="button"
                onClick={() => handleModeSwitch(true)}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  isLoginMode ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <LogIn size={15} /> Login
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch(false)}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  !isLoginMode ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <UserPlus size={15} /> Register
              </button>
            </div>

            {/* Error Banner */}
            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-5 p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs font-bold flex items-start gap-2.5 shadow-sm"
              >
                <AlertCircle size={18} className="flex-shrink-0 text-rose-600 mt-0.5" />
                <span className="leading-relaxed">{errorMessage}</span>
              </motion.div>
            )}

            {/* Success Banner */}
            {successMessage && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-5 p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-bold flex items-start gap-2.5 shadow-sm"
              >
                <CheckCircle2 size={18} className="flex-shrink-0 text-emerald-600 mt-0.5" />
                <span className="leading-relaxed">{successMessage}</span>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLoginMode && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Full Name</label>
                  <div className="relative">
                    <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={e => setRegName(e.target.value)}
                      placeholder="e.g. John Doe"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  User ID / Registration Number
                </label>
                <div className="relative">
                  <Briefcase size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={isLoginMode ? loginId : regId}
                    onChange={e => isLoginMode ? setLoginId(e.target.value) : setRegId(e.target.value)}
                    placeholder="e.g. user101"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">Password</label>
                <div className="relative">
                  <KeyRound size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={isLoginMode ? loginPass : regPass}
                    onChange={e => isLoginMode ? setLoginPass(e.target.value) : setRegPass(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 mt-4 cursor-pointer"
              >
                {isLoginMode ? <LogIn size={18} /> : <UserPlus size={18} />}
                {isLoginMode ? 'Login to Workspace' : 'Register Account'}
              </button>
            </form>

            <div className="mt-6 text-center border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => handleModeSwitch(!isLoginMode)}
                className="text-xs font-bold text-slate-500 hover:text-indigo-600 transition-colors cursor-pointer"
              >
                {isLoginMode ? "Don't have an account yet? Register here" : 'Already have an account? Login here'}
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="auth-loading"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center z-10 bg-white p-10 rounded-3xl shadow-2xl border border-slate-200 text-center max-w-sm w-full"
          >
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
              className="w-16 h-16 border-4 border-indigo-200 border-t-indigo-600 rounded-full mb-6"
            />
            <motion.h2 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xl font-extrabold text-slate-900 tracking-tight"
            >
              Verifying Credentials...
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-slate-400 text-xs mt-2 font-medium"
            >
              Accessing secure Firestore workspace
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
