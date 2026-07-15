const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

// Change "Tasks" to "Goals"
code = code.replace(/<MenuButton active=\{activeTab === 'todos'\} onClick=\{\(\) => \{ setActiveTab\('todos'\); setMenuOpen\(false\); \}\} icon=\{<CheckCircle2 size=\{18\}\/>\}>Tasks<\/MenuButton>/g, "<MenuButton active={activeTab === 'todos'} onClick={() => { setActiveTab('todos'); setMenuOpen(false); }} icon={<CheckCircle2 size={18}/>}>Goals</MenuButton>");

// YouTube modestbranding check
code = code.replace(/opts=\{\{\s*width: '100%',\s*height: '100%',\s*playerVars: \{\s*autoplay: 1\s*\}\s*\}\}/g, "opts={{ width: '100%', height: '100%', playerVars: { autoplay: 1, modestbranding: 1, rel: 0, showinfo: 0, controls: 1 } }}");

fs.writeFileSync('src/App.tsx', code);
