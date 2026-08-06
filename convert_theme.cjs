const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Replace dark classes with light classes
const replacements = [
  [/bg-slate-950/g, 'bg-slate-50'],
  [/bg-slate-900\/90/g, 'bg-white/90'],
  [/bg-slate-900/g, 'bg-white'],
  [/bg-slate-800\/80/g, 'border-slate-200/80'], // Actually border
  [/bg-slate-800/g, 'bg-slate-100'],
  [/border-slate-800/g, 'border-slate-200'],
  [/border-slate-700/g, 'border-slate-300'],
  [/text-slate-100/g, 'text-slate-900'],
  [/text-slate-200/g, 'text-slate-800'],
  [/text-slate-300/g, 'text-slate-700'],
  [/text-slate-400/g, 'text-slate-500'],
  [/text-slate-500/g, 'text-slate-400'], // Muted text
  [/text-white/g, 'text-slate-900'],
  [/from-slate-900/g, 'from-white'],
  [/to-slate-900/g, 'to-white'],
  [/shadow-\[0_0_15px_rgba\(99\,102\,241\,0\.6\)\]/g, 'shadow-[0_0_15px_rgba(99,102,241,0.3)]'],
];

replacements.forEach(([regex, replacement]) => {
  code = code.replace(regex, replacement);
});

// Import AuthScreen
if (!code.includes("import AuthScreen")) {
  code = code.replace(
    "import React, { useState, useEffect } from 'react';",
    "import React, { useState, useEffect } from 'react';\nimport AuthScreen from './AuthScreen';"
  );
}

// Inject Auth logic
const authInjection = `
  const handleLogin = (name: string, id: string, pass: string) => {
    localStorage.setItem('userName', name);
    localStorage.setItem('userNumber', id);
    localStorage.setItem('userPassword', pass);
    setUserName(name);
    setUserNumber(id);
    setUserPassword(pass);
  };

  const handleLogout = () => {
    localStorage.clear();
    setUserName('');
    setUserNumber('');
    setUserPassword('');
    setActiveTab('dashboard');
  };

  if (!isLoggedIn) {
    return <AuthScreen onLogin={handleLogin} />;
  }
`;

// Insert the Auth logic before the sync initialized check
if (!code.includes("handleLogin = (name")) {
  code = code.replace(
    "if (!isSyncInitialized) {",
    authInjection + "\n  if (!isSyncInitialized) {"
  );
}

fs.writeFileSync('src/App.tsx', code);
console.log("Theme and Auth logic injected.");
