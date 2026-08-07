const fs = require('fs');
let code = fs.readFileSync('src/lib/firebase.ts', 'utf8');

code = code.replace(/completedClasses: string\[\];/, 
  "completedClasses: string[];\n  deletedCourses?: string[];");

code = code.replace(/completedClasses: data\.completedClasses \|\| \[\],/, 
  "completedClasses: data.completedClasses || [],\n      deletedCourses: data.deletedCourses || [],");

fs.writeFileSync('src/lib/firebase.ts', code);
console.log("firebase.ts types updated.");
