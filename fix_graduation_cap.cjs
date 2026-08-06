const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(/<GraduationCap size=\{22\} className="text-slate-900" \/>/g, '<GraduationCap size={22} className="text-white" />');
// Same for the mobile header
code = code.replace(/<GraduationCap size=\{20\} className="text-slate-900" \/>/g, '<GraduationCap size={20} className="text-white" />');

fs.writeFileSync('src/App.tsx', code);
console.log("Logo color fixed.");
