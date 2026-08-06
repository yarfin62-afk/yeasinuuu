const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

code = code.replace(/bg-indigo-600 text-slate-900/g, 'bg-indigo-600 text-white');
code = code.replace(/bg-indigo-600 hover:bg-indigo-700 text-slate-900/g, 'bg-indigo-600 hover:bg-indigo-700 text-white');
code = code.replace(/bg-indigo-600 hover:bg-indigo-500 text-slate-900/g, 'bg-indigo-600 hover:bg-indigo-500 text-white');
code = code.replace(/bg-indigo-500 text-slate-900/g, 'bg-indigo-500 text-white');

// For tags and badges that were light on dark
code = code.replace(/text-indigo-400 bg-indigo-500\/10/g, 'text-indigo-600 bg-indigo-50');
code = code.replace(/text-indigo-300 bg-indigo-500\/10/g, 'text-indigo-600 bg-indigo-50');
code = code.replace(/border-indigo-500\/20/g, 'border-indigo-100');
code = code.replace(/text-indigo-400/g, 'text-indigo-600');
code = code.replace(/text-indigo-300/g, 'text-indigo-600');
code = code.replace(/border-slate-900/g, 'border-white');

fs.writeFileSync('src/App.tsx', code);
console.log("Button colors fixed.");
