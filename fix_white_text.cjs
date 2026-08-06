const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(/from-white via-slate-100 to-indigo-300 bg-clip-text text-transparent/g, "from-indigo-600 to-purple-600 bg-clip-text text-transparent");

// Also remove key="workflow" to fix tsc error
code = code.replace(/<WorkflowView key="workflow" categories=\{categories\} \/>/g, "<WorkflowView categories={categories} />");

fs.writeFileSync('src/App.tsx', code);
console.log("White text and tsc error fixed.");
