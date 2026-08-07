const fs = require('fs');
let code = fs.readFileSync('src/lib/firebase.ts', 'utf8');

code = code.replace(/completedClasses\?: string\[\];/, 
  "completedClasses?: string[];\n  deletedCourses?: string[];");

fs.writeFileSync('src/lib/firebase.ts', code);
console.log("firebase.ts types updated again.");
