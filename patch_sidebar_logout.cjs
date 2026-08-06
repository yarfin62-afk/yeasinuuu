const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const logoutSidebar = `
            <MenuButton active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} icon={<UserCircle size={18}/>}>
              My Profile
            </MenuButton>
            <button onClick={handleLogout} className="w-full text-left px-4 py-3 rounded-xl font-bold transition-all flex items-center gap-3 text-red-500 hover:bg-red-50 hover:text-red-600 mt-4">
              <LogOut size={18}/> Logout
            </button>
`;

code = code.replace(
  /<MenuButton active=\{activeTab === 'profile'\} onClick=\{\(\) => setActiveTab\('profile'\)\} icon=\{<UserCircle size=\{18\}\/>\}>\s*My Profile\s*<\/MenuButton>/,
  logoutSidebar
);

const logoutMobileSidebar = `
                    <MenuButton active={activeTab === 'profile'} onClick={() => { setActiveTab('profile'); setMenuOpen(false); }} icon={<UserCircle size={18}/>}>
                      My Profile
                    </MenuButton>
                    <button onClick={handleLogout} className="w-full text-left px-4 py-3 rounded-xl font-bold transition-all flex items-center gap-3 text-red-500 hover:bg-red-50 hover:text-red-600 mt-4">
                      <LogOut size={18}/> Logout
                    </button>
`;

code = code.replace(
  /<MenuButton active=\{activeTab === 'profile'\} onClick=\{\(\) => \{ setActiveTab\('profile'\); setMenuOpen\(false\); \}\} icon=\{<UserCircle size=\{18\}\/>\}>\s*My Profile\s*<\/MenuButton>/,
  logoutMobileSidebar
);

fs.writeFileSync('src/App.tsx', code);
console.log("Sidebar logout added.");
