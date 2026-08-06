const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

const oldSidebar = `            {isAdmin && (
              <MenuButton active={activeTab === 'clients'} onClick={() => setActiveTab('clients')} icon={<Users size={18}/>}>
                User Access
              </MenuButton>
            )}`;

const newSidebar = `            <MenuButton active={activeTab === 'workflow'} onClick={() => setActiveTab('workflow')} icon={<Layers size={18}/>}>
              Workflow
            </MenuButton>`;

code = code.replace(oldSidebar, newSidebar);

const oldMobileSidebar = `                    {isAdmin && (
                      <MenuButton active={activeTab === 'clients'} onClick={() => { setActiveTab('clients'); setMenuOpen(false); }} icon={<Users size={18}/>}>
                        User Access
                      </MenuButton>
                    )}`;

const newMobileSidebar = `                    <MenuButton active={activeTab === 'workflow'} onClick={() => { setActiveTab('workflow'); setMenuOpen(false); }} icon={<Layers size={18}/>}>
                      Workflow
                    </MenuButton>`;

code = code.replace(oldMobileSidebar, newMobileSidebar);

fs.writeFileSync('src/App.tsx', code);
console.log("Sidebar patched");
