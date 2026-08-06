import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GraduationCap, LogIn, UserPlus, KeyRound, User, Briefcase, Mail } from 'lucide-react';

export default function AuthScreen({ onLogin }: { onLogin: (name: string, id: string, pass: string) => void }) {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [regName, setRegName] = useState('');
  const [regId, setRegId] = useState('');
  const [regPass, setRegPass] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsAnimating(true);
    setTimeout(() => {
      if (isLoginMode) {
        // Find existing user logic should ideally be here if it's a real backend.
        // We'll just pass it up and let local storage / App handle the fake auth.
        onLogin(loginId, loginId, loginPass); // In a real app we'd fetch the name based on ID
      } else {
        onLogin(regName, regId, regPass);
      }
    }, 1500); // Animation duration
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-900 relative overflow-hidden font-sans p-4">
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <AnimatePresence mode="wait">
        {!isAnimating ? (
          <motion.div
            key="auth-form"
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
            transition={{ duration: 0.4 }}
            className="bg-white p-8 md:p-10 rounded-3xl shadow-2xl w-full max-w-md relative z-10 border border-slate-200"
          >
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-tr from-indigo-600 to-indigo-800 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
                <GraduationCap size={36} className="text-white" />
              </div>
            </div>
            <h1 className="text-3xl font-extrabold text-center text-slate-900 mb-2 tracking-tight">
              SkillFlow Pro
            </h1>
            <p className="text-center text-slate-500 text-sm font-medium mb-8">
              {isLoginMode ? 'Welcome back to your workspace' : 'Create your new workspace'}
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLoginMode && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Full Name</label>
                  <div className="relative">
                    <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={regName}
                      onChange={e => setRegName(e.target.value)}
                      placeholder="Jane Doe"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Workspace ID</label>
                <div className="relative">
                  <Briefcase size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={isLoginMode ? loginId : regId}
                    onChange={e => isLoginMode ? setLoginId(e.target.value) : setRegId(e.target.value)}
                    placeholder="E.g., JD-2026"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Password</label>
                <div className="relative">
                  <KeyRound size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={isLoginMode ? loginPass : regPass}
                    onChange={e => isLoginMode ? setLoginPass(e.target.value) : setRegPass(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 mt-4"
              >
                {isLoginMode ? <LogIn size={18} /> : <UserPlus size={18} />}
                {isLoginMode ? 'Enter Workspace' : 'Create Workspace'}
              </button>
            </form>

            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setIsLoginMode(!isLoginMode)}
                className="text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors"
              >
                {isLoginMode ? "Don't have a workspace? Register" : 'Already have a workspace? Login'}
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="auth-loading"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center z-10"
          >
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
              className="w-20 h-20 border-4 border-indigo-200 border-t-indigo-600 rounded-full mb-6"
            />
            <motion.h2 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-2xl font-black text-slate-900 tracking-tight"
            >
              Authenticating...
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-slate-500 mt-2 font-medium"
            >
              Preparing your personalized workspace
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
