const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf-8');

code = code.replace(
  /const currentClass = classes\.find\(\(c: any\) => c\.id === activeVideo\);\n\s*if \(\!currentClass\) return null;/g,
  "const currentClass = classes.find((c: any) => c.id === activeVideo);\n  if (!currentClass) {\n    setTimeout(() => onBack(), 0);\n    return null;\n  }"
);

fs.writeFileSync('src/App.tsx', code);
